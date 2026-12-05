/* Wordkiln — game rules and state.
 * One job: own the game state machine and the scoring rules.
 * It knows nothing about the DOM; it talks to the UI through the
 * callbacks in `hooks` (render, message, timer). ui.js provides them.
 *
 * Rules:
 *  - 10 rounds. Rounds 1-3 use tier-1 words, 4-7 tier-2, 8-10 tier-3.
 *  - Each round: a clue + a tray of the word's syllables plus decoys.
 *  - Clicking tiles fills answer slots in order. Forging submits.
 *  - Correct: 100 pts + speed bonus (2 pts per second left, max 90)
 *    + streak bonus (25 pts per step of the current streak, max 100).
 *  - Wrong: lose 1 heart, slots clear, tray reshuffles, the first
 *    syllable is revealed as a free hint, and you try the same round
 *    again (the clock keeps running).
 *  - Hint button: -25 pts, locks the next correct syllable into its slot.
 *  - Timer: 45 s per round. Time-out loses a heart, shows the answer,
 *    and moves to the next round.
 *  - Game ends when all 10 rounds are done (victory) or hearts hit 0.
 */
(function () {
  var ROUNDS = 10;
  var ROUND_SECONDS = 45;
  var MAX_HEARTS = 3;
  var BASE_POINTS = 100;
  var HINT_COST = 25;
  var STREAK_STEP = 25;
  var STREAK_CAP = 100;

  var hooks = {}; // set by ui.js: { render, setMessage, setTimer, onGameEnd }

  /* Pending one-shot timers (round advance, game over). They are tracked
   * so a fresh game never inherits a stale callback from the old one. */
  var pendingTimers = [];
  function later(fn, ms) {
    var id = setTimeout(function () {
      var i = pendingTimers.indexOf(id);
      if (i !== -1) pendingTimers.splice(i, 1);
      fn();
    }, ms);
    pendingTimers.push(id);
    return id;
  }
  function clearPending() {
    pendingTimers.forEach(function (id) { clearTimeout(id); });
    pendingTimers = [];
  }

  var state = freshState();

  function freshState() {
    return {
      screen: "start",
      round: 0,            // 1-based while playing
      score: 0,
      hearts: MAX_HEARTS,
      streak: 0,
      bestStreak: 0,
      correct: 0,
      firstTryCorrect: 0,
      attempts: 0,
      roundAttempts: 0,
      words: [],           // the 10 picked word entries, in order
      current: null,       // current word entry
      tray: [],            // { text, used, isDecoy } in display order
      placed: [],          // tray indexes placed into slots, in order
      locked: [],          // slot indexes locked by hints/reveals
      timeLeft: ROUND_SECONDS,
      timerId: null,
      over: false,
      roundSolved: false,
      hintUsedThisRound: false
    };
  }

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function pickWords() {
    var bank = window.WORDKILN_WORDS || [];
    function ofTier(t) { return shuffle(bank.filter(function (w) { return w.tier === t; })); }
    var t1 = ofTier(1), t2 = ofTier(2), t3 = ofTier(3);
    var picked = t1.slice(0, 3).concat(t2.slice(0, 4), t3.slice(0, 3));
    return shuffle(picked); // mix tiers so rounds feel varied
  }

  function buildTray(word) {
    var tiles = word.syl.map(function (s) { return { text: s, real: true, used: false }; });
    word.decoys.forEach(function (d) { tiles.push({ text: d, real: false, used: false }); });
    return shuffle(tiles);
  }

  function startTimer() {
    stopTimer();
    state.timeLeft = ROUND_SECONDS;
    if (hooks.setTimer) hooks.setTimer(state.timeLeft, ROUND_SECONDS);
    state.timerId = setInterval(function () {
      state.timeLeft -= 1;
      if (hooks.setTimer) hooks.setTimer(state.timeLeft, ROUND_SECONDS);
      if (state.timeLeft <= 5 && state.timeLeft > 0 && window.WordkilnSound) window.WordkilnSound.tick();
      if (state.timeLeft <= 0) onTimeout();
    }, 1000);
  }

  function stopTimer() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
  }

  /* ---- public actions ---- */

  function startGame() {
    stopTimer();
    clearPending();
    state = freshState();
    state.words = pickWords();
    state.screen = "play";
    state.round = 1;
    setupRound();
    render();
  }

  function setupRound() {
    state.current = state.words[state.round - 1];
    state.tray = buildTray(state.current);
    state.placed = [];
    state.locked = [];
    state.roundSolved = false;
    state.hintUsedThisRound = false;
    state.roundAttempts = 0;
    startTimer();
  }

  function placeTile(trayIndex) {
    if (state.screen !== "play" || state.over || state.roundSolved) return false;
    var tile = state.tray[trayIndex];
    if (!tile || tile.used) return false;
    if (state.placed.length >= state.current.syl.length) return false;
    tile.used = true;
    state.placed.push(trayIndex);
    if (window.WordkilnSound) window.WordkilnSound.place();
    render();
    return true;
  }

  function unplaceSlot(slotIndex) {
    if (state.screen !== "play" || state.over || state.roundSolved) return false;
    if (state.locked.indexOf(slotIndex) !== -1) return false; // locked syllables stay
    if (slotIndex < 0 || slotIndex >= state.placed.length) return false;
    var trayIndex = state.placed.splice(slotIndex, 1)[0];
    state.tray[trayIndex].used = false;
    // Slots shift left after the splice; locked indexes above it move too.
    state.locked = state.locked.map(function (i) { return i > slotIndex ? i - 1 : i; });
    if (window.WordkilnSound) window.WordkilnSound.remove();
    render();
    return true;
  }

  function clearSlots() {
    if (state.screen !== "play" || state.over || state.roundSolved) return;
    // Keep locked syllables; return the rest to the tray.
    // Locked tiles keep their order, so recompute their slot indexes.
    var lockedTray = {};
    state.locked.forEach(function (slotIndex) { lockedTray[state.placed[slotIndex]] = true; });
    var kept = [];
    state.placed.forEach(function (trayIndex) {
      if (lockedTray[trayIndex]) kept.push(trayIndex);
      else state.tray[trayIndex].used = false;
    });
    state.placed = kept;
    state.locked = [];
    kept.forEach(function (trayIndex, newSlot) {
      if (lockedTray[trayIndex]) state.locked.push(newSlot);
    });
    render();
  }

  function placedWord() {
    return state.placed.map(function (i) { return state.tray[i].text; }).join("");
  }

  function forge() {
    if (state.screen !== "play" || state.over || state.roundSolved) return;
    if (state.placed.length < state.current.syl.length) {
      if (hooks.setMessage) hooks.setMessage("The word is not finished yet — fill every slot.", "info");
      return;
    }
    state.attempts += 1;
    state.roundAttempts += 1;
    if (placedWord() === state.current.w) {
      onCorrect();
    } else {
      onWrong();
    }
  }

  function onCorrect() {
    stopTimer();
    state.roundSolved = true;
    state.correct += 1;
    if (state.roundAttempts === 1 && !state.hintUsedThisRound) state.firstTryCorrect += 1;
    var speedBonus = Math.min(90, state.timeLeft * 2);
    var streakBonus = Math.min(STREAK_CAP, state.streak * STREAK_STEP);
    var gained = BASE_POINTS + speedBonus + streakBonus;
    state.score += gained;
    state.streak += 1;
    if (state.streak > state.bestStreak) state.bestStreak = state.streak;
    if (window.WordkilnSound) window.WordkilnSound.forge();
    if (hooks.setMessage) {
      hooks.setMessage("Forged! “" + state.current.w.toUpperCase() + "” — +" + gained +
        " pts (100 + " + speedBonus + " speed" + (streakBonus ? " + " + streakBonus + " streak" : "") + ").", "good");
    }
    render();
    later(function () { nextRound(); }, 1600);
  }

  function onWrong() {
    state.hearts -= 1;
    state.streak = 0;
    if (window.WordkilnSound) window.WordkilnSound.error();
    if (state.hearts <= 0) {
      state.hearts = 0;
      if (hooks.setMessage) hooks.setMessage("That was not the word — and the last heart is gone.", "bad");
      render();
      later(function () { endGame(false); }, 1400);
      return;
    }
    // Retry the same round: clear slots, reshuffle the tray,
    // reveal the first syllable for free.
    state.tray.forEach(function (t) { t.used = false; });
    state.placed = [];
    state.locked = [];
    state.tray = shuffle(state.tray);
    revealSyllable(0);
    if (hooks.setMessage) {
      hooks.setMessage("Not quite — the kiln keeps the first syllable for you. One heart lost (" +
        state.hearts + " left). Try again!", "bad");
    }
    render();
  }

  function onTimeout() {
    stopTimer();
    state.hearts -= 1;
    state.streak = 0;
    if (window.WordkilnSound) window.WordkilnSound.error();
    if (hooks.setMessage) {
      hooks.setMessage("Time's up! The word was “" + state.current.w.toUpperCase() +
        "”. One heart lost (" + state.hearts + " left).", "bad");
    }
    state.roundSolved = true;
    render();
    if (state.hearts <= 0) {
      later(function () { endGame(false); }, 1800);
    } else {
      later(function () { nextRound(); }, 1800);
    }
  }

  function revealSyllable(slotIndex) {
    // Find the tray tile holding the true syllable for this slot and lock it in.
    var want = state.current.syl[slotIndex];
    for (var i = 0; i < state.tray.length; i++) {
      if (!state.tray[i].used && state.tray[i].text === want && state.tray[i].real) {
        state.tray[i].used = true;
        state.placed[slotIndex] = i;
        state.locked.push(slotIndex);
        return true;
      }
    }
    return false;
  }

  function hint() {
    if (state.screen !== "play" || state.over || state.roundSolved) return;
    var next = -1;
    for (var s = 0; s < state.current.syl.length; s++) {
      if (state.placed[s] === undefined) { next = s; break; }
    }
    if (next === -1) {
      if (hooks.setMessage) hooks.setMessage("Every slot is filled — forge it!", "info");
      return;
    }
    state.score = Math.max(0, state.score - HINT_COST);
    state.hintUsedThisRound = true;
    revealSyllable(next);
    if (window.WordkilnSound) window.WordkilnSound.hint();
    if (hooks.setMessage) hooks.setMessage("Hint: the kiln locks in the next syllable (−25 pts).", "info");
    render();
  }

  function nextRound() {
    if (state.round >= ROUNDS) { endGame(true); return; }
    state.round += 1;
    setupRound();
    render();
  }

  function grade() {
    var s = state.score, c = state.correct;
    if (c === 10 && s >= 1500) return "S";
    if (c >= 9 && s >= 1200) return "A";
    if (c >= 7) return "B";
    if (c >= 5) return "C";
    return "D";
  }

  function endGame(won) {
    stopTimer();
    state.over = true;
    state.screen = "end";
    var g = grade();
    // First-try accuracy: rounds solved on the first attempt, out of 10.
    var acc = Math.round((state.firstTryCorrect / ROUNDS) * 100);
    state.result = {
      won: won, grade: g, score: state.score, correct: state.correct,
      bestStreak: state.bestStreak, accuracy: acc
    };
    if (window.WordkilnSound) { if (won) window.WordkilnSound.win(); else window.WordkilnSound.lose(); }
    saveBest();
    render();
    if (hooks.onGameEnd) hooks.onGameEnd(state.result);
  }

  function saveBest() {
    try {
      var best = parseInt(window.localStorage.getItem("wordkiln-best") || "0", 10) || 0;
      if (state.score > best) window.localStorage.setItem("wordkiln-best", String(state.score));
    } catch (e) { /* storage may be unavailable; best score is a bonus */ }
  }

  function getBest() {
    try { return parseInt(window.localStorage.getItem("wordkiln-best") || "0", 10) || 0; }
    catch (e) { return 0; }
  }

  function render() { if (hooks.render) hooks.render(state); }

  /* ---- public API ---- */
  window.Wordkiln = {
    getState: function () { return state; },
    setHooks: function (h) { hooks = h || {}; },
    startGame: startGame,
    placeTile: placeTile,
    unplaceSlot: unplaceSlot,
    clearSlots: clearSlots,
    forge: forge,
    hint: hint,
    getBest: getBest,
    constants: { ROUNDS: ROUNDS, ROUND_SECONDS: ROUND_SECONDS, MAX_HEARTS: MAX_HEARTS, HINT_COST: HINT_COST },
    /* Test/debug hook used by the local playtest only. */
    debug: {
      currentWord: function () { return state.current ? state.current.w : null; },
      currentSyllables: function () { return state.current ? state.current.syl.slice() : []; },
      setTime: function (s) { state.timeLeft = s; if (hooks.setTimer) hooks.setTimer(s, ROUND_SECONDS); }
    }
  };
})();
