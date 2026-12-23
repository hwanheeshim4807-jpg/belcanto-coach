/* =====================================================================
   벨칸토 코치 13차 디자인 (시험판 bc-13-app 전용) — 구조를 바꾸는 곳만
   - 노래하는 화면 무대 표시(.phone.v13-stage) + 밝기 바뀔 때 0.4초 페이드 + 판정 글로우
   - 레슨 진행 단계 색(들이쉬기 연파랑 · 머물기 라벤더 · 내쉬기 코럴 · 준비/끝 샌드)
   - 오늘: 큰 숫자(n일째) · 오늘 카드 누르면 시작 · '연습 더 보기' 안 같은 항목 숨김
   - 첫 실행: 설정 3단계 뒤 앱 안내 대신 맛보기 레슨(숨 쉬기 1단계). 앱 안내는 '나 > 앱 안내'
   - 이론 상세: 그림 한 장 + 한 줄, 단계 글·근거는 '근거 보기' 접기 안
   - 큰 음 이름(76/900)
   함수는 지우지 않고 감싸기만 함. var/function만.
   ===================================================================== */
(function(){
  'use strict';
  var STAGE = { lesson:1, voice:1, sound:1, vibrato:1, resonance:1, larynx:1, vowel:1 };
  var REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var phone = document.querySelector('.phone');
  if (!phone) return;
  function el(id){ return document.getElementById(id); }

  /* ---------- 페이드 · 글로우 판 ---------- */
  var fade = document.createElement('div'); fade.className = 'v13-fade'; fade.setAttribute('aria-hidden','true');
  var glow = document.createElement('div'); glow.className = 'v13-glow'; glow.setAttribute('aria-hidden','true');
  document.body.appendChild(fade); document.body.appendChild(glow);
  function doFade(){
    if (REDUCED || !window.BC_V13_FADE) return; /* 뮤즈 2차 D6: 화면 바뀔 때 어두운 막 없앰(호출만 끊음) */
    fade.classList.remove('on'); void fade.offsetWidth; fade.classList.add('on');
  }
  var lastDark = false;
  function krOpen(){ var k = document.querySelector('.kr-scr'); if (!k) return false; var cs = getComputedStyle(k); return cs.display !== 'none' && !k.hidden && !!k.querySelector('.kr-sing'); }
  function syncStage(){
    var v = (typeof current !== 'undefined') ? current : '';
    var dark = !!STAGE[v] || krOpen();
    phone.classList.toggle('v13-stage', !!STAGE[v]);
    document.body.classList.toggle('v13-stage-on', dark);
    if (dark !== lastDark){ doFade(); lastDark = dark; }
    syncGlow();
  }
  function syncGlow(){
    var q = phone.getAttribute('data-q') || '';
    var dark = phone.classList.contains('v13-stage');
    var kq = '';
    var ks = window.BCKaraoke && BCKaraoke.state;
    if (krOpen() && ks && ks.st === 'play') kq = krQ(ks);
    else krLast = null;
    var on = dark ? q : kq;
    ['good','warn','bad','none'].forEach(function(k){ document.body.classList.toggle('v13-q-' + k, on === k); });
  }
  /* 노래방: 마디별 맞음 기록(K.hits)이 늘어난 쪽으로 글로우. 목 조임·숨 섞임(K.qual)이 있으면 그것이 먼저 */
  var krLast = null, krQv = '', krT = 0;
  function krQ(K){
    var n = 0, ok = 0, no = 0, h = K.hits || {};
    for (var k in h){ if (h[k]){ n += h[k].n || 0; ok += h[k].ok || 0; no += h[k].none || 0; } }
    var now = Date.now();
    if (krLast){
      var dn = n - krLast.n, dok = ok - krLast.ok, dno = no - krLast.no;
      if (dn > 0){ krQv = dok >= dn / 2 ? 'good' : 'warn'; krT = now; }
      else if (dno > 0 && now - krT > 1500){ krQv = 'none'; }
    }
    krLast = { n:n, ok:ok, no:no };
    if (K.qual && K.qual.t && performance.now() - K.qual.t < 1600 && (K.qual.q === 'bad' || K.qual.q === 'warn')) return K.qual.q;
    return krQv;
  }
  new MutationObserver(syncGlow).observe(phone, { attributes:true, attributeFilter:['data-q'] });
  new MutationObserver(function(){ syncStage(); }).observe(document.body, { childList:true, subtree:false, attributes:false });
  setInterval(function(){
    if (document.hidden) return;
    var sing = (typeof voicePlaying !== 'undefined' && voicePlaying && current === 'voice') || (typeof soundPlaying !== 'undefined' && soundPlaying && current === 'sound');
    if (sing !== phone.classList.contains('v13-singing')) phone.classList.toggle('v13-singing', sing);
    var d = krOpen(); if (d !== document.body.classList.contains('v13-kr')){ document.body.classList.toggle('v13-kr', d); syncStage(); } else if (d) syncGlow(); }, 300);

  var _show = window.show;
  window.show = function(name){
    var r = _show.apply(this, arguments);
    try { syncStage(); if (name === 'today') todaySync(); if (name === 'theory-detail') thSync(); } catch(e){ if (window.console) console.warn(e); }
    return r;
  };

  /* ---------- 레슨 단계 색 ---------- */
  var lessonView = el('view-lesson');
  function setPh(mode){
    if (!lessonView) return;
    var m = mode === 'in' ? 'in' : mode === 'hold' ? 'hold' : mode === 'out' ? 'out' : '';
    if (!m){ var w = (el('phaseWord') || {}).textContent || ''; m = w.indexOf('다 했') >= 0 ? 'done' : 'ready'; }
    if (lessonView.getAttribute('data-v13ph') !== m) lessonView.setAttribute('data-v13ph', m);
  }
  if (typeof window.draw === 'function'){
    var _draw = window.draw;
    window.draw = function(p, mode){ setPh(mode); return _draw.apply(this, arguments); };
  }
  setPh('');

  /* ---------- 큰 음 이름 ---------- */
  function addBig(gauge, noteId){
    var n = el(noteId); if (!n || !gauge) return;
    var panel = n.closest('.pitch-panel'); if (!panel) return;
    var big = document.createElement('div'); big.className = 'v13-note'; big.setAttribute('aria-live','off');
    var head = panel.querySelector('.pp-head');
    panel.insertBefore(big, head || panel.firstChild);
    var _set = gauge.set, _reset = gauge.reset;
    gauge.set = function(freq, targetF, targetName){
      var r = _set.apply(this, arguments);
      var t = String(targetName || '').split(' ')[0];
      if (big.textContent !== t) big.textContent = t;
      return r;
    };
    gauge.reset = function(){ var r = _reset.apply(this, arguments); big.textContent = ''; return r; };
  }
  try { if (typeof voiceGauge !== 'undefined') addBig(voiceGauge, 'voiceNoteName'); } catch(e){}
  /* 소리 내기는 원래 있는 큰 음 이름(#noteBig)을 76/900으로 씀 */

  /* ---------- 오늘 ---------- */
  function dayNum(){
    var n = 0, done = false;
    try { if (window.BCStreak) n = BCStreak.streak(); } catch(e){}
    try {
      var L = JSON.parse(localStorage.getItem('bc3_log') || '[]'), d = new Date(), k = d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate();
      for (var i = 0; i < L.length; i++){ var t = new Date(L[i].t); if (t.getFullYear() + '-' + t.getMonth() + '-' + t.getDate() === k){ done = true; break; } }
    } catch(e){}
    return done ? Math.max(1, n) : n + 1;
  }
  function todaySync(){
    var b = el('v13DayNum'); if (b) b.textContent = dayNum();
    dedupe();
  }
  function keyOf(r){ return r.getAttribute('data-go') ? 'go:' + r.getAttribute('data-go') : (r.getAttribute('data-th') ? 'th:' + r.getAttribute('data-th') : ''); }
  function dedupe(){
    var more = el('v13More'); if (!more) return;
    var seen = {};
    var rows = more.querySelectorAll('.sess-row, .focus-row, section[aria-label="이론 더 보기"] .th-card');
    for (var i = 0; i < rows.length; i++){
      var r = rows[i], k = keyOf(r);
      r.classList.remove('v13-dup');
      if (!k) continue;
      var hidden = r.style.display === 'none';
      if (seen[k] && !hidden){ r.classList.add('v13-dup'); continue; }
      if (!hidden) seen[k] = 1;
    }
    /* 고민 맞춤 줄이 모두 겹치면 그 묶음 제목도 숨김 */
    var fs = el('focusSection');
    if (fs){ var left = fs.querySelectorAll('.focus-row:not(.v13-dup)'); var vis = 0; for (var j = 0; j < left.length; j++) if (left[j].style.display !== 'none') vis++; fs.classList.toggle('v13-dup', vis === 0); }
  }
  ['todayCardBeginner','todayCardExpert'].forEach(function(id){
    var c = el(id); if (!c) return;
    c.setAttribute('role','button'); c.setAttribute('tabindex','0');
    function go(){ var b = el('ctaBtn'); if (b) b.click(); }
    c.addEventListener('click', go);
    c.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
  });
  var moreEl = el('v13More');
  if (moreEl) moreEl.addEventListener('toggle', dedupe);
  todaySync();

  /* ---------- 첫 실행: 안내 5장 대신 맛보기 레슨 ---------- */
  var doneBtn = el('mDoneBtn');
  if (doneBtn){
    doneBtn.textContent = '맛보기 레슨 시작하기';
    var tasting = false;
    doneBtn.addEventListener('click', function(){
      tasting = (typeof mSetupGo === 'undefined' || mSetupGo === 'today');
      if (tasting && typeof mCoachSeen !== 'undefined' && !mCoachSeen) window.mCoachSkipped = true;
    }, true);
    doneBtn.addEventListener('click', function(){
      if (!tasting) return; tasting = false;
      setTimeout(function(){ if (typeof startLesson === 'function'){ try { stopAll(); } catch(e){} startLesson(); } }, 80);
    });
  }

  /* ---------- 이론 상세: 그림 한 장 + 한 줄, 근거 보기 ---------- */
  var thView = el('view-theory-detail');
  var thFig = null, thX = null, thIdx = -1;
  var TH_IMG = { 1:'img/v3/drill/larynx_a.webp', 2:'img/v3/drill/larynx_b.webp', 3:'img/v3/drill/vertical_a.webp', 4:'img/v3/drill/larynx_a.webp', 5:'img/v3/drill/vowels_a.webp' };
  var TH_ALT = { 0:'숨 쉴 때 몸 속 그림', 1:'목 옆모습 그림', 2:'소리 낼 때 입과 목 그림', 3:'입을 세로로 여는 그림', 4:'후두 위치 그림', 5:'모음별 입 모양 그림' };
  function thSetup(){
    if (!thView || thFig) return;
    var sum = el('thSummary'); if (!sum) return;
    thFig = document.createElement('figure'); thFig.className = 'v13-thfig';
    sum.parentNode.insertBefore(thFig, sum);
    var why = document.createElement('details'); why.className = 'v13-why'; why.id = 'v13Why';
    var s = document.createElement('summary'); s.textContent = '근거 보기'; why.appendChild(s);
    var moveSel = ['.th-teacher-wrap', '.th-step-box', '.th-nav', '#thRefs'];
    var go = el('thGo');
    moveSel.forEach(function(q){ var n = thView.querySelector(q); if (n) why.appendChild(n); });
    if (go && go.parentNode === thView) thView.insertBefore(why, go.nextSibling); else thView.appendChild(why);
  }
  function thIndexNow(){
    var t = ((el('thTitle') || {}).textContent || '').trim();
    var cards = document.querySelectorAll('#view-theory .th-card');
    for (var i = 0; i < cards.length; i++){ var tt = cards[i].querySelector('.t'); if (tt && tt.textContent.trim() === t) return +cards[i].getAttribute('data-th'); }
    return 0;
  }
  function thSync(){
    thSetup(); if (!thFig) return;
    var i = thIndexNow();
    var why = el('v13Why'); if (why && i !== thIdx) why.open = false;
    if (i === thIdx) return; thIdx = i;
    thFig.innerHTML = '';
    if (i === 0 && window.BCFig && BCFig.XRay){
      var host = document.createElement('div'); host.className = 'xr-host xr-light'; host.setAttribute('role','img'); host.setAttribute('aria-label', TH_ALT[0]);
      thFig.appendChild(host);
      try {
        thX = new BCFig.XRay(host);
        var bgs = host.querySelectorAll('svg > rect'); for (var b = 0; b < 2 && b < bgs.length; b++) bgs[b].remove();
        if (thX.update && BCFig.bodyParams && BCFig.GOOD_ST) { try { thX.update(BCFig.bodyParams(BCFig.GOOD_ST, 'rest', 1), 1); } catch(e2){} }
      } catch(e){ thFig.innerHTML = ''; }
    } else {
      var img = document.createElement('img'); img.src = TH_IMG[i] || TH_IMG[1]; img.alt = TH_ALT[i] || ''; img.loading = 'lazy';
      thFig.appendChild(img);
    }
  }
  if (thView){
    document.addEventListener('click', function(e){ var c = e.target.closest && e.target.closest('[data-th]'); if (c) setTimeout(thSync, 0); });
  }

  syncStage();
})();
