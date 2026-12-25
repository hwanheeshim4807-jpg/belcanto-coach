/* =====================================================================
   벨칸토 코치 13차 시험판 — '오늘' 화면 3차 피드백(fb3)
   - 뮤즈 목업대로: 큰 '오늘' + 파트 선생님 · 오늘 3단계 진행 막대 · '다음 할 일' 카드 · '시작' · '연습 더 보기'
   - 카드와 단추 사이: 이번 주 7일 점 + 'N일 연속'(BCStreak · bc3_log). 처음 쓰는 사람은 한 줄 안내
   - 3단계를 다 하면 카드가 '오늘 끝!' + 금색 연속 일수 + '내일은 ○○'
   - '연습 더 보기'는 아래 시트(줄 목록만). 목 상태는 '시작'을 누를 때 하루 한 번 묻는 작은 시트로 옮김
   - 오늘 세션 순서·완료 판단은 v3final.js(BCToday·BCDay)와 같은 기록(bc3_log · bc3_warm · bc3_neck)을 그대로 씀. 새 저장 키 없음
   함수는 지우지 않고 감싸기만. var/function만.
   ===================================================================== */
(function(){
  'use strict';
  var view = document.getElementById('view-today');
  var phone = document.querySelector('.phone');
  var ctaBar = document.getElementById('ctaBar');
  var ctaB = document.getElementById('ctaBtn');
  if (!view || !phone || !ctaBar || !ctaB) return;
  function el(id){ return document.getElementById(id); }
  function lsGet(k, d){ try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch(e){ return d; } }
  function dk(d){ d = d || new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function logs(){ var L = lsGet('bc3_log', []); return (L && L.length) ? L : []; }
  function logDays(){ var L = logs(), o = {}; for (var i = 0; i < L.length; i++){ if (L[i] && typeof L[i].t === 'number') o[dk(new Date(L[i].t))] = 1; } return o; }
  function loggedToday(k){ var L = logs(), d = dk(); for (var i = L.length - 1; i >= 0; i--){ var x = L[i]; if (x && x.k === k && dk(new Date(x.t)) === d) return true; } return false; }
  function rowOn(r){ return !!r && r.style.display !== 'none'; }
  function DAYf(n){ try { return !!(window.BCDay && BCDay[n] && BCDay[n]()); } catch(e){ return false; } }
  function T(){ return window.BCToday || {}; }
  function goView(v){ return function(){ try { stopAll(); } catch(e){} show(v); }; }

  /* ---------- 오늘 3단계: 풀기 → 레슨(숨 쉬기) → 노래(노래 연습 줄이 있으면) / 소리 내기 ---------- */
  var STEP = {
    find:   { t:'내 파트 찾기', d:function(){ return '편한 음 두 개, 1분'; }, done:function(){ return !DAYf('unknown'); }, go:function(){ if (T().rfStart) T().rfStart(); } },
    warm:   { t:'노래 전 준비', d:function(){ return '다섯 가지, 2분'; }, done:function(){ return T().warmDone ? !!T().warmDone() : false; }, go:function(){ if (T().goWarm) T().goWarm(); else goView('neck')(); } },
    lesson: { t:'숨 쉬기', d:function(){ return '“스—” 4·3·8, 세 번'; }, log:'breath', go:function(){ window._bcLessonGo = Date.now(); if (typeof startLesson === 'function') startLesson(); } },
    sound:  { t:'소리 내기', d:function(){ return DAYf('light') ? '낮은 음으로 짧게' : '한 음 길게, 음계 한 번'; }, log:'sound', go:goView('sound') },
    song:   { t:'노래 연습', d:function(){ return '내 파트로 한 곡'; }, log:'song', go:goView('song') }
  };
  function plan(){
    var a = [];
    if (DAYf('unknown')) a.push('find');
    a.push('warm', 'lesson', rowOn(el('sessSongRow')) ? 'song' : 'sound');
    return a.slice(0, 3);
  }
  function isDone(k){ var s = STEP[k]; return s.done ? s.done() : loggedToday(s.log); }
  function state(){
    var p = plan(), done = [], n = 0, next = -1;
    for (var i = 0; i < p.length; i++){ var d = isDone(p[i]); done.push(d); if (d) n++; else if (next < 0) next = i; }
    return { plan:p, done:done, n:n, next:next };
  }

  /* ---------- 화면 만들기 ---------- */
  var h1 = view.querySelector('h1');
  var wrap = document.createElement('div'); wrap.className = 'v13t'; wrap.id = 'v13t';
  wrap.innerHTML =
    '<div class="v13t-head"></div>' +
    '<div class="v13t-prog" role="img" aria-label=""><i></i><i></i><i></i><b>0/3</b></div>' +
    '<section class="v13t-card" id="v13tCard" role="button" tabindex="0" aria-label="">' +
      '<p class="v13t-k">다음 할 일</p>' +
      '<h2 class="v13t-t"></h2>' +
      '<p class="v13t-big" aria-hidden="true"><b></b><span>일 연속</span></p>' +
      '<p class="v13t-d"></p>' +
    '</section>' +
    '<section class="v13t-week" aria-label="연습 달력">' +
      '<p class="v13t-streak"><b>0</b><span>일 연속</span></p>' +
      '<ol class="v13t-dots"></ol>' +
      '<p class="v13t-first">하루 3단계, 5분이면 돼요</p>' +
      '<ol class="v13t-steps" aria-hidden="true"></ol>' +
    '</section>';
  view.insertBefore(wrap, view.firstChild);
  var head = wrap.querySelector('.v13t-head');
  if (h1){ h1.textContent = '오늘'; head.appendChild(h1); }
  var chr = document.createElement('img'); chr.className = 'v13t-char'; chr.alt = ''; chr.setAttribute('aria-hidden', 'true'); chr.decoding = 'async';
  head.appendChild(chr);
  var prog = wrap.querySelector('.v13t-prog'), segs = prog.querySelectorAll('i'), progN = prog.querySelector('b');
  var card = el('v13tCard'), cK = card.querySelector('.v13t-k'), cT = card.querySelector('.v13t-t'), cBig = card.querySelector('.v13t-big b'), cD = card.querySelector('.v13t-d');
  var week = wrap.querySelector('.v13t-week'), wStreak = week.querySelector('.v13t-streak b'), wDots = week.querySelector('.v13t-dots'), wSteps = week.querySelector('.v13t-steps');
  var DOW = ['월','화','수','목','금','토','일'];
  for (var di = 0; di < 7; di++){ var li = document.createElement('li'); li.innerHTML = '<i></i>' + DOW[di]; wDots.appendChild(li); }

  /* '연습 더 보기' 단추: '시작' 바로 밑(주 단추 묶음 안) */
  var moreBtn = document.createElement('button'); moreBtn.type = 'button'; moreBtn.id = 'v13tMoreBtn'; moreBtn.className = 'press press-dark'; moreBtn.textContent = '연습 더 보기';
  moreBtn.setAttribute('aria-haspopup', 'dialog');
  ctaBar.appendChild(moreBtn);

  /* ---------- 시트 ---------- */
  var dim = document.createElement('div'); dim.className = 'v13t-dim'; dim.setAttribute('aria-hidden', 'true');
  function mkSheet(id, label){ var s = document.createElement('div'); s.className = 'v13t-sheet'; s.id = id; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true'); s.setAttribute('aria-label', label);
    s.innerHTML = '<div class="v13t-grab" aria-hidden="true"></div>'; return s; }
  var moreSheet = mkSheet('v13tMoreSheet', '연습 더 보기');
  var mt = document.createElement('h2'); mt.className = 'v13t-sh-t'; mt.textContent = '연습 더 보기'; moreSheet.appendChild(mt);
  var neckSheet = mkSheet('v13tNeckSheet', '오늘 목 상태');
  phone.appendChild(dim); phone.appendChild(moreSheet); phone.appendChild(neckSheet);
  /* 예전 '연습 더 보기' 접기(세션·고민 맞춤 줄)를 통째로 시트로 옮김 — 펼친 채로, 제목 줄·설명·수준·이론은 CSS로 숨김 */
  var more = el('v13More');
  if (more){ more.open = true; moreSheet.appendChild(more);
    var sm = more.querySelector('summary'); if (sm){ sm.setAttribute('tabindex', '-1'); sm.addEventListener('click', function(e){ e.preventDefault(); }); } }
  /* 목 상태: 시작 누를 때 묻는 작은 시트로 */
  var neck = document.querySelector('#v13More .neck') || view.querySelector('.neck');
  if (neck) neckSheet.appendChild(neck);

  var openSh = null, lastFocus = null, pendingStart = false;
  function openSheetV(s){
    closeSheets(true);
    lastFocus = document.activeElement;
    if (s === moreSheet) markRows();
    s.classList.add('on'); dim.classList.add('on'); openSh = s;
    if (s === moreSheet) capRows();
    setTimeout(function(){ var f = s.querySelector('.neck-btn, .sess-row:not([style*="none"]), .focus-row'); if (f && f.focus) try { f.focus({ preventScroll:true }); } catch(e){ f.focus(); } }, 60);
  }
  function closeSheets(quiet){
    if (!openSh) return;
    openSh.classList.remove('on'); dim.classList.remove('on'); openSh = null;
    if (!quiet){ pendingStart = false; if (lastFocus && lastFocus.focus && document.body.contains(lastFocus)) try { lastFocus.focus({ preventScroll:true }); } catch(e){} }
  }
  dim.addEventListener('click', function(){ closeSheets(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && openSh) closeSheets(); });
  moreBtn.addEventListener('click', function(){ try { if (typeof buzz === 'function') buzz(); } catch(e){} openSheetV(moreSheet); });
  /* 줄을 누르면 시트를 닫고 원래 줄 동작(화면 이동)은 그대로 */
  moreSheet.addEventListener('click', function(e){ var r = e.target.closest && e.target.closest('.sess-row, .focus-row'); if (r){ pendingStart = false; closeSheets(true); } }, true);

  /* 오늘 끝낸 줄 표시(네이비 원 + 흰 체크) · 고민 맞춤 줄 화살표 — 줄 안에 작은 표시를 더함(.press::after는 누름 효과라 못 씀) */
  var OK_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 12.5l4 4 8-9"/></svg>';
  var CHEV_SVG = '<svg class="v13t-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  function decorate(){
    var rows = moreSheet.querySelectorAll('.sess-row'), i;
    for (i = 0; i < rows.length; i++) if (!rows[i].querySelector('.v13t-ok-mark')){ var m = document.createElement('span'); m.className = 'v13t-ok-mark'; m.innerHTML = OK_SVG; m.setAttribute('aria-hidden', 'true'); rows[i].appendChild(m); }
    var fr = moreSheet.querySelectorAll('.focus-row');
    for (i = 0; i < fr.length; i++) if (!fr[i].querySelector('.v13t-chev')) fr[i].insertAdjacentHTML('beforeend', CHEV_SVG);
  }
  /* 줄은 8개까지만(넘치면 고민 맞춤 줄 뒤쪽부터 숨김 — 연습 탭에 다 있음) */
  function capRows(){
    var all = moreSheet.querySelectorAll('.sess-row:not(.th-card), .focus-row'), n = 0, i;
    for (i = 0; i < all.length; i++) all[i].classList.remove('v13t-cap');
    /* 12-13 총괄: 고민 맞춤 레슨(.focus-row)은 늘 다 보임 — 8줄 제한은 그 밖의 줄에만 */
    for (i = 0; i < all.length; i++){ var r = all[i]; if (r.offsetParent === null || r.classList.contains('focus-row')) continue; n++; if (n > 8) r.classList.add('v13t-cap'); }
  }
  function markRows(){
    decorate();
    var M = [['#sessFindRow', function(){ return !DAYf('unknown'); }], ['#sessWarmRow', STEP.warm.done],
      ['.sess-row[data-go="lesson"]', function(){ return loggedToday('breath'); }], ['.sess-row[data-go="sound"]', function(){ return loggedToday('sound'); }],
      ['.sess-row[data-go="voice"]', function(){ return loggedToday('voice'); }], ['#sessSongRow', function(){ return loggedToday('song'); }]];
    for (var i = 0; i < M.length; i++){ var r = moreSheet.querySelector(M[i][0]); if (r){ var ok = !!M[i][1](); r.classList.toggle('v13t-ok', ok); var t = r.querySelector('.t'); if (t) r.setAttribute('aria-label', t.textContent + (ok ? ', 오늘 함' : '')); } }
  }

  /* ---------- 그리기 ---------- */
  function teacherSrc(){ try { if (window.BCChar && BCChar.who && !window.BC_TODAY_OLDFACE) return 'img/char/' + BCChar.who() + '_face.webp'; } catch(e0){} /* bc-60(사용자): 오늘 오른쪽 위는 확정 캐릭터 얼굴 */ var t = el('lessonTeacher') || el('songTeacher'); return t ? t.getAttribute('src') : 'img/v3/9329512eb9.webp'; }
  function streakN(){ try { return window.BCStreak ? BCStreak.streak() : 0; } catch(e){ return 0; } }
  function label(){ var s = state(); return s.next < 0 ? '한 번 더 하기' : '시작'; }
  /* bc-67: 단계가 새로 늘었을 때만 막대 칸 → 달력 오늘 불꽃 → 큰 불꽃이 차례로(1초 안). 움직임은 css/bc-67-day.css의 .bc67-new가 맡음.
     다시 그리면(render) 표시를 지워 바로 끝 모습이 됨. 오늘 화면에서 보여 준 값만 기억 */
  var SHOWN = null, GREW = null;
  function grew(s){
    var on = typeof current !== 'undefined' && current === 'today' && !document.hidden, k = dk();
    GREW = null; if (!on) return;
    var lit = !!logDays()[k], all = s.next < 0, was = SHOWN;
    SHOWN = { day:k, n:s.n, lit:lit, all:all, plan:s.plan.join() };
    if (was && was.day === k && was.plan === SHOWN.plan && (s.n > was.n || (lit && !was.lit))) GREW = { from:was.n, lit:lit && !was.lit, all:all && !was.all };
  }
  function render(){
    var s = state(), total = s.plan.length, all = s.next < 0, n = streakN();
    grew(s);
    for (var i = 0; i < segs.length; i++){ segs[i].classList.toggle('on', i < s.n); segs[i].classList.toggle('bc67-new', !!GREW && i >= GREW.from && i < s.n); }
    progN.textContent = s.n + '/' + total;
    prog.setAttribute('aria-label', '오늘 ' + total + '단계 중 ' + s.n + '단계 끝');
    card.classList.toggle('done', all);
    if (all){
      cT.textContent = '오늘 끝!';
      cBig.textContent = Math.max(1, n);
      cD.textContent = '내일은 ‘' + STEP[s.plan[0]].t + '’부터';
      card.setAttribute('aria-label', '오늘 끝. ' + Math.max(1, n) + '일 연속. ' + cD.textContent + '. 누르면 한 번 더 해요');
    } else {
      var st = STEP[s.plan[s.next]];
      cK.textContent = '다음 할 일';
      cT.textContent = st.t;
      cD.textContent = st.d();
      card.setAttribute('aria-label', '다음 할 일 ' + st.t + '. ' + cD.textContent + '. 누르면 시작해요');
    }
    /* 이번 주 */
    var days = logDays(), any = false; for (var k in days){ if (days[k]){ any = true; break; } }
    week.classList.toggle('first', !any);
    if (!any) stepIcons(s.plan);
    week.classList.toggle('alldone', all);
    wStreak.textContent = n;
    var now = new Date(), mon = new Date(now.getFullYear(), now.getMonth(), now.getDate()), lis = wDots.children, todayK = dk(now);
    mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
    var cnt = 0;
    for (var j = 0; j < 7; j++){
      var d = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + j), key = dk(d), on = !!days[key];
      if (on) cnt++;
      lis[j].classList.toggle('on', on);
      lis[j].classList.toggle('today', key === todayK);
      lis[j].classList.toggle('later', d > now && key !== todayK);
      lis[j].setAttribute('aria-label', DOW[j] + '요일 ' + (on ? '연습함' : '안 함') + (key === todayK ? ', 오늘' : ''));
    }
    week.setAttribute('aria-label', '이번 주 ' + cnt + '일 연습, ' + n + '일 연속');
    calRender(s, n, all, days);
    var src = teacherSrc(); if ((window.BCChar || window.BC_TODAY_OLDFACE) && chr.getAttribute('src') !== src) chr.setAttribute('src', src); /* bc-67: 캐릭터 파일이 아직이면 옛 사진 대신 비워 둠 */
    if (!window.BCChar){ setTimeout(function(){ if (!window.BCChar) return; var s2 = teacherSrc(); if (chr.getAttribute('src') !== s2) chr.setAttribute('src', s2); }, 400); } /* bc-60: 캐릭터 파일이 늦게 읽혀도 확정 얼굴로 */
    syncLabel();
  }
  var ROWSEL = { find:'#sessFindRow', warm:'#sessWarmRow', lesson:'.sess-row[data-go="lesson"]', sound:'.sess-row[data-go="sound"]', song:'#sessSongRow' };
  var lastSteps = '';
  function stepIcons(p){
    var key = p.join(','); if (key === lastSteps) return; lastSteps = key;
    var h = '';
    for (var i = 0; i < p.length; i++){
      var r = document.querySelector(ROWSEL[p[i]]), ic = r && r.querySelector('.ic svg');
      if (i) h += '<li class="arr"><i></i></li>';
      h += '<li>' + (ic ? ic.outerHTML : '') + '</li>';
    }
    wSteps.innerHTML = h;
  }
  var labelBusy = false;
  function syncLabel(){
    if (typeof current === 'undefined' || current !== 'today' || labelBusy) return;
    var want = label();
    if (ctaB.textContent !== want){ labelBusy = true; ctaB.textContent = want; labelBusy = false; }
    if (ctaB.classList.contains('weak')) ctaB.classList.remove('weak');
  }
  /* 다른 코드(v3final todayLabel 등)가 큰 단추 글을 바꿔도 오늘 화면에서는 '시작' */
  if (window.MutationObserver) new MutationObserver(function(){ if (!labelBusy) syncLabel(); }).observe(ctaB, { childList:true, characterData:true, subtree:true });

  /* ---------- 시작: 목 상태(하루 한 번) → 다음 단계 ---------- */
  function neckToday(){ var M = lsGet('bc3_neck', {}); return !!(M && M[dk()]); }
  function goNext(){
    var s = state();
    if (s.next < 0){ if (typeof startLesson === 'function') startLesson(); return; }
    STEP[s.plan[s.next]].go();
  }
  function start(){
    /* bc-59(사용자): 시작을 누르면 목 상태를 묻지 않고 바로 연습 시작(묻는 창 호출만 끊음) */
    if (window.BC_NECK_ASK && state().next >= 0 && !neckToday() && neck){ pendingStart = true; openSheetV(neckSheet); return; }
    goNext();
  }
  if (typeof CTA !== 'undefined' && CTA.today){
    var _todayAct = CTA.today.act;
    CTA.today.act = function(){ try { start(); } catch(e){ if (_todayAct) return _todayAct.apply(this, arguments); } };
  }
  if (neck){
    var nb = neck.querySelectorAll('.neck-btn');
    for (var q = 0; q < nb.length; q++) nb[q].addEventListener('click', function(){
      var go = pendingStart; pendingStart = false;
      setTimeout(function(){ closeSheets(true); render(); if (go && typeof current !== 'undefined' && current === 'today') goNext(); }, 160);
    });
  }
  function cardGo(){ ctaB.click(); }
  card.addEventListener('click', cardGo);
  card.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); cardGo(); } });

  /* ---------- 화면 바뀔 때 ---------- */
  /* 최종리뷰 12-13(레슨 선생 2): 오늘에서 들어간 연습 = 오늘 흐름.
     - 그 흐름에서 ✕ → 오늘(v13close.js가 BCTodayV13.flow()를 봄)
     - 흐름 중 오늘 단계를 다 끝내면 큰 단추 = '오늘 끝! 오늘로 가기' → 오늘 화면에서 '오늘 끝!'·불꽃
     - 탭 화면(오늘·연습·이론·나)으로 가면 흐름 끝. 새 저장 키 없음 */
  var FLOW = { on:false, all0:false, fin:false }, FLOW_TAB = { today:1, practice:1, theory:1, me:1, onboard:1 }, FIN_T = '오늘 끝! 오늘로 가기';
  var FIN_SKIP = { today:1, lesson:1, done:1 };
  function flowCheck(){
    if (!FLOW.on || FLOW.all0 || FLOW.fin) return;
    var cv = typeof current !== 'undefined' ? current : '';
    if (FLOW_TAB[cv]) return;
    try { if (state().next < 0){ FLOW.fin = true; finLabel(); } } catch(e){}
  }
  function finOn(){ var cv = typeof current !== 'undefined' ? current : ''; return FLOW.on && FLOW.fin && !FIN_SKIP[cv] && !FLOW_TAB[cv]; }
  var finBusy = false;
  function finLabel(){ if (!finOn() || finBusy) return; if (ctaB.textContent !== FIN_T){ finBusy = true; ctaB.textContent = FIN_T; finBusy = false; } if (ctaB.classList.contains('weak')) ctaB.classList.remove('weak'); }
  if (window.MutationObserver) new MutationObserver(function(){ if (!finBusy) finLabel(); }).observe(ctaB, { childList:true, characterData:true, subtree:true });
  ctaB.addEventListener('click', function(e){
    if (!finOn()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try { if (typeof buzz === 'function') buzz(); } catch(x){}
    try { stopAll(); } catch(x){}
    show('today');
  }, true);
  setInterval(function(){ if (!document.hidden) flowCheck(); }, 500);

  var _show = window.show;
  window.show = function(name){
    var prevV = typeof current !== 'undefined' ? current : '';
    var r = _show.apply(this, arguments);
    try {
      if (FLOW_TAB[name]){ FLOW.on = false; FLOW.fin = false; }
      else if (prevV === 'today'){ FLOW.on = true; FLOW.fin = false; FLOW.all0 = state().next < 0; }
      if (FLOW.on && FLOW.fin) finLabel();
    } catch(e){}
    try {
      var on = name === 'today';
      document.body.classList.toggle('v13t-on', on);
      if (name === 'done') doneNext();
      if (on) render(); else { pendingStart = false; closeSheets(true); }
    } catch(e){ if (window.console) console.warn(e); }
    return r;
  };
  /* 기록이 바뀌면(다른 탭·연습 끝) 오늘 화면을 새로 */
  window.addEventListener('storage', function(e){ if (!e.key || e.key === 'bc3_log' || e.key === 'bc3_warm' || e.key === 'bc3_neck') { if (typeof current !== 'undefined' && current === 'today') render(); } });
  document.addEventListener('visibilitychange', function(){ if (!document.hidden && typeof current !== 'undefined' && current === 'today') render(); });
  if (typeof window.setLevel === 'function'){ var _sl = window.setLevel; window.setLevel = function(){ var r = _sl.apply(this, arguments); try { render(); } catch(e){} return r; }; }
  if (typeof window.setPart === 'function'){ var _sp = window.setPart; window.setPart = function(){ var r = _sp.apply(this, arguments); try { render(); } catch(e){} return r; }; }

  /* ---------- fb12(12-13 사용자): 'N일 연속' 주간 점 → 이번 달 달력 + 불꽃 연속 기록 ----------
     - 기록은 bc3_log(logDays)와 BCStreak만 씀. 새 저장 키 없음
     - 연습한 날 = 작은 불꽃(코랄→금색), 이어진 날은 옅은 코랄 띠로 연결, 오늘 = 네이비 테두리, 안 온 날 = 흐리게
     - 기록 있는 날만 누를 수 있음 → 그날 한 연습을 작은 시트로
     - 예전 주간 점(.v13t-streak/.v13t-dots/.v13t-first/.v13t-steps)은 그대로 두고 CSS로만 숨김 */
  var FL_D = 'M12 1.5c1.2 4.6 6.8 7.6 6.8 15.3A6.8 6.8 0 0 1 5.2 16.8c0-3.1 1.5-5.2 3.1-6.7.1 2.2 1.1 3.6 2.4 3.9C9.6 9.4 10.4 5 12 1.5z';
  var FL_IN = 'M12 14.2c.9 2.6 3.7 3.8 3.7 7.1a3.7 3.7 0 0 1-7.4 0c0-1.9 1.2-3 2-3.8.3 1.1.9 1.7 1.6 1.8-.4-1.9-.3-3.6.1-5.1z';
  function flameSvg(fill){ return '<svg viewBox="0 0 24 26" aria-hidden="true"><path d="' + FL_D + '" fill="' + fill + '"/><path d="' + FL_IN + '" fill="#fff" fill-opacity=".5"/></svg>'; }
  var KIND = { warm:'노래 전 준비', breath:'숨 쉬기', lesson:'숨 쉬기', sound:'소리 내기', voice:'부르면서 확인하기', song:'노래 연습', vibrato:'비브라토', larynx:'후두 안정', resonance:'높은 음에서 턱 열기' };
  var MDOW = ['월','화','수','목','금','토','일'];
  var calDefs = '<svg class="v13t-defs" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="v13tFg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#FF8369"/><stop offset="1" stop-color="#E4B45E"/></linearGradient>' +
    '<linearGradient id="v13tFgGold" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#E4B45E"/><stop offset="1" stop-color="#F6D98E"/></linearGradient>' +
    '<linearGradient id="v13tFgGrey" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#B0B8C1"/><stop offset="1" stop-color="#D1D6DB"/></linearGradient></defs></svg>';
  week.insertAdjacentHTML('afterbegin', calDefs +
    '<div class="v13t-fire"><span class="v13t-flame" aria-hidden="true">' + flameSvg('url(#v13tFg)') + '</span>' +
      '<div class="v13t-fire-tx"><p class="v13t-fire-h"></p><p class="v13t-fire-s"></p></div></div>' +
    '<div class="v13t-cal">' +
      '<div class="v13t-cal-hd"><h3 class="v13t-cal-m"></h3>' +
        '<button type="button" class="v13t-cal-nav" data-d="-1" aria-label="지난달">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
        '<button type="button" class="v13t-cal-nav" data-d="1" aria-label="다음 달">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>' +
      '<div class="v13t-cal-dow" aria-hidden="true"><span>' + MDOW.join('</span><span>') + '</span></div>' +
      '<div class="v13t-cal-grid" role="grid"></div>' +
    '</div>');
  var fire = week.querySelector('.v13t-fire'), flame = fire.querySelector('.v13t-flame'), fireH = fire.querySelector('.v13t-fire-h'), fireS = fire.querySelector('.v13t-fire-s');
  var calM = week.querySelector('.v13t-cal-m'), calGrid = week.querySelector('.v13t-cal-grid'), calNav = week.querySelectorAll('.v13t-cal-nav');
  var calOff = 0, calAll = null, calDays = {};
  var daySheet = mkSheet('v13tDaySheet', '그날 한 연습');
  daySheet.insertAdjacentHTML('beforeend', '<h2 class="v13t-sh-t"></h2><ul class="v13t-day-list"></ul>');
  phone.appendChild(daySheet);
  function logsOn(key){ var L = logs(), o = {}, order = []; for (var i = 0; i < L.length; i++){ var x = L[i]; if (!x || typeof x.t !== 'number' || dk(new Date(x.t)) !== key) continue; var nm = KIND[x.k] || '연습'; if (!o[nm]){ o[nm] = 0; order.push(nm); } o[nm]++; } return { o:o, order:order }; }
  function openDay(key){
    var p = key.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]), r = logsOn(key);
    if (!r.order.length) return;
    daySheet.querySelector('.v13t-sh-t').textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + MDOW[(d.getDay() + 6) % 7] + ')';
    var h = '';
    for (var i = 0; i < r.order.length; i++){ var nm = r.order[i]; h += '<li><span class="v13t-day-ic" aria-hidden="true">' + flameSvg('url(#v13tFg)') + '</span><span class="v13t-day-t">' + nm + '</span>' + (r.o[nm] > 1 ? '<span class="v13t-day-n">' + r.o[nm] + '번</span>' : '') + '</li>'; }
    daySheet.querySelector('.v13t-day-list').innerHTML = h;
    openSheetV(daySheet);
  }
  function calRender(s, n, all, days){
    calDays = days || logDays();
    var now = new Date(), todayK = dk(now), didToday = !!calDays[todayK];
    /* 머리줄: 불꽃 + 문구 */
    flame.classList.toggle('grey', n === 0);
    flame.classList.toggle('gold', n >= 7);
    var path = flame.querySelector('path'); path.setAttribute('fill', n === 0 ? 'url(#v13tFgGrey)' : (n >= 7 ? 'url(#v13tFgGold)' : 'url(#v13tFg)'));
    if (n === 0){ fireH.innerHTML = '오늘 시작해 볼까요?'; fireS.textContent = '하루 3단계, 5분이면 돼요'; }
    else if (!didToday){ fireH.innerHTML = '<b>' + n + '</b>일 연속 연습했어요!'; fireS.textContent = '오늘 하면 ' + (n + 1) + '일!'; }
    else if (n === 1){ fireH.innerHTML = '<b>1</b>일째, 좋은 출발!'; fireS.textContent = all ? '내일 하면 2일!' : '오늘 3단계까지 해 봐요'; }
    else { fireH.innerHTML = '<b>' + n + '</b>일 연속 연습했어요!'; fireS.textContent = all ? '내일 하면 ' + (n + 1) + '일!' : '오늘 3단계까지 해 봐요'; }
    fire.setAttribute('aria-label', fireH.textContent + '. ' + fireS.textContent);
    /* 3단계를 다 끝낸 순간 불꽃이 한 번 커짐 */
    flame.classList.remove('pop'); /* bc-67: 큰 불꽃은 오늘 첫 기록이 생겼거나 3단계를 다 끝냈을 때만 */
    if (GREW && (GREW.lit || GREW.all)){ void flame.offsetWidth; flame.classList.add('pop'); setTimeout(function(){ flame.classList.remove('pop'); }, 1200); }
    calAll = all;
    /* 달력 */
    var base = new Date(now.getFullYear(), now.getMonth() + calOff, 1), y = base.getFullYear(), m = base.getMonth();
    calM.textContent = (y !== now.getFullYear() ? y + '년 ' : '') + (m + 1) + '월';
    var first = earliest(), minOff = first ? Math.min(0, (first.getFullYear() - now.getFullYear()) * 12 + first.getMonth() - now.getMonth()) : 0;
    calNav[0].disabled = calOff <= Math.max(minOff, -24); calNav[1].disabled = calOff >= 0;
    var lead = (base.getDay() + 6) % 7, dimN = new Date(y, m + 1, 0).getDate(), rows = Math.ceil((lead + dimN) / 7), h = '', cnt = 0;
    week.style.setProperty('--cal-rows', rows);
    for (var b = 0; b < lead; b++) h += '<span class="v13t-c v13t-c-x"></span>';
    for (var dd = 1; dd <= dimN; dd++){
      var d = new Date(y, m, dd), key = dk(d), on = !!calDays[key], col = (lead + dd - 1) % 7;
      var pv = new Date(y, m, dd - 1), nx = new Date(y, m, dd + 1);
      var l = on && col > 0 && !!calDays[dk(pv)], r = on && col < 6 && !!calDays[dk(nx)];
      var later = d > now && key !== todayK, isT = key === todayK;
      var cls = 'v13t-c' + (on ? ' on' : '') + (l ? ' l' : '') + (r ? ' r' : '') + (isT ? ' today' : '') + (isT && GREW && GREW.lit ? ' bc67-new' : '') + (later ? ' later' : '');
      var lab = (m + 1) + '월 ' + dd + '일' + (isT ? ', 오늘' : '') + (on ? ', 연습함' : '');
      if (on){ cnt++; h += '<button type="button" class="' + cls + '" data-k="' + key + '" aria-label="' + lab + '"><i class="v13t-c-band" aria-hidden="true"></i>' + flameSvg('url(#v13tFg)') + '<span>' + dd + '</span></button>'; }
      else h += '<span class="' + cls + '" aria-label="' + lab + '"><span>' + dd + '</span></span>';
    }
    if (calGrid._h !== h){ calGrid._h = h; calGrid.innerHTML = h; }/* bc-67: 그대로면 다시 그리지 않음 */
    calGrid.setAttribute('aria-label', (m + 1) + '월 달력, ' + cnt + '일 연습');
  }
  function earliest(){ var L = logs(), t = 0; for (var i = 0; i < L.length; i++){ var x = L[i]; if (x && typeof x.t === 'number' && (!t || x.t < t)) t = x.t; } return t ? new Date(t) : null; }
  for (var cn = 0; cn < calNav.length; cn++) calNav[cn].addEventListener('click', function(){ var d = +this.getAttribute('data-d'); calOff = Math.min(0, calOff + d); try { if (typeof buzz === 'function') buzz(); } catch(e){} render(); });
  /* bc-67 2차: 보이는 크기는 그대로 두고 눌리는 넓이만 — 누른 곳에서 가장 가까운 '연습한 날'이 44×44 안이면 그날을 엶(작은 폰은 칸 높이가 17px) */
  function dayAt(e){
    var t = e.target, b = t && t.closest ? t.closest('button.v13t-c') : null; if (!e.clientX && !e.clientY) return b; /* 키보드 */
    if (t && t.closest && t.closest('.v13t-cal-nav')) return null;
    var L = calGrid.querySelectorAll('button.v13t-c'), best = b, bd = b ? -1 : 1e9;
    if (!b) for (var i = 0; i < L.length; i++){ var r = L[i].getBoundingClientRect(), dx = Math.abs(e.clientX - (r.left + r.right) / 2), dy = Math.abs(e.clientY - (r.top + r.bottom) / 2);
      if (dx <= Math.max(22, r.width / 2) && dy <= Math.max(22, r.height / 2) && dx * dx + dy * dy < bd){ bd = dx * dx + dy * dy; best = L[i]; } }
    return best;
  }
  calGrid.parentNode.addEventListener('click', function(e){ var b = dayAt(e); if (!b) return; try { if (typeof buzz === 'function') buzz(); } catch(er){} openDay(b.getAttribute('data-k')); });

  var onToday = typeof current !== 'undefined' && current === 'today';
  document.body.classList.toggle('v13t-on', onToday);
  render();
  /* bc-67 2차(평가 12·17): 소리 내기가 끝난 뒤 — 판정·기록은 js/v3wire.js 그대로 두고 결과만 봄.
     · 소리가 하나도 안 들렸으면 그 기록을 거둠(단계 완료·달력·연속 일수에 안 들어가고, 큰 단추는 '다시 부르기' 그대로)
     · 맞은 음이 3개 이하(그리고 절반이 안 됨)면 작은 글로 무엇부터 할지 알려 줌 */
  if (typeof window.finishSound === 'function'){
    var _fs = window.finishSound;
    window.finishSound = function(){
      var n0 = logs().length, r = _fs.apply(this, arguments);
      try {
        var L = logs(), x = L[L.length - 1], d = x && x.d, i, heard = false;
        if (!x || x.k !== 'sound' || !d || Date.now() - x.t > 3000 || (L.length === n0 && n0 < 5000 /* bc-68: v3wire LOG_MAX와 같게 */)) return r;
        if (d.res){ var hn = 0; for (i = 0; i < d.res.length; i++) if (d.res[i] != null) hn++; heard = hn >= 2; /* 한 음만 잡힌 것은 잡음일 수 있어 부른 것으로 안 침 */ } else heard = !(d.none != null && d.none >= d.n);
        if (!heard){ L.pop(); localStorage.setItem('bc3_log', JSON.stringify(L)); if (window.BCWire && BCWire.renderMe) BCWire.renderMe(); }
        else if (d.pat === 'long' && !d.ok && window.srLongEnd && srLongEnd.short && /흔들렸어요/.test(el('toneStatus').textContent)){ /* 음은 맞았는데 4초를 못 채운 것 — '흔들렸어요'는 사실과 다름 */
          el('toneStatus').textContent = '음은 맞았어요'; el('toneFix').textContent = '조금 더 길게 이어 봐요'; }
        else if (d.pat !== 'long' && d.ok <= 3 && d.ok * 2 < d.n){ var fx = el('toneFix'); if (fx) fx.textContent = '‘한 음 길게’로 한 음부터 맞춰 봐요'; }
      } catch(e){ if (window.console) console.warn(e); }
      return r;
    };
  }
  /* bc-67 2차: 숨 쉬기 완료 화면의 '다음 레슨' = 오늘 카드가 가리키는 실제 다음 할 일(다 끝냈으면 내일 첫 할 일) */
  function doneNext(){ var e = el('doneNext'); if (!e) return; var s = state(); e.textContent = s.next < 0 ? '내일 ' + STEP[s.plan[0]].t : STEP[s.plan[s.next]].t; }
  window.BCTodayV13 = { flow:function(){ return !!FLOW.on; }, render:render, state:state, plan:plan, openMore:function(){ openSheetV(moreSheet); }, openNeck:function(){ openSheetV(neckSheet); }, close:function(){ closeSheets(); } };
})();

/* =====================================================================
   fb11(12-12 사용자): '모음 연습과 딕션' 드릴은 화면에서 뺌 — 코드·데이터는 그대로, 들어가는 길만 숨김
   - 연습 탭 줄 · 고민 맞춤 줄(data-go="vowel")은 css/v13today.css에서 숨김
   - 이론 '모음과 딕션': 상세의 #thGo 숨김, 카드 레슨 마지막 장은 '연습하러 가기' 없이 '다 했어요' 한 단추
   ===================================================================== */
(function(){
  'use strict';
  var VOW_T = '모음과 딕션';
  function el(id){ return document.getElementById(id); }
  function isVow(){ var t = el('thTitle'); return !!t && t.textContent.trim() === VOW_T; }
  var later0 = null, q0 = null;
  function sync(){
    var on = isVow();
    var go = el('thGo'); if (go) go.classList.toggle('v13-novow-hide', on);
    var box = el('v13Les'); if (!box) return;
    box.classList.toggle('v13-novow', on);
    var later = box.querySelector('.v13-les-later');
    if (later){ if (later0 == null) later0 = later.textContent; var want = on ? '다 했어요' : later0; if (later.textContent !== want) later.textContent = want; }
    if (on && box.classList.contains('is-last')){
      var q = box.querySelector('.v13-les-endq'); if (q && q.textContent !== '잘 봤어요!') q.textContent = '잘 봤어요!';
      var sub = box.querySelector('.v13-les-endsub'); if (sub) sub.style.display = 'none';
    }
  }
  function hook(){
    var box = el('v13Les'), t = el('thTitle');
    if (window.MutationObserver){
      if (box) new MutationObserver(sync).observe(box, { attributes:true, attributeFilter:['class'], childList:true, subtree:true });
      if (t) new MutationObserver(sync).observe(t, { childList:true, characterData:true, subtree:true });
    }
    sync();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();
