/* NO VACANCY — main game logic (fixed scenario, zero RNG) */
(function () {
  'use strict';

  var D = window.GAME_DATA;
  var A = window.NVAudio;
  function $(id) { return document.getElementById(id); }

  var LS = { streamer: 'nv.streamer', sound: 'nv.sound', streak: 'nv.streak', best: 'nv.best', clears: 'nv.clears' };

  function lsGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  var S = {
    streamer: lsGet(LS.streamer) === '1',
    muted: lsGet(LS.sound) === '0',
    state: 'title',          /* title | playing | gameover | ending */
    block: 0,
    blockToken: 0,
    blockStart: 0,
    overlay: null,           /* null | cctv | floorplan | phone | warn | gameover | ending */
    cam: 'hallway',
    cctvView: 'now',
    ringing: null,
    call: null,
    selectedRoom: null,
    memo: {},
    locked: {},
    lockedAt: {},
    mistakes: 0,
    wrongRooms: [],
    sealOrder: [],
    lastWrong: null,
    fpStatus: '',
    startAt: 0,
    endedAt: 0,
    endStats: null,
    timers: [],
    incomingTimers: [],
    ringTimers: [],
    subTimer: null,
    bootTimer: null
  };

  var HOTSPOTS = ['hs-cam-hallway', 'hs-cam-parking', 'hs-cam-lobby', 'hs-cam-laundry', 'hs-floorplan', 'hs-phone'];
  var PRELOAD = [
    'desk_base', 'ending_breach',
    'cam_hallway_normal', 'cam_hallway_anomaly', 'cam_parking_normal', 'cam_parking_anomaly',
    'cam_lobby_normal', 'cam_lobby_anomaly', 'cam_laundry_normal', 'cam_laundry_anomaly',
    'evidence/ev_201', 'evidence/ev_202', 'evidence/ev_203', 'evidence/ev_205'
  ];

  /* ---------- small helpers ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function clockStr(block, sec) {
    var total = D.blockBaseMin[block] + Math.floor(Math.max(0, sec) / 60);
    if (total >= 360) total = 359;
    return pad2(Math.floor(total / 60) % 24) + ':' + pad2(total % 60);
  }
  function fmtDur(ms) {
    var s = Math.max(0, Math.round(ms / 1000));
    return pad2(Math.floor(s / 60)) + ':' + pad2(s % 60);
  }
  function canAct() { return S.state === 'playing' && !S.overlay; }

  function sync() {
    document.body.dataset.state = S.state;
    document.body.dataset.overlay = S.overlay || 'none';
    document.body.dataset.block = String(S.block);
    document.body.dataset.streamer = S.streamer ? 'on' : 'off';
    document.body.dataset.ringing = S.ringing ? '1' : '0';
    var active = (S.state === 'playing' && !S.overlay);
    HOTSPOTS.forEach(function (id) { var el = $(id); if (el) el.disabled = !active; });
  }

  function setScene(name) {
    var url = 'assets/scenes/' + name + '.webp';
    var img = $('scene');
    if (img.getAttribute('src') !== url) img.setAttribute('src', url);
    img.dataset.scene = name;
    var amb = $('ambient');
    if (amb) amb.style.backgroundImage = 'url("' + url + '")';
  }

  function updateHud() {
    $('hud-time').textContent = D.blocks[S.block] ? D.blocks[S.block].time : '01:00 AM';
    $('hud-shift').textContent = D.ui.hudShift;
  }

  /* ---------- timers ---------- */
  function pushTimer(id) { S.timers.push(id); return id; }
  function clearIncoming() {
    S.incomingTimers.forEach(function (id) { clearTimeout(id); });
    S.incomingTimers = [];
  }
  function stopRingTimers() {
    S.ringTimers.forEach(function (id) { clearTimeout(id); });
    S.ringTimers = [];
  }
  function clearAllTimers() {
    S.timers.forEach(function (id) { clearTimeout(id); });
    S.timers = [];
    clearIncoming();
    stopRingTimers();
    if (S.subTimer) { clearTimeout(S.subTimer); S.subTimer = null; }
    if (S.bootTimer) { clearTimeout(S.bootTimer); S.bootTimer = null; }
  }

  /* ---------- subtitle ---------- */
  function speak(text, ms) {
    var el = $('subtitle');
    el.textContent = text;
    el.classList.add('show');
    if (S.subTimer) clearTimeout(S.subTimer);
    S.subTimer = setTimeout(function () { hideSub(); }, ms || 3600);
  }
  function hideSub() {
    $('subtitle').classList.remove('show');
    if (S.subTimer) { clearTimeout(S.subTimer); S.subTimer = null; }
  }

  /* ---------- title / start / reset ---------- */
  function closeAllPanels() {
    ['cctvOverlay', 'floorplanOverlay', 'phoneOverlay', 'warnOverlay', 'gameoverOverlay', 'endingOverlay'].forEach(function (id) {
      var el = $(id);
      if (!el) return;
      el.classList.remove('open');
      if (id === 'warnOverlay' || id === 'gameoverOverlay' || id === 'endingOverlay') el.innerHTML = '';
    });
  }

  function resetShiftVars() {
    S.block = 0; S.blockToken++;
    S.overlay = null; S.cam = 'hallway'; S.cctvView = 'now';
    S.ringing = null; S.call = null;
    S.selectedRoom = null; S.memo = {}; S.locked = {}; S.lockedAt = {};
    S.mistakes = 0; S.wrongRooms = []; S.sealOrder = []; S.lastWrong = null; S.fpStatus = '';
    S.endStats = null; S.endedAt = 0;
  }

  function showTitle() {
    clearAllTimers();
    S.ringing = null; endCall();
    if (A) A.sfx.cctvOff();
    closeAllPanels();
    document.body.classList.remove('scare', 'scare-soft', 'boot');
    resetShiftVars();
    S.state = 'title';
    S.startAt = 0;
    hideSub();
    setScene('desk_base');
    $('fade').classList.remove('on');
    $('fadeTime').textContent = '';
    updateHud();
    sync();
  }

  function startShift() {
    if (A) {
      A.unlock();
      A.setStreamer(S.streamer);
      A.setMuted(S.muted);
    }
    clearAllTimers();
    closeAllPanels();
    if (A) A.sfx.cctvOff();
    document.body.classList.remove('scare', 'scare-soft', 'boot');
    resetShiftVars();
    S.state = 'playing';
    S.startAt = Date.now();
    S.blockStart = Date.now();
    if (A) A.startAmbience();
    setScene('desk_base');
    $('fade').classList.remove('on');
    $('fadeTime').textContent = '';
    hideSub();
    updateHud();
    sync();
    /* the yellow/orange hint glow: the first 3 seconds only */
    document.body.classList.add('boot');
    S.bootTimer = setTimeout(function () {
      document.body.classList.remove('boot');
      S.bootTimer = null;
    }, 3000);
    startBlock(0);
    pushTimer(setTimeout(function () {
      if (S.state === 'playing') speak(D.blocks[0].startLine, 5200);
    }, 650));
  }

  /* ---------- clock blocks ---------- */
  function startBlock(b) {
    S.block = b;
    S.blockToken++;
    var token = S.blockToken;
    S.blockStart = Date.now();
    if (S.call) endCall();
    if (S.ringing) { S.ringing = null; stopRingTimers(); }
    clearIncoming();
    sync();
    updateHud();
    scheduleIncoming(b, token);
    if (b < 2) {
      S.timers.push(setTimeout(function () {
        if (S.blockToken === token) advanceBlock();
      }, D.blockDur[b] * 1000));
    }
    if (S.overlay === 'cctv') renderCctv();
    if (S.overlay === 'floorplan') renderFloorplan();
    if (S.overlay === 'phone') renderPhone();
  }

  function advanceBlock() {
    if (S.state !== 'playing' || S.block >= 2) return;
    var next = S.block + 1;
    var blk = D.blocks[next];
    $('fadeTime').textContent = blk.time;
    $('fade').classList.add('on');
    if (A) A.sfx.timebell();
    pushTimer(setTimeout(function () {
      if (S.state !== 'playing') return;
      startBlock(next);
      $('fadeTime').textContent = '';
      pushTimer(setTimeout(function () { $('fade').classList.remove('on'); }, 380));
      if (S.overlay === 'warn') { /* keep warning on top */ }
      speak(blk.startLine, 5600);
    }, 1000));
  }

  /* ---------- incoming calls ---------- */
  function scheduleIncoming(blockIdx, token) {
    clearIncoming();
    D.blocks[blockIdx].incoming.forEach(function (ev) {
      var id = setTimeout(function () {
        if (S.state !== 'playing' || S.blockToken !== token || S.block !== blockIdx) return;
        if (S.locked[ev.room]) return;
        if (S.call) return;
        startRing(ev.room);
      }, ev.at * 1000);
      S.incomingTimers.push(id);
    });
  }

  function startRing(r) {
    stopRingTimers();
    S.ringing = r;
    sync();
    speak(D.ringLine(r), 4200);
    if (S.overlay === 'phone') renderPhone();
    if (A) A.sfx.ring();
    var loop = function () {
      if (S.ringing !== r || S.state !== 'playing') return;
      if (A) A.sfx.ring();
      S.ringTimers.push(setTimeout(loop, 9000));
    };
    S.ringTimers.push(setTimeout(loop, 9000));
  }
  function stopRing() {
    S.ringing = null;
    stopRingTimers();
    sync();
    if (S.overlay === 'phone') renderPhone();
  }

  /* ---------- CCTV overlay ---------- */
  function cctvStateFor(camKey, block, view) {
    var def = D.cams[camKey];
    if (view === 'now') return def.states[block];
    if (block <= 0) return def.states[0];
    return def.states[block - 1];
  }

  function openCctv(camKey) {
    if (!canAct() || !D.cams[camKey]) return;
    S.overlay = 'cctv';
    S.cam = camKey;
    S.cctvView = 'now';
    renderCctv();
    $('cctvOverlay').classList.add('open');
    if (A) { A.sfx.tick(); A.sfx.cctvOn(); }
    sync();
  }

  function setCctvView(v) {
    if (S.overlay !== 'cctv' || (v !== 'now' && v !== 'ago') || S.cctvView === v) return;
    S.cctvView = v;
    renderCctv();
    if (A) A.sfx.tick();
  }

  function renderCctv() {
    var def = D.cams[S.cam];
    if (!def) return;
    var stateName = cctvStateFor(S.cam, S.block, S.cctvView);
    var isNow = S.cctvView === 'now';
    var img = $('cctvImg');
    img.setAttribute('src', 'assets/scenes/cam_' + S.cam + '_' + stateName + '.webp');
    img.setAttribute('alt', 'Camera ' + def.num + ', ' + def.name + ', ' + (isNow ? 'live now' : 'one hour ago'));
    $('cctvCam').textContent = 'CAM ' + def.num + ' · ' + def.name;
    var curTime = D.blocks[S.block].time;
    var agoTime = S.block > 0 ? D.blocks[S.block - 1].time : '12:00 AM';
    $('cctvTime').textContent = isNow ? curTime : agoTime;
    $('cctvMode').textContent = isNow ? 'NOW' : '1H AGO';
    var bn = $('btn-now'), ba = $('btn-ago');
    bn.textContent = D.cctvUi.now; ba.textContent = D.cctvUi.ago;
    bn.classList.toggle('on', isNow); bn.setAttribute('aria-pressed', String(isNow));
    ba.classList.toggle('on', !isNow); ba.setAttribute('aria-pressed', String(!isNow));
    $('cctvCompare').textContent = 'NOW ' + curTime + '  /  1H AGO ' + agoTime;
    $('cctvHint').textContent = D.cctvUi.hint;
  }

  /* ---------- floor plan overlay ---------- */
  function openFloorplan() {
    if (!canAct()) return;
    S.overlay = 'floorplan';
    S.selectedRoom = null;
    S.fpStatus = '';
    renderFloorplan();
    $('floorplanOverlay').classList.add('open');
    if (A) A.sfx.paper();
    sync();
  }

  function selectRoom(r) {
    if (S.overlay !== 'floorplan' || !D.rooms[r]) return;
    if (S.locked[r]) {
      S.fpStatus = D.floorplanUi.sealedAgain;
      renderFloorplan();
      return;
    }
    S.selectedRoom = (S.selectedRoom === r) ? null : r;
    S.fpStatus = '';
    if (A) A.sfx.tick();
    renderFloorplan();
  }

  function toggleStamp(kind) {
    if (S.overlay !== 'floorplan' || !S.selectedRoom || S.locked[S.selectedRoom]) return;
    var r = S.selectedRoom;
    if (S.memo[r] === kind) delete S.memo[r];
    else S.memo[r] = kind;
    S.fpStatus = '';
    if (A) A.sfx.tick();
    renderFloorplan();
  }

  function roomCard(r) {
    var R = D.rooms[r];
    var L = D.floorplanUi;
    var tags = '';
    if (S.memo[r] === 'ok') tags += '<span class="rc-tag ok">OK</span>';
    if (S.memo[r] === '?') tags += '<span class="rc-tag q">?</span>';
    if (S.locked[r]) tags += '<span class="rc-tag locked">✕ LOCKED</span>';
    if (S.selectedRoom === r) tags += '<span class="rc-tag sel">SELECTED</span>';
    var cls = 'room-card' + (S.selectedRoom === r ? ' sel' : '') + (S.locked[r] ? ' locked' : '');
    var stateTxt = S.locked[r] ? 'Locked.' : (S.selectedRoom === r ? 'Selected.' : '');
    return '<button class="' + cls + '" type="button" data-room="' + r + '" aria-pressed="' + (S.selectedRoom === r) + '" ' +
      'aria-label="Room ' + r + ', ' + esc(R.name) + '. ' + esc(R.quirk) + ' ' + stateTxt + '">' +
      '<div class="rc-top"><span class="rc-num">' + r + '</span><span class="rc-tags">' + tags + '</span></div>' +
      '<div class="rc-name">' + esc(R.name) + '</div>' +
      '<div class="rc-quirk">' + esc(R.quirk) + '</div>' +
      '<div class="rc-meta"><b>' + L.labels.car + '</b>' + esc(R.car) + '</div>' +
      '<div class="rc-meta"><b>' + L.labels.party + '</b>' + esc(R.party) + ' · <b>' + L.labels.window + '</b>' + esc(R.window) + '</div>' +
      '<div class="rc-meta"><b>' + L.labels.extra + '</b>' + esc(R.extra) + '</div>' +
      '</button>';
  }

  function renderFloorplan() {
    var L = D.floorplanUi;
    var sel = S.selectedRoom;
    var R = sel ? D.rooms[sel] : null;
    var lockedSel = sel && S.locked[sel];
    var hasSel = !!sel && !lockedSel;
    var status = S.fpStatus || (sel ? (lockedSel ? L.sealedAgain : L.hintReady) : '');
    var selInfo = sel
      ? L.nowSel + ': <b>ROOM ' + sel + ' — ' + esc(R.name) + '</b>'
      : L.none + ' — ' + L.hintPick;
    var html = '';
    html += '<button class="paper-close" type="button" data-act="close" aria-label="Back to the desk">' + L.close + '</button>';
    html += '<div class="sheet-head">';
    html += '<div><div class="sheet-kicker">' + esc(L.kicker) + '</div><h2 class="sheet-title">' + esc(L.title) + '</h2></div>';
    html += '<div class="sheet-right"><div>' + esc(L.occupied) + '</div><div>' + esc(D.blocks[S.block].time) + ' · ' + esc(L.wrongSeals) + ' <b>' + S.mistakes + ' / 1</b></div></div>';
    html += '</div>';
    html += '<div class="sheet-scroll" id="sheetScroll">';
    html += '<div class="sheet-rules"><span>' + esc(L.rule) + '</span><span class="quiet">' + esc(L.rule2) + '</span></div>';
    html += '<div class="fp-map">';
    html += '<div class="fp-edge"><span>' + esc(L.lot) + '</span><span>' + esc(L.lotWindows) + '</span></div>';
    html += '<div class="fp-row">' + roomCard('201') + roomCard('202') + roomCard('203') + '</div>';
    html += '<div class="fp-corridor"><span>' + esc(L.corridor) + '</span></div>';
    html += '<div class="fp-row">' + roomCard('204') + roomCard('205') + roomCard('206') + '</div>';
    html += '<div class="fp-edge"><span>' + esc(L.alley) + '</span><span>' + esc(L.corridor ? '' : '') + '</span></div>';
    html += '</div>';
    html += '</div>';
    html += '<div class="fp-status" id="fpStatus" aria-live="polite">' + esc(status) + '</div>';
    html += '<div class="fp-bar">';
    html += '<div class="fp-sel">' + selInfo + '</div>';
    html += '<div class="fp-actions">';
    html += '<button class="fp-btn' + (sel && S.memo[sel] === 'ok' ? ' on' : '') + '" type="button" data-act="stamp-ok"' + (hasSel ? '' : ' disabled') + '>' + L.stampOk + '</button>';
    html += '<button class="fp-btn' + (sel && S.memo[sel] === '?' ? ' on' : '') + '" type="button" data-act="stamp-q"' + (hasSel ? '' : ' disabled') + '>' + L.stampQ + '</button>';
    html += '<button class="lock-btn" type="button" data-act="lock-room"' + (hasSel ? '' : ' disabled') + '>' + L.lock + '</button>';
    html += '</div></div>';
    var prevScroll = $('sheetScroll');
    var keepTop = prevScroll ? prevScroll.scrollTop : 0;
    $('floorplanSheet').innerHTML = html;
    var nextScroll = $('sheetScroll');
    if (nextScroll && keepTop) nextScroll.scrollTop = keepTop;
  }

  function lockRoom(r) {
    if (S.overlay !== 'floorplan' || !r || S.locked[r] || !D.rooms[r]) return;
    var R = D.rooms[r];
    var sec = Math.floor((Date.now() - S.blockStart) / 1000);
    var clk = clockStr(S.block, sec);

    if (R.fake) {
      S.locked[r] = true;
      S.lockedAt[r] = { block: S.block, sec: sec, clock: clk };
      S.sealOrder.push(r);
      if (S.selectedRoom === r) S.selectedRoom = null;
      S.fpStatus = R.sealedLine;
      if (A) A.sfx.bolt();
      renderFloorplan();
      sync();
      var count = Object.keys(S.locked).length;
      if (count >= D.fakes.length) {
        pushTimer(setTimeout(function () {
          if (S.state !== 'playing') return;
          if (S.overlay === 'floorplan') {
            $('floorplanOverlay').classList.remove('open');
            S.overlay = null;
            sync();
          }
          ending();
        }, 1700));
      }
      return;
    }

    /* wrong seal: a real guest */
    S.mistakes++;
    S.wrongRooms.push(r);
    S.lastWrong = r;
    S.selectedRoom = null;
    S.fpStatus = '';
    $('floorplanOverlay').classList.remove('open');
    S.overlay = null;
    if (S.mistakes < 2) {
      showWarn(r);
    } else {
      breach(r);
    }
  }

  /* ---------- warning (first wrong seal) ---------- */
  function showWarn(r) {
    var R = D.rooms[r];
    var W = D.warnUi;
    var ev = R.wrongEvidence;
    S.overlay = 'warn';
    $('warnOverlay').innerHTML = '<div class="result-card">' +
      '<div class="result-kicker">' + esc(W.kicker) + '</div>' +
      '<h2 class="result-title">' + esc(W.title) + '</h2>' +
      '<p class="result-sub">' + esc(W.sub) + '</p>' +
      '<div class="ev-row">' +
        '<figure class="ev-card"><img src="' + ev.src + '" alt="Camera evidence"><figcaption class="ev-tag">' + esc(ev.cap) + '</figcaption></figure>' +
        '<figure class="ev-paper"><span class="ev-p-num">ROOM ' + r + ' · ' + esc(R.name) + '</span><span class="ev-p-name">' + esc(R.quirk) + '</span><span class="ev-p-line">CAR: ' + esc(R.car) + '</span><span class="ev-p-line">WINDOW: ' + esc(R.window) + '</span></figure>' +
      '</div>' +
      '<p class="result-reason">' + esc(R.wrongReason) + '</p>' +
      '<div class="result-actions"><button class="ghost-btn" type="button" data-act="continue">' + esc(W.continue) + '</button></div>' +
      '</div>';
    $('warnOverlay').classList.add('open');
    if (A) A.sfx.warn();
    sync();
  }

  function continueWarn() {
    if (S.overlay !== 'warn') return;
    $('warnOverlay').classList.remove('open');
    $('warnOverlay').innerHTML = '';
    S.overlay = null;
    sync();
  }

  /* ---------- breach (second wrong seal) ---------- */
  function breach(r) {
    clearAllTimers();
    S.ringing = null; endCall();
    S.state = 'gameover';
    S.overlay = 'gameover';
    S.endedAt = Date.now();
    var R = D.rooms[r];
    var O = D.overUi;
    var ev = R.wrongEvidence;
    var sec = Math.floor((S.endedAt - S.blockStart) / 1000);
    var clk = clockStr(S.block, sec);
    var logLine = clk + ' AM — ' + R.breachLog;

    lsSet(LS.streak, '0');   /* a breach breaks the streak */

    setScene('ending_breach');
    var img = $('scene');
    img.classList.remove('enter'); void img.offsetWidth; img.classList.add('enter');

    document.body.classList.remove('scare', 'scare-soft', 'boot');
    void document.body.offsetWidth;
    document.body.classList.add(S.streamer ? 'scare-soft' : 'scare');
    if (A) A.sfx.stinger();
    S.timers.push(setTimeout(function () {
      document.body.classList.remove('scare', 'scare-soft');
    }, S.streamer ? 950 : 1600));

    $('gameoverOverlay').innerHTML = '<div class="result-card">' +
      '<div class="result-kicker">' + esc(O.kicker) + ' · ' + clk + ' AM</div>' +
      '<h2 class="result-title">' + esc(O.title) + '</h2>' +
      '<p class="result-sub">' + esc(O.sub) + '</p>' +
      '<div class="ev-row">' +
        '<figure class="ev-card"><img src="' + ev.src + '" alt="Camera evidence"><figcaption class="ev-tag">' + esc(ev.cap) + '</figcaption></figure>' +
        '<figure class="ev-paper"><span class="ev-p-num">THE DOOR YOU SEALED · ROOM ' + r + '</span><span class="ev-p-name">' + esc(R.name) + '</span><span class="ev-p-name">' + esc(R.quirk) + '</span><span class="ev-p-line">CAR: ' + esc(R.car) + '</span></figure>' +
      '</div>' +
      '<p class="result-reason">' + esc(R.wrongReason) + '</p>' +
      '<div class="night-log" id="nightLog"><span class="nl-lead">' + esc(O.logLead) + '</span>' + esc(logLine) + '</div>' +
      '<div class="result-actions">' +
        '<button class="ghost-btn" type="button" data-act="retry">' + esc(O.retry) + '</button>' +
        '<button class="text-btn" type="button" data-act="title">' + esc(O.toTitle) + '</button>' +
      '</div></div>';
    $('gameoverOverlay').classList.add('open');
    hideSub();
    sync();
  }

  /* ---------- ending (06:00 AM · ALL CLEAR) ---------- */
  function ending() {
    clearAllTimers();
    S.ringing = null; endCall();
    ['cctvOverlay', 'floorplanOverlay', 'phoneOverlay', 'warnOverlay'].forEach(function (id) {
      var el = $(id); if (el) el.classList.remove('open');
    });
    if (A) { A.sfx.cctvOff(); A.sfx.chime(); }
    S.state = 'ending';
    S.overlay = 'ending';
    S.endedAt = Date.now();
    hideSub();

    setScene('desk_base');
    var img = $('scene');
    img.classList.remove('enter'); void img.offsetWidth; img.classList.add('enter');

    var streak = (parseInt(lsGet(LS.streak) || '0', 10) || 0) + 1;
    var best = Math.max(parseInt(lsGet(LS.best) || '0', 10) || 0, streak);
    var clears = (parseInt(lsGet(LS.clears) || '0', 10) || 0) + 1;
    lsSet(LS.streak, String(streak));
    lsSet(LS.best, String(best));
    lsSet(LS.clears, String(clears));

    /* the most recently sealed impostor room writes the shareable night log line */
    var lastRoom = S.sealOrder.length ? S.sealOrder[S.sealOrder.length - 1] : D.fakes[D.fakes.length - 1];
    var clk = S.lockedAt[lastRoom] ? S.lockedAt[lastRoom].clock : clockStr(S.block, Math.floor((S.endedAt - S.blockStart) / 1000));
    var logLine = clk + ' AM — ' + D.rooms[lastRoom].log;
    var dur = fmtDur(S.endedAt - S.startAt);
    var lockedCount = Object.keys(S.locked).length;
    var E = D.endingUi;
    S.endStats = { mistakes: S.mistakes, duration: dur, locked: lockedCount, streak: streak, best: best, log: logLine };

    function stat(k, v) {
      return '<div class="end-stat"><span class="k">' + esc(k) + '</span><span class="v">' + esc(v) + '</span></div>';
    }

    $('endingOverlay').innerHTML = '<div class="result-card">' +
      '<div class="result-eyebrow">' + esc(E.eyebrow) + '</div>' +
      '<h2 class="result-title">' + esc(E.title) + '</h2>' +
      '<p class="result-sub">' + esc(E.sub) + '</p>' +
      '<div class="night-log" id="nightLog"><span class="nl-lead">' + esc(E.logLead) + '</span>' + esc(logLine) + '</div>' +
      '<div class="end-stats">' +
        stat(E.stats.mistakes, String(S.mistakes)) +
        stat(E.stats.time, dur) +
        stat(E.stats.locked, lockedCount + ' / ' + D.fakes.length) +
        stat(E.stats.best, best + ' ' + (best === 1 ? 'NIGHT' : 'NIGHTS')) +
      '</div>' +
      '<div class="result-actions">' +
        '<button class="ghost-btn" type="button" data-act="again">' + esc(E.again) + '</button>' +
        '<button class="text-btn" type="button" data-act="title">' + esc(E.toTitle) + '</button>' +
      '</div></div>';
    $('endingOverlay').classList.add('open');
    updateHud();
    sync();
  }

  /* ---------- phone overlay ---------- */
  function openPhone() {
    if (!canAct()) return;
    S.overlay = 'phone';
    renderPhone();
    $('phoneOverlay').classList.add('open');
    if (A) A.sfx.tick();
    sync();
  }

  function endCall() { S.call = null; }

  function renderPhone() {
    var P = D.phoneUi;
    var ring = S.ringing;
    var call = S.call;
    var html = '';

    html += '<div class="ph-board">';
    html += '<div class="ph-head"><span>' + esc(P.kicker) + '</span><span>' + esc(D.blocks[S.block].time) + '</span></div>';
    html += '<div class="ph-incoming' + (ring ? ' on' : '') + '" id="phIncoming">' +
      (ring ? '☎ ' + esc(P.incoming) + ' — ROOM ' + ring + ' [' + esc(P.ringing) + ']' : '&nbsp;') + '</div>';
    html += '<div class="ph-lines">';
    D.roomOrder.forEach(function (r) {
      var R = D.rooms[r];
      var cls = 'idle', st = P.idle, glyph = '○';
      if (S.locked[r]) { cls = 'locked'; st = P.locked; glyph = '✕'; }
      else if (call && call.room === r) { cls = 'incall'; st = P.onLine; glyph = '◉'; }
      else if (ring === r) { cls = 'ringing'; st = P.ringing; glyph = '●'; }
      var act = (ring === r) ? ' Press to answer.' : ((call && call.room === r) ? ' On the line.' : (S.locked[r] ? ' Sealed.' : ' Press to call.'));
      html += '<button class="line-btn ' + cls + '" type="button" data-line="' + r + '"' + (S.locked[r] ? ' disabled' : '') +
        ' aria-label="Room ' + r + ', ' + esc(R.name) + ' — ' + esc(st) + '.' + act + '">' +
        '<span class="lamp" aria-hidden="true">' + glyph + '</span>' +
        '<span class="ln-num">' + r + '</span>' +
        '<span class="ln-name">' + esc(R.name) + '</span>' +
        '<span class="ln-state">' + esc(st) + '</span></button>';
    });
    html += '</div>';
    html += '<div class="ph-tip">' + esc(P.answerHint) + '</div>';
    html += '</div>';

    html += '<div class="ph-sheet">';
    var titleTxt, stateCls, stateTxt;
    if (call) {
      titleTxt = 'LINE ' + call.room + ' — ' + D.rooms[call.room].name;
      stateCls = 'st-on'; stateTxt = P.onLine;
    } else if (ring) {
      titleTxt = 'LINE ' + ring + ' — ' + D.rooms[ring].name;
      stateCls = 'st-ring'; stateTxt = P.ringing;
    } else {
      titleTxt = P.noRoom; stateCls = 'st-idle'; stateTxt = P.idle;
    }
    html += '<div class="ph-sheet-head"><span class="ph-line-title">' + esc(titleTxt) + '</span><span class="ph-line-state ' + stateCls + '">' + esc(stateTxt) + '</span></div>';
    html += '<div class="ph-transcript" id="phTranscript" aria-live="polite">';
    if (call) {
      call.entries.forEach(function (e) {
        if (e.who === 'sys') html += '<p class="ln ln-sys">— ' + esc(e.text) + '</p>';
        else if (e.who === 'desk') html += '<p class="ln ln-desk"><span class="ln-who">' + esc(P.desk) + '</span>“' + esc(e.text) + '”</p>';
        else html += '<p class="ln ln-room"><span class="ln-who">' + call.room + '</span>“' + esc(e.text) + '”</p>';
      });
    } else if (ring) {
      html += '<p class="ln ln-welcome"><b>' + esc(P.incoming) + ' · ' + esc(P.ringing) + '</b>Room ' + ring + ' — ' + esc(D.rooms[ring].name) + ' is ringing the desk. Press the RINGING line to answer — or dial another room.</p>';
    } else {
      html += '<p class="ln ln-welcome"><b>' + esc(P.idleTitle) + '</b>' + esc(P.idleText) + '</p>';
    }
    html += '</div>';
    html += '<div class="ph-questions">';
    ['q1', 'q2'].forEach(function (q) {
      var asked = !!(call && call.asked[q]);
      var dis = (!call || asked) ? ' disabled' : '';
      html += '<button class="q-btn" type="button" data-q="' + q + '"' + dis + '>“' + esc(D.questions[q]) + '”' + (asked ? ' — ' + esc(P.asked) : '') + '</button>';
    });
    html += '</div>';
    html += '<div class="ph-actions"><button class="hangup-btn" type="button" data-act="hangup"' + (call ? '' : ' disabled') + '>' + esc(P.hangup) + '</button></div>';
    html += '</div>';

    $('phonePanel').innerHTML = html;
    var tr = $('phTranscript');
    if (tr) tr.scrollTop = tr.scrollHeight;
  }

  function pickLine(r) {
    if (S.overlay !== 'phone' || !D.rooms[r] || S.locked[r]) return;
    var wasRing = (S.ringing === r);
    if (S.call) endCall();
    if (wasRing) stopRing();
    var R = D.rooms[r];
    var entries = [];
    if (!wasRing) {
      entries.push({ who: 'sys', text: D.phoneUi.dialing + r + '…' });
      if (A) A.sfx.dial();
    }
    entries.push({ who: 'room', text: R.greet[S.block] });
    S.call = { room: r, kind: wasRing ? 'in' : 'out', asked: { q1: false, q2: false }, entries: entries };
    if (A) A.sfx.handset();
    renderPhone();
  }

  function askQ(q) {
    if (S.overlay !== 'phone' || !S.call || (q !== 'q1' && q !== 'q2')) return;
    if (S.call.asked[q]) return;
    var r = S.call.room;
    S.call.asked[q] = true;
    S.call.entries.push({ who: 'desk', text: D.questions[q] });
    S.call.entries.push({ who: 'room', text: D.rooms[r][q][S.block] });
    if (A) A.sfx.tick();
    renderPhone();
  }

  function hangup() {
    if (!S.call) return;
    endCall();
    if (A) A.sfx.handset();
    renderPhone();
  }

  /* ---------- overlay close ---------- */
  function closeOverlay() {
    if (!S.overlay || S.overlay === 'warn' || S.overlay === 'gameover' || S.overlay === 'ending') return;
    var o = S.overlay;
    if (o === 'cctv') {
      if (A) A.sfx.cctvOff();
      $('cctvOverlay').classList.remove('open');
    } else if (o === 'floorplan') {
      S.selectedRoom = null;
      S.fpStatus = '';
      $('floorplanOverlay').classList.remove('open');
    } else if (o === 'phone') {
      if (S.call) endCall();
      $('phoneOverlay').classList.remove('open');
    }
    S.overlay = null;
    sync();
  }

  /* ---------- static UI text ---------- */
  function applyUi() {
    var U = D.ui;
    $('hook').textContent = U.hook;
    $('hook2').textContent = U.hook2;
    $('btn-start').textContent = U.start;
    $('titleNotes').textContent = U.notes;
    $('rotateHint').textContent = U.rotateHint;
    $('stLbl').textContent = U.streamer;
    $('stState').textContent = S.streamer ? U.on : U.off;
    $('btn-streamer').classList.toggle('on', S.streamer);
    $('btn-streamer').setAttribute('aria-pressed', String(S.streamer));
    $('btn-sound').textContent = S.muted ? '♪ OFF' : '♪ ON';
    $('btn-sound').setAttribute('aria-pressed', String(!S.muted));
    $('hs-cam-hallway').setAttribute('aria-label', U.ariaCams.hallway);
    $('hs-cam-parking').setAttribute('aria-label', U.ariaCams.parking);
    $('hs-cam-lobby').setAttribute('aria-label', U.ariaCams.lobby);
    $('hs-cam-laundry').setAttribute('aria-label', U.ariaCams.laundry);
    $('hs-floorplan').setAttribute('aria-label', U.ariaFloorplan);
    $('hs-phone').setAttribute('aria-label', U.ariaPhone);
    $('stage').setAttribute('aria-label', U.ariaDesk);
    $('btn-now').textContent = D.cctvUi.now;
    $('btn-ago').textContent = D.cctvUi.ago;
    $('cctvHint').textContent = D.cctvUi.hint;
    $('btn-close-cctv').textContent = '✕ BACK';
    $('btn-close-phone').textContent = D.phoneUi.close;
    updateHud();
  }

  /* ---------- events ---------- */
  function bind() {
    $('btn-start').addEventListener('click', startShift);

    $('btn-streamer').addEventListener('click', function () {
      S.streamer = !S.streamer;
      lsSet(LS.streamer, S.streamer ? '1' : '0');
      if (A) A.setStreamer(S.streamer);
      sync(); applyUi();
    });
    $('btn-sound').addEventListener('click', function () {
      S.muted = !S.muted;
      lsSet(LS.sound, S.muted ? '0' : '1');
      if (A) A.setMuted(S.muted);
      applyUi();
    });

    /* hotspots */
    var cams = document.querySelectorAll('.hs-cam');
    for (var i = 0; i < cams.length; i++) {
      (function (btn) {
        btn.addEventListener('click', function () { openCctv(btn.getAttribute('data-cam')); });
      })(cams[i]);
    }
    $('hs-floorplan').addEventListener('click', openFloorplan);
    $('hs-phone').addEventListener('click', openPhone);

    $('btn-now').addEventListener('click', function () { setCctvView('now'); });
    $('btn-ago').addEventListener('click', function () { setCctvView('ago'); });

    /* click delegation: data-act first, then room card / phone line / question */
    document.addEventListener('click', function (e) {
      var t = e.target;
      if (!t || !t.closest) return;

      var actEl = t.closest('[data-act]');
      if (actEl) {
        var act = actEl.getAttribute('data-act');
        if (act === 'close') { closeOverlay(); return; }
        if (act === 'continue') { continueWarn(); return; }
        if (act === 'retry' || act === 'again') { startShift(); return; }
        if (act === 'title') { showTitle(); return; }
        if (act === 'hangup') { hangup(); return; }
        if (act === 'stamp-ok') { toggleStamp('ok'); return; }
        if (act === 'stamp-q') { toggleStamp('?'); return; }
        if (act === 'lock-room') { if (S.overlay === 'floorplan' && S.selectedRoom) lockRoom(S.selectedRoom); return; }
      }

      if (S.overlay === 'floorplan') {
        var rc = t.closest('[data-room]');
        if (rc) { selectRoom(rc.getAttribute('data-room')); return; }
      }
      if (S.overlay === 'phone') {
        var ln = t.closest('[data-line]');
        if (ln) { if (!ln.disabled) pickLine(ln.getAttribute('data-line')); return; }
        var qb = t.closest('[data-q]');
        if (qb) { if (!qb.disabled) askQ(qb.getAttribute('data-q')); return; }
      }
    });

    /* click on the dim backdrop closes the open panel */
    ['cctvOverlay', 'floorplanOverlay', 'phoneOverlay'].forEach(function (id) {
      $(id).addEventListener('click', function (e) {
        if (e.target === $(id)) closeOverlay();
      });
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeOverlay();
    });
  }

  /* iOS Safari audio unlock: first touchstart / pointerdown / click / keydown */
  function bindUnlock() {
    if (!A) return;
    function onGesture() {
      A.unlock();
      A.setStreamer(S.streamer);
      A.setMuted(S.muted);
      if (S.state === 'playing' && A.isRunning()) A.startAmbience();
      if (A.isRunning()) {
        document.removeEventListener('touchstart', onGesture, { capture: true });
        document.removeEventListener('pointerdown', onGesture, { capture: true });
        document.removeEventListener('click', onGesture, true);
        document.removeEventListener('keydown', onGesture, true);
      }
    }
    document.addEventListener('touchstart', onGesture, { capture: true, passive: true });
    document.addEventListener('pointerdown', onGesture, { capture: true, passive: true });
    document.addEventListener('click', onGesture, true);
    document.addEventListener('keydown', onGesture, true);
  }

  function preload() {
    PRELOAD.forEach(function (n) {
      var im = new Image();
      im.src = (n.indexOf('evidence/') === 0) ? 'assets/' + n + '.webp' : 'assets/scenes/' + n + '.webp';
    });
  }

  function init() {
    bind();
    bindUnlock();
    preload();
    applyUi();
    showTitle();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
