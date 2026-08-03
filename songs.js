/* =========================================================================
   songs.js
   -------------------------------------------------------------------------
   This is the ONLY file you should ever need to touch after today.

   Each entry below describes one round of the game:

     {
       audio:   "Exact File Name.mp3"   <-- must match the file you drop
                                             into assets/audio/ EXACTLY
                                             (same spelling, same spacing,
                                             same capitalization).
       title:   "Exact File Name"       <-- the correct answer. The engine
                                             automatically matches this
                                             against the "options" list
                                             below to know which button is
                                             correct — you never need to
                                             flag it manually.
       options: [ 4 possible answers ]  <-- one of these MUST be identical
                                             to "title". Order does not
                                             matter — the game shuffles
                                             the four buttons every round.
     }

   HOW TO ADD / REMOVE SONGS
   -------------------------------------------------------------------------
   - To add a song: copy an object below, edit the four fields, drop the
     matching mp3 into assets/audio/.
   - To remove a song: delete its object (or comment it out with // ).
   - Nothing else in the project needs to change. script.js reads this
     array at runtime and builds the whole game from it.

   AUDIO FILES
   -------------------------------------------------------------------------
   Every file referenced below is expected at:
       assets/audio/<audio filename>
   Simply drag & drop your prepared mp3 files into that folder using the
   EXACT names listed here. Nothing is renamed, sped up, slowed down,
   reversed or otherwise modified by the code — whatever audio file you
   upload is played back from 0:00 to the end, exactly as it is.
   ========================================================================= */

const SONGS = [
  {
    audio: "Birds of a feather.mp3",
    title: "Birds of a feather",
    options: ["Birds of a feather", "Blue", "Bad Guy", "What Was I Made For?"]
  },
  {
    audio: "APT..mp3",
    title: "APT.",
    options: ["APT.", "Die With A Smile", "Flowers", "Levitating"]
  },
  {
    audio: "One Kiss.mp3",
    title: "One Kiss",
    options: ["One Kiss", "Solo", "This Is What You Came For", "Rain On Me"]
  },
  {
    audio: "Sao Paulo.mp3",
    title: "Sao Paulo",
    options: ["Sao Paulo", "Water", "Jump", "Butterflies"]
  },
  {
    audio: "Emiliana.mp3",
    title: "Emiliana",
    options: ["Emiliana", "Amapiano", "La Bachata", "Ojitos Lindos"]
  },
  {
    audio: "Houdini.mp3",
    title: "Houdini",
    options: ["Houdini", "Training Season", "Illusion", "Levitating"]
  },
  {
    audio: "Edge Of Desire.mp3",
    title: "Edge Of Desire",
    options: ["Edge Of Desire", "Gravity", "Slow Dancing In A Burning Room", "Half Of My Heart"]
  },
  {
    audio: "Ninao.mp3",
    title: "Ninao",
    options: ["Ninao", "Nassini", "Habibi", "Ana Wenta"]
  },
  {
    audio: "Nanana.mp3",
    title: "Nanana",
    options: ["Nanana", "Nevermind", "Somebody", "Rooftop"]
  },
  {
    audio: "Move.mp3",
    title: "Move",
    options: ["Move", "My Own Soul's Warning", "Sisters", "Ghost Town"]
  },
  {
    audio: "As It Was.mp3",
    title: "As It Was",
    options: ["As It Was", "Late Night Talking", "Watermelon Sugar", "Golden"]
  },
  {
    audio: "Let Me Love You.mp3",
    title: "Let Me Love You",
    options: ["Let Me Love You", "Taki Taki", "Lean On", "Sorry"]
  },
  {
    audio: "The Nights.mp3",
    title: "The Nights",
    options: ["The Nights", "The Days", "Wake Me Up", "Waiting For Love"]
  },
  {
    audio: "Ocean Drive.mp3",
    title: "Ocean Drive",
    options: ["Ocean Drive", "Won't Look Back", "I Got U", "Need U (100%)"]
  },
  {
    audio: "The Days.mp3",
    title: "The Days",
    options: ["The Days", "The Nights", "Without You", "Levels"]
  },
  {
    audio: "Sphie Murder On The Dancefloor.mp3",
    title: "Sphie Murder On The Dancefloor",
    options: [
      "Sphie Murder On The Dancefloor",
      "Groovejet (If This Ain't Love)",
      "Take Me Home",
      "Music Gets The Best Of Me"
    ]
  },
  {
    audio: "Ophelia.mp3",
    title: "Ophelia",
    options: ["Ophelia", "Ho Hey", "Cleopatra", "Sleep On The Floor"]
  },
  {
    audio: "Edge Of Desire.mp3",
    title: "Edge Of Desire",
    options: ["Edge Of Desire", "Gravity", "Belief", "Waiting On The World To Change"]
  },
  {
    audio: "I Adore You.mp3",
    title: "I Adore You",
    options: ["I Adore You", "Adore You", "Sign Of The Times", "Music For A Sushi Restaurant"]
  },
  {
    audio: "Jamaican Bam Bam.mp3",
    title: "Jamaican Bam Bam",
    options: ["Jamaican Bam Bam", "Bam Bam", "Who Let The Dogs Out", "Rasta Man Vibration"]
  },
  {
    audio: "Espresso.mp3",
    title: "Espresso",
    options: ["Espresso", "Please Please Please", "Feather", "Birds Of A Feather"]
  },
  {
    audio: "Manchild.mp3",
    title: "Manchild",
    options: ["Manchild", "Taste", "Juno", "Slim Pickins"]
  },
  {
    audio: "Beat of Your Heart.mp3",
    title: "Beat of Your Heart",
    options: ["Beat of Your Heart", "Heartbreak Anthem", "Skin", "Symphony"]
  },
  {
    audio: "I'm Drunk and Outside.mp3",
    title: "I'm Drunk and Outside",
    options: ["I'm Drunk and Outside", "I'm Good (Blue)", "Somebody's Watching Me", "Late Night Munchies"]
  },
  {
    audio: "Where The Hell is My Husband.mp3",
    title: "Where The Hell is My Husband",
    options: ["Where The Hell is My Husband", "Where Is The Love", "Man! I Feel Like A Woman", "Runaway Bride"]
  },
  {
    audio: "Hate That I Made You Love Me.mp3",
    title: "Hate That I Made You Love Me",
    options: ["Hate That I Made You Love Me", "Hate That I Love You", "Love The Way You Lie", "Somebody That I Used To Know"]
  },
  {
    audio: "Abracadabra.mp3",
    title: "Abracadabra",
    options: ["Abracadabra", "Disease", "Die With A Smile", "Bad Romance"]
  },
  {
    audio: "Dracula.mp3",
    title: "Dracula",
    options: ["Dracula", "Vampire", "Monster", "Chandelier"]
  },
  {
    audio: "7 Seconds.mp3",
    title: "7 Seconds",
    options: ["7 Seconds", "Waka Waka (This Time For Africa)", "Jerusalema", "Redemption Song"]
  },
  {
    audio: "Father Ocean.mp3",
    title: "Father Ocean",
    options: ["Father Ocean", "Riptide", "Ocean Eyes", "Sweet Dreams"]
  }
];

/* Expose to the rest of the app (script.js reads window.SONGS), and also
   to the service worker (which has no `window`, only `self`/`globalThis`) —
   this lets service-worker.js reuse this exact list to know which audio
   files to cache for offline play, so you never maintain that list twice. */
globalThis.SONGS = SONGS;
