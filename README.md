# Guess The Song 🎧

A premium, single-page music guessing game built for live event activations.
Press the vinyl, a random song plays, four titles appear, the crowd guesses.

Pure **HTML + CSS + vanilla JavaScript** — no build tools, no frameworks, no
backend, no database. Works the moment you open `index.html`, and deploys
as-is to GitHub Pages.

---

## 1. Project structure

```
guess-the-song/
├── index.html          Page structure
├── style.css            All styling & animations
├── script.js             Game engine (audio, scoring, confetti)
├── songs.js              Song database — the ONLY file you should edit
├── assets/
│   ├── audio/            Drop your 30 prepared mp3 files in here
│   │   └── (see checklist below for exact filenames)
│   └── images/
│       └── background.jpg   Background artwork (already included)
└── README.md            This file
```

## 2. The only thing left for you to do: add the audio files

`songs.js` already references every song by an exact filename. Simply drag
your prepared `.mp3` files into `assets/audio/` using **exactly** these
filenames (copy/paste to be safe — spaces, capitalization and punctuation
all matter):

```
Birds of a feather.mp3
APT..mp3
One Kiss.mp3
Sao Paulo.mp3
Emiliana.mp3
Houdini.mp3
Edge Of Desire.mp3
Ninao.mp3
Nanana.mp3
Move.mp3
As It Was.mp3
Let Me Love You.mp3
The Nights.mp3
Ocean Drive.mp3
The Days.mp3
Sphie Murder On The Dancefloor.mp3
Ophelia.mp3
I Adore You.mp3
Jamaican Bam Bam.mp3
Espresso.mp3
Manchild.mp3
Beat of Your Heart.mp3
I'm Drunk and Outside.mp3
Where The Hell is My Husband.mp3
Hate That I Made You Love Me.mp3
Abracadabra.mp3
Dracula.mp3
7 Seconds.mp3
Father Ocean.mp3
```

That's **29 unique files** — your original 30-item list contained "Edge Of
Desire" twice, so round 7 and round 18 both play `Edge Of Desire.mp3`. If
you meant a different second track there, just rename one entry's `audio`
and `title` fields in `songs.js` and add the matching mp3 — everything else
updates itself automatically.

**Nothing in the code alters the audio in any way.** Whatever file you
drop in is played from `0:00` to the end exactly as uploaded — no speed
change, no pitch shift, no reversing, no trimming. If a song is already
prepared at 2× speed or slowed down, that is exactly how it will play.

### Will I actually hear the songs once uploaded?
Yes — as long as two things are true:
1. The file sits at `assets/audio/<exact filename>.mp3` (case & spacing
   must match `songs.js` exactly — that's why the checklist above exists).
2. The browser allows audio to start on a user click. Every browser allows
   this because the vinyl press *is* the user click that starts playback —
   there's no autoplay-on-load anywhere in this project, so you're always
   covered.

If a file is ever missing or misnamed, the game won't crash — it will show
a small message under the vinyl telling you exactly which filename it
couldn't find, so mistakes are easy to catch during setup/testing.

## 3. Editing or adding songs

Open `songs.js`. Every round is one object:

```js
{
  audio: "Espresso.mp3",       // must match the file in assets/audio/
  title: "Espresso",           // the correct answer
  options: [                   // 4 choices — order doesn't matter,
    "Espresso",                // one of them must equal "title" exactly
    "Please Please Please",
    "Feather",
    "Birds Of A Feather"
  ]
}
```

- To **add** a song: copy an object, edit the 4 fields, add the mp3.
- To **remove** a song: delete its object.
- To **change wrong answers**: edit the `options` array — just keep the
  correct title in there somewhere.

The game automatically:
- Detects the correct answer by matching `options` against `title`.
- Shuffles the 4 buttons into a new random order every round.
- Cycles through the whole song list before repeating any song.

## 4. Running it locally

Just open `index.html` in a browser — no server required. (Some very strict
browser security settings occasionally block local `file://` audio loading;
if that happens, run a tiny local server instead, e.g. from this folder:

```
python3 -m http.server 8000
```

then visit `http://localhost:8000`.) This is only a local-testing quirk —
it is **not** a problem on GitHub Pages, which always serves over `https://`.

## 5. Deploying to GitHub Pages

1. Create a new GitHub repository (public or private with Pages enabled).
2. Upload the entire contents of this folder — keep the folder structure
   exactly as-is (`assets/audio/`, `assets/images/`, and the four root
   files).
3. In the repo, go to **Settings → Pages**.
4. Under **Build and deployment**, set **Source** to `Deploy from a
   branch`, choose the `main` branch and the `/ (root)` folder, then **Save**.
5. Wait ~1 minute, then open the URL GitHub gives you
   (`https://<your-username>.github.io/<repo-name>/`).

That's it — the game is fully static, so there is nothing else to
configure, no environment variables, no dependencies to install.

## 6. Running it as a fully offline app

This project has **zero external dependencies** — no Google Fonts, no CDN
scripts, nothing loaded from the internet. That gives you two levels of
offline use:

### Level 1 — Just open the folder (no internet, no install, no server)
Double-click `index.html`. Everything — layout, fonts, vinyl, audio,
confetti — works straight off a USB stick or laptop with the wifi off.
This is the simplest option for a venue with no reliable internet: copy
the whole `guess-the-song` folder onto the event laptop and open it there.

*(Note: a small number of very locked-down browsers restrict local audio
playback over `file://`. If a song won't play locally but plays fine when
deployed to GitHub Pages, run a local server instead — see Section 4 — or
just deploy it once ahead of time as in Level 2 below.)*

### Level 2 — Install it as a real offline "app" (recommended for events)
The project includes a **web app manifest** (`manifest.json`) and a
**service worker** (`service-worker.js`) that caches the entire game —
HTML, CSS, JS, background art, icons, and every song's mp3 — the first
time it's opened. After that first load, it keeps working with the wifi
off or in airplane mode, and can be "installed" like a native app:

1. Deploy the folder once (GitHub Pages, or any `https://` host — service
   workers require a secure origin, so plain `file://` can't install one).
2. Open the deployed URL once, on the device you'll actually use at the
   event, **with the audio files already in `assets/audio/`**. Wait a few
   seconds for it to finish loading in the background — this is the
   service worker silently caching every song.
3. Install it:
   - **Chrome / Edge (desktop or Android):** click the install icon in the
     address bar (or menu → "Install Guess The Song"). It launches in its
     own window with its own icon, no browser chrome.
   - **Safari (iPhone/iPad):** Share button → "Add to Home Screen".
4. From then on, launch it from that icon — it needs no internet
   connection at all, even offline for the entire event.

If you ever add new songs, just repeat step 2 once while online so the
new mp3s get cached too — everything already cached stays available even
if that step fails.

## 7. Customizing the look

- **Background artwork / palette**: swap `assets/images/background.jpg` for
  a different image any time — the whole UI's color tokens live at the top
  of `style.css` (`:root { --c-navy, --c-blue, --c-teal, --c-gold, ... }`)
  if you want to re-tune accent colors to match a new image.
- **Fonts**: intentionally uses a tuned system-font stack (no Google Fonts,
  no CDN) so the app never makes a network request just to render text —
  see `--font-display` / `--font-body` at the top of `style.css` if you'd
  like to swap in a custom typeface instead.
- **Copy/messages**: the congratulations / "better luck next time" message
  pools live near the top of `script.js` in `showResult()`.

## 8. Feature checklist

- ✅ Large centered vinyl record, press to play (or tap the vinyl directly)
- ✅ Random song selection, no repeats until the full list has played
- ✅ Audio plays the uploaded file untouched, start to finish
- ✅ Vinyl spins + tonearm drops while playing, pauses visually once answered
- ✅ Exactly 4 shuffled answer buttons per round, one click allowed
- ✅ Correct answer → green highlight + confetti + celebratory message
- ✅ Wrong answer → red highlight on your pick, green reveal on the correct one
- ✅ No mention of vouchers or prizes anywhere
- ✅ Round counter + running score
- ✅ Fully responsive: desktop, tablet, mobile
- ✅ Friendly on-screen error if an audio file is missing/misnamed
- ✅ Zero external dependencies — installable as a fully offline app

Enjoy the event! 🎶
