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
    warm:   { t:'노래 전 풀기', d:function(){ return '“스—” · 사이렌 · 허밍, 3분'; }, done:function(){ return T().warmDone ? !!T().warmDone() : false; }, go:function(){ if (T().goWarm) T().goWarm(); else goView('neck')(); } },
    lesson: { t:'숨 쉬기', d:function(){ return '“스—” 4·3·8, 세 번'; }, log:'breath', go:function(){ if (typeof startLesson === 'function') startLesson(); } },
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
    '<section class="v13t-week" aria-label="이번 주 연습">' +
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
    for (i = 0; i < all.length; i++){ var r = all[i]; if (r.offsetParent === null) continue; n++; if (n > 8 && r.classList.contains('focus-row')) r.classList.add('v13t-cap'); }
  }
  function markRows(){
    decorate();
    var M = [['#sessFindRow', function(){ return !DAYf('unknown'); }], ['#sessWarmRow', STEP.warm.done],
      ['.sess-row[data-go="lesson"]', function(){ return loggedToday('breath'); }], ['.sess-row[data-go="sound"]', function(){ return loggedToday('sound'); }],
      ['.sess-row[data-go="voice"]', function(){ return loggedToday('voice'); }], ['#sessSongRow', function(){ return loggedToday('song'); }]];
    for (var i = 0; i < M.length; i++){ var r = moreSheet.querySelector(M[i][0]); if (r){ var ok = !!M[i][1](); r.classList.toggle('v13t-ok', ok); var t = r.querySelector('.t'); if (t) r.setAttribute('aria-label', t.textContent + (ok ? ', 오늘 함' : '')); } }
  }

  /* ---------- 그리기 ---------- */
  function teacherSrc(){ var t = el('lessonTeacher') || el('songTeacher'); return t ? t.getAttribute('src') : 'img/v3/9329512eb9.webp'; }
  function streakN(){ try { return window.BCStreak ? BCStreak.streak() : 0; } catch(e){ return 0; } }
  function label(){ var s = state(); return s.next < 0 ? '한 번 더 하기' : '시작'; }
  function render(){
    var s = state(), total = s.plan.length, all = s.next < 0, n = streakN();
    for (var i = 0; i < segs.length; i++) segs[i].classList.toggle('on', i < s.n);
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
    var src = teacherSrc(); if (chr.getAttribute('src') !== src) chr.setAttribute('src', src);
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
    if (state().next >= 0 && !neckToday() && neck){ pendingStart = true; openSheetV(neckSheet); return; }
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
  var _show = window.show;
  window.show = function(name){
    var r = _show.apply(this, arguments);
    try {
      var on = name === 'today';
      document.body.classList.toggle('v13t-on', on);
      if (on) render(); else { pendingStart = false; closeSheets(true); }
    } catch(e){ if (window.console) console.warn(e); }
    return r;
  };
  /* 기록이 바뀌면(다른 탭·연습 끝) 오늘 화면을 새로 */
  window.addEventListener('storage', function(e){ if (!e.key || e.key === 'bc3_log' || e.key === 'bc3_warm' || e.key === 'bc3_neck') { if (typeof current !== 'undefined' && current === 'today') render(); } });
  document.addEventListener('visibilitychange', function(){ if (!document.hidden && typeof current !== 'undefined' && current === 'today') render(); });
  if (typeof window.setLevel === 'function'){ var _sl = window.setLevel; window.setLevel = function(){ var r = _sl.apply(this, arguments); try { render(); } catch(e){} return r; }; }
  if (typeof window.setPart === 'function'){ var _sp = window.setPart; window.setPart = function(){ var r = _sp.apply(this, arguments); try { render(); } catch(e){} return r; }; }

  var onToday = typeof current !== 'undefined' && current === 'today';
  document.body.classList.toggle('v13t-on', onToday);
  render();
  window.BCTodayV13 = { render:render, state:state, plan:plan, openMore:function(){ openSheetV(moreSheet); }, openNeck:function(){ openSheetV(neckSheet); }, close:function(){ closeSheets(); } };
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
