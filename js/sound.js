/* Wordkiln — sound effects.
 * One job: tiny synthesized sounds via WebAudio. No audio files,
 * no network. Everything is created lazily on the first user gesture
 * so browsers never complain, and every call is guarded.
 */
(function () {
  var ctx = null;
  var muted = false;

  function ensureCtx() {
    if (ctx) return ctx;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch (e) { ctx = null; }
    return ctx;
  }

  function tone(freq, startAt, dur, type, vol) {
    if (muted) return;
    var c = ensureCtx();
    if (!c) return;
    try {
      if (c.state === "suspended") c.resume();
      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = type || "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, c.currentTime + startAt);
      gain.gain.exponentialRampToValueAtTime(vol || 0.12, c.currentTime + startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + startAt + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(c.currentTime + startAt);
      osc.stop(c.currentTime + startAt + dur + 0.05);
    } catch (e) { /* sound is decoration; never break the game */ }
  }

  window.WordkilnSound = {
    setMuted: function (m) { muted = !!m; },
    isMuted: function () { return muted; },
    click:  function () { tone(520, 0, 0.07, "triangle", 0.08); },
    place:  function () { tone(660, 0, 0.08, "triangle", 0.10); },
    remove: function () { tone(420, 0, 0.07, "triangle", 0.07); },
    /* Rising arpeggio: a word is forged. */
    forge:  function () { tone(523, 0, 0.12, "sine", 0.12); tone(659, 0.09, 0.12, "sine", 0.12); tone(784, 0.18, 0.22, "sine", 0.14); },
    /* Low buzz: a wrong word. */
    error:  function () { tone(160, 0, 0.18, "sawtooth", 0.06); tone(120, 0.12, 0.22, "sawtooth", 0.06); },
    hint:   function () { tone(880, 0, 0.10, "sine", 0.08); },
    tick:   function () { tone(980, 0, 0.05, "square", 0.03); },
    win:    function () { tone(523, 0, 0.15, "sine", 0.12); tone(659, 0.12, 0.15, "sine", 0.12); tone(784, 0.24, 0.15, "sine", 0.12); tone(1047, 0.36, 0.35, "sine", 0.14); },
    lose:   function () { tone(392, 0, 0.2, "sine", 0.10); tone(330, 0.18, 0.2, "sine", 0.10); tone(262, 0.36, 0.4, "sine", 0.10); }
  };
})();
