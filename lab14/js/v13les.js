/* =====================================================================
   벨칸토 코치 13차 — 이론 6주제를 '짧은 카드 레슨'으로 (시험판 bc-13-app 전용, 사용자 피드백 12-12)
   - 이론 주제를 누르면 3~5장 카드가 한 장씩 넘어가요: 위 진행 막대(1/5) · 큰 움직이는 그림 · 선생님 얼굴+한 줄 · '다음'
   - 마지막 카드: '이걸 실전에서 연습해 볼까요?' + '연습하러 가기'(그 주제의 #thGo) + '나중에 할게요'(#thBack)
   - 끝내면 이론 목록 그 주제에 완료 표시(네이비 원 + 흰 체크), localStorage bc13_th_done
   - 근거·근거 보기·단계 글은 화면에서 숨기기만 함(THEORY·BCTheory6 데이터와 v13.js thSync는 그대로)
   - 그림: xrayfig.js 해부도(BCFig.XRay)와 img/v3/drill 그림을 다시 씀 + 간단한 SVG. 새 그림 파일 없음
   - 움직임 줄이기(prefers-reduced-motion · html[data-reduced])에서는 움직임 끔
   함수 지우지 않고 show만 감쌈. var/function만.
   ===================================================================== */
(function(){
  'use strict';
  var view = document.getElementById('view-theory-detail');
  if (!view) return;
  function el(id){ return document.getElementById(id); }
  function reduced(){
    return !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.getAttribute('data-reduced') === '1');
  }
  var C = { blue:'#9CBFE9', coral:'#FF8369', lav:'#C3BDE9', sand:'#F2E3D5' };
  var IMG = { lar:'img/v3/drill/larynx_a.webp', hum:'img/v3/drill/larynx_b.webp', vert:'img/v3/drill/vertical_a.webp', vow:'img/v3/drill/vowels_a.webp' };

  /* ---------- 6주제 카드 (한 줄 25자 안쪽) ---------- */
  var LES = [
    [ /* 0 숨과 지지 */
      { c:'blue',  f:{ k:'xr', st:'good', mode:'in', crop:'full' }, s:'숨은 배와 갈비뼈 옆으로 넓게 들어와요' },
      { c:'sand',  f:{ k:'xr', st:'chest', mode:'in', crop:'full', fx:{ sh:1 } }, s:'어깨는 올리지 않아요' },
      { c:'coral', f:{ k:'xr', st:'good', mode:'phon', crop:'full' }, s:'내쉴 때도 갈비뼈는 넓게 지켜요' },
      { c:'lav',   f:{ k:'xr', st:'good', mode:'cycle', crop:'full' }, s:'숨은 천천히, 고르게 내보내요' }
    ],
    [ /* 1 성구와 파사지오 */
      { c:'lav',   f:{ k:'folds', w:32, amp:16, hz:1.1 }, s:'낮은 소리는 성대가 두껍게 닿아요' },
      { c:'coral', f:{ k:'folds', w:11, amp:9, hz:2.2 }, s:'높은 소리는 성대가 얇게 닿아요' },
      { c:'sand',  f:{ k:'ladder', mode:'band' }, s:'둘이 바뀌는 곳이 파사지오예요' },
      { c:'lav',   f:{ k:'ladder', mode:'smooth' }, s:'그곳을 끊기지 않게 이어 불러요' }
    ],
    [ /* 2 올바른 발성 */
      { c:'lav',   f:{ k:'xr', st:'good', mode:'phon', crop:'head' }, s:'성대가 부드럽게 닫혀야 좋은 소리' },
      { c:'sand',  f:{ k:'xr', st:'pressed', mode:'phon', crop:'head', fx:{ neck:1 } }, s:'목에 힘을 주면 소리가 조여요' },
      { c:'coral', f:{ k:'xr', st:'breathy', mode:'phon', crop:'head', fx:{ breathy:1 } }, s:'힘이 너무 빠지면 숨이 새요' },
      { c:'lav',   f:{ k:'folds', w:20, amp:12, hz:1.6 }, s:'그 가운데, 편하게 닫힌 소리예요' }
    ],
    [ /* 3 울림 맞추기 */
      { c:'lav',   f:{ k:'xr', st:'good', mode:'phon', crop:'head' }, s:'목과 입 안은 소리의 울림통이에요' },
      { c:'coral', f:{ k:'img', src:IMG.hum, half:'right', fx:'ripple', at:[80,44] }, s:'울림이 맞으면 작은 힘으로 커져요' },
      { c:'sand',  f:{ k:'img', src:IMG.vert, half:'left', fx:'open' }, s:'높은 음일수록 턱을 세로로 열어요' }
    ],
    [ /* 4 후두 위치 */
      { c:'lav',   f:{ k:'img', src:IMG.lar, half:'left', fx:'ripple', at:[50,75] }, s:'목울대(후두)는 편하게 제자리에' },
      { c:'coral', f:{ k:'img', src:IMG.lar, half:'right', fx:'ripple', at:[52,58] }, s:'음 따라 올라가면 목이 조여요' },
      { c:'sand',  f:{ k:'xr', st:'low', mode:'phon', crop:'head' }, s:'제자리에 두면 소리가 깊어져요' },
      { c:'lav',   f:{ k:'img', src:IMG.lar, half:'left', fx:'float' }, s:'억지로 누르지는 않아요' }
    ],
    [ /* 5 모음과 딕션 */
      { c:'lav',   f:{ k:'img', src:IMG.vow, fx:'scan' }, s:'모음마다 입 모양이 달라요' },
      { c:'coral', f:{ k:'img', src:IMG.vert, half:'left', fx:'open' }, s:'높은 음에선 모음이 조금 열려요' },
      { c:'sand',  f:{ k:'img', src:IMG.vow, fx:'float' }, s:'그건 실수가 아니에요, 자연스러워요' },
      { c:'lav',   f:{ k:'cv' }, s:'자음은 짧게, 모음은 길게' }
    ]
  ];
  window.BCLesson13 = { list:LES };

  /* ---------- 완료 기록 ---------- */
  var DONE_KEY = 'bc13_th_done';
  function doneMap(){ try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}') || {}; } catch(e){ return {}; } }
  function markDone(i){ var m = doneMap(); m[i] = 1; try { localStorage.setItem(DONE_KEY, JSON.stringify(m)); } catch(e){} paintDone(); }
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  function paintDone(){
    var m = doneMap();
    var cards = document.querySelectorAll('.th-card[data-th]');
    for (var i = 0; i < cards.length; i++){
      var c = cards[i], k = c.getAttribute('data-th'), b = c.querySelector('.v13-thdone');
      if (m[k]){
        if (!b){ b = document.createElement('span'); b.className = 'v13-thdone'; b.innerHTML = CHECK; b.setAttribute('role','img'); b.setAttribute('aria-label','다 봤어요'); var im0 = c.querySelector('.th-img'); c.insertBefore(b, im0 ? im0.nextSibling : c.firstChild); }
        c.classList.add('v13-th-isdone');
      } else if (b){ b.parentNode.removeChild(b); c.classList.remove('v13-th-isdone'); }
    }
  }

  /* ---------- 화면 틀 ---------- */
  var box = document.createElement('section');
  box.className = 'v13-les'; box.id = 'v13Les'; box.setAttribute('aria-label','이론 레슨');
  box.innerHTML =
    '<div class="v13-les-top"><div class="v13-les-bar" role="progressbar" aria-valuemin="1"><i></i></div><span class="v13-les-num"></span></div>' +
    '<div class="v13-les-fig"><div class="v13-les-spread" aria-hidden="true"></div><div class="v13-les-art"></div></div>' +
    '<div class="v13-les-say"><span class="v13-les-face" aria-hidden="true"></span><p class="v13-les-line" aria-live="polite"></p></div>' +
    '<div class="v13-les-acts">' +
      '<button type="button" class="v13-les-next press">다음</button>' +
      '<button type="button" class="v13-les-go press">연습하러 가기</button>' +
      '<button type="button" class="v13-les-later">나중에 할게요</button>' +
    '</div>';
  var title = el('thTitle');
  if (title && title.parentNode === view) view.insertBefore(box, title.nextSibling); else view.appendChild(box);
  var Q = function(s){ return box.querySelector(s); };
  var barI = Q('.v13-les-bar i'), bar = Q('.v13-les-bar'), num = Q('.v13-les-num'), fig = Q('.v13-les-fig'), spread = Q('.v13-les-spread'), art = Q('.v13-les-art');
  var face = Q('.v13-les-face'), line = Q('.v13-les-line'), btnNext = Q('.v13-les-next'), btnGo = Q('.v13-les-go'), btnLater = Q('.v13-les-later');

  var topic = 0, idx = 0, raf = 0, t0 = 0, drawFn = null, curColor = '', spreadT = 0;

  function cardsOf(i){ return LES[i] || LES[0]; }
  function total(){ return cardsOf(topic).length + 1; }

  function setColor(col, instant){
    if (!col || col === curColor){ fig.style.backgroundColor = col || fig.style.backgroundColor; curColor = col; return; }
    clearTimeout(spreadT);
    if (instant || reduced() || !curColor){
      spread.classList.remove('on'); fig.style.backgroundColor = col; curColor = col; return;
    }
    spread.style.backgroundColor = col;
    spread.classList.remove('on'); void spread.offsetWidth; spread.classList.add('on');
    curColor = col;
    spreadT = setTimeout(function(){ fig.style.backgroundColor = col; spread.classList.remove('on'); }, 420);
  }

  function faceSrc(){
    try { if (typeof theoryImgFor === 'function') return theoryImgFor(topic); } catch(e){}
    try { return THEORY[topic].img; } catch(e2){}
    return 'img/v3/7b97b7b5c6.webp';
  }

  /* ---------- 그림들 ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  var CROP = { full:'18 8 272 506', head:'18 8 272 250', neck:'100 90 180 180' };
  function stOf(name){
    var F = window.BCFig; if (!F) return null;
    var s = {}, k, base = F.GOOD_ST;
    for (k in base) s[k] = base[k];
    if (name === 'low'){ s.larynx = 'low'; return s; }
    if (name !== 'good' && F.XPRESETS[name] && F.XPRESETS[name].st){ var p = F.XPRESETS[name].st; for (k in p) s[k] = p[k]; }
    return s;
  }
  function figXR(f){
    var F = window.BCFig;
    if (!F || !F.XRay){ return figImg({ src:IMG.lar, half:'left', fx:'float' }); }
    var wrap = document.createElement('div'); wrap.className = 'v13-les-xrw';
    var host = document.createElement('div'); host.className = 'xr-host xr-light v13-les-xr';
    wrap.appendChild(host); art.appendChild(wrap);
    var xr;
    try { xr = new F.XRay(host); } catch(e){ art.innerHTML = ''; return figImg({ src:IMG.lar, half:'left', fx:'float' }); }
    var svg = host.querySelector('svg');
    if (svg){
      var bgs = host.querySelectorAll('svg > rect'); for (var b = 0; b < 2 && b < bgs.length; b++) bgs[b].parentNode.removeChild(bgs[b]);
      svg.setAttribute('viewBox', CROP[f.crop] || CROP.full);
      svg.setAttribute('aria-hidden','true');
    }
    host.setAttribute('role','img'); host.removeAttribute('tabindex'); host.removeAttribute('aria-pressed');
    host.setAttribute('aria-label','몸 속 그림');
    host.classList.add('crop-' + (f.crop || 'full'));
    var st = stOf(f.st) || F.GOOD_ST;
    return function(t){
      var P, u;
      if (f.mode === 'in'){
        var w = (t % 4.4) / 4.4, inh = w < 0.6;
        u = inh ? F.ease(w / 0.6) : 1 - F.ease((w - 0.6) / 0.4);
        P = F.bodyParams(st, 'inhale', u);
        P.air = inh ? -1 : 0;
      } else if (f.mode === 'cycle'){
        var ph = F.phaseAt(t); P = F.bodyParams(st, ph[0], ph[1]);
      } else {
        P = F.bodyParams(st, 'phon', 0.12 + 0.1 * Math.sin(t * 0.8));
      }
      if (f.fx) P.fx = f.fx;
      try { xr.update(P, t); } catch(e){}
    };
  }
  function svgEl(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  /* 위에서 본 성대: 두껍게/얇게 닿으며 열리고 닫힘 */
  function figFolds(f){
    var svg = svgEl('svg', { viewBox:'0 0 200 200', 'class':'v13-les-svg', 'aria-hidden':'true' });
    svgEl('circle', { cx:100, cy:100, r:92, fill:'#09131F' }, svg);
    svgEl('ellipse', { cx:100, cy:100, rx:70, ry:78, fill:'#1E2A38' }, svg);
    var gl = svgEl('path', { fill:'#05080C' }, svg);
    var L = svgEl('path', { fill:'#F2E3D5' }, svg), R = svgEl('path', { fill:'#F2E3D5' }, svg);
    art.appendChild(svg);
    var w = f.w, amp = f.amp, hz = f.hz;
    return function(t){
      var a = 1 + amp * Math.abs(Math.sin(t * Math.PI * hz));
      L.setAttribute('d', 'M100,34 Q' + (99 - a * 0.6) + ',100 ' + (100 - a) + ',166 L' + (100 - a - w) + ',166 Q' + (100 - a - w - 6) + ',100 ' + (100 - w * 0.35) + ',34 Z');
      R.setAttribute('d', 'M100,34 Q' + (101 + a * 0.6) + ',100 ' + (100 + a) + ',166 L' + (100 + a + w) + ',166 Q' + (100 + a + w + 6) + ',100 ' + (100 + w * 0.35) + ',34 Z');
      gl.setAttribute('d', 'M100,34 L' + (100 - a) + ',166 L' + (100 + a) + ',166 Z');
    };
  }
  /* 음 사다리: 점이 올라가며 띠(파사지오)를 지남. 아래는 큰 점(두껍게) → 위는 작은 점(얇게) */
  function figLadder(f){
    var svg = svgEl('svg', { viewBox:'0 0 300 200', 'class':'v13-les-svg wide', 'aria-hidden':'true' });
    var band = svgEl('rect', { x:128, y:8, width:60, height:184, rx:14, fill:'#09131F', opacity:0.12 }, svg);
    for (var i = 0; i < 9; i++){
      var x = 16 + i * 31, y = 170 - i * 18;
      svgEl('rect', { x:x, y:y, width:22, height:8, rx:4, fill:'#09131F', opacity:0.28 }, svg);
    }
    var trail = svgEl('path', { fill:'none', stroke:'#09131F', 'stroke-width':4, 'stroke-linecap':'round', opacity:0.55 }, svg);
    var dot = svgEl('circle', { r:12, fill:'#09131F' }, svg);
    art.appendChild(svg);
    var smooth = f.mode === 'smooth';
    return function(t){
      var s = (t % 4.6) / 4, s1 = Math.min(1, s);
      var x = 27 + s1 * 248, y = 168 - s1 * 144;
      var inBand = x > 128 && x < 188;
      if (!smooth && inBand){ y += Math.sin(t * 40) * 6; }
      var r = 12 - 6 * Math.max(0, Math.min(1, (x - 128) / 60));
      dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1)); dot.setAttribute('r', r.toFixed(1));
      band.setAttribute('opacity', smooth ? 0.1 : (0.1 + 0.12 * (0.5 + 0.5 * Math.sin(t * 4))).toFixed(3));
      if (smooth){ trail.setAttribute('d', 'M27,168 L' + x.toFixed(1) + ',' + y.toFixed(1)); trail.setAttribute('opacity', 0.55); }
      else trail.setAttribute('opacity', 0);
    };
  }
  /* 그림 다시 쓰기: 절반만(왼/오) + 물결·떠오름·열림 */
  function figImg(f){
    var frame = document.createElement('div'); frame.style.backgroundColor = curColor || '#F2E3D5'; frame.className = 'v13-les-img' + (f.half ? ' half ' + f.half : '') + (f.fx ? ' fx-' + f.fx : '');
    var im = document.createElement('img'); im.src = f.src; im.alt = ''; im.setAttribute('aria-hidden','true'); im.decoding = 'async';
    frame.appendChild(im);
    if (f.fx === 'ripple'){
      var rp = document.createElement('span'); rp.className = 'v13-les-rip';
      rp.style.left = f.at[0] + '%'; rp.style.top = f.at[1] + '%';
      rp.innerHTML = '<i></i><i></i><i></i>';
      frame.appendChild(rp);
    }
    if (f.fx === 'scan'){ var sc = document.createElement('span'); sc.className = 'v13-les-scan'; frame.appendChild(sc); }
    art.appendChild(frame);
    return null;
  }
  /* 자음 짧게 · 모음 길게 */
  function figCV(){
    var w = document.createElement('div'); w.className = 'v13-les-cv';
    w.innerHTML = '<div class="row"><b class="c">ㅁ</b><span class="v"><i>아</i></span></div><div class="row"><b class="c">ㄹ</b><span class="v"><i>오</i></span></div>';
    art.appendChild(w);
    return null;
  }

  function stopLoop(){ if (raf) cancelAnimationFrame(raf); raf = 0; }
  function loop(now){
    raf = 0;
    if (typeof current !== 'undefined' && current !== 'theory-detail'){ return; }
    if (!drawFn) return;
    drawFn((now - t0) / 1000);
    raf = requestAnimationFrame(loop);
  }

  function render(){
    stopLoop(); drawFn = null;
    var list = cardsOf(topic), n = total(), last = idx >= list.length;
    barI.style.width = ((idx + 1) / n * 100).toFixed(1) + '%';
    bar.setAttribute('aria-valuemax', n); bar.setAttribute('aria-valuenow', idx + 1);
    num.textContent = (idx + 1) + '/' + n;
    box.classList.toggle('is-last', last);
    art.innerHTML = '';
    art.classList.remove('in'); void art.offsetWidth; art.classList.add('in');
    if (last){
      setColor(C.sand);
      barI.style.backgroundColor = C.sand;
      var T = (typeof THEORY !== 'undefined' && THEORY[topic]) ? THEORY[topic] : null;
      art.innerHTML = '<div class="v13-les-end"><span class="v13-les-bigface" style="background-image:url(\'' + faceSrc() + '\')" aria-hidden="true"></span>' +
        '<p class="v13-les-endq">이걸 실전에서<br>연습해 볼까요?</p>' +
        (T && T.goLabel ? '<p class="v13-les-endsub">' + T.goLabel + '</p>' : '') + '</div>';
      line.textContent = '';
      markDone(topic);
      setTimeout(function(){ try { btnGo.focus({ preventScroll:true }); } catch(e){} }, 30);
      return;
    }
    var card = list[idx];
    setColor(C[card.c]);
    barI.style.backgroundColor = C[card.c];
    line.textContent = card.s;
    face.style.backgroundImage = 'url(\'' + faceSrc() + '\')';
    var f = card.f;
    if (f.k === 'xr') drawFn = figXR(f);
    else if (f.k === 'folds') drawFn = figFolds(f);
    else if (f.k === 'ladder') drawFn = figLadder(f);
    else if (f.k === 'cv') drawFn = figCV(f);
    else drawFn = figImg(f);
    if (drawFn){
      t0 = performance.now();
      if (reduced()){ drawFn(f.mode === 'in' ? 2.6 : 1.3); }
      else raf = requestAnimationFrame(loop);
    }
  }

  function start(i){
    topic = (typeof i === 'number' && LES[i]) ? i : 0;
    idx = 0; curColor = '';
    view.classList.add('v13-les-on');
    render();
  }

  btnNext.addEventListener('click', function(){
    if (idx < cardsOf(topic).length){ idx++; render(); if (typeof buzz === 'function') buzz(); }
  });
  btnGo.addEventListener('click', function(){
    stopLoop();
    var g = el('thGo'); if (g) g.click();
  });
  btnLater.addEventListener('click', function(){
    stopLoop();
    var b = el('thBack'); if (b) b.click();
  });

  /* show 감싸기: 이론 상세를 열면 레슨 처음부터, 떠나면 그림 멈춤 */
  var _show = window.show;
  if (typeof _show === 'function'){
    window.show = function(name){
      var r = _show.apply(this, arguments);
      try {
        if (name === 'theory-detail') start(typeof thIdx === 'number' ? thIdx : 0);
        else stopLoop();
        if (name === 'theory' || name === 'today') paintDone();
      } catch(e){ if (window.console) console.warn(e); }
      return r;
    };
  }
  paintDone();

  /* ---------- 모양 ---------- */
  var css = document.createElement('style'); css.id = 'v13LesCss';
  css.textContent =
    /* 근거·단계 글·예전 그림·주 단추는 레슨 동안 화면에서 숨김(데이터는 그대로) */
    '#view-theory-detail.v13-les-on > :not(.back-btn):not(#thTitle):not(.v13-les){display:none !important}' +
    '#view-theory-detail .th-refs,#view-theory-detail .v13-why{display:none !important}' +
    '#view-theory-detail.v13-les-on #thTitle{font-size:20px !important;line-height:28px !important;font-weight:700 !important;color:#09131F !important;margin:4px 0 0 !important}' +
    '.v13-les{display:flex;flex-direction:column;gap:14px;margin-top:12px;color:#09131F}' +
    '.v13-les-top{display:flex;align-items:center;gap:12px}' +
    '.v13-les-bar{flex:1;height:10px;border-radius:9999px;background:#E5E8EB;overflow:hidden}' +
    '.v13-les-bar i{display:block;height:100%;width:0;border-radius:9999px;background:#9CBFE9;transition:width .4s ease,background-color .4s ease}' +
    '.v13-les-num{font-size:15px;line-height:22px;font-weight:700;color:#09131F;min-width:36px;text-align:right;font-variant-numeric:tabular-nums}' +
    '.v13-les-fig{position:relative;border-radius:16px;overflow:hidden;height:clamp(220px,calc(100dvh - 430px),440px);display:flex;align-items:center;justify-content:center;background:#F2E3D5;isolation:isolate}' +
    '.v13-les-spread{position:absolute;inset:0;z-index:0;clip-path:circle(0% at 50% 55%);pointer-events:none}' +
    '.v13-les-spread.on{animation:v13LesSpread .4s ease-out forwards}' +
    '@keyframes v13LesSpread{from{clip-path:circle(0% at 50% 55%)}to{clip-path:circle(75% at 50% 55%)}}' +
    '.v13-les-art{position:relative;z-index:1;width:100%;height:100%;display:flex;align-items:center;justify-content:center;padding:12px;box-sizing:border-box}' +
    '.v13-les-art.in{animation:v13LesIn .4s ease-out}' +
    '@keyframes v13LesIn{from{opacity:0;transform:translateY(8px) scale(.98)}to{opacity:1;transform:none}}' +
    /* 해부도: 이름표·안내 글은 숨기고 그림만 */
    '.v13-les-xrw{height:100%;display:flex;align-items:center;justify-content:center}' +
    '.v13-les .xr-host.v13-les-xr{width:auto !important;max-width:none !important;height:100%;margin:0;cursor:default}' +
    '.v13-les .xr-host.v13-les-xr svg{height:100% !important;width:auto !important;max-width:100%;display:block;border-radius:0}' +
    '.v13-les .xr-host svg text,.v13-les .xr-host .labels,.v13-les .xr-host [class^="ld-"],.v13-les .xr-host [class^="ldd-"],.v13-les .xr-host [class^="tg-"],.v13-les .xr-host .cmp,.v13-les .xr-host .fx-sharr{display:none !important}' +
    '.v13-les-xrw .xr-hint,.v13-les-xrw .xr-inset-cap,.v13-les-xrw .xr-cap,.v13-les-xrw p{display:none !important}' +
    '.v13-les-svg{height:100%;max-height:300px;width:auto;max-width:100%;display:block}' +
    '.v13-les-svg.wide{width:100%;height:auto;max-height:100%}' +
    /* 그림 다시 쓰기 */
    '.v13-les-img{position:relative;height:100%;max-width:100%;aspect-ratio:3/2;overflow:hidden;border-radius:16px;display:flex;align-items:center;justify-content:center}' +
    '.v13-les-img img{display:block;width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}' +
    '.v13-les-img.half{aspect-ratio:3/4}' +
    '.v13-les-img.half img{position:absolute;top:0;height:100%;width:200%;max-width:none;object-fit:cover}' +
    '.v13-les-img.half.left img{left:0}.v13-les-img.half.right img{left:-100%}' +
    '.v13-les-img.fx-float img{animation:v13LesFloat 3.2s ease-in-out infinite}' +
    '.v13-les-img.fx-open img{transform-origin:50% 35%;animation:v13LesOpen 2.6s ease-in-out infinite}' +
    '@keyframes v13LesFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}' +
    '@keyframes v13LesOpen{0%,100%{transform:scaleY(.94)}50%{transform:scaleY(1.06)}}' +
    '.v13-les-rip{position:absolute;width:0;height:0;pointer-events:none}' +
    '.v13-les-rip i{position:absolute;left:-14px;top:-14px;width:28px;height:28px;border-radius:50%;border:3px solid #09131F;opacity:0;animation:v13LesRip 2.1s ease-out infinite}' +
    '.v13-les-rip i:nth-child(2){animation-delay:.7s}.v13-les-rip i:nth-child(3){animation-delay:1.4s}' +
    '@keyframes v13LesRip{0%{transform:scale(.4);opacity:.75}100%{transform:scale(3.4);opacity:0}}' +
    '.v13-les-scan{position:absolute;top:18%;bottom:30%;width:22%;left:0;border-radius:16px;background:rgba(9,19,31,.12);animation:v13LesScan 5s ease-in-out infinite}' +
    '@keyframes v13LesScan{0%,8%{left:0}22%,30%{left:20%}44%,52%{left:40%}66%,74%{left:60%}88%,100%{left:78%}}' +
    /* 자음·모음 막대 */
    '.v13-les-cv{width:min(100%,340px);display:flex;flex-direction:column;gap:18px}' +
    '.v13-les-cv .row{display:flex;align-items:center;gap:8px}' +
    '.v13-les-cv .c{flex:none;width:52px;height:52px;border-radius:9999px;background:#09131F;color:#fff;font-size:20px;font-weight:700;display:flex;align-items:center;justify-content:center}' +
    '.v13-les-cv .v{flex:1;height:52px;position:relative}' +
    '.v13-les-cv .v i{position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:9999px;background:#fff;color:#09131F;font-style:normal;font-size:20px;font-weight:700;display:flex;align-items:center;padding-left:18px;box-sizing:border-box;transform-origin:left center;animation:v13LesLong 2.4s ease-out infinite}' +
    '.v13-les-cv .row:nth-child(2) .v i{animation-delay:.5s}' +
    '@keyframes v13LesLong{0%{clip-path:inset(0 100% 0 0 round 9999px)}60%,100%{clip-path:inset(0 0 0 0 round 9999px)}}' +
    /* 말풍선 + 작은 얼굴 */
    '.v13-les-say{display:flex;align-items:center;gap:12px;min-height:64px}' +
    '.v13-les-face{flex:none;width:52px;height:52px;border-radius:50%;background:#F5F7F8 no-repeat 52% 16%/240%;box-shadow:inset 0 0 0 1.5px #E5E8EB}' +
    '.v13-les-line{position:relative;flex:1;margin:0;padding:12px 16px;border-radius:16px;background:#F5F7F8;font-size:20px;line-height:28px;font-weight:700;color:#09131F;word-break:keep-all}' +
    '.v13-les-line::before{content:"";position:absolute;left:-7px;top:50%;margin-top:-7px;border:7px solid transparent;border-left:0;border-right-color:#F5F7F8}' +
    '.v13-les.is-last .v13-les-say{display:none}' +
    /* 단추: 알약 */
    '.v13-les-acts{display:flex;flex-direction:column;gap:4px}' +
    '.v13-les-next,.v13-les-go{width:100%;min-height:56px;border:0;border-radius:9999px;background:#09131F;color:#fff;font-size:17px;font-weight:700;cursor:pointer}' +
    '.v13-les-later{width:100%;min-height:44px;border:0;border-radius:9999px;background:transparent;color:#09131F;font-size:17px;font-weight:700;cursor:pointer}' +
    '.v13-les-next:active,.v13-les-go:active,.v13-les-later:active{transform:scale(.97)}' +
    '.v13-les-go,.v13-les-later{display:none}' +
    '.v13-les.is-last .v13-les-next{display:none}.v13-les.is-last .v13-les-go,.v13-les.is-last .v13-les-later{display:block}' +
    /* 마지막 카드 */
    '.v13-les-end{display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px}' +
    '.v13-les-bigface{width:96px;height:96px;border-radius:50%;background:#fff no-repeat 52% 16%/240%}' +
    '.v13-les-endq{margin:0;font-size:32px;line-height:40px;font-weight:800;color:#09131F;letter-spacing:-0.02em;word-break:keep-all}' +
    '.v13-les-endsub{margin:0;font-size:17px;line-height:24px;font-weight:600;color:#09131F}' +
    /* 완료 표시: 네이비 원 + 흰 체크 */
    '.v13-thdone{flex:none;position:relative;z-index:1;width:26px;height:26px;border-radius:50%;background:#09131F;box-shadow:0 0 0 2px #fff;display:inline-flex;align-items:center;justify-content:center;align-self:flex-end;margin:0 0 6px -26px}' +
    '.v13-thdone svg{width:16px;height:16px}' +
    /* 가로: 왼쪽 그림, 오른쪽 진행·말풍선·단추 */
    '@media (orientation:landscape) and (max-height:560px){' +
      '#view-theory-detail.v13-les-on.on{display:block !important}' +
      '#view-theory-detail.v13-les-on #thTitle{display:none}' +
      '.v13-les{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);grid-template-rows:auto 1fr auto;column-gap:20px;row-gap:12px;margin-top:4px}' +
      '.v13-les-fig{grid-column:1;grid-row:1 / span 3;height:calc(100dvh - 112px);min-height:200px}' +
      '.v13-les-top{grid-column:2;grid-row:1}' +
      '.v13-les-say{grid-column:2;grid-row:2;align-self:center}' +
      '.v13-les-acts{grid-column:2;grid-row:3}' +
      '.v13-les-endq{font-size:28px;line-height:36px}' +
      '.v13-les-bigface{width:72px;height:72px}' +
    '}' +
    '@media (prefers-reduced-motion:reduce){.v13-les *{animation:none !important;transition:none !important}.v13-les-rip i{opacity:.5;transform:scale(1.6)}.v13-les-rip i + i{display:none}}' +
    'html[data-reduced="1"] .v13-les *{animation:none !important;transition:none !important}html[data-reduced="1"] .v13-les-rip i{opacity:.5;transform:scale(1.6)}html[data-reduced="1"] .v13-les-rip i + i{display:none}';
  document.head.appendChild(css);
})();
