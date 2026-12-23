/* =====================================================================
   벨칸토 코치 UX 수정 (bc-ux) — 맨 마지막에 불러 기존 화면 위에 얹는다
   1) 탭 5칸 이론·노래·연습·준비·설정 (index.html 탭바와 짝)
   2) 설정 토글·목록 모양은 css/bc-ux.css, 설명 글은 index.html에서 줄임
   3) 설정 맨 아래 '피드백 보내기' → 구글 설문 폼 새 창
   4) 캐릭터 안내 자리(노래 인사·남/여 고르기·연습 시작 안내·준비 카드)
   5) 판정 바탕색(BCJudge): 기존 판정 표시를 읽어 화면 바탕 전체를 물들임
   기존 함수 이름은 지우지 않고 show만 감싼다. var/function만.
   ===================================================================== */
var BC_FEEDBACK_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSdHl-RgaHQiD6zcQ4PUwgnjln4OitYTsa6UyPLSQGKDLhjivw/viewform'; /* 12-13 사용자 구글 폼 */
var BC_FEEDBACK_PREFILL = {
  version: 'bc-67',
  entry: { info: 'entry.275268658' } /* 폼의 '앱 정보' 칸 하나에 판·파트·기기를 함께 */
};
function bcFeedbackUrl(){
  if (!BC_FEEDBACK_URL) return '';
  var part = '';
  try { part = (typeof partVal !== 'undefined' && partVal) ? partVal : ''; } catch(e){}
  var ua = navigator.userAgent || '', dev = /iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? '아이패드' : /iPhone/.test(ua) ? '아이폰' : /Android/.test(ua) ? (/Mobile/.test(ua) ? '안드로이드 폰' : '안드로이드 태블릿') : '컴퓨터';
  /* 뮤즈 2차 D5: 시험판에서는 배지에 적힌 판(예: '시험판 12-13 …')을 그대로 넣음 */
  var ver = BC_FEEDBACK_PREFILL.version; try { var lb = document.getElementById('labBadge'); if (lb && lb.textContent.trim()) ver = lb.textContent.trim(); } catch(e){}
  var info = ver + ' · ' + (part || '파트 모름') + ' · ' + dev + ' · ' + (window.innerWidth > window.innerHeight ? '가로' : '세로');
  /* 2차 리뷰 C13: 폼의 '내 파트'·'쓴 기기' 선택지에도 같은 글자로 미리 체크 */
  var PARTS = { '소프라노':1, '메조소프라노':1, '알토':1, '테너':1, '바리톤':1, '베이스':1 }, fp = PARTS[part] ? part : '잘 모름';
  var fd = dev === '아이폰' ? '아이폰' : dev === '안드로이드 폰' ? '안드로이드 폰' : (dev === '아이패드' || dev === '안드로이드 태블릿') ? '아이패드·태블릿' : '컴퓨터';
  return BC_FEEDBACK_URL + '?usp=pp_url&' + BC_FEEDBACK_PREFILL.entry.info + '=' + encodeURIComponent(info) + '&entry.856839933=' + encodeURIComponent(fp) + '&entry.1522366814=' + encodeURIComponent(fd);
}

(function(){
  'use strict';
  var phone = document.querySelector('.phone');
  if (!phone) return;
  function el(id){ return document.getElementById(id); }
  function qs(s, root){ return (root || document).querySelector(s); }
  function qsa(s, root){ return (root || document).querySelectorAll(s); }

  /* ---------- 1) 이름 맞추기: 다른 파일이 옛 이름으로 되돌려도 새 이름 유지 ---------- */
  function rename(){
    var h1 = qs('#view-today .v13t-head h1') || qs('#view-today h1');
    if (h1 && h1.textContent !== '오늘') h1.textContent = '오늘'; /* bc-59(사용자): 탭 이름 bc-56대로 '오늘' */
    var nh = qs('#view-neck h1');
    if (nh && nh.textContent !== '노래 전 준비') nh.textContent = '노래 전 준비';
    var mh = qs('#view-me h1');
    if (mh && mh.textContent !== '설정') mh.textContent = '설정';
    var warmRow = el('sessWarmRow');
    if (warmRow){
      var t = warmRow.querySelector('.t');
      if (t && t.textContent === '노래 전 풀기') t.textContent = '노래 전 준비';
    }
    /* 1차 리뷰 B10: 설정의 '다음 연습' 문구도 같은 이름으로 */
    var mls = qsa('#view-me .me-line'); for (var mi = 0; mi < mls.length; mi++){ if (mls[mi].textContent.indexOf('노래 전 풀기') >= 0) mls[mi].textContent = mls[mi].textContent.replace('노래 전 풀기', '노래 전 준비'); }
    var cardT = qs('#view-today .v13t-t');
    if (cardT && cardT.textContent === '노래 전 풀기') cardT.textContent = '노래 전 준비';
    var cta = el('ctaBtn');
    if (cta && typeof current !== 'undefined' && current === 'neck' &&
        cta.textContent === '연습으로 돌아가기') cta.textContent = '준비 시작하기';
  }

  /* ---------- 4a) 노래 탭 맨 위: 오늘 인사 + 캐릭터, 아래 오늘 할 일 ---------- */
  function songGreet(){
    var view = el('view-today');
    if (!window.BC_SONG_GREET) return; /* bc-59(사용자): 오늘 화면 구성 bc-56대로(인사 캐릭터·노래 연습 줄 호출 끊음) */
    if (!view || qs('.bc-song-greet', view) || !window.BCChar) return;
    var wrap = el('v13t') || view;
    var greet = document.createElement('div');
    greet.className = 'bc-song-greet';
    view.insertBefore(greet, wrap.nextSibling);
    BCChar.mount(greet, { pose:'hello', text:'오늘도 같이 불러 봐요' });
    /* 노래 연습으로 바로 가는 큰 줄(오늘 할 일 아래) */
    var row = document.createElement('button');
    row.type = 'button';
    row.className = 'bc-song-row press';
    row.innerHTML = '<span><span class="t">노래 연습</span>' +
      '<span class="d">악보를 넣고 내 파트로 불러요</span></span>' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
    row.addEventListener('click', function(){
      try { if (typeof buzz === 'function') buzz(); } catch(e){}
      try { stopAll(); } catch(e2){}
      show('song');
    });
    greet.parentNode.insertBefore(row, greet.nextSibling);
  }

  /* ---------- 4b) 연습 시작 안내: 원형 사진 → 전신 캐릭터(해부도 위에는 안 겹침) ---------- */
  var BELLA_POSE = { 'view-lesson':'breath', 'view-song':'sing' }; /* 부르면서 확인하기에는 캐릭터를 넣지 않음 */
  function bellaRows(){
    if (!window.BCChar) return;
    var rows = qsa('.bella-row');
    for (var i = 0; i < rows.length; i++){
      var row = rows[i], view = row.closest ? row.closest('main') : null;
      var vid = view ? view.id : '';
      if (vid === 'view-neck' || vid === 'view-voice') continue; /* 준비=카드 캐릭터, 부르면서 확인하기=캐릭터 없음 */
      if (row.querySelector('.bc-char')) continue;
      var img = row.querySelector('.bella-photo');
      if (img) img.classList.add('bc-replaced');
      var holder = document.createElement('span');
      row.insertBefore(holder, row.firstChild);
      BCChar.mount(holder, { pose: BELLA_POSE[vid] || 'explain' });
    }
  }

  /* ---------- 4c) 첫 화면 남/여 고르기: 전신 카드 + 말풍선 ---------- */
  function onboardSex(){
    var sex = qs('.v13ob-sex');
    if (!sex || !window.BCChar) return;
    var cards = sex.querySelectorAll('.v13ob-sexc');
    for (var i = 0; i < cards.length; i++){
      var img = cards[i].querySelector('img');
      if (!img) continue;
      var w = cards[i].getAttribute('data-v') === 'm' ? 'bm' : 'bf';
      var s = BCChar.src('hello', w);
      if (img.getAttribute('src') !== s) img.setAttribute('src', s);
      img.classList.add('bc-full');
    }
    var body = el('v13obBody');
    if (window.BC_OB_BUBBLE && body && !qs('.bc-ob-bubble', body)){ /* 1차 리뷰 A22: 첫 안내 말풍선 없앰 */
      var bub = document.createElement('p');
      bub.className = 'bc-ob-bubble';
      bub.textContent = '안녕하세요! 어느 쪽이세요?';
      sex.parentNode.insertBefore(bub, sex);
    }
    var sub = qs('.v13ob-sub', body);
    if (sub && sub.textContent.indexOf('‘나’') >= 0)
      sub.textContent = sub.textContent.replace('‘나’', '‘설정’');
  }

  /* ---------- 4d) 준비 카드: 만화 대신 자세 그림 + 움직이는 표시 ---------- */
  var PREP = [
    { pose:'breath', fx:'rib',  label:'갈비뼈가 넓어지는 화살표' },
    { pose:'straw',  fx:'wind', label:'빨대로 부는 바람' },
    { pose:'hum',    fx:'wave', label:'소리 물결' }
  ];
  function fxSvg(kind){
    if (kind === 'rib') return '<svg viewBox="0 0 300 320" aria-hidden="true">' +
      '<path class="bc-fx-rib" d="M74 196 H34 M52 178 L32 196 L52 214"/>' +
      '<path class="bc-fx-rib r" d="M226 196 H266 M248 178 L268 196 L248 214"/></svg>';
    if (kind === 'wind') return '<svg viewBox="0 0 300 320" aria-hidden="true">' +
      '<path class="bc-fx-wind" d="M168 74 C205 58 238 62 262 82"/>' +
      '<path class="bc-fx-wind" d="M172 96 C208 88 236 94 254 108"/>' +
      '<text class="bc-fx-txt" x="238" y="52">스—</text></svg>';
    if (kind === 'jaw') return '<svg viewBox="0 0 300 320" aria-hidden="true">' +
      '<path class="bc-fx-jaw" d="M196 96 V140 M182 124 L196 142 L210 124"/></svg>';
    return '<svg viewBox="0 0 300 320" aria-hidden="true">' +
      '<circle class="bc-fx-wave" cx="150" cy="84" r="26"/>' +
      '<circle class="bc-fx-wave w2" cx="150" cy="84" r="26"/>' +
      '<circle class="bc-fx-wave w3" cx="150" cy="84" r="26"/></svg>';
  }
  function prepStage(pose, fx, label){
    var stage = document.createElement('div');
    stage.className = 'bc-prep-stage';
    stage.setAttribute('role', 'img');
    stage.setAttribute('aria-label', label || '');
    if (window.BCChar) BCChar.mount(stage, { pose:pose });
    var layer = document.createElement('div');
    layer.className = 'bc-prep-fx';
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = fxSvg(fx);
    /* bc-57: 동작 표시를 캐릭터 그림에 딱 맞춰 크게(그림 안 입·허리 자리 기준) */
    stage.setAttribute('data-pose', pose);
    stage.setAttribute('data-fx', fx);
    var fig = stage.querySelector('.bc-char');
    (fig || stage).appendChild(layer);
    var im = stage.querySelector('img.bc-char-img');
    if (im) im.addEventListener('load', function(){ prepFxPaint(stage); });
    prepFxPaint(stage);
    return stage;
  }
  /* 그림 안 자리(폭·높이에 대한 비율). m=입, w=[허리 왼쪽 x, 오른쪽 x, y], t=[빨대 끝 x, y, 방향 x, y], j=턱 화살표 쪽(1 오른쪽, -1 왼쪽) */
  var PREP_A = {
    bm:{ breath:{m:[.47,.346],w:[.07,.97,.51]}, straw:{m:[.47,.375],t:[.02,.46,-.94,.35],u:104}, hum:{m:[.49,.355]}, trill:{m:[.48,.35]}, jaw:{m:[.49,.365]} },
    bf:{ breath:{m:[.54,.356],w:[.05,.98,.55]}, straw:{m:[.475,.38],t:[.99,.39,1,.04]}, hum:{m:[.51,.355]}, trill:{m:[.50,.355]}, jaw:{m:[.49,.36]} },
    em:{ breath:{m:[.56,.395],w:[.21,.80,.56]}, straw:{m:[.48,.395],t:[.415,.565,-.26,.97]}, hum:{m:[.58,.385]}, trill:{m:[.53,.40]}, jaw:{m:[.54,.40]} },
    ef:{ breath:{m:[.50,.306],w:[.05,.95,.46]}, straw:{m:[.49,.31],t:[.50,.63,0,1]}, hum:{m:[.48,.33]}, trill:{m:[.50,.33]}, jaw:{m:[.49,.355]} }
  };
  function prepAnchor(who, pose){
    var d = { m:[0.5,0.36], w:[0.08,0.92,0.56], t:[0.3,0.3,-1,-0.6], j:1 };
    var a = (PREP_A[who] || {})[pose] || {};
    for (var k in a) d[k] = a[k];
    return d;
  }
  function prepFxSvg2(kind, pose, who, VH){
    var a = prepAnchor(who, pose), mx = a.m[0] * 100, my = a.m[1] * VH;
    function f(n){ return (Math.round(n * 10) / 10) + ''; }
    function dbl(cls, d){
      return '<g class="' + cls + '"><path class="bc-fx2-halo" d="' + d + '"/><path class="bc-fx2-ink" d="' + d + '"/></g>';
    }
    function arrow(cls, x1, y1, x2, y2, h){
      var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / L, uy = dy / L, px = -uy, py = ux, bx = x2 - ux * h, by = y2 - uy * h, k = h * 0.8;
      /* bc-63(사용자): 몸통은 얇은 점선, 화살촉만 실선 */
      var shaft = 'M' + f(x1) + ' ' + f(y1) + ' L' + f(bx + ux * h * 0.3) + ' ' + f(by + uy * h * 0.3), head = 'M' + f(bx + px * k) + ' ' + f(by + py * k) + ' L' + f(x2) + ' ' + f(y2) + ' L' + f(bx - px * k) + ' ' + f(by - py * k);
      return '<g class="' + cls + '"><path class="bc-fx2-halo" d="' + shaft + '"/><path class="bc-fx2-ink bc-fx2-dl" d="' + shaft + '"/><path class="bc-fx2-halo" d="' + head + '"/><path class="bc-fx2-ink" d="' + head + '"/></g>';
    }
    function txt(x, y, t, anchor){
      return '<text class="bc-fx2-txt" x="' + f(x) + '" y="' + f(y) + '" text-anchor="' + (anchor || 'start') + '">' + t + '</text>';
    }
    function fan(x, y, ux, uy, len){
      var out = '', angs = [-0.38, 0, 0.38];
      for (var i = 0; i < angs.length; i++){
        var c = Math.cos(angs[i]), sn = Math.sin(angs[i]), vx = ux * c - uy * sn, vy = ux * sn + uy * c;
        out += dbl('bc-fx2-dash', 'M' + f(x + vx * 5) + ' ' + f(y + vy * 5) + ' L' + f(x + vx * len) + ' ' + f(y + vy * len));
      }
      return out;
    }
    var s = '<svg viewBox="0 0 100 ' + f(VH) + '" aria-hidden="true"><g class="bc-fx2">';
    if (kind === 'rib'){
      var wy = a.w[2] * VH, xl = a.w[0] * 100, xr = a.w[1] * 100;
      s += arrow('bc-fx2-outl', xl + 4, wy, xl - 28, wy, 11) + arrow('bc-fx2-outr', xr - 4, wy, xr + 28, wy, 11);
      s += fan(mx + 22, my, 1, 0.06, 28) + txt(Math.min(mx + 36, 94), my - 6, '스—');
    } else if (kind === 'wind'){
      var tx = a.t[0] * 100, ty = a.t[1] * VH, L2 = Math.sqrt(a.t[2] * a.t[2] + a.t[3] * a.t[3]) || 1;
      s += fan(tx, ty, a.t[2] / L2, a.t[3] / L2, 24);
      var ux2 = (typeof a.u === 'number') ? a.u : -14;
      s += arrow('bc-fx2-up', ux2, VH * 0.60, ux2, VH * 0.14, 12);
    } else if (kind === 'jaw'){
      s += arrow('bc-fx2-down', mx + 38, my - 4, mx + 38, my + 26, 7); /* bc-63(사용자): 몸통을 가리지 않게 턱 옆에 */
    } else if (pose === 'trill'){
      /* bc-63(사용자): 얼굴을 가리지 않게 볼 바깥에서 작게 떨림 */
      var Z0 = 34, zl = 'M' + f(mx - Z0) + ' ' + f(my), zr = 'M' + f(mx + Z0) + ' ' + f(my), up = 1;
      for (var q = 1; q <= 4; q++){
        var yy = q === 4 ? my : my + (up ? -3 : 3); up = !up;
        zl += ' L' + f(mx - Z0 - q * 4) + ' ' + f(yy); zr += ' L' + f(mx + Z0 + q * 4) + ' ' + f(yy);
      }
      s += dbl('bc-fx2-zz', zl) + dbl('bc-fx2-zz z2', zr) + txt(mx + Z0 + 8, my - 8, '브르르', 'middle');
    } else {
      /* 울림 물결: 얼굴을 가리지 않게 머리 양옆으로 퍼지는 호 */
      var rad = [42, 51, 60];
      for (var r = 0; r < 3; r++){
        var c2 = Math.cos(0.5) * rad[r], s2 = Math.sin(0.5) * rad[r];
        s += dbl('bc-fx2-arc r' + r, 'M' + f(mx - c2) + ' ' + f(my - s2) + ' A' + rad[r] + ' ' + rad[r] + ' 0 0 0 ' + f(mx - c2) + ' ' + f(my + s2) +
          ' M' + f(mx + c2) + ' ' + f(my - s2) + ' A' + rad[r] + ' ' + rad[r] + ' 0 0 1 ' + f(mx + c2) + ' ' + f(my + s2));
      }
      s += txt(Math.min(mx + 52, 100), my - 30, '음—', 'middle');
    }
    return s + '</g></svg>';
  }
  function prepFxPaint(stage){
    try {
      var layer = stage.querySelector('.bc-prep-fx'), im = stage.querySelector('img.bc-char-img');
      if (!layer || !im || !im.naturalWidth || !window.BCChar) return;
      var who = BCChar.who(), pose = stage.getAttribute('data-pose') || '', fx = stage.getAttribute('data-fx') || '';
      var key = who + '|' + pose + '|' + im.naturalWidth + 'x' + im.naturalHeight;
      if (layer.getAttribute('data-k') === key) return;
      layer.setAttribute('data-k', key);
      layer.innerHTML = prepFxSvg2(fx, pose, who, 100 * im.naturalHeight / im.naturalWidth);
    } catch(e){}
  }
  window.BCPrepFx = { svg: prepFxSvg2, anchor: prepAnchor }; /* bc-58: 준비 상세 화면(js/bc-prep.js)이 같은 동작 표시를 씀 */
  function prepFxAll(){
    var list = qsa('.bc-prep-stage');
    for (var i = 0; i < list.length; i++) prepFxPaint(list[i]);
  }
  function prepCards(){
    for (var i = 0; i < PREP.length; i++){
      var card = el('poseCard' + i);
      if (!card || card.querySelector('.bc-prep-stage')) continue;
      var fig = card.querySelector('.pose-fig');
      if (fig) fig.classList.add('bc-replaced');
      card.insertBefore(prepStage(PREP[i].pose, PREP[i].fx, PREP[i].label), card.firstChild);
    }
    prepExtra();
  }
  /* 입술 떨기 · 턱 풀기 카드(준비 탭 5장 완성) */
  var EXTRA = [
    { id:'bcPrepTrill', pose:'trill', fx:'wave', t:'입술 떨기 “브르르”',
      cap:'입술을 가볍게 붙이고 “브르르—”', eff:'목 힘 없이 소리가 이어져요', sec:30 },
    { id:'bcPrepJaw', pose:'jaw', fx:'jaw', t:'턱 풀기',
      cap:'턱을 손으로 받치고 천천히 내려요', eff:'턱 힘을 빼면 목도 편해져요', sec:30 }
  ];
  function prepExtra(){
    var view = el('view-neck');
    if (!view || el(EXTRA[0].id)) return;
    var anchor = null, labels = qsa('#view-neck .label');
    for (var j = 0; j < labels.length; j++){
      if (labels[j].textContent.indexOf('꼭 하면 좋은 행동') >= 0){ anchor = labels[j]; break; }
    }
    for (var i = 0; i < EXTRA.length; i++) (function(x){
      var card = document.createElement('div');
      card.className = 'pose-card v13w-do bc-prep-extra';
      card.id = x.id;
      card.appendChild(prepStage(x.pose, x.fx, x.t));
      var cap = document.createElement('p'); cap.className = 'pm-caption'; cap.textContent = x.cap;
      var t = document.createElement('div'); t.className = 'pose-t'; t.textContent = x.t;
      var eff = document.createElement('p'); eff.className = 'pose-effect'; eff.textContent = x.eff;
      var row = document.createElement('div'); row.className = 'pose-row';
      var sec = document.createElement('span'); sec.className = 'pose-sec'; sec.textContent = x.sec + '초';
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'pose-btn press'; btn.textContent = '시작하기';
      row.appendChild(sec); row.appendChild(btn);
      card.appendChild(cap); card.appendChild(t); card.appendChild(eff); card.appendChild(row);
      if (anchor) view.insertBefore(card, anchor); else view.appendChild(card);
      var left = x.sec, timer = 0;
      function stop(done){
        clearInterval(timer); timer = 0;
        btn.textContent = done ? '다시 하기' : '시작하기';
        btn.classList.remove('weak');
        if (window.BCChar) BCChar.talk(false, card);
        if (done){ sec.textContent = '끝!'; left = x.sec; }
      }
      btn.addEventListener('click', function(){
        try { if (typeof buzz === 'function') buzz(); } catch(e){}
        if (timer){ stop(false); sec.textContent = x.sec + '초'; left = x.sec; return; }
        left = x.sec; sec.textContent = left + '초';
        btn.textContent = '멈추기'; btn.classList.add('weak');
        if (window.BCChar) BCChar.talk(true, card);
        timer = setInterval(function(){
          left--; sec.textContent = Math.max(0, left) + '초';
          if (left <= 0) stop(true);
        }, 1000);
      });
    })(EXTRA[i]);
  }

  /* ---------- 2·3) 설정: 한 묶음 목록 + 피드백 보내기 + 움직임 줄이기 ---------- */
  function settings(){
    var view = el('view-me');
    if (!view) return;
    var rows = qsa('#view-me .set-row');
    if (rows.length && rows[0].parentNode) rows[0].parentNode.classList.add('bc-set-group');
    var group = qs('#view-me .bc-set-group');
    if (!group) return;
    /* 다른 파일이 넣은 긴 설명도 짧게 */
    var sds = qsa('.sd', group);
    for (var i = 0; i < sds.length; i++){
      if (!window.BC_SD_SHORT) break; /* 1차 리뷰 A20: 설명 문구는 bc-56 그대로 */
      if (sds[i].textContent.indexOf('이 기기에만') >= 0) sds[i].textContent = '이 기기에만 저장';
      if (sds[i].textContent.indexOf('눌러서 자세히') >= 0) sds[i].textContent = '눌러서 자세히';
    }
    if (window.BC_SET_REDUCED && !el('bcSetReduced')){ /* 1차 리뷰 A20: '움직임 줄이기' 줄은 만들지 않음 */
      var r = document.createElement('div');
      r.className = 'set-row';
      r.innerHTML = '<div><div class="st">움직임 줄이기</div>' +
        '<div class="sd">애니메이션 끄기</div></div>' +
        '<label class="switch"><input type="checkbox" id="bcSetReduced">' +
        '<span class="track"></span></label>';
      group.appendChild(r);
      var box = el('bcSetReduced');
      var saved = false;
      try { saved = localStorage.getItem('bc_reduced') === '1'; } catch(e){}
      box.checked = saved;
      if (saved) document.documentElement.setAttribute('data-reduced', '1');
      box.addEventListener('change', function(){
        try { localStorage.setItem('bc_reduced', box.checked ? '1' : '0'); } catch(e2){}
        if (box.checked) document.documentElement.setAttribute('data-reduced', '1');
        else document.documentElement.removeAttribute('data-reduced');
        if (window.BCChar && !box.checked) BCChar.refresh();
        if (window.BCChar && box.checked) BCChar.talk(false);
      });
    }
    if (!el('bcFeedbackRow')){
      var b = document.createElement('button');
      b.type = 'button';
      b.id = 'bcFeedbackRow';
      b.className = 'set-row bc-feedback-row press';
      b.innerHTML = '<span style="display:flex;align-items:center;gap:12px">' +
        '<svg class="bc-fb-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.4 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5Z"/></svg>' +
        '<span class="st">피드백 보내기</span></span>' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
      group.appendChild(b);
      if (!BC_FEEDBACK_URL) b.style.display = 'none'; /* bc-57: 폼 주소가 생길 때까지 숨김 */
      b.addEventListener('click', function(){
        try { if (typeof buzz === 'function') buzz(); } catch(e){}
        var url = bcFeedbackUrl();
        if (url){ window.open(url, '_blank', 'noopener'); return; }
        if (typeof openSheet === 'function')
          openSheet('피드백 폼 준비 중이에요', '곧 여기서 의견을 보낼 수 있어요.', '', '알겠어요', function(){});
      });
    }
  }

  /* ---------- 6) 목록 카드 차례로 떠오르기: 위에서부터 0.25초 간격 ---------- */
  var STAGGER = {
    theory: '#view-theory .th-card',
    practice: '#view-practice .prow',
    neck: '#view-neck .pose-card, #view-neck .step-row'
  };
  function stagger(name){
    var sel = STAGGER[name];
    if (!sel) return;
    var view = el('view-' + name);
    if (!view) return;
    var items = qsa(sel), n = 0;
    for (var i = 0; i < items.length; i++){
      if (items[i].offsetParent === null && name === 'neck') continue;
      items[i].classList.add('bc-stagger-item');
      items[i].style.setProperty('--bc-i', n++);
    }
    view.classList.remove('bc-stagger');
    void view.offsetWidth; /* 탭 바꿀 때마다 다시 */
    if (!(window.BCChar && BCChar.reduced())) view.classList.add('bc-stagger');
  }

  /* ---------- 7) 소리 내기 캐릭터 안내(화면 쪽만, 소리·박자 코드는 안 건드림) ----------
     시작 전 '제가 먼저 들려줄게요'(listen) → 부르기 시작 '이제 같이!'(sing, 잠깐 뒤 접힘)
     → 한 판 끝나면 결과에 맞춰 칭찬(praise)/격려(cheer). 부르는 동안 겹치지 않음. */
  var SG = { phase:'', singAt:0, doneKey:'' };
  function soundGuideEl(){
    var view = el('view-sound');
    if (!view || !window.BCChar) return null;
    var g = el('bcSoundGuide');
    if (g) return g;
    g = document.createElement('div');
    g.id = 'bcSoundGuide';
    g.className = 'bc-sound-guide';
    var anchor = el('toneCard');
    if (anchor && anchor.parentNode === view) view.insertBefore(g, anchor);
    else view.appendChild(g);
    BCChar.mount(g, { pose:'listen', text:'제가 먼저 들려줄게요' });
    return g;
  }
  function soundGuideSet(pose, text, show){
    var g = soundGuideEl();
    if (!g) return;
    g.classList.toggle('bc-hide', !show);
    if (!show) return;
    BCChar.setPose(g, pose);
    var bub = g.querySelector('.bc-bubble');
    if (bub && bub.textContent !== text) bub.textContent = text;
  }
  function soundGuideTick(){
    if (typeof current === 'undefined' || current !== 'sound'){
      if (SG.phase){ SG.phase = ''; SG.doneKey = ''; }
      return;
    }
    var playing = false;
    try { playing = (typeof soundPlaying !== 'undefined' && !!soundPlaying); } catch(e){}
    var st = ((el('toneStatus') || {}).textContent || '');
    var say = ((el('soundSay') || {}).textContent || '');
    var card = el('toneCard');
    var after = el('srAfter');
    var finished = !playing && ((after && after.classList.contains('on')) ||
      /맞았어요|모두 맞|끝까지|잘했어요/.test(st) ||
      ((el('ctaBtn') || {}).textContent === '한 번 더 하기'));
    if (finished){
      var key = st + '|' + (card ? card.className : '');
      if (SG.phase !== 'done' || SG.doneKey !== key){
        SG.phase = 'done'; SG.doneKey = key;
        var good = !!(card && card.classList.contains('q-good'));
        soundGuideSet(good ? 'praise' : 'cheer',
          good ? '좋아요, 그대로예요!' : '괜찮아요, 한 번 더 같이 해요', true);
        if (window.BCChar) BCChar.talk(true, el('bcSoundGuide'));
        setTimeout(function(){ if (window.BCChar) BCChar.talk(false); }, 2200);
      }
      return;
    }
    if (playing && (/먼저/.test(st) || /먼저/.test(say) || /마이크를 켜는/.test(st))){
      if (SG.phase !== 'intro'){ SG.phase = 'intro'; soundGuideSet('listen', '제가 먼저 들려줄게요', true); }
      return;
    }
    if (playing){
      if (SG.phase !== 'sing' && SG.phase !== 'singing'){
        SG.phase = 'sing'; SG.singAt = Date.now();
        soundGuideSet('sing', '이제 같이!', true);
      } else if (SG.phase === 'sing' && Date.now() - SG.singAt > 1600){
        SG.phase = 'singing';
        soundGuideSet('sing', '', false); /* 부르는 동안은 접어 음표·판정과 겹치지 않음 */
      }
      return;
    }
    if (SG.phase !== 'idle'){ SG.phase = 'idle'; SG.doneKey = ''; }
    soundGuideSet('listen', '제가 먼저 들려줄게요', true);
  }
  document.addEventListener('click', function(e){
    var t = e.target;
    if (t && t.closest && t.closest('#soundPatterns .pattern-btn')){
      SG.phase = ''; SG.doneKey = '';
      setTimeout(soundGuideTick, 60);
    }
  }, true);

  /* ---------- 5) 판정 바탕색: 기존 판정 표시를 읽어 바탕 전체를 물들임 ---------- */
  function classQ(node, map){
    if (!node) return '';
    for (var k in map) if (node.classList && node.classList.contains(k)) return map[k];
    return '';
  }
  function judgeQ(){
    var v = (typeof current !== 'undefined') ? current : '';
    if (v === 'voice'){
      var q = phone.getAttribute('data-vf') || phone.getAttribute('data-q') || '';
      return (q === 'good' || q === 'warn' || q === 'bad') ? q : '';
    }
    if (v === 'larynx' || v === 'resonance'){
      var fig = qs('#view-' + v + ' .v13r-fig');
      var fq = fig ? (fig.getAttribute('data-q') || '') : '';
      if (fq) return fq;
      return classQ(qs('#view-' + v + ' .drill-card'),
        { 'dx-good':'good', 'dx-warn':'warn', 'dx-bad':'bad' });
    }
    if (v === 'vibrato'){
      var q2 = classQ(el('vibCard'), { 'vb-good':'good', 'vb-warn':'warn', 'vb-bad':'bad' });
      if (q2) return q2;
      return classQ(qs('#view-vibrato .vb8-res'),
        { good:'good', warn:'warn', bad:'bad' });
    }
    if (v === 'lesson'){
      var face = qs('.brf .brf-face');
      var q3 = classQ(face, { good:'good', warn:'warn', bad:'bad' });
      if (q3) return q3;
      return classQ(qs('#view-lesson .br-ring'),
        { 'q-good':'good', 'q-warn':'warn', 'q-bad':'bad' });
    }
    if (v === 'onboard'){
      return classQ(el('v13obFig'),
        { 'q-good':'good', 'q-warn':'warn', 'q-bad':'bad' });
    }
    return '';
  }
  var lastQ = null;
  function judgePaint(q){
    if (q === lastQ) return;
    lastQ = q;
    if (q) phone.setAttribute('data-bcq', q);
    else phone.removeAttribute('data-bcq');
  }
  window.BCJudge = {
    set: function(q){ judgePaint((q === 'good' || q === 'warn' || q === 'bad') ? q : ''); },
    clear: function(){ judgePaint(''); },
    get: function(){ return lastQ || ''; }
  };
  setInterval(function(){ if (document.hidden) return; try { judgePaint(judgeQ()); soundGuideTick(); } catch(e){} }, 250);

  /* ---------- 화면이 바뀔 때: 이름·캐릭터·끄덕임 ---------- */
  var TALK_VIEWS = { today:1, lesson:1, voice:1, song:1, neck:1 };
  function sync(name){
    rename(); songGreet(); bellaRows(); prepCards(); settings(); onboardSex();
    prepFxAll();
    stagger(name);
    if (name === 'sound'){ SG.phase = ''; SG.doneKey = ''; soundGuideTick(); }
    if (window.BCChar){
      BCChar.refresh();
      BCChar.talk(false);
      if (TALK_VIEWS[name]){
        var view = el('view-' + (name === 'today' ? 'today' : name));
        BCChar.talk(true, view || document);
        setTimeout(function(){ if (window.BCChar) BCChar.talk(false); }, 2600);
      }
    }
    judgePaint(judgeQ());
  }
  var _show = window.show;
  if (typeof _show === 'function'){
    window.show = function(name){
      var r = _show.apply(this, arguments);
      try { sync(name); } catch(e){ if (window.console) console.warn(e); }
      return r;
    };
  }
  /* 파트·수준을 바꾸면 캐릭터도 그 사람으로 */
  document.addEventListener('click', function(e){
    var t = e.target;
    if (t && t.closest && t.closest('.part-btn, .lv-chip, .v13ob-sexc')){
      setTimeout(function(){ if (window.BCChar) BCChar.refresh(); rename(); }, 60);
      setTimeout(function(){ try { prepFxAll(); } catch(e2){} }, 400);
    }
  }, true);
  /* 첫 화면 단계가 바뀌면(남/여 고르기 등) 다시 맞춤 */
  var obBody = el('v13obBody');
  if (obBody && window.MutationObserver){
    new MutationObserver(function(){ try { onboardSex(); judgePaint(judgeQ()); } catch(e){} })
      .observe(obBody, { childList:true });
  }
  sync(typeof current !== 'undefined' ? current : '');
})();

/* ---------- bc-58(사용자): 한 화면에 다 들어오면 세로 스크롤을 잠금 ----------
   화면 내용의 맨 아래(아래 여백 빼고)가 아래 버튼·탭 위에 있으면 html.bc-fit → 문서가 밀리지 않음.
   내용이 실제로 넘칠 때(긴 목록 등)는 잠그지 않음. 0.7초마다 값 몇 개만 읽음 */
(function(){
  var last = null;
  function vis(e){ if (!e) return false; var c = getComputedStyle(e); if (c.display === 'none' || c.visibility === 'hidden') return false; var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4; }
  /* bc-67: 지금 화면이 한 화면에 들어오는지 재기만 함(화면이 없으면 null) */
  function measure(){
      if (typeof current === 'undefined') return null;
      var v = document.getElementById('view-' + current); if (!v || !v.offsetParent) return null;
      var H = window.innerHeight, sy = window.scrollY || 0, r = v.getBoundingClientRect(), pb = parseFloat(getComputedStyle(v).paddingBottom) || 0;
      /* 1차 리뷰: 내용 끝은 자식들의 실제 아래 끝으로 잼(아래 여백을 0으로 바꿔도 값이 같게) */
      var kb = 0, ch = v.children, ci, cr, cs2; for (ci = 0; ci < ch.length; ci++){ cr = ch[ci].getBoundingClientRect(); if (cr.height < 1 || cr.width < 1) continue; cs2 = getComputedStyle(ch[ci]); if (cs2.position === 'fixed' || cs2.position === 'absolute' || cs2.display === 'none') continue; if (cr.bottom > kb) kb = cr.bottom; }
      var bottom = (kb > 0 ? kb : r.bottom - pb) + sy, lim = H, b = document.getElementById('ctaBtn'), t = document.querySelector('.tabbar'), q;
      var bar = b && b.closest ? b.closest('.cta-bar') : null;
      if (vis(b) && bar && getComputedStyle(bar).position === 'fixed' && !v.contains(b)){ q = b.getBoundingClientRect(); if (q.top > H * 0.5 && q.width > innerWidth * 0.5) lim = Math.min(lim, q.top + (q.top < H ? 0 : 0)); }
      if (vis(t)){ q = t.getBoundingClientRect(); if (q.top > H * 0.5 && q.width > innerWidth * 0.5) lim = Math.min(lim, q.top); }
      /* bc-67: 오늘 화면은 큰 단추 위 '연습 더 보기'까지 비켜야 함(조금도 겹치지 않게) */
      var mo = document.getElementById('v13tMoreBtn'); if (bar && vis(mo) && getComputedStyle(bar).position === 'fixed'){ q = mo.getBoundingClientRect(); if (q.top > H * 0.5 && q.width > innerWidth * 0.5) lim = Math.min(lim, q.top - 3); }
      return bottom <= lim + 3;
  }
  function check(){
    try {
      var fit = measure(), de = document.documentElement; if (fit === null) return;
      /* bc-67: 잠그면 아래 여백이 0이 되어 늘어나는 화면(오늘)이 길어 보임 → 풀림 → 다시 잠김을 1초마다 되풀이했음.
         풀려는 순간에는 잠금을 잠깐 뗀 모습으로 다시 재서, 늘 '잠그지 않은 모습' 하나로만 정함(화면에는 안 보임) */
      if (!fit && de.classList.contains('bc-fit')){ de.classList.remove('bc-fit'); fit = measure(); de.classList.add('bc-fit'); }
      var sy = window.scrollY || 0;
      if (fit !== last){ last = fit; lock(fit); document.documentElement.classList.toggle('bc-fit', fit); if (fit) window.scrollTo(0, 0); }
      else if (fit && sy > 0) window.scrollTo(0, 0);
    } catch(e){}
  }
  /* bc-59: 잠금 = 문서 높이·overflow는 그대로 두고, 손가락 끌기·휠만 막음(안에서 따로 밀리는 칸은 그대로) */
  function inScroller(e){ for (; e && e !== document.body && e.nodeType === 1; e = e.parentNode){ if (e.scrollHeight > e.clientHeight + 4){ var o = getComputedStyle(e).overflowY; if (o === 'auto' || o === 'scroll') return true; }
      /* 2차 리뷰 C2: 옆으로 밀리는 칸(건반 등)도 손가락 끌기를 막지 않음 */
      if (e.scrollWidth > e.clientWidth + 4){ var ox = getComputedStyle(e).overflowX; if (ox === 'auto' || ox === 'scroll') return true; } } return false; }
  function hold(e){ if (!last) return; if (e.touches && e.touches.length > 1) return; if (inScroller(e.target)) return; if (e.target && e.target.closest && e.target.closest('input,select,textarea')) return; if (e.cancelable) e.preventDefault(); }
  /* bc-67: 손가락 끌기 감시는 잠글 때만 붙임(밀리는 화면에서는 브라우저가 기다리지 않고 바로 밂) */
  function lock(on){ try { var f = on ? 'addEventListener' : 'removeEventListener'; document[f]('touchmove', hold, { passive:false }); document[f]('wheel', hold, { passive:false }); } catch(e){} }
  window.addEventListener('scroll', function(){ if (last && (window.scrollY || 0) > 0) window.scrollTo(0, 0); }, { passive:true });
  window.BCFit = { check: check, on: function(){ return !!last; } };
  window.addEventListener('resize', function(){ setTimeout(check, 60); });
  /* bc-67: 화면이 바뀌면 0.7초를 기다리지 않고 바로 다시 잼(앞 화면의 잠금이 남아 안 밀리던 것) */
  if (typeof window.show === 'function'){
    var _show = window.show;
    window.show = function(){ var r = _show.apply(this, arguments); setTimeout(check, 0); setTimeout(check, 120); return r; };
  }
  setInterval(function(){ if (!document.hidden) check(); }, 700);
  setTimeout(check, 300);
})();

/* ---------- bc-67: 이미 열린 시트의 내용이 바뀔 때만(곡 고르기 → 확인 등) 새 내용이 제자리에서 나타남 ----------
   처음 열 때는 시트가 올라오는 움직임만. 시트 단추를 눌러 닫자마자 같은 순간에 다시 여는 경우도 '바뀜'으로 봄.
   제목이 같으면(빠르기 숫자만 고침 등) 움직이지 않음. 큰 단추는 가만히 둠(css/bc-67.css) */
(function(){
  var s = document.getElementById('sheet'), t = document.getElementById('sheetTitle'), off = 0;
  if (!s || !t || typeof window.openSheet !== 'function' || typeof window.closeSheet !== 'function') return;
  var _open = window.openSheet, _close = window.closeSheet;
  window.closeSheet = function(){ if (s.classList.contains('on')) off = Date.now(); return _close.apply(this, arguments); };
  window.openSheet = function(){
    var was = s.classList.contains('on') || Date.now() - off < 40, old = t.textContent;
    var r = _open.apply(this, arguments);
    s.classList.remove('bc67-swap');
    if (was && s.classList.contains('on') && t.textContent !== old){ void s.offsetWidth; s.classList.add('bc67-swap'); }
    return r;
  };
})();
/* bc-67: 다 뜬 뒤부터 시트 움직임을 켬(css/bc-67.css) */
(function(){
  function on(){ setTimeout(function(){ document.documentElement.classList.add('bc67-on'); }, 120); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', on); else on();
})();
