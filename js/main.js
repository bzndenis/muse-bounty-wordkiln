/* Wordkiln — wiring and boot.
 * One job: connect buttons and keyboard to the game, install the UI
 * hooks, and start on the start screen. No game rules live here.
 */
(function () {
  var Game = window.Wordkiln;
  var UI = window.WordkilnUI;
  var els = UI.els;

  Game.setHooks({
    render: UI.render,
    setMessage: UI.setMessage,
    setTimer: UI.setTimer,
    onGameEnd: function () { /* end screen renders via render() */ }
  });

  els["start-btn"].addEventListener("click", function () {
    UI.setMessage("Forge the word the riddle describes. Good luck!", "info");
    Game.startGame();
  });
  els["again-btn"].addEventListener("click", function () {
    UI.setMessage("The kiln is hot again. Forge the word the riddle describes.", "info");
    Game.startGame();
  });
  els["forge-btn"].addEventListener("click", function () { Game.forge(); });
  els["hint-btn"].addEventListener("click", function () { Game.hint(); });
  els["clear-btn"].addEventListener("click", function () { Game.clearSlots(); });
  els["mute-btn"].addEventListener("click", function () { UI.toggleMute(); });

  document.addEventListener("keydown", function (e) {
    var state = Game.getState();
    if (state.screen === "start" && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      els["start-btn"].click();
      return;
    }
    if (state.screen === "end" && e.key === "Enter") {
      e.preventDefault();
      els["again-btn"].click();
      return;
    }
    if (state.screen !== "play" || state.over) return;
    if (e.key >= "1" && e.key <= "9") {
      var idx = parseInt(e.key, 10) - 1;
      var tray = state.tray;
      if (idx < tray.length) Game.placeTile(idx);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      var n = state.placed.length;
      if (n > 0) Game.unplaceSlot(n - 1);
    } else if (e.key === "Enter") {
      e.preventDefault();
      Game.forge();
    } else if (e.key === "h" || e.key === "H") {
      Game.hint();
    } else if (e.key === "m" || e.key === "M") {
      UI.toggleMute();
    }
  });

  /* Boot: render the start screen. */
  Game.getState().screen = "start";
  UI.render(Game.getState());
})();
