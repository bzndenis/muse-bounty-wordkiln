/* Wordkiln — presentation layer.
 * One job: turn game state into DOM. It never changes the rules;
 * every player action goes through window.Wordkiln (game.js).
 */
(function () {
  var $ = function (id) { return document.getElementById(id); };

  var els = {};
  ["hud", "hud-round", "hud-hearts", "hud-streak", "hud-score", "hud-time",
   "timer-bar", "mute-btn", "screen-start", "screen-play", "screen-end",
   "start-btn", "best-score", "clue-text", "clue-syllables", "clue-tier",
   "slots", "feedback", "tray", "forge-btn", "hint-btn", "clear-btn",
   "end-title", "end-grade", "end-blurb", "stat-score", "stat-correct",
   "stat-streak", "stat-accuracy", "again-btn", "end-best"
  ].forEach(function (id) { els[id] = $(id); });

  var TIER_LABEL = { 1: "Gentle heat", 2: "Warm kiln", 3: "Blazing kiln" };
  var GRADE_BLURB = {
    S: "A master smith! Every word forged, and the kiln barely cooled.",
    A: "Superb forging — the kiln glows with pride.",
    B: "A solid day at the kiln. A few more sparks and you'll be a master.",
    C: "The words fought back, but you kept the fire alive.",
    D: "The kiln is patient. Light it again and forge them all."
  };

  var lastMessage = "";

  function showScreen(name) {
    els["screen-start"].classList.toggle("hidden", name !== "start");
    els["screen-play"].classList.toggle("hidden", name !== "play");
    els["screen-end"].classList.toggle("hidden", name !== "end");
    els["hud"].classList.toggle("hidden", name !== "play");
  }

  function render(state) {
    showScreen(state.screen);

    if (state.screen === "start") {
      var best = window.Wordkiln.getBest();
      els["best-score"].textContent = best > 0 ? ("Best score so far: " + best + " pts") : "";
      return;
    }

    if (state.screen === "end") {
      var r = state.result || {};
      els["end-title"].textContent = r.won ? "All Ten Words Forged!" : "The Kiln Cools…";
      els["end-grade"].textContent = r.grade || "—";
      els["end-grade"].className = "grade grade-" + (r.grade || "D");
      els["end-blurb"].textContent = GRADE_BLURB[r.grade || "D"] || "";
      els["stat-score"].textContent = r.score;
      els["stat-correct"].textContent = r.correct + "/10";
      els["stat-streak"].textContent = r.bestStreak;
      els["stat-accuracy"].textContent = r.accuracy + "%";
      var best = window.Wordkiln.getBest();
      els["end-best"].textContent = best > 0 ? ("Best score: " + best + " pts") : "";
      return;
    }

    /* ---- play screen ---- */
    els["hud-round"].textContent = state.round + "/10";
    els["hud-hearts"].textContent = "♥".repeat(Math.max(0, state.hearts)) + "♡".repeat(Math.max(0, 3 - state.hearts));
    els["hud-streak"].textContent = String(state.streak);
    els["hud-score"].textContent = state.score;

    var w = state.current;
    if (w) {
      els["clue-text"].textContent = w.clue;
      els["clue-syllables"].textContent = w.syl.length + " syllables";
      els["clue-tier"].textContent = TIER_LABEL[w.tier] || "";
    }

    renderSlots(state);
    renderTray(state);
    els["forge-btn"].disabled = state.roundSolved;
    els["hint-btn"].disabled = state.roundSolved;
    els["clear-btn"].disabled = state.roundSolved;
  }

  function renderSlots(state) {
    var n = state.current ? state.current.syl.length : 0;
    els["slots"].innerHTML = "";
    for (var s = 0; s < n; s++) {
      var slot = document.createElement("button");
      slot.type = "button";
      slot.className = "slot";
      var trayIndex = state.placed[s];
      if (trayIndex !== undefined) {
        slot.textContent = state.tray[trayIndex].text;
        slot.classList.add("filled");
        if (state.locked.indexOf(s) !== -1) slot.classList.add("locked");
      } else {
        slot.textContent = "·";
        slot.classList.add("empty");
      }
      if (state.roundSolved) slot.classList.add("solved");
      (function (slotIndex) {
        slot.addEventListener("click", function () { window.Wordkiln.unplaceSlot(slotIndex); });
      })(s);
      els["slots"].appendChild(slot);
    }
  }

  function renderTray(state) {
    els["tray"].innerHTML = "";
    state.tray.forEach(function (tile, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tile";
      btn.textContent = tile.text;
      btn.disabled = tile.used || state.roundSolved;
      if (tile.used) btn.classList.add("used");
      btn.setAttribute("data-tile", tile.text);
      btn.setAttribute("data-index", String(i));
      btn.addEventListener("click", function () { window.Wordkiln.placeTile(i); });
      els["tray"].appendChild(btn);
    });
  }

  function setMessage(text, kind) {
    lastMessage = text;
    els["feedback"].textContent = text;
    els["feedback"].className = "feedback " + (kind || "info");
  }

  function setTimer(secondsLeft, total) {
    els["hud-time"].textContent = Math.max(0, secondsLeft) + "s";
    var pct = Math.max(0, Math.min(100, (secondsLeft / total) * 100));
    els["timer-bar"].style.width = pct + "%";
    els["timer-bar"].classList.toggle("low", secondsLeft <= 10);
  }

  function toggleMute() {
    var muted = !window.WordkilnSound.isMuted();
    window.WordkilnSound.setMuted(muted);
    els["mute-btn"].textContent = muted ? "✕" : "♪";
    els["mute-btn"].classList.toggle("muted", muted);
    return muted;
  }

  window.WordkilnUI = {
    render: render,
    setMessage: setMessage,
    setTimer: setTimer,
    toggleMute: toggleMute,
    lastMessage: function () { return lastMessage; },
    els: els
  };
})();
