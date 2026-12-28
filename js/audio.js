/* NO VACANCY — procedural Web Audio (soft rain, quiet 60 Hz hum, telephone bell, steel bolt, CCTV ticks)
   iOS Safari: the first touchstart / pointerdown / click calls unlock(), which creates + resumes
   the AudioContext, plays a silent buffer, and sets navigator.audioSession.type = 'playback'. */
(function () {
  'use strict';

  var ctx = null, master = null, comp = null;
  var muted = false, streamer = false, ambienceOn = false;
  var nodes = {};
  var cctvNode = null, cctvGain = null;
  var flickTimer = null;

  function now() { return ctx ? ctx.currentTime : 0; }
  function rand(a, b) { return a + Math.random() * (b - a); }

  function makeNoise(seconds, color) {
    var len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    var buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (var ch = 0; ch < 2; ch++) {
      var d = buf.getChannelData(ch);
      var last = 0;
      for (var i = 0; i < len; i++) {
        var w = Math.random() * 2 - 1;
        if (color === 'brown') { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.2; }
        else d[i] = w;
      }
    }
    return buf;
  }

  function noiseSrc(seconds, color) {
    var s = ctx.createBufferSource();
    s.buffer = makeNoise(seconds, color);
    s.loop = true;
    return s;
  }

  function init() {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      try { navigator.audioSession.type = 'playback'; } catch (e) {}
    }
    if (ctx) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { ctx = new AC(); } catch (e) { ctx = null; return; }
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -18; comp.knee.value = 16; comp.ratio.value = 5;
    comp.attack.value = 0.004; comp.release.value = 0.25;
    master = ctx.createGain();                 /* cap */
    master.gain.value = streamer ? 0.5 : 1.0;  /* STREAMER MODE: 50% cap */
    var m = ctx.createGain();                  /* mute */
    m.gain.value = muted ? 0 : 1;
    m.connect(master); master.connect(comp); comp.connect(ctx.destination);
    nodes.mute = m;
    buildAmbience();
  }

  /* Called on every user gesture until the context is actually running. */
  function unlock() {
    init();
    if (!ctx) return false;
    try { if (ctx.state !== 'running') ctx.resume(); } catch (e) {}
    try {
      var b = ctx.createBuffer(1, 1, 22050);
      var s = ctx.createBufferSource();
      s.buffer = b; s.connect(ctx.destination); s.start(0);
    } catch (e) {}
    return ctx.state === 'running';
  }

  function isRunning() { return !!ctx && ctx.state === 'running'; }

  function buildAmbience() {
    var out = nodes.mute;

    /* soft rain: brown noise, low pass */
    var rain = noiseSrc(4, 'brown');
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 820; lp.Q.value = 0.35;
    var rg = ctx.createGain(); rg.gain.value = 0;
    rain.connect(lp); lp.connect(rg); rg.connect(out);
    rain.start();
    nodes.rainGain = rg;

    /* faint rain hiss */
    var hs = noiseSrc(3, 'white');
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 0.5;
    var hg = ctx.createGain(); hg.gain.value = 0;
    hs.connect(bp); bp.connect(hg); hg.connect(out);
    hs.start();
    nodes.hissGain = hg;

    /* gentle rain swell */
    var lfo = ctx.createOscillator(); lfo.frequency.value = 0.06;
    var lg = ctx.createGain(); lg.gain.value = 0.035;
    lfo.connect(lg); lg.connect(rg.gain); lfo.start();

    /* fluorescent 60 Hz hum — barely there, low-passed so it never drones (no ear fatigue) */
    var h1 = ctx.createOscillator(); h1.type = 'sine'; h1.frequency.value = 60;
    var g1 = ctx.createGain(); g1.gain.value = 0.0018;
    var hlp = ctx.createBiquadFilter(); hlp.type = 'lowpass'; hlp.frequency.value = 180; hlp.Q.value = 0.2;
    h1.connect(hlp); hlp.connect(g1); g1.connect(out); h1.start();
    var h2 = ctx.createOscillator(); h2.type = 'triangle'; h2.frequency.value = 120;
    var g2 = ctx.createGain(); g2.gain.value = 0.0005;
    h2.connect(g2); g2.connect(out); h2.start();
    nodes.humGain = g1;

    /* low room tone — very soft */
    var d1 = ctx.createOscillator(); d1.type = 'sine'; d1.frequency.value = 42;
    var dg1 = ctx.createGain(); dg1.gain.value = 0.007;
    d1.connect(dg1); dg1.connect(out); d1.start();
    var d2 = ctx.createOscillator(); d2.type = 'sine'; d2.frequency.value = 57;
    var dg2 = ctx.createGain(); dg2.gain.value = 0.0025;
    d2.connect(dg2); dg2.connect(out); d2.start();
  }

  function startAmbience() {
    if (!ctx) return;
    ambienceOn = true;
    var t = now();
    nodes.rainGain.gain.cancelScheduledValues(t);
    nodes.rainGain.gain.setTargetAtTime(0.17, t, 1.4);
    nodes.hissGain.gain.setTargetAtTime(0.011, t, 1.4);
    scheduleFlicker();
  }

  function scheduleFlicker() {
    if (flickTimer) clearTimeout(flickTimer);
    flickTimer = setTimeout(function () {
      if (!ctx || !ambienceOn) return;
      var t = now();
      var src = ctx.createBufferSource(); src.buffer = makeNoise(0.22, 'white');
      var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 2.5;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.012, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      src.connect(f); f.connect(g); g.connect(nodes.mute);
      src.start(t); src.stop(t + 0.22);
      scheduleFlicker();
    }, rand(14000, 32000));
  }

  function setMuted(m) {
    muted = !!m;
    if (nodes.mute && ctx) nodes.mute.gain.setTargetAtTime(muted ? 0 : 1, now(), 0.03);
  }
  function setStreamer(s) {
    streamer = !!s;
    if (master && ctx) master.gain.setTargetAtTime(streamer ? 0.5 : 1.0, now(), 0.03);
  }

  function out() { return nodes.mute || ctx.destination; }

  /* ---------- one shots ---------- */

  /* old switchboard bell: double trrring */
  function ring() {
    if (!ctx) return;
    var t = now() + 0.02;
    var bursts = [0, 1.05];
    bursts.forEach(function (off) {
      var start = t + off;
      [950, 1185].forEach(function (f) {
        var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
        var am = ctx.createOscillator(); am.type = 'sine'; am.frequency.value = 17;
        var amg = ctx.createGain(); amg.gain.value = 0.045;
        var g = ctx.createGain(); g.gain.value = 0.075;
        am.connect(amg); amg.connect(g.gain);
        var env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, start);
        env.gain.exponentialRampToValueAtTime(1, start + 0.015);
        env.gain.setValueAtTime(1, start + 0.72);
        env.gain.exponentialRampToValueAtTime(0.0001, start + 0.84);
        o.connect(g); g.connect(env); env.connect(out());
        o.start(start); o.stop(start + 0.88);
        am.start(start); am.stop(start + 0.88);
      });
      /* clapper tick */
      var n = ctx.createBufferSource(); n.buffer = makeNoise(0.06, 'white');
      var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2600;
      var ng = ctx.createGain();
      ng.gain.setValueAtTime(0.03, start);
      ng.gain.exponentialRampToValueAtTime(0.0001, start + 0.05);
      n.connect(hp); hp.connect(ng); ng.connect(out());
      n.start(start); n.stop(start + 0.07);
    });
  }

  function dial() {
    if (!ctx) return;
    var t = now() + 0.02;
    [350, 440].forEach(function (f) {
      var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.035, t + 0.02);
      g.gain.setValueAtTime(0.035, t + 0.42);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(g); g.connect(out());
      o.start(t); o.stop(t + 0.52);
    });
  }

  function tick() {
    if (!ctx) return;
    var t = now() + 0.01;
    var n = ctx.createBufferSource(); n.buffer = makeNoise(0.05, 'white');
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 2200;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.05, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
    n.connect(hp); hp.connect(g); g.connect(out());
    n.start(t); n.stop(t + 0.06);
    var o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = 1350;
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.012, t);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.025);
    o.connect(og); og.connect(out());
    o.start(t); o.stop(t + 0.03);
  }

  function handset() {
    if (!ctx) return;
    var t = now() + 0.01;
    for (var k = 0; k < 2; k++) {
      var tt = t + k * 0.07;
      var n = ctx.createBufferSource(); n.buffer = makeNoise(0.05, 'white');
      var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 1.2;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.06, tt);
      g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.04);
      n.connect(bp); bp.connect(g); g.connect(out());
      n.start(tt); n.stop(tt + 0.06);
    }
  }

  function paper() {
    if (!ctx) return;
    var t = now() + 0.01;
    var n = ctx.createBufferSource(); n.buffer = makeNoise(0.4, 'white');
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 0.7;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.02, t + 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.36);
    n.connect(bp); bp.connect(g); g.connect(out());
    n.start(t); n.stop(t + 0.4);
  }

  /* steel door bolt — "thunk" */
  function bolt() {
    if (!ctx) return;
    var t = now() + 0.01;
    var o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(98, t);
    o.frequency.exponentialRampToValueAtTime(36, t + 0.32);
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(0.5, t + 0.012);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    o.connect(og); og.connect(out());
    o.start(t); o.stop(t + 0.55);

    var n = ctx.createBufferSource(); n.buffer = makeNoise(0.6, 'white');
    var lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1500, t); lp.frequency.exponentialRampToValueAtTime(300, t + 0.35);
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.34, t + 0.01);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    n.connect(lp); lp.connect(ng); ng.connect(out());
    n.start(t); n.stop(t + 0.6);

    var rn = ctx.createBufferSource(); rn.buffer = makeNoise(0.8, 'white');
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 760; bp.Q.value = 8;
    var rg = ctx.createGain();
    rg.gain.setValueAtTime(0.0001, t + 0.02);
    rg.gain.exponentialRampToValueAtTime(0.09, t + 0.045);
    rg.gain.exponentialRampToValueAtTime(0.0001, t + 0.75);
    rn.connect(bp); bp.connect(rg); rg.connect(out());
    rn.start(t); rn.stop(t + 0.8);
  }

  function chime() {
    if (!ctx) return;
    var t = now() + 0.01;
    [392, 523.25, 659.25].forEach(function (f, i) {
      var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      var g = ctx.createGain();
      var s = t + i * 0.16;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.045, s + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.55);
      o.connect(g); g.connect(out());
      o.start(s); o.stop(s + 0.58);
    });
  }

  function timebell() {
    if (!ctx) return;
    var t = now() + 0.01;
    [440, 660].forEach(function (f, i) {
      var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      var g = ctx.createGain();
      var s = t + i * 0.22;
      g.gain.setValueAtTime(0.0001, s);
      g.gain.exponentialRampToValueAtTime(0.035, s + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, s + 0.45);
      o.connect(g); g.connect(out());
      o.start(s); o.stop(s + 0.48);
    });
  }

  function warn() {
    if (!ctx) return;
    var t = now() + 0.01;
    [196, 207.7].forEach(function (f) {
      var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f;
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 640;
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.055, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      o.connect(lp); lp.connect(g); g.connect(out());
      o.start(t); o.stop(t + 0.55);
    });
  }

  function stinger() {
    if (!ctx) return;
    var t = now() + 0.01;
    var level = streamer ? 0.3 : 1.0;
    [110, 116.5, 164.8, 233.1].forEach(function (f) {
      var o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t);
      o.frequency.exponentialRampToValueAtTime(f * 0.5, t + 1.1);
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1700, t); lp.frequency.exponentialRampToValueAtTime(220, t + 1.0);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.07 * level, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.25);
      o.connect(lp); lp.connect(g); g.connect(out());
      o.start(t); o.stop(t + 1.3);
    });
    var n = ctx.createBufferSource(); n.buffer = makeNoise(1.0, 'white');
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.12 * level, t + 0.01);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    n.connect(hp); hp.connect(ng); ng.connect(out());
    n.start(t); n.stop(t + 1.0);
  }

  /* BREACH jump-cut: harsh metallic lock slam + eerie distorted chuckle-sting.
     STREAMER MODE dials it down smoothly (level 0.32, no harsh highs). */
  function breachSlam() {
    if (!ctx) return;
    var t = now() + 0.01;
    var level = streamer ? 0.32 : 1.0;

    /* 1) steel door bolt slammed shut: low thump + clang + rattle */
    var o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(160, t);
    o.frequency.exponentialRampToValueAtTime(32, t + 0.28);
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(0.55 * level, t + 0.008);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    o.connect(og); og.connect(out());
    o.start(t); o.stop(t + 0.65);

    var n = ctx.createBufferSource(); n.buffer = makeNoise(0.5, 'white');
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1900; bp.Q.value = 1.4;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, t);
    ng.gain.exponentialRampToValueAtTime(0.34 * level, t + 0.005);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
    n.connect(bp); bp.connect(ng); ng.connect(out());
    n.start(t); n.stop(t + 0.3);

    [523.25, 784, 1174.7].forEach(function (f, i) {
      var m = ctx.createOscillator(); m.type = 'square'; m.frequency.value = f * (1 + i * 0.013);
      var mg = ctx.createGain();
      mg.gain.setValueAtTime(0.0001, t);
      mg.gain.exponentialRampToValueAtTime(0.05 * level, t + 0.006);
      mg.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = streamer ? 1400 : 2600;
      m.connect(lp); lp.connect(mg); mg.connect(out());
      m.start(t); m.stop(t + 0.6);
    });

    /* 2) eerie distorted chuckle: 5 falling, wobbling formant pulses */
    var start = t + 0.34;
    for (var k = 0; k < 5; k++) {
      var s = start + k * 0.115;
      var base = 215 - k * 16;
      var c = ctx.createOscillator(); c.type = 'sawtooth';
      c.frequency.setValueAtTime(base, s);
      c.frequency.exponentialRampToValueAtTime(base * 0.72, s + 0.1);
      var wob = ctx.createOscillator(); wob.type = 'sine'; wob.frequency.value = 26 + k * 2;
      var wg = ctx.createGain(); wg.gain.value = 14;
      wob.connect(wg); wg.connect(c.frequency);
      var f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 620 + k * 70; f1.Q.value = 5;
      var f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 2400; f2.gain.value = streamer ? 4 : 10; f2.Q.value = 2;
      var cg = ctx.createGain();
      cg.gain.setValueAtTime(0.0001, s);
      cg.gain.exponentialRampToValueAtTime(0.085 * level, s + 0.018);
      cg.gain.exponentialRampToValueAtTime(0.0001, s + 0.1);
      c.connect(f1); f1.connect(f2); f2.connect(cg); cg.connect(out());
      c.start(s); c.stop(s + 0.12); wob.start(s); wob.stop(s + 0.12);
    }
  }

  /* quiet CCTV static while a camera feed is open */
  function cctvOn() {
    if (!ctx || cctvNode) return;
    var n = noiseSrc(2, 'white');
    var hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1700;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3300; bp.Q.value = 0.5;
    cctvGain = ctx.createGain(); cctvGain.gain.value = 0.0001;
    n.connect(hp); hp.connect(bp); bp.connect(cctvGain); cctvGain.connect(out());
    n.start();
    cctvGain.gain.setTargetAtTime(0.02, now(), 0.05);
    cctvNode = n;
  }
  function cctvOff() {
    if (!ctx || !cctvNode) return;
    var g = cctvGain, n = cctvNode;
    g.gain.setTargetAtTime(0.0001, now(), 0.05);
    cctvNode = null; cctvGain = null;
    setTimeout(function () { try { n.stop(); } catch (e) {} }, 400);
  }

  window.NVAudio = {
    init: init,
    unlock: unlock,
    isRunning: isRunning,
    startAmbience: startAmbience,
    setMuted: setMuted,
    setStreamer: setStreamer,
    isAvailable: function () { return !!ctx; },
    sfx: {
      ring: ring, dial: dial, tick: tick, handset: handset, paper: paper,
      bolt: bolt, chime: chime, timebell: timebell, warn: warn, stinger: stinger, breachSlam: breachSlam,
      cctvOn: cctvOn, cctvOff: cctvOff
    }
  };
})();
