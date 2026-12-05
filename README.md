# Wordkiln — Forge Words from Syllables

A complete, original browser word game. Built for the make.fun bounty
**"Build a Word Game People Want to Play"** ($100, free entry).

## The game

The kiln is hot and a riddle is lit. Each round shows a clue for one hidden
word. You forge that word by clicking glowing **syllable tiles** in the
right order — but decoy syllables are mixed into the tray. They look right;
they don't belong.

## Rules

- **10 rounds.** Rounds draw from 48 original words in three heats:
  gentle (2 syllables), warm (3 syllables), blazing (3–4 syllables).
- **45 seconds per round**, shown as a draining timer bar.
- **3 hearts.** A wrong word costs a heart; the kiln then reveals the
  first syllable for free and you retry the same round. A time-out costs
  a heart and moves on, showing the answer. Lose all 3 hearts and the
  kiln cools — game over.
- **Scoring.** A correct word scores 100 points, plus a speed bonus
  (2 pts per second left, max 90) and a streak bonus (25 pts per streak
  step, max 100). Hints cost 25 points and lock the next syllable in place.
- **End screen.** Grade (S/A/B/C/D), total score, words forged, best
  streak, first-try accuracy, and a Play Again button. Best score is
  remembered on your device.

## Controls

- **Mouse:** click a tile to place it; click a filled slot to take it back.
- **Keyboard:** `1`–`9` pick a tile, `Backspace` take back,
  `Enter` forge (submit), `H` hint, `M` mute.
- **Sound:** small synthesized bleeps (WebAudio, no audio files).
  Toggle with the ♪ button or `M`.

## The wordplay twist

Most word games ask you to *guess letters*. Wordkiln asks you to
*rebuild a word from its sounds*: you must hear the word in your head
from its clue, split it into syllables, and spot the real syllables among
decoys that are chosen to feel plausible ("maze", "turn", "path" next to
LAB-Y-RINTH). Every move gives readable feedback — the score breakdown
spells out exactly what you earned and why, and a wrong forge teaches
you by revealing a syllable instead of just saying "no".

## How to run

No build step, no server, no network. Open `game/index.html` in any
modern browser — or serve the `game/` folder with any static server
(`python3 -m http.server` inside `game/` works).

## Files

```
game/
  index.html        page structure: start / play / end screens
  css/style.css     all styling (kiln palette, system fonts only)
  js/words.js       word bank: 48 words, clues, syllables, decoys
  js/sound.js       synthesized sound effects (WebAudio)
  js/game.js        rules, state machine, scoring, timer
  js/ui.js          rendering: HUD, slots, tray, feedback, screens
  js/main.js        wiring: buttons, keyboard, boot
screenshots/
  01-start.png      start screen with rules
  02-midgame.png    round 1, word assembled in the slots
  03-late-game.png  round 5, streak 3, forge feedback visible
  04-end.png        end screen: grade A, 9/10 words forged
```

## Verification (local, 3 Dec 2026)

Played end-to-end in headless Chromium via CDP: full 10-round win
(9/10 correct, score 2010, grade A) and a 3-wrong-guess loss path,
wrong-guess heart loss, hint −25 pts, 45 s time-out, restart, keyboard
input, and a mid-flight restart (no stale timers). **Zero console
errors, zero network requests, zero failed requests.** All screenshots
are real captures of the game at 1280×480.
