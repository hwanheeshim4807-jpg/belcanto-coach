/* bc-58: (1) 기기 뒤로가기 = 화면 안 ‹·✕와 같게  (2) 설정 탭 = 묶음 목록 → 눌러서 들어가기
   var/function만 씀. 다른 화면 파일은 건드리지 않음 */
(function(){
  if (window.BCNav) return;
  function $(id){ return document.getElementById(id); }
  function cur(){ return typeof current !== 'undefined' ? current : ''; }

  /* ---------- (2) 설정: 긴 묶음은 줄 하나로 접고, 누르면 그 묶음만 보임 ---------- */
  var ME = { built:false, open:'' };
  function meBuild(){
    var v = $('view-me'); if (!v || ME.built) return;
    var secs = [].filter.call(v.children, function(s){ return s.tagName === 'SECTION' && s.classList.contains('me-block') && (s.id === 'bsxAdv' || s.classList.contains('bc-set-group') || s.querySelector('.me-parts') || s.querySelector('.lv-row')); });
    if (secs.length < 2) return;
    ME.built = true;
    var list = document.createElement('div'); list.id = 'bcmeList'; list.className = 'bcme-list';
    secs.forEach(function(s, i){
      var lb = s.querySelector('.label'), name = lb ? lb.textContent.trim() : '설정', key = 'g' + i;
      s.classList.add('bcme-sec'); s.setAttribute('data-bcme', key);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'bcme-row press'; b.setAttribute('data-bcme', key);
      b.innerHTML = '<span></span><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      b.firstChild.textContent = name;
      b.addEventListener('click', function(){ meOpen(key); });
      list.appendChild(b);
    });
    v.insertBefore(list, secs[0]);
    var back = document.createElement('button'); back.type = 'button'; back.id = 'bcmeBack'; back.className = 'back-btn bcme-back';
    back.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>설정</span>';
    back.addEventListener('click', meClose);
    v.insertBefore(back, v.firstChild);
    v.classList.add('bcme');
  }
  function meOpen(key){
    var v = $('view-me'); if (!v) return; ME.open = key;
    [].forEach.call(v.querySelectorAll('.bcme-sec'), function(s){ s.classList.toggle('bcme-cur', s.getAttribute('data-bcme') === key); });
    v.classList.add('bcme-open'); window.scrollTo(0, 0);
    try { if (window.BCFit) BCFit.check(); } catch(e){}
  }
  function meClose(){
    var v = $('view-me'); if (!v) return; ME.open = '';
    v.classList.remove('bcme-open');
    [].forEach.call(v.querySelectorAll('.bcme-cur'), function(s){ s.classList.remove('bcme-cur'); });
    window.scrollTo(0, 0);
    try { if (window.BCFit) BCFit.check(); } catch(e){}
  }

  /* ---------- (4) bc-59(사용자): 피드백 보내기 — 설정 맨 위 큰 단추 + 노래 탭 위 작은 단추. 주소는 기존 bcFeedbackUrl() 그대로 ---------- */
  var FB_IC = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 5.5h16v11H9.5L5 20v-3.5H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.8h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function fbOpen(){ try { var u = (typeof bcFeedbackUrl === 'function') ? bcFeedbackUrl() : ''; if (u) window.open(u, '_blank', 'noopener'); } catch(e){} }
  function fbBuild(){
    try {
      if (typeof bcFeedbackUrl !== 'function' || !bcFeedbackUrl()) return;
      var v = $('view-me');
      if (v && !$('bcFbBig')){
        var b = document.createElement('button'); b.type = 'button'; b.id = 'bcFbBig'; b.className = 'bcfb-big press';
        b.innerHTML = '<span class="ic">' + FB_IC + '</span><span class="tx"><b>피드백 보내기</b><i>불편한 점·아이디어를 알려 주세요</i></span><svg class="go" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        b.addEventListener('click', fbOpen);
        var h = v.querySelector('h1'); if (h && h.parentNode === v) v.insertBefore(b, h.nextSibling); else v.insertBefore(b, v.firstChild);
      }
      var hd = document.querySelector('#view-today .v13t-head');
      if (window.BC_FB_MINI && hd && !$('bcFbMini')){ /* 1차 리뷰 A21: 오늘 화면의 피드백 알약은 뺌 */
        var m = document.createElement('button'); m.type = 'button'; m.id = 'bcFbMini'; m.className = 'bcfb-mini press'; m.setAttribute('aria-label', '피드백 보내기');
        m.innerHTML = FB_IC + '<span>피드백</span>'; m.addEventListener('click', fbOpen); hd.appendChild(m);
      }
    } catch(e){}
  }
  setTimeout(fbBuild, 600); setInterval(function(){ if (!document.hidden) fbBuild(); }, 3000);

  /* ---------- (1) 기기 뒤로가기 ---------- */
  function sheetOn(){ var s = $('sheet'); return !!(s && s.classList.contains('on')); }
  function deep(){
    try {
      /* bc-67: 사용법 안내 · 턱 '설명' · 숨 쉬기 질문과 결과 · 노래방 더보기 · 설치 안내 · 앱 안내 · 내 연습 정보가 열려 있으면 그것부터 닫음 */
      var ly = window.BCClose13 && BCClose13.layer && BCClose13.layer(); if (ly) return ly;
      if (sheetOn()) return function(){ var d = $('sheetDim'); if (d) d.click(); else if (typeof window.closeSheet === 'function') closeSheet(); };
      var ts = document.querySelector('.v13t-sheet.on');
      if (ts) return function(){ var d = document.querySelector('.v13t-dim.on') || document.querySelector('.v13t-dim'); if (d) d.click(); };
      if (window.BCPrep && BCPrep.isOpen && BCPrep.isOpen()) return function(){ BCPrep.close(); };
      if (cur() === 'onboard' && window.BCOnboard13 && BCOnboard13.back && BCOnboard13.back(false)) return function(){ BCOnboard13.back(true); }; // bc-68: 첫 화면에서 폰 뒤로 = 앞 단계
      if (cur() === 'me' && ME.open) return meClose;
      if (cur() === 'done' && window.bcLessonTab === 'practice') return function(){ if (typeof window.show === 'function') window.show('practice'); }; // bc-68: 연습에서 연 숨 쉬기의 완료 화면에서 뒤로 = 연습
      if (window.BCClose13 && BCClose13.want && BCClose13.want()) return function(){ BCClose13.go(); };
    } catch(e){}
    return null;
  }
  var armed = false, skip = 0;
  function poll(){
    try {
      /* 1차 리뷰 A20: 설정은 bc-56의 긴 목록 그대로(묶음 2x2 호출 끊음) */
      if (window.BC_ME_GROUPS){ if (cur() === 'me') meBuild(); else if (ME.open) meClose(); }
      var d = !!deep();
      if (d && !armed){ armed = true; history.pushState({ bcDeep:1 }, ''); }
      else if (!d && armed){ armed = false; skip++; history.back(); }
    } catch(e){}
  }
  window.addEventListener('popstate', function(){
    if (skip > 0){ skip--; return; }
    if (!armed) return;
    armed = false;
    var f = deep(); if (f){ try { f(); } catch(e){} }
    setTimeout(poll, 30);
  });
  setInterval(function(){ if (!document.hidden) poll(); }, 250);
  /* ---------- (3) bc-59(사용자): 마이크는 앱을 열 때 한 번 묻고, 받은 스트림을 앱 전체가 그대로 씀 ----------
     BCMic.start()로 받고 바로 BCMic.stop() → v3wire가 스트림을 살려 둠(MIC.warm). 화면마다 다시 묻지 않음.
     브라우저가 터치를 요구하면 첫 터치 때 다시 시도. 거부되면 한 줄 띠만('마이크가 꺼져 있어요 · 다시 켜기') */
  var MF = { tried:0, ok:false, busy:false, gesture:false, band:null };
  function mfBand(on, keep){
    if (!on){ if (MF.band) MF.band.classList.remove('on'); return; }
    if (!MF.band){ var b = document.createElement('button'); b.type = 'button'; b.className = 'bcmic-toast bcmic-off'; b.textContent = '마이크가 꺼져 있어요 · 다시 켜기';
      b.addEventListener('click', function(){ mfBand(false); mfAsk(true); }); document.body.appendChild(b); MF.band = b; }
    MF.band.classList.add('on');
    clearTimeout(MF.bandT); if (keep) return; /* 3차 리뷰 E9: 마이크 없이 부르는 동안은 띠를 계속 둠 */ MF.bandT = setTimeout(function(){ mfBand(false); }, 8000);
  }
  function mfAsk(byUser){
    var M = window.BCMic;
    if (!M || !M.start || MF.busy) return;
    if (M.on || M.pending || (M.warm && M.warm.stream && M.warm.stream.active)){ MF.ok = true; return; }
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    MF.busy = true; MF.tried++; MF.quiet = true;
    try { var G = window.BCMicGate; if (G && G.autoSheet && !G._bcq){ var _as = G.autoSheet; G._bcq = 1; G.autoSheet = function(){ if (MF.quiet) return; return _as.apply(this, arguments); }; } } catch(e0){}
    var p; try { if (byUser) M.userAsk = true; p = M.start(); M.userAsk = false; } catch(e){ M.userAsk = false; MF.busy = false; return; } /* 3차 리뷰 E5 */
    var n0 = M.nst; /* bc-68: 묻는 사이 다른 화면이 마이크를 켰는지(MIC.start 횟수) */
    Promise.resolve(p).then(function(ok){
      MF.busy = false; setTimeout(function(){ MF.quiet = false; }, 400);
      if (ok){ MF.ok = true; mfBand(false);
        /* 그 사이 다른 화면이 마이크를 쓰기 시작했으면(듣는 곳이 있으면) 끄지 않음 */
        try { if (M.on && M.nst === n0 && !(M.cbs && M.cbs.length)) M.stop(); /* bc-68: 소리 내기처럼 콜백 없이 쓰는 곳도 있어 횟수로 봄 */ } catch(e1){}
      } else if (byUser || MF.gesture) mfBand(true);
    }, function(){ MF.busy = false; MF.quiet = false; if (byUser || MF.gesture) mfBand(true); });
  }
  /* 1차 리뷰 A7: 마이크 거부 안내는 한 줄만 — 아래에서 올라오는 안내 창(여러 겹)은 띄우지 않고 띠로 대신 */
  setTimeout(function(){ try {
    if (typeof window.openSheet === 'function' && !window.openSheet._bcm){ var _os = window.openSheet;
      window.openSheet = function(t){ if (typeof t === 'string' && !(typeof current !== 'undefined' && current === 'song') && (t.indexOf('마이크가 꺼져') >= 0 || t.indexOf('마이크를 켜') >= 0 || t.indexOf('마이크 허락') >= 0)){ return; } return _os.apply(this, arguments); };
      window.openSheet._bcm = 1; }
    var G = window.BCMicGate; if (G && !G._bcA){ G._bcA = 1; G.autoSheet = function(){}; G._bcq = 1; }
  } catch(e){} }, 700);
  function mfFirstTouch(){ MF.gesture = true; document.removeEventListener('pointerdown', mfFirstTouch, true); document.removeEventListener('touchend', mfFirstTouch, true); document.removeEventListener('click', mfFirstTouch, true);
    if (!MF.ok) setTimeout(function(){ mfAsk(false); }, 0); }
  document.addEventListener('pointerdown', mfFirstTouch, true); document.addEventListener('touchend', mfFirstTouch, true); document.addEventListener('click', mfFirstTouch, true);
  setTimeout(function(){ if (document.hidden) return;
    try { navigator.permissions.query({ name:'microphone' }).then(function(q){ if (q.state === 'denied') mfBand(true); else mfAsk(false); }, function(){ mfAsk(false); }); } catch(e){ mfAsk(false); }
  }, 900);
  /* bc-59: 다른 앱에 갔다 돌아오면(스트림이 끝났으면) 조용히 한 번만 다시 받음 */
  document.addEventListener('visibilitychange', function(){ if (document.hidden) return; var was = MF.ok; MF.ok = false; if (was) setTimeout(function(){ if (!document.hidden) mfAsk(false); }, 500); });
  /* bc-59(사용자): 소리 내기 건반 — 화면을 열 때·연습이나 시작 음을 바꿀 때 지금 음이 가운데 오게 */
  function pianoCenter(){ try { if (typeof current !== 'undefined' && current === 'sound' && typeof srScrollPiano === 'function') srScrollPiano(); } catch(e){} }
  document.addEventListener('click', function(e){ var t = e.target; if (t && t.closest && t.closest('#view-sound .pattern-btn, #view-sound .transpose-btn, .tab, .prow, .sess-row, .focus-row')){ setTimeout(pianoCenter, 200); setTimeout(pianoCenter, 700); } }, true);
  setInterval(function(){ if (document.hidden) return; var c = (typeof current !== 'undefined') ? current : ''; if (c === 'sound' && pianoCenter._c !== 'sound') setTimeout(pianoCenter, 250); pianoCenter._c = c; }, 400);
  /* 2차 리뷰 C2: 건반 — 끌기는 넘기기만(소리 없음), 8px보다 적게 움직인 누름만 음. 놓으면 가까운 옥타브(도)에 멈춤.
     원래 건반 누름(pointerdown)은 먼저 붙잡아 두었다가, 누름으로 확인되면 그대로 다시 보냄 */
  var PD = null, PNO = 0, PL = null;
  function pkFire(el, type, P){ try { var ev = new PointerEvent(type, { bubbles:true, cancelable:true, pointerId:P.id, pointerType:P.pt, button:0, buttons:type === 'pointerdown' ? 1 : 0, clientX:P.x, clientY:P.y, isPrimary:true }); ev._bcPass = 1; if (type === 'pointerdown') window._bcKeyTapT = Date.now(); /* 3차 리뷰 E11: 건반을 눌러 음을 고를 때는 건반을 옮기지 않음 */ el.dispatchEvent(ev); } catch(e){} }
  function pkOctSnap(w, from, dir){ try { if (!w || w.scrollWidth <= w.clientWidth + 2) return; var ks = w.querySelectorAll('.pkey.bc-oct'), best = null, bd = 1e9, i, d, max = w.scrollWidth - w.clientWidth, pts = dir ? [0, max] : [];
      for (i = 0; i < ks.length; i++) pts.push(Math.min(max, ks[i].offsetLeft));
      for (i = 0; i < pts.length; i++){ var l = pts[i]; if (dir && ((dir > 0 && l <= from + 2) || (dir < 0 && l >= from - 2))) continue; /* 끈 방향의 다음 옥타브 */ d = Math.abs(l - w.scrollLeft); if (d < bd){ bd = d; best = l; } }
      if (best != null && bd > 1){ PNO = Date.now() + 1600; if (w.scrollTo) w.scrollTo({ left:best, behavior:'smooth' }); else w.scrollLeft = best; } } catch(e){} }
  document.addEventListener('pointerdown', function(e){ try { if (e._bcPass) return; if (e.button !== undefined && e.button > 0) return;
      var k = e.target && e.target.closest ? e.target.closest('#pianoKeys .pkey') : null; if (!k) return; var w = document.getElementById('pianoWrap'); if (!w) return;
      e.stopPropagation(); if (PD && PD.tm) clearTimeout(PD.tm);
      var P = { id:e.pointerId, pt:e.pointerType || 'mouse', x:e.clientX, y:e.clientY, k:k, w:w, l:w.scrollLeft, st:'wait', tm:0 }; PD = P;
      P.tm = setTimeout(function(){ if (PD !== P || P.st !== 'wait') return; P.st = 'hold'; pkFire(k, 'pointerdown', P); }, 150); } catch(er){} }, true);
  document.addEventListener('pointermove', function(e){ try { var P = PD; if (!P || e.pointerId !== P.id) return; var dx = e.clientX - P.x;
      if (P.st !== 'drag' && Math.abs(dx) >= 8){ clearTimeout(P.tm); if (P.st === 'hold') pkFire(P.k, 'pointerup', P); P.st = 'drag'; if (P.pt === 'mouse') P.w.style.scrollSnapType = 'none'; }
      if (P.st === 'drag' && P.pt === 'mouse') P.w.scrollLeft = P.l - dx; } catch(er){} }, true);
  function pkUp(e){ if (e && e._bcPass) return; /* bc-65: 우리가 보낸 뗌은 그대로 지나감 */ try { var P = PD; if (!P || (e && e.pointerId !== P.id)) return; PD = null; clearTimeout(P.tm); if (P.pt !== 'mouse' && (P.st === 'drag' || (e && e.type === 'pointercancel'))) PL = { l:P.l, t:Date.now() }; /* 3차 리뷰 E11: 손가락으로 끈 때만 기억(탭은 아님) */
      if (P.st === 'wait' && e && e.type === 'pointerup'){ e.stopPropagation(); /* bc-65: 진짜 뗌은 여기서 멈추고, 0.18초 뒤의 뗌만 건반에 */ pkFire(P.k, 'pointerdown', P); setTimeout(function(){ pkFire(P.k, 'pointerup', P); }, 180); }
      else if (P.st === 'drag'){ if (P.pt === 'mouse'){ var w0 = P.w; setTimeout(function(){ if (!PD) w0.style.scrollSnapType = ''; }, 1700); var mv = P.w.scrollLeft - P.l; pkOctSnap(P.w, P.l, Math.abs(mv) > 40 ? (mv > 0 ? 1 : -1) : 0); } } } catch(er){} }
  document.addEventListener('pointerup', pkUp, true); document.addEventListener('pointercancel', pkUp, true);
  /* 손가락으로 넘긴 뒤에도 멈추면 가까운 옥타브에 */
  (function(){ var tm = 0; document.addEventListener('scroll', function(e){ try { var w = e.target; if (!w || w.id !== 'pianoWrap') return; clearTimeout(tm); if (Date.now() < PNO || (PD && PD.st === 'drag' && PD.pt === 'mouse')) return;
      tm = setTimeout(function(){ if (PD) return; if (Date.now() < PNO) return; if (!PL || Date.now() - PL.t >= 4000) return; /* 3차 리뷰 E11: 손가락으로 끈 뒤에만 옥타브에 멈춤 — 탭·자동 이동에는 안 함 */ var mv = w.scrollLeft - PL.l; if (Math.abs(mv) > 40) pkOctSnap(w, PL.l, mv > 0 ? 1 : -1); else pkOctSnap(w); PL = null; }, 160); } catch(er){} }, true); })();
  /* 1차 리뷰 A17: 옥타브(도)에서 멈추게 표시 + 부르는 동안 지금 음 건반이 보이는 칸 밖이면 가운데로 따라감 */
  function pianoOct(){ try { var ks = document.querySelectorAll('#pianoKeys .pkey:not(.black)'); if (!ks.length || ks[0]._bco) return; ks[0]._bco = 1;
      for (var i = 0; i < ks.length; i++){ var l = ks[i].querySelector('.klabel'); if (l && /^도/.test(l.textContent || '')) ks[i].classList.add('bc-oct'); } } catch(e){} }
  setInterval(function(){ if (document.hidden) return; try { if (typeof current === 'undefined' || current !== 'sound') return; pianoOct();
      var w = document.getElementById('pianoWrap'), k = w && w.querySelector('.pkey.now'); if (!w || !k || w.scrollWidth <= w.clientWidth + 2) return;
      var a = k.offsetLeft, b = a + k.offsetWidth; if (a >= w.scrollLeft + 4 && b <= w.scrollLeft + w.clientWidth - 4) return;
      var to = Math.max(0, Math.min(w.scrollWidth - w.clientWidth, a + k.offsetWidth / 2 - w.clientWidth / 2));
      PNO = Date.now() + 900; if (w.scrollTo) w.scrollTo({ left:to, behavior:'smooth' }); else w.scrollLeft = to; } catch(e){} }, 300);
  /* ---------- bc-59(사용자): 부르기 전 카운트다운 — 크게 3·2·1(연습 박에 맞춤), 첫 음 미리 듣기, 끝나면 '부르세요' → 그때 시작(판정도 그 뒤부터) ---------- */
  var CNT = { on:false, tm:0, el:null, tok:0 };
  function cntEl(){ if (!CNT.el){ var d = document.createElement('div'); d.id = 'bcCount'; d.className = 'bc-count'; d.setAttribute('aria-live', 'assertive'); d.innerHTML = '<b></b>'; document.body.appendChild(d); CNT.el = d; } return CNT.el; }
  function cntHide(){ CNT.on = false; CNT.tok++; clearTimeout(CNT.tm); if (CNT.el) CNT.el.classList.remove('on'); }
  function cntRun(o, done){
    cntHide(); o = o || {}; var tok = ++CNT.tok, beat = Math.max(0.45, Math.min(1.5, o.beat || 0.8)), n = 3, el = cntEl(), b = el.firstChild;
    function alive(){ try { return tok === CNT.tok && (!o.alive || o.alive()); } catch(e){ return false; } }
    function wait(fn){ /* 안내 목소리가 끝난 뒤에 시작(겹치지 않게) */
      var t0 = Date.now(); (function w(){ if (!alive()){ cntHide(); return; } var sp = false; try { sp = !!(window.BCTTS && BCTTS.speaking && BCTTS.speaking()) || !!(window.speechSynthesis && speechSynthesis.speaking); } catch(e){}
        if (document.hidden || (sp && Date.now() - t0 < 8000)){ CNT.tm = setTimeout(w, 150); return; } fn(); })(); }
    CNT.on = true;
    wait(function(){
      el.classList.add('on');
      if (o.midi != null) try { if (typeof ensureCtx === 'function') ensureCtx(); BCSound.piano.note(o.midi, { dur:beat * 2.6, vel:0.7 }); } catch(e){}
      (function step(){ if (!alive()){ cntHide(); return; }
        if (document.hidden){ n = 3; b.className = ''; b.textContent = ''; CNT.tm = setTimeout(step, 300); return; } /* bc-68: 세는 중에 앱을 가리면 기다렸다가, 돌아오면 3부터 다시(숨은 채 마이크가 켜지고 녹음되던 것) */
        if (n > 0){ b.textContent = String(n); b.className = ''; void b.offsetWidth; b.className = 'tick'; n--; CNT.tm = setTimeout(step, beat * 1000); return; }
        b.textContent = o.go || '부르세요'; b.className = 'go'; CNT.on = false;
        CNT.tm = setTimeout(function(){ if (tok === CNT.tok && CNT.el) CNT.el.classList.remove('on'); }, 600);
        try { done(); } catch(e2){ if (window.console) console.warn(e2); } })();
    });
  }
  window.BCCount = { run:cntRun, cancel:cntHide, on:function(){ return CNT.on; } };
  /* 큰 단추로 바로 부르기 시작하는 화면: 시작 전에 카운트다운(이미 하는 중이면 그대로 멈춤) */
  function cntBusy(k){ try {
      if (k === 'voice') return typeof voicePhase !== 'undefined' && (voicePhase === 'singing' || voicePhase === 'ready' || voicePhase === 'review');
      if (k === 'song') return (typeof songPlaying !== 'undefined' && songPlaying) || !!(window.BCKaraoke && BCKaraoke.state && (BCKaraoke.state.st === 'play' || BCKaraoke.state.st === 'load'));
      if (typeof drillState !== 'undefined' && drillState[k]) return !!drillState[k].running || !!(window.BCDrills && BCDrills.DS && BCDrills.DS[k] && BCDrills.DS[k].run);
    } catch(e){} return false; }
  /* 1차 리뷰 A3: 부르면서 확인하기의 미리보기 단추도 3·2·1 뒤에 */
  setTimeout(function(){ try { if (typeof window.startVoice !== 'function' || window.startVoice._bcc) return; var _sv = window.startVoice;
      window.startVoice = function(issue){ var self = this, args = arguments; if (!issue) return _sv.apply(self, args); if (CNT.on){ cntHide(); return; }
        cntRun({ beat:0.7, go:'들어 보세요', alive:function(){ return typeof current !== 'undefined' && current === 'voice'; } }, function(){ _sv.apply(self, args); }); };
      window.startVoice._bcc = 1; } catch(e){} }, 1300);
  function cntMidi(k){ try { if (k === 'voice' || k === 'vibrato'){ var m0 = null; try { var vg = (typeof voiceGuess === 'function') ? voiceGuess(null) : null, VV = (typeof VOICES !== 'undefined' && VOICES && vg) ? VOICES[vg] : null; m0 = (VV && VV.def) || (/sop|mezzo|alto/.test(String(vg)) ? 69 : 57); } catch(e0){ m0 = 57; } return (m0 != null && isFinite(m0)) ? m0 : null; } if ((k === 'resonance' || k === 'larynx' || k === 'vowel') && window.BCDrills && BCDrills.rootOf) return BCDrills.rootOf(k); } catch(e){} return null; }
  function cntWrap(k){ try { if (typeof CTA === 'undefined' || !CTA[k] || CTA[k]._bcc) return; var c = CTA[k], act = c.act; c._bcc = 1;
      c.act = function(){ var self = this, args = arguments;
        if (CNT.on){ cntHide(); return; }
        if (cntBusy(k)) return act.apply(self, args);
        cntRun({ midi:cntMidi(k), beat:0.8, alive:function(){ return typeof current !== 'undefined' && current === k; } }, function(){ act.apply(self, args); }); };
    } catch(e){} }
  setTimeout(function(){ var ks = ['voice', 'vibrato', 'resonance', 'larynx', 'vowel']; /* 1차 리뷰 A2: 노래는 곡을 고른 뒤에 시작(여기서 세지 않음) */ for (var i = 0; i < ks.length; i++) cntWrap(ks[i]); }, 1200);
  if (typeof window.stopAll === 'function'){ var _saC = window.stopAll; window.stopAll = function(){ cntHide(); return _saC.apply(this, arguments); }; }
  window.BCNav = { micBand: mfBand, mic: MF, micAsk: mfAsk, fbOpen: fbOpen, deep: function(){ return !!deep(); }, armed: function(){ return armed; }, meOpen: meOpen, meClose: meClose, me: ME };
})();
