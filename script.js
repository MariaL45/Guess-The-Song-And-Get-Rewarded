/* =========================================================================
   script.js — Guess The Song
   -------------------------------------------------------------------------
   Vanilla JS game engine. Reads its song data from window.SONGS (songs.js).
   No frameworks, no build step, no dependencies.

   This is a SINGLE-ATTEMPT event-activation flow, not a multi-round quiz:

     idle → playing → (correct → celebration) ─┐
                     → (wrong   → simple msg)  ─┴─→ auto-reset → idle

   There is no score and no round counter — every visitor gets exactly one
   press, one song, one guess, then the screen quietly resets itself for
   the next person. A small "promoter reset" button lets event staff force
   that reset instantly at any time (e.g. if someone walks away early).
   ========================================================================= */

(() => {
  "use strict";

  /* ----------------------------------------------------------------- */
  /* DOM references                                                    */
  /* ----------------------------------------------------------------- */
  const vinylBtn        = document.getElementById("vinyl-btn");
  const vinylDisc        = document.getElementById("vinyl-disc");
  const tonearm           = document.getElementById("tonearm");
  const ctaBtn             = document.getElementById("cta-btn");
  const visualizer         = document.getElementById("visualizer");
  const answersWrap        = document.getElementById("answers");
  const subtitleEl         = document.getElementById("subtitle");
  const audioEl            = document.getElementById("song-audio");
  const canvas             = document.getElementById("confetti-canvas");

  const celebrationOverlay = document.getElementById("celebration-overlay");
  const celebrationTitle   = document.getElementById("celebration-title");
  const celebrationSub     = document.getElementById("celebration-sub");

  const resultWrong        = document.getElementById("result-wrong");
  const resultWrongSub     = document.getElementById("result-wrong-sub");

  const promoterResetBtn   = document.getElementById("promoter-reset-btn");

  const LETTERS = ["A", "B", "C", "D"];

  /* Idle-state copy, restored every time the screen resets. */
  const IDLE_SUBTITLE = "One shot. Make it count.";
  const PLAYING_SUBTITLE = "Listen closely… who sings it?";
  const TRACK_ENDED_SUBTITLE = "Track finished — take your best guess!";

  /* How long each end-state stays on screen before auto-resetting. */
  const CELEBRATION_DURATION_MS = 7000;
  const WRONG_DURATION_MS = 5500;

  /* ----------------------------------------------------------------- */
  /* Game state                                                        */
  /* ----------------------------------------------------------------- */
  const state = {
    phase: "idle",     // "idle" | "playing" | "answered"
    deck: [],           // shuffled queue of song indices, avoids back-to-back repeats
    currentSong: null,
    resetTimer: null    // pending auto-reset timeout id, so it can be cancelled
  };

  /* ----------------------------------------------------------------- */
  /* Helpers                                                           */
  /* ----------------------------------------------------------------- */

  /** Fisher–Yates shuffle. Returns a new shuffled copy, does not mutate. */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function refillDeck() {
    const indices = window.SONGS.map((_, i) => i);
    state.deck = shuffle(indices);
  }

  function drawNextSong() {
    if (!state.deck.length) refillDeck();
    const idx = state.deck.pop();
    return window.SONGS[idx];
  }

  /** Builds the URL for an audio filename, safely encoding spaces/special chars. */
  function audioUrl(filename) {
    return "assets/audio/" + encodeURIComponent(filename).replace(/%2F/g, "/");
  }

  function clearPendingReset() {
    if (state.resetTimer) {
      clearTimeout(state.resetTimer);
      state.resetTimer = null;
    }
  }

  /* ----------------------------------------------------------------- */
  /* Rendering: answers                                                */
  /* ----------------------------------------------------------------- */

  function renderAnswers(song) {
    answersWrap.innerHTML = "";
    const shuffledOptions = shuffle(song.options);

    shuffledOptions.forEach((optionText, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "answer-btn";
      btn.setAttribute("data-answer", optionText);

      const isCorrect = optionText.trim().toLowerCase() === song.title.trim().toLowerCase();
      btn.setAttribute("data-correct", isCorrect ? "true" : "false");

      btn.innerHTML = `<span class="letter">${LETTERS[i]}</span><span class="label"></span>`;
      btn.querySelector(".label").textContent = optionText;

      btn.addEventListener("click", () => handleAnswer(btn));
      answersWrap.appendChild(btn);
    });
  }

  function clearAnswers() {
    answersWrap.innerHTML = "";
  }

  /* ----------------------------------------------------------------- */
  /* Vinyl / audio visuals                                             */
  /* ----------------------------------------------------------------- */

  function setSpinning(spinning) {
    vinylDisc.classList.toggle("spinning", spinning);
    vinylBtn.classList.toggle("is-playing", spinning);
    tonearm.classList.toggle("dropped", spinning);
    visualizer.classList.toggle("active", spinning);
  }

  /* ----------------------------------------------------------------- */
  /* Celebration overlay (correct answer)                              */
  /* ----------------------------------------------------------------- */

  const CELEBRATION_TITLES = [
    "Congratulations!",
    "Excellent!",
    "You're a music expert!",
    "Great job!",
    "Nailed it!",
    "Perfect Pitch!"
  ];
  const CELEBRATION_SUBS = [
    "You really know your music — enjoy your reward!",
    "That ear for music is impressive. Go claim your reward!",
    "Straight to the top of the charts. Reward unlocked!",
    "You called that one instantly. Well earned!"
  ];

  function showCelebration() {
    celebrationTitle.textContent = CELEBRATION_TITLES[Math.floor(Math.random() * CELEBRATION_TITLES.length)];
    celebrationSub.textContent = CELEBRATION_SUBS[Math.floor(Math.random() * CELEBRATION_SUBS.length)];
    celebrationOverlay.classList.add("show");
    launchConfetti();
  }

  function hideCelebration() {
    celebrationOverlay.classList.remove("show");
  }

  /* ----------------------------------------------------------------- */
  /* Wrong-answer panel                                                */
  /* ----------------------------------------------------------------- */

  const WRONG_SUBS = [
    "Thanks for playing!",
    "So close — thanks for playing!",
    "Good try! Thanks for playing."
  ];

  function showWrong() {
    resultWrongSub.textContent = WRONG_SUBS[Math.floor(Math.random() * WRONG_SUBS.length)];
    resultWrong.classList.add("show");
  }

  function hideWrong() {
    resultWrong.classList.remove("show");
  }

  /* ----------------------------------------------------------------- */
  /* Core flow                                                         */
  /* ----------------------------------------------------------------- */

  function startGame() {
    if (state.phase !== "idle") return; // one attempt only — ignore extra presses

    state.phase = "playing";
    clearAnswers();
    ctaBtn.classList.add("hidden");

    const song = drawNextSong();
    state.currentSong = song;

    // Reset & load the exact uploaded file — no modification of any kind.
    audioEl.pause();
    audioEl.currentTime = 0;
    audioEl.src = audioUrl(song.audio);
    audioEl.load();

    subtitleEl.textContent = "Loading track…";

    const playPromise = audioEl.play();

    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(() => onPlaybackStarted(song)).catch((err) => onPlaybackError(song, err));
    } else {
      onPlaybackStarted(song);
    }
  }

  function onPlaybackStarted(song) {
    setSpinning(true);
    subtitleEl.textContent = PLAYING_SUBTITLE;
    renderAnswers(song);
  }

  function onPlaybackError(song, err) {
    console.error("Audio playback failed for:", song.audio, err);
    setSpinning(false);
    subtitleEl.textContent = `Couldn't load "${song.audio}". Make sure this file exists in assets/audio/.`;
    // Still show the answers so the round isn't a total dead end, and so
    // the organizer can visually verify song data even without audio.
    renderAnswers(song);
  }

  function handleAnswer(button) {
    if (state.phase !== "playing") return;
    state.phase = "answered";

    const chosenCorrect = button.getAttribute("data-correct") === "true";

    const allButtons = Array.from(answersWrap.querySelectorAll(".answer-btn"));
    allButtons.forEach((b) => {
      b.disabled = true;
      const isCorrectBtn = b.getAttribute("data-correct") === "true";

      if (b === button && chosenCorrect) {
        b.classList.add("correct");
      } else if (b === button && !chosenCorrect) {
        b.classList.add("wrong");
      } else if (isCorrectBtn && !chosenCorrect) {
        b.classList.add("reveal");
      } else {
        b.classList.add("dim");
      }
    });

    // Stop the vinyl spin visually once answered, but let the audio keep
    // playing naturally to the end unless it already finished.
    setSpinning(false);
    subtitleEl.classList.add("hidden");

    if (chosenCorrect) {
      showCelebration();
      clearPendingReset();
      state.resetTimer = setTimeout(() => {
        hideCelebration();
        // Small delay so the fade-out finishes before the idle screen reappears.
        setTimeout(resetToIdle, 350);
      }, CELEBRATION_DURATION_MS);
    } else {
      showWrong();
      clearPendingReset();
      state.resetTimer = setTimeout(() => {
        hideWrong();
        setTimeout(resetToIdle, 350);
      }, WRONG_DURATION_MS);
    }
  }

  /** Returns the whole screen to its exact original, load-time appearance.
   *  Callable from a normal auto-reset OR instantly by event staff. */
  function resetToIdle() {
    clearPendingReset();

    audioEl.pause();
    audioEl.currentTime = 0;
    audioEl.removeAttribute("src");

    setSpinning(false);
    clearAnswers();
    hideCelebration();
    hideWrong();
    stopConfettiImmediately();

    subtitleEl.textContent = IDLE_SUBTITLE;
    subtitleEl.classList.remove("hidden");

    ctaBtn.classList.remove("hidden");

    state.phase = "idle";
    state.currentSong = null;
  }

  /* ----------------------------------------------------------------- */
  /* Audio element event wiring                                        */
  /* ----------------------------------------------------------------- */

  audioEl.addEventListener("ended", () => {
    if (state.phase === "playing") {
      setSpinning(false);
      subtitleEl.textContent = TRACK_ENDED_SUBTITLE;
    }
  });

  audioEl.addEventListener("error", () => {
    if (!state.currentSong || state.phase !== "playing") return;
    onPlaybackError(state.currentSong, audioEl.error);
  });

  /* ----------------------------------------------------------------- */
  /* User interactions                                                 */
  /* ----------------------------------------------------------------- */

  vinylBtn.addEventListener("click", startGame);
  ctaBtn.addEventListener("click", startGame);

  // Staff-only control: instantly wipes any in-progress or end-state
  // screen and returns to idle, no matter what's currently happening.
  promoterResetBtn.addEventListener("click", resetToIdle);

  /* ----------------------------------------------------------------- */
  /* Confetti — lightweight canvas particle burst, no dependencies     */
  /* ----------------------------------------------------------------- */

  const ctx = canvas.getContext("2d");
  let confettiParticles = [];
  let confettiRunning = false;

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  const CONFETTI_COLORS = ["#f4b942", "#34c98e", "#6fc9ce", "#ffffff", "#ff5f72"];

  /** Spawns one burst of particles from a given horizontal origin. */
  function spawnBurst(originXRatio, count) {
    const originX = canvas.width * originXRatio;
    const originY = -20;

    for (let i = 0; i < count; i++) {
      confettiParticles.push({
        x: originX + (Math.random() - 0.5) * canvas.width * 0.35,
        y: originY - Math.random() * 60,
        vx: (Math.random() - 0.5) * 9,
        vy: Math.random() * 3 + 2,
        size: Math.random() * 8 + 4,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 14,
        shape: Math.random() > 0.5 ? "rect" : "circle",
        gravity: 0.16 + Math.random() * 0.08,
        drag: 0.996,
        life: 0,
        maxLife: 260 + Math.random() * 80
      });
    }
  }

  /** A generous, full-screen confetti celebration fired from several
   *  points across the top of the screen, so it rains down everywhere
   *  rather than from a single spot. */
  function launchConfetti() {
    spawnBurst(0.15, 60);
    spawnBurst(0.5, 70);
    spawnBurst(0.85, 60);
    // A second wave shortly after for a fuller, more sustained effect.
    setTimeout(() => {
      if (state.phase !== "answered") return; // cancelled by a reset in between
      spawnBurst(0.3, 45);
      spawnBurst(0.7, 45);
    }, 350);

    if (!confettiRunning) {
      confettiRunning = true;
      requestAnimationFrame(tickConfetti);
    }
  }

  function tickConfetti() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    confettiParticles.forEach((p) => {
      p.vy += p.gravity;
      p.vx *= p.drag;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotationSpeed;
      p.life += 1;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);

      if (p.shape === "rect") {
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });

    confettiParticles = confettiParticles.filter(
      (p) => p.y < canvas.height + 40 && p.life < p.maxLife
    );

    if (confettiParticles.length > 0) {
      requestAnimationFrame(tickConfetti);
    } else {
      confettiRunning = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  function stopConfettiImmediately() {
    confettiParticles = [];
    confettiRunning = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }

  /* ----------------------------------------------------------------- */
  /* Boot                                                              */
  /* ----------------------------------------------------------------- */

  function init() {
    if (!Array.isArray(window.SONGS) || window.SONGS.length === 0) {
      subtitleEl.textContent = "No songs found — check songs.js.";
      ctaBtn.classList.add("hidden");
      return;
    }
    refillDeck();
    subtitleEl.textContent = IDLE_SUBTITLE;
  }

  init();
})();
