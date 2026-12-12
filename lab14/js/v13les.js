/* =====================================================================
   벨칸토 코치 13차 — 이론 6주제를 '짧은 카드 레슨'으로 (시험판 bc-13-app 전용, 사용자 피드백 12-12)
   - 이론 주제를 누르면 3~5장 카드가 한 장씩 넘어가요: 위 진행 막대(1/5) · 큰 움직이는 그림 · 선생님 얼굴+한 줄 · '다음'
   - 마지막 카드: '이걸 실전에서 연습해 볼까요?' + '연습하러 가기'(그 주제의 #thGo) + '나중에 할게요'(#thBack)
   - 끝내면 이론 목록 그 주제에 완료 표시(네이비 원 + 흰 체크), localStorage bc13_th_done
   - 근거·근거 보기·단계 글은 화면에서 숨기기만 함(THEORY·BCTheory6 데이터와 v13.js thSync는 그대로)
   - 그림: xrayfig.js 해부도(BCFig.XRay)와 img/v3/drill 그림을 다시 씀 + 간단한 SVG. 새 그림 파일 없음
   - 움직임 줄이기(prefers-reduced-motion · html[data-reduced])에서는 움직임 끔 (소리는 그대로 남)
   - 12-12 2차(th2): 카드 바탕 = 바른 것 초록(#CFF0DE)·틀린 것 빨강(#FAD4D5)·설명 모래(#F2E3D5), 틀린 곳은 그림에 빨갛게.
     카드가 나오면 선생님 목소리(기기 음성 합성 — 남자 파트는 BCBreathVoice.pick()의 남자 목소리)로 한 줄을 읽고,
     이어서 예시 소리(BCSound.voice.example — 연습 화면 예시와 같은 합성 목소리)가 나오며 그림이 소리에 맞춰 움직임.
     🔊 = 다시 듣기. 자동 재생이 막히면 🔊가 깜박이고 '다음'을 누를 때 같이 남.
     후두 위치·모음과 딕션(+울림 맞추기 턱 카드)은 v13headfig.js(BCHeadFig, XRay와 같은 방식의 머리·목 단면) 그림.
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
  /* 카드 바탕: 바른 것 = 초록, 틀린 것 = 빨강, 설명 = 모래 (글은 모두 네이비) */
  var C = { g:'#CFF0DE', b:'#FAD4D5', n:'#F2E3D5', blue:'#9CBFE9', coral:'#FF8369', lav:'#C3BDE9', sand:'#F2E3D5' };
  var TONE_LABEL = { g:'바른 것', b:'틀린 것', n:'설명' };
  var IMG = { lar:'img/v3/drill/larynx_a.webp', hum:'img/v3/drill/larynx_b.webp', vert:'img/v3/drill/vertical_a.webp', vow:'img/v3/drill/vowels_a.webp' };
  /* 머리·목 단면(v13headfig.js) 자세 */
  function HV(v, o){ var p = window.BCHeadFig ? BCHeadFig.vowel(v) : {}; if (o) for (var k in o) p[k] = o[k]; return p; }
  function HM(a, b, u, o){ var p = window.BCHeadFig ? BCHeadFig.mix(BCHeadFig.vowel(a), BCHeadFig.vowel(b), u) : {}; if (o) for (var k in o) p[k] = o[k]; return p; }

  /* ---------- 6주제 카드 (한 줄 25자 안쪽)
     t: g 바른 것(초록) · b 틀린 것(빨강) · n 설명(모래)
     f: 그림  ·  x: 설명 다음에 나오는 예시 소리(BCSound 합성 목소리 — 연습 화면 예시와 같은 소리 엔진)
     hf 그림의 pose(e)는 예시 소리 한 음(e: i 몇째 음, up 0~1 높이, v 모음)마다 단면 자세 ---------- */
  var LES = [
    [ /* 0 숨과 지지 */
      { t:'g', f:{ k:'xr', st:'good', mode:'in', crop:'full' }, x:{ k:'sus', kind:'good', v:'a', d:2.4, pre:1.6 }, s:'숨은 배와 갈비뼈 옆으로 넓게 들어와요' },
      { t:'b', f:{ k:'xr', st:'chest', mode:'in', crop:'full', fx:{ sh:1 } }, x:{ k:'sus', kind:'collapse', v:'a', d:2.4, pre:1.6 }, s:'어깨는 올리지 않아요' },
      { t:'g', f:{ k:'xr', st:'good', mode:'phon', crop:'full' }, x:{ k:'sus', kind:'good', v:'a', d:3.2 }, s:'내쉴 때도 갈비뼈는 넓게 지켜요' },
      { t:'b', f:{ k:'xr', st:'collapse', mode:'phon', crop:'full', fx:{ dia:1 } }, x:{ k:'sus', kind:'collapse', v:'o', d:3.2 }, s:'숨이 한 번에 빠지면 소리가 꺼져요' },
      { t:'g', f:{ k:'xr', st:'good', mode:'cycle', crop:'full' }, x:{ k:'sus', kind:'good', v:'o', d:3.4, pre:1.6 }, s:'숨은 천천히, 고르게 내보내요' }
    ],
    [ /* 1 성구와 파사지오 */
      { t:'n', f:{ k:'folds', w:32, amp:16, hz:1.1 }, x:{ k:'sus', kind:'good', v:'a', m:-9, d:2.2 }, s:'낮은 소리는 성대가 두껍게 닿아요' },
      { t:'n', f:{ k:'folds', w:11, amp:9, hz:2.2 }, x:{ k:'sus', kind:'good', v:'a', m:6, d:2.2 }, s:'높은 소리는 성대가 얇게 닿아요' },
      { t:'n', f:{ k:'ladder', mode:'band' }, x:{ k:'ladder' }, s:'둘이 바뀌는 곳이 파사지오예요' },
      { t:'b', f:{ k:'ladder', mode:'break' }, x:{ k:'ladder', brk:1 }, s:'밀어붙이면 그곳에서 소리가 끊겨요' },
      { t:'g', f:{ k:'ladder', mode:'smooth' }, x:{ k:'ladder' }, s:'그곳을 끊기지 않게 이어 불러요' }
    ],
    [ /* 2 올바른 발성 */
      { t:'g', f:{ k:'xr', st:'good', mode:'phon', crop:'head' }, x:{ k:'sus', kind:'good', v:'a', d:2.6 }, s:'성대가 부드럽게 닫혀야 좋은 소리' },
      { t:'b', f:{ k:'xr', st:'pressed', mode:'phon', crop:'head', fx:{ neck:1 } }, x:{ k:'sus', kind:'pressed', v:'a', d:2.6 }, s:'목에 힘을 주면 소리가 조여요' },
      { t:'b', f:{ k:'xr', st:'breathy', mode:'phon', crop:'head', fx:{ breathy:1 } }, x:{ k:'sus', kind:'breathy', v:'a', d:2.6 }, s:'힘이 너무 빠지면 숨이 새요' },
      { t:'g', f:{ k:'folds', w:20, amp:12, hz:1.6 }, x:{ k:'sus', kind:'good', v:'o', d:2.6 }, s:'그 가운데, 편하게 닫힌 소리예요' }
    ],
    [ /* 3 울림 맞추기 */
      { t:'n', f:{ k:'xr', st:'good', mode:'phon', crop:'head' }, x:{ k:'sus', kind:'good', v:'a', d:2.6 }, s:'목과 입 안은 소리의 울림통이에요' },
      { t:'g', f:{ k:'img', src:IMG.hum, half:'right', fx:'ripple', at:[80,44] }, x:{ k:'hum' }, s:'울림이 맞으면 작은 힘으로 커져요' },
      { t:'g', f:{ k:'hf', crop:'head', pose:function(e){ return HV('a', { jaw:0.4 + 0.6 * e.up, mark:{ glow:'jaw', tone:'good' } }); } }, x:{ k:'scale', v:'a' }, s:'높은 음일수록 턱을 세로로 열어요' },
      { t:'b', f:{ k:'hf', crop:'head', pose:function(e){ return HV('a', { jaw:0.22, lip:-0.9, mark:{ glow:'jaw', tone:'bad' } }); } }, x:{ k:'scale', v:'a', flat:1 }, s:'턱을 닫은 채 올라가면 소리가 납작해요' }
    ],
    [ /* 4 후두 위치 — 머리·목 단면 */
      { t:'g', f:{ k:'hf', crop:'head', pose:function(e){ return HV('a', { jaw:0.45 + 0.35 * e.up, lo:7, mark:{ glow:'neck', tone:'good' } }); } }, x:{ k:'scale', v:'a' }, s:'목울대(후두)는 편하게 제자리에' },
      { t:'b', f:{ k:'hf', crop:'head', pose:function(e){ return HV('a', { jaw:0.45 + 0.3 * e.up, lo:7 - 20 * e.up, ten:e.up, mark:{ lar:e.up > 0.2 ? 'up' : null, glow:e.up > 0.6 ? 'neck' : null, tone:'bad' } }); } }, x:{ k:'scale', v:'a', lar:1 }, s:'음 따라 올라가면 목이 조여요' },
      { t:'g', f:{ k:'hf', crop:'head', pose:function(e){ return HV('o', { lo:13, mark:{ lar:'down', tone:'good' } }); } }, x:{ k:'sus', kind:'good', v:'o', m:-2, d:2.6 }, s:'제자리에 두면 소리가 깊어져요' },
      { t:'b', f:{ k:'hf', crop:'head', pose:function(e){ return HV('a', { jaw:0.55, lo:22, rx:183, mark:{ lar:'down', glow:'tongue', tone:'bad' } }); } }, x:{ k:'sus', kind:'good', v:'a', d:2.2, pmod:{ lar:0.82, tilt:2600 } }, s:'억지로 누르지는 않아요' }
    ],
    [ /* 5 모음과 딕션 — 머리·목 단면 */
      { t:'n', f:{ k:'hf', crop:'mouth', pose:function(e){ return HV(e.v || 'a'); } }, x:{ k:'vowels' }, s:'모음마다 혀와 입 모양이 달라요' },
      { t:'b', f:{ k:'hf', crop:'mouth', pose:function(e){ return HM('i', 'e', 0.95, { mark:{ glow:'tonguetop', tone:'bad' } }); } }, x:{ k:'sus', kind:'good', v:'e', d:2.0 }, s:'혀가 내려가면 “이”가 “에”처럼 들려요' },
      { t:'g', f:{ k:'hf', crop:'mouth', pose:function(e){ return HV('a', { jaw:0.7 + 0.3 * e.up, mark:{ glow:'jaw', tone:'good' } }); } }, x:{ k:'scale', v:'a' }, s:'높은 음에선 모음이 조금 열려요' },
      { t:'g', f:{ k:'hf', crop:'mouth', pose:function(e){ return HM('i', 'e', 0.35, { mark:{ glow:'tonguetop', tone:'good' } }); } }, x:{ k:'sus', kind:'good', v:'i', m:5, d:2.2 }, s:'그건 실수가 아니에요, 자연스러워요' },
      { t:'g', f:{ k:'cv' }, x:{ k:'cv' }, s:'자음은 짧게, 모음은 길게' }
    ]
  ];
  window.BCLesson13 = { list:LES, tone:TONE_LABEL };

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
    '<div class="v13-les-say"><span class="v13-les-face" aria-hidden="true"></span><p class="v13-les-line" aria-live="polite"></p>' +
      '<button type="button" class="v13-les-snd press" aria-label="다시 듣기"><span aria-hidden="true">🔊</span></button></div>' +
    '<div class="v13-les-acts">' +
      '<button type="button" class="v13-les-next press">다음</button>' +
      '<button type="button" class="v13-les-go press">연습하러 가기</button>' +
      '<button type="button" class="v13-les-later">나중에 할게요</button>' +
    '</div>';
  var title = el('thTitle');
  if (title && title.parentNode === view) view.insertBefore(box, title.nextSibling); else view.appendChild(box);
  var Q = function(s){ return box.querySelector(s); };
  var barI = Q('.v13-les-bar i'), bar = Q('.v13-les-bar'), num = Q('.v13-les-num'), fig = Q('.v13-les-fig'), spread = Q('.v13-les-spread'), art = Q('.v13-les-art');
  var face = Q('.v13-les-face'), line = Q('.v13-les-line'), btnNext = Q('.v13-les-next'), btnGo = Q('.v13-les-go'), btnLater = Q('.v13-les-later'), btnSnd = Q('.v13-les-snd');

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
    /* 틀린 카드: 숨 새는 안개도 빨강으로(그림 안 색만 바꿈) */
    try { var ms = host.querySelectorAll('#' + xr.id + 'mistg stop'); for (var m = 0; m < ms.length; m++) ms[m].setAttribute('stop-color', '#E5484D'); } catch(e){}
    return function(t, s){
      var P, u;
      if (s >= 0 && SND.x){
        /* 예시 소리에 맞춤: (pre 동안 들숨) → 소리 나는 동안 phon → 끝나면 쉼 */
        var pre = SND.x.pre || 0, dur = SND.dur || 2;
        if (s < pre){ u = F.ease(s / pre); P = F.bodyParams(st, 'inhale', u); P.air = -1; }
        else if (s < pre + dur){ P = F.bodyParams(st, 'phon', Math.min(1, (s - pre) / dur)); }
        else { P = F.bodyParams(st, 'rest', Math.min(1, (s - pre - dur) / 1.2)); }
        if (f.fx) P.fx = f.fx;
        try { xr.update(P, t); } catch(e){}
        return;
      }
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
    return function(t, s){
      /* 소리가 날 때만 떨림, 조용할 때는 살짝 열린 채 숨 쉼 */
      var on = s >= 0 ? sndOn(s) : true;
      var a = on ? 1 + amp * Math.abs(Math.sin(t * Math.PI * hz * (s >= 0 ? 6 : 1))) : 8 + 3 * Math.sin(t * 1.4);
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
    var smooth = f.mode === 'smooth', brk = f.mode === 'break';
    function rung(i){ return [27 + i * 31, 166 - i * 18]; }
    return function(t, ss){
      var e = ss >= 0 ? sndAt(ss) : null;
      if (ss >= 0){
        /* 예시 소리의 몇째 음인지에 맞춰 점이 그 계단에 */
        var ix = e ? e.i : (ss < 0.1 ? 0 : 8), k = e ? Math.min(1, (ss - e.a) / 0.12) : 1, pv = rung(Math.max(0, ix - 1)), nx = rung(ix);
        var px = e && ix > 0 ? pv[0] + (nx[0] - pv[0]) * k : nx[0], py = e && ix > 0 ? pv[1] + (nx[1] - pv[1]) * k : nx[1];
        if (brk && e && ix === 5 && ss - e.a < 0.35){ py += Math.sin(t * 60) * 7; }
        var rr = 12 - 6 * Math.max(0, Math.min(1, (px - 128) / 60));
        dot.setAttribute('cx', px.toFixed(1)); dot.setAttribute('cy', py.toFixed(1)); dot.setAttribute('r', rr.toFixed(1));
        dot.setAttribute('fill', brk && ix >= 5 ? '#E5484D' : '#09131F');
        band.setAttribute('opacity', brk ? 0.22 : 0.12);
        band.setAttribute('fill', brk ? '#E5484D' : '#09131F');
        if (!brk){ trail.setAttribute('d', 'M27,166 L' + px.toFixed(1) + ',' + py.toFixed(1)); trail.setAttribute('opacity', smooth ? 0.55 : 0.3); }
        else { trail.setAttribute('d', 'M27,166 L' + Math.min(px, 151).toFixed(1) + ',' + Math.max(py, 94).toFixed(1)); trail.setAttribute('opacity', 0.55); }
        return;
      }
      var s = (t % 4.6) / 4, s1 = Math.min(1, s);
      var x = 27 + s1 * 248, y = 168 - s1 * 144;
      var inBand = x > 128 && x < 188;
      if (brk && inBand){ y += Math.sin(t * 40) * 6; }
      dot.setAttribute('fill', brk && x > 160 ? '#E5484D' : '#09131F');
      band.setAttribute('fill', brk ? '#E5484D' : '#09131F');
      var r = 12 - 6 * Math.max(0, Math.min(1, (x - 128) / 60));
      dot.setAttribute('cx', x.toFixed(1)); dot.setAttribute('cy', y.toFixed(1)); dot.setAttribute('r', r.toFixed(1));
      band.setAttribute('opacity', smooth ? 0.1 : brk ? 0.22 : 0.12);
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
    /* 물결·열림은 예시 소리가 나는 동안만 */
    return function(t, s){ var on = s >= 0 ? sndOn(s) : false; if (on !== frame.classList.contains('snd')) frame.classList.toggle('snd', on); };
  }
  /* 자음 짧게 · 모음 길게 */
  function figCV(){
    var w = document.createElement('div'); w.className = 'v13-les-cv';
    w.innerHTML = '<div class="row"><b class="c">ㅁ</b><span class="v"><i>아</i></span></div><div class="row"><b class="c">ㄹ</b><span class="v"><i>오</i></span></div>';
    art.appendChild(w);
    var rows = w.querySelectorAll('.row'), bars = w.querySelectorAll('.v i'), cs = w.querySelectorAll('.c');
    /* 두 줄: 자음 동그라미는 소리 시작 순간만 진하게, 모음 막대는 소리 길이만큼 자람 */
    return function(t, s){
      var tl = s >= 0 ? SND.tl : null;
      for (var r = 0; r < bars.length; r++){
        var e = tl && tl[r], fr = 1, hot = false;
        if (tl){ fr = !e ? 0 : s < e.a ? 0 : Math.min(1, (s - e.a) / e.d); hot = e && s >= e.a && s < e.a + 0.18; }
        bars[r].style.clipPath = 'inset(0 ' + ((1 - fr) * 100).toFixed(1) + '% 0 0 round 9999px)';
        cs[r].style.opacity = hot || !tl ? 1 : 0.55;
        cs[r].style.transform = hot ? 'scale(1.12)' : '';
      }
    };
  }

  /* 머리·목 단면(v13headfig.js): 예시 소리 한 음마다 pose(e) 자세로 옮겨 감 */
  function figHF(f){
    var H = window.BCHeadFig;
    if (!H){ return figImg({ src:IMG.lar, half:'left', fx:'float' }); }
    var wrap = document.createElement('div'); wrap.className = 'v13-les-hfw';
    art.appendChild(wrap);
    var hf = H.create(wrap, { crop:f.crop || 'head' });
    hf.svg.setAttribute('role','img'); hf.svg.removeAttribute('aria-hidden'); hf.svg.setAttribute('aria-label','머리와 목 옆 단면 그림');
    var last = null;
    function poseOf(e){ var p = f.pose ? f.pose(e || { i:0, up:0, v:'a' }) : H.base(); return p; }
    function ease(u){ u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
    var draw = function(t, s){
      var tl = SND.tl, e = null, prev = null, P, amp = 0;
      if (s < 0){
        /* 소리 없을 때: 같은 순서를 조용히 되풀이(움직임만, 성대 떨림 없음) */
        tl = DRY.tl; var L = DRY.end + 1.4; s = tl && tl.length ? t % L : 0; amp = 0;
        if (!tl || !tl.length){ P = poseOf(null); P.t = t; P.amp = 0; hf.set(P); return; }
      }
      for (var i = 0; i < tl.length; i++){ if (s >= tl[i].a){ prev = e; e = tl[i]; } }
      if (!e){ P = poseOf(tl[0]); P.amp = 0; }
      else {
        var to = poseOf(e), from = prev ? poseOf(prev) : to, u = ease((s - e.a) / 0.22);
        P = H.mix(from, to, u); P.mark = to.mark;
        var inN = s < e.a + e.d;
        amp = draw.dry ? 0 : (inN ? Math.min(1, (s - e.a) / 0.06) : Math.max(0, 1 - (s - e.a - e.d) / 0.15));
        if (SND.tl !== tl) amp = 0;
        P.amp = amp;
      }
      P.t = t; last = P; hf.set(P);
    };
    draw.hf = hf;
    return draw;
  }

  /* =====================================================================
     소리: 선생님 한 줄(음성 합성) → 예시 소리(BCSound) — 그림은 예시 소리 시각에 맞춤
     ===================================================================== */
  var SND = { on:false, t0:0, dur:0, end:0, tl:null, x:null }, DRY = { tl:null, end:0 };
  var AU = { tok:0, timers:[], u:null, blocked:false, playing:false };
  var LOG = [];
  function logEv(k, extra){ var o = { k:k, ms:Math.round(performance.now()) }; if (extra) for (var q in extra) o[q] = extra[q]; LOG.push(o); if (LOG.length > 200) LOG.shift(); }
  function actx(){ try { return typeof window.ensureCtx === 'function' ? window.ensureCtx() : null; } catch(e){ return null; } }
  function sndT(){ if (!SND.on && !SND.tl) return -1; var c = actx(); if (!c || !SND.tl) return -1; var s = c.currentTime - SND.t0; return s; }
  function sndOn(s){ var tl = SND.tl; if (!tl) return false; for (var i = 0; i < tl.length; i++){ if (s >= tl[i].a && s < tl[i].a + tl[i].d) return true; } return false; }
  function sndAt(s){ var tl = SND.tl, e = null; if (!tl) return null; for (var i = 0; i < tl.length; i++){ if (s >= tl[i].a) e = tl[i]; } return e; }
  function voiceId(){ try { var v = window.BCPrefs && BCPrefs.voice ? BCPrefs.voice() : 'tenor'; return (typeof VOICES !== 'undefined' && VOICES[v]) ? v : 'tenor'; } catch(e){ return 'tenor'; } }
  function vInfo(){ try { return VOICES[voiceId()] || {}; } catch(e){ return {}; } }
  function maleTeacher(){
    try { if (window.BCBreathVoice && BCBreathVoice.male) return !!BCBreathVoice.male(); } catch(e){}
    try { return /테너|바리톤|베이스/.test(typeof partVal !== 'undefined' ? partVal : ''); } catch(e2){ return false; }
  }
  /* 여자 선생님 목소리: 이름에 여자 표시가 있는 한국어 목소리 → 없으면 첫 한국어 목소리 */
  function pickFemale(){
    var vs = [];
    try { vs = window.speechSynthesis ? speechSynthesis.getVoices().filter(function(v){ return /^ko/i.test(v.lang || ''); }) : []; } catch(e){}
    var fm = vs.filter(function(v){ return /female|heami|sunhi|yuna|sora|seoyeon|jimin|yujin|해미|선히|유나|소라|서연|여성|여자|ko-kr-x-ism|ko-kr-x-koa/i.test(v.name + ' ' + v.voiceURI); });
    fm.sort(function(a, b){ return (/natural|online/i.test(b.name) ? 1 : 0) - (/natural|online/i.test(a.name) ? 1 : 0); });
    return fm[0] || vs[0] || null;
  }
  function speak(text, done){
    var fin = false, tok = AU.tok, t0 = performance.now();
    function end(why){ if (fin) return; fin = true; logEv('sayEnd', { why:why }); if (tok === AU.tok) done(); }
    logEv('say', { s:text, male:maleTeacher() });
    if (!text || !window.speechSynthesis || !window.SpeechSynthesisUtterance){ AU.timers.push(setTimeout(function(){ end('none'); }, 200)); return; }
    try {
      var u = new SpeechSynthesisUtterance(text), male = maleTeacher();
      u.lang = 'ko-KR'; u.rate = 1.0;
      if (male && window.BCBreathVoice && BCBreathVoice.pick){ var pk = BCBreathVoice.pick(); if (pk.v) u.voice = pk.v; u.pitch = pk.male ? 1.0 : 0.55; }
      else { var fv = pickFemale(); if (fv) u.voice = fv; u.pitch = 1.0; }
      LOG.voice = (u.voice ? u.voice.name : '(기본 한국어)') + ' · pitch ' + u.pitch;
      u.onend = function(){ end('end'); };
      u.onerror = function(ev){ if (ev && ev.error === 'not-allowed'){ AU.blocked = true; needTap(true); } end('err:' + (ev && ev.error)); };
      AU.u = u;
      speechSynthesis.cancel(); speechSynthesis.speak(u);
      /* 목소리가 끝 신호를 안 주는 기기 대비: 글자 수로 어림한 시간 뒤엔 넘어감 */
      AU.timers.push(setTimeout(function(){ end('timeout'); }, 1400 + text.length * 210));
    } catch(e){ end('fail'); }
  }
  function P(){ return window.BCSound && BCSound.piano; }
  function vex(o){ var v = voiceId(); try { return BCSound.voice.example(v, o); } catch(e){ return o.at + (o.dur || 1); } }
  function pNote(m, t, d){ var p = P(); if (p) try { p.note(m, { at:t, dur:d, vel:0.18 }); } catch(e){} }
  /* 합성기 모음 포먼트를 그 순간만 바꿔 만들고 바로 되돌림(v13res.js 턱 열기 예시와 같은 방법) */
  function withVow(v, k1, k2, fn){
    if (typeof VOW === 'undefined') return fn();
    var g = vInfo().female ? 'f' : 'm', o = VOW[g] && VOW[g][v]; if (!o) return fn();
    VOW[g][v] = [o[0] * k1, o[1] * k2, o[2]];
    try { return fn(); } finally { VOW[g][v] = o; }
  }
  /* 예시 소리 만들기. dry = 소리 없이 시간표만. 돌려줌 {end(초, at부터), tl:[{a,d,i,up,v}]} */
  function buildEx(x, at, dry, c){
    var def = vInfo().def || 57, tl = [], t = 0;
    function play(o){ if (dry) return o.at + o.dur; var r = vex(o); return r; }
    if (!x) return { end:0, tl:tl };
    if (x.k === 'sus'){
      var pre = x.pre || 0, m = def + (x.m || 0);
      var o = { kind:x.kind || 'good', vowel:x.v || 'a', midi:m, dur:x.d || 2.4, at:at + pre };
      if (x.pmod) o.pmod = x.pmod;
      play(o); tl.push({ a:pre, d:o.dur, i:0, up:0, v:o.vowel }); t = pre + o.dur;
    } else if (x.k === 'scale'){
      var R = def - 5, st = [0, 2, 4, 5, 7];
      for (var i = 0; i < st.length; i++){
        var d = i === st.length - 1 ? 1.1 : 0.6, up = i / (st.length - 1);
        var so = { kind:'good', vowel:x.v || 'a', midi:R + st[i], dur:d, at:at + t };
        if (x.lar) so.pmod = { lar:+(1 + 0.2 * up).toFixed(3) };
        if (x.flat){ so.pmod = { flatF1:+(1 - 0.18 * up).toFixed(3) }; if (up >= 0.7) so.kind = 'pressed'; }
        if (x.flat && !dry){ (function(oo, uu){ withVow(oo.vowel, 1 - 0.18 * uu, 1 + 0.35 * uu, function(){ return vex(oo); }); })(so, up); }
        else play(so);
        if (!dry) pNote(R + st[i], at + t, d * 0.9);
        tl.push({ a:t, d:d, i:i, up:up, v:so.vowel }); t += d;
      }
    } else if (x.k === 'ladder'){
      var R2 = def - 7, st2 = [0, 2, 4, 5, 7, 9, 11, 12, 14];
      for (var j = 0; j < st2.length; j++){
        var d2 = j === st2.length - 1 ? 0.9 : 0.42, up2 = j / 8;
        if (x.brk && j === 5) t += 0.18; /* 끊김: 잠깐 빈 뒤 다른 소리로 */
        var lo = { kind:x.brk ? (j < 5 ? 'pressed' : 'breathy') : 'good', vowel:'a', midi:R2 + st2[j], dur:d2, at:at + t };
        play(lo); if (!dry) pNote(R2 + st2[j], at + t, d2 * 0.9);
        tl.push({ a:t, d:d2, i:j, up:up2, v:'a' }); t += d2;
      }
    } else if (x.k === 'vowels'){
      var seq = ['a', 'e', 'i', 'o', 'u'], R3 = def - 3;
      for (var k = 0; k < seq.length; k++){
        play({ kind:'good', vowel:seq[k], midi:R3, dur:1.0, at:at + t });
        tl.push({ a:t, d:1.0, i:k, up:0, v:seq[k] }); t += 1.3;
      }
      t -= 0.3;
    } else if (x.k === 'hum'){
      var R4 = def - 3;
      if (!dry && c && window.BCSound && BCSound.out){
        try { var lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900; lp.Q.value = 0.5; lp.connect(BCSound.out()); AU.lp = lp;
          vex({ kind:'good', vowel:'u', midi:R4, dur:1.2, at:at, gain:0.3, dest:lp }); } catch(e){}
      }
      tl.push({ a:0, d:1.2, i:0, up:0, v:'u' });
      play({ kind:'good', vowel:'a', midi:R4, dur:1.8, at:at + 1.4 });
      tl.push({ a:1.4, d:1.8, i:1, up:1, v:'a' }); t = 3.2;
    } else if (x.k === 'cv'){
      var R5 = def - 3;
      play({ kind:'good', vowel:'a', midi:R5, dur:1.4, at:at }); tl.push({ a:0, d:1.4, i:0, up:0, v:'a' });
      play({ kind:'good', vowel:'o', midi:R5 + 2, dur:1.4, at:at + 1.7 }); tl.push({ a:1.7, d:1.4, i:1, up:1, v:'o' }); t = 3.1;
    }
    return { end:t, tl:tl };
  }
  function clearTimers(){ for (var i = 0; i < AU.timers.length; i++) clearTimeout(AU.timers[i]); AU.timers = []; }
  function stopAudio(){
    AU.tok++; clearTimers();
    try { if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel(); } catch(e){}
    if (AU.playing){ try { if (window.BCSound && BCSound.stop) BCSound.stop(); } catch(e2){} }
    try { if (AU.lp){ AU.lp.disconnect(); AU.lp = null; } } catch(e3){}
    AU.playing = false; SND.on = false; SND.tl = null; SND.x = null;
    box.classList.remove('talk'); btnSnd.classList.remove('on');
  }
  function endText(){ var q = box.querySelector('.v13-les-endq'); var t = q ? (q.innerText || q.textContent || '') : ''; return t.replace(/\s+/g, ' ').trim() || '이걸 실전에서 연습해 볼까요?'; }
  function needTap(on){ btnSnd.classList.toggle('need', !!on); }
  /* 카드 하나 들려주기: 한 줄 읽기 → 예시 소리 */
  function playCard(card, textOnly){
    stopAudio();
    var tok = AU.tok;
    var c = actx();
    try { if (c && c.state === 'suspended') c.resume(); } catch(e){}
    box.classList.add('talk'); btnSnd.classList.add('on');
    speak(textOnly || card.s, function(){
      if (tok !== AU.tok) return;
      box.classList.remove('talk');
      if (textOnly || !card.x || !window.BCSound || !BCSound.voice){ btnSnd.classList.remove('on'); return; }
      var cc = actx(); if (!cc){ btnSnd.classList.remove('on'); return; }
      try { if (cc.state === 'suspended') cc.resume(); } catch(e){}
      if (cc.state !== 'running'){ AU.blocked = true; needTap(true); }
      var at = cc.currentTime + 0.12;
      var r = buildEx(card.x, at, false, cc);
      AU.playing = true;
      SND.on = true; SND.t0 = at; SND.tl = r.tl; SND.x = card.x; SND.end = r.end;
      SND.dur = r.tl.length ? r.tl[r.tl.length - 1].a + r.tl[r.tl.length - 1].d - (card.x.pre || 0) : 0;
      logEv('ex', { x:card.x.k, end:+r.end.toFixed(2), notes:r.tl.length, ctx:cc.state });
      if (!raf && drawFn && !reduced()){ raf = requestAnimationFrame(loop); }
      AU.timers.push(setTimeout(function(){
        if (tok !== AU.tok) return;
        logEv('exEnd'); AU.playing = false; SND.on = false; btnSnd.classList.remove('on');
        /* 끝난 뒤 1.4초는 마지막 자세 유지, 그다음 조용한 되풀이로 */
        AU.timers.push(setTimeout(function(){ if (tok === AU.tok){ SND.tl = null; SND.x = null; } }, 1400));
      }, Math.max(300, (r.end + 0.15) * 1000)));
    });
  }

  window.BCLesson13.log = LOG;
  window.BCLesson13.state = function(){ return { snd:SND, dry:DRY, au:{ blocked:AU.blocked, playing:AU.playing }, topic:topic, idx:idx, hf:(drawFn && drawFn.hf) ? drawFn.hf.get() : null, voice:LOG.voice || '' }; };

  function stopLoop(){ if (raf) cancelAnimationFrame(raf); raf = 0; }
  function loop(now){
    raf = 0;
    if (typeof current !== 'undefined' && current !== 'theory-detail'){ return; }
    if (!drawFn) return;
    drawFn((now - t0) / 1000, sndT());
    raf = requestAnimationFrame(loop);
  }

  function render(){
    stopLoop(); drawFn = null; stopAudio();
    var list = cardsOf(topic), n = total(), last = idx >= list.length;
    barI.style.width = ((idx + 1) / n * 100).toFixed(1) + '%';
    bar.setAttribute('aria-valuemax', n); bar.setAttribute('aria-valuenow', idx + 1);
    num.textContent = (idx + 1) + '/' + n;
    box.classList.toggle('is-last', last);
    art.innerHTML = '';
    art.classList.remove('in'); void art.offsetWidth; art.classList.add('in');
    if (last){
      setColor(C.sand);
      box.removeAttribute('data-tone'); fig.removeAttribute('data-tone');
      var T = (typeof THEORY !== 'undefined' && THEORY[topic]) ? THEORY[topic] : null;
      art.innerHTML = '<div class="v13-les-end"><span class="v13-les-bigface" style="background-image:url(\'' + faceSrc() + '\')" aria-hidden="true"></span>' +
        '<p class="v13-les-endq">이걸 실전에서<br>연습해 볼까요?</p>' +
        (T && T.goLabel ? '<p class="v13-les-endsub">' + T.goLabel + '</p>' : '') + '</div>';
      line.textContent = '';
      markDone(topic);
      /* 마지막 장 글(다른 파일이 바꿀 수 있음 — 예: 모음과 딕션은 '잘 봤어요!')을 그대로 읽음 */
      var tokE = AU.tok; setTimeout(function(){ if (tokE === AU.tok) playCard(null, endText()); }, 0);
      setTimeout(function(){ try { btnGo.focus({ preventScroll:true }); } catch(e){} }, 30);
      return;
    }
    var card = list[idx], tone = card.t || 'n';
    setColor(C[tone] || C[card.c] || C.n);
    box.setAttribute('data-tone', tone); fig.setAttribute('data-tone', tone);
    fig.setAttribute('aria-label', TONE_LABEL[tone] || '');
    line.textContent = card.s;
    /* 소리 없을 때 그림이 조용히 되풀이할 시간표 */
    DRY = card.x ? buildEx(card.x, 0, true) : { tl:null, end:0 };
    face.style.backgroundImage = 'url(\'' + faceSrc() + '\')';
    var f = card.f;
    if (f.k === 'xr') drawFn = figXR(f);
    else if (f.k === 'folds') drawFn = figFolds(f);
    else if (f.k === 'ladder') drawFn = figLadder(f);
    else if (f.k === 'cv') drawFn = figCV(f);
    else if (f.k === 'hf') drawFn = figHF(f);
    else drawFn = figImg(f);
    if (drawFn){
      t0 = performance.now();
      if (reduced()){ drawStill(f); }
      else raf = requestAnimationFrame(loop);
    }
    /* 한 줄 읽기 → 예시 소리 (움직임 줄이기여도 소리는 남) */
    playCard(card);
  }
  /* 움직임 줄이기: 한 장면만(예시의 마지막 음 자세) */
  function drawStill(f){
    if (!drawFn) return;
    var tl = DRY.tl, e = tl && tl.length ? tl[tl.length - 1] : null;
    if (f.k === 'hf' && e){ SND.tl = tl; drawFn(1.3, e.a + 0.3); SND.tl = null; return; }
    drawFn(f.mode === 'in' ? 2.6 : 1.3, -1);
  }

  function start(i){
    topic = (typeof i === 'number' && LES[i]) ? i : 0;
    idx = 0; curColor = '';
    view.classList.add('v13-les-on');
    render();
  }

  btnNext.addEventListener('click', function(){
    needTap(false);
    if (idx < cardsOf(topic).length){ idx++; render(); if (typeof buzz === 'function') buzz(); }
  });
  /* 🔊 다시 듣기: 지금 카드의 한 줄 + 예시 소리 */
  btnSnd.addEventListener('click', function(){
    needTap(false);
    var list = cardsOf(topic);
    if (idx >= list.length) playCard(null, endText()); else playCard(list[idx]);
  });
  btnGo.addEventListener('click', function(){
    stopLoop(); stopAudio();
    var g = el('thGo'); if (g) g.click();
  });
  btnLater.addEventListener('click', function(){
    stopLoop(); stopAudio();
    var b = el('thBack'); if (b) b.click();
  });

  /* show 감싸기: 이론 상세를 열면 레슨 처음부터, 떠나면 그림 멈춤 */
  var _show = window.show;
  if (typeof _show === 'function'){
    window.show = function(name){
      var r = _show.apply(this, arguments);
      try {
        if (name === 'theory-detail') start(typeof thIdx === 'number' ? thIdx : 0);
        else { stopLoop(); stopAudio(); }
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
    '.v13-les-bar i{display:block;height:100%;width:0;border-radius:9999px;background:#09131F;transition:width .4s ease}' +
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
    '.v13-les .xr-host svg text,.v13-les .xr-host .labels,.v13-les .xr-host [class^="ld-"],.v13-les .xr-host [class^="ldd-"],.v13-les .xr-host [class^="tg-"],.v13-les .xr-host .cmp{display:none !important}' +
    '.v13-les-xrw .xr-hint,.v13-les-xrw .xr-inset-cap,.v13-les-xrw .xr-cap,.v13-les-xrw p{display:none !important}' +
    '.v13-les-svg{height:100%;max-height:300px;width:auto;max-width:100%;display:block}' +
    /* 머리·목 단면 */
    '.v13-les-hfw{height:100%;width:100%;display:flex;align-items:center;justify-content:center}' +
    '.v13-les-hfw svg{height:100%;width:auto;max-width:100%;display:block;-webkit-mask-image:linear-gradient(to bottom,#000 82%,transparent);mask-image:linear-gradient(to bottom,#000 82%,transparent)}' +
    /* 바른 것 / 틀린 것 표: 색만으로 알리지 않게 글도 */
    '.v13-les-fig[data-tone="g"]::after,.v13-les-fig[data-tone="b"]::after{position:absolute;z-index:2;right:12px;top:12px;padding:4px 12px;border-radius:9999px;background:#fff;color:#09131F;font-size:15px;line-height:22px;font-weight:700;pointer-events:none}' +
    '.v13-les-fig[data-tone="g"]::after{content:"✓ 바른 것";box-shadow:inset 0 0 0 2px #16B364}' +
    '.v13-les-fig[data-tone="b"]::after{content:"✕ 틀린 것";box-shadow:inset 0 0 0 2px #E5484D}' +
    '.v13-les-svg.wide{width:100%;height:auto;max-height:100%}' +
    /* 그림 다시 쓰기 */
    '.v13-les-img{position:relative;height:100%;max-width:100%;aspect-ratio:3/2;overflow:hidden;border-radius:16px;display:flex;align-items:center;justify-content:center}' +
    '.v13-les-img img{display:block;width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}' +
    '.v13-les-img.half{aspect-ratio:3/4}' +
    '.v13-les-img.half img{position:absolute;top:0;height:100%;width:200%;max-width:none;object-fit:cover}' +
    '.v13-les-img.half.left img{left:0}.v13-les-img.half.right img{left:-100%}' +
    '.v13-les-img.fx-float img{animation:v13LesFloat 3.2s ease-in-out infinite}' +
    '.v13-les-img:not(.snd) .v13-les-rip{display:none}.v13-les-img.fx-open:not(.snd) img{animation:none}' +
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
    '.v13-les-cv .v i{position:absolute;left:0;top:0;bottom:0;width:100%;border-radius:9999px;background:#fff;color:#09131F;font-style:normal;font-size:20px;font-weight:700;display:flex;align-items:center;padding-left:18px;box-sizing:border-box;transform-origin:left center;transition:opacity .2s}' +
    '.v13-les-cv .c{transition:transform .12s,opacity .12s}' +
    '.v13-les-cv .row:nth-child(2) .v i{animation-delay:.5s}' +
    '@keyframes v13LesLong{0%{clip-path:inset(0 100% 0 0 round 9999px)}60%,100%{clip-path:inset(0 0 0 0 round 9999px)}}' +
    /* 말풍선 + 작은 얼굴 */
    '.v13-les-say{display:flex;align-items:center;gap:12px;min-height:64px}' +
    '.v13-les-face{flex:none;width:52px;height:52px;border-radius:50%;background:#F5F7F8 no-repeat 52% 16%/240%;box-shadow:inset 0 0 0 1.5px #E5E8EB}' +
    '.v13-les-line{position:relative;flex:1;margin:0;padding:12px 16px;border-radius:16px;background:#F5F7F8;font-size:20px;line-height:28px;font-weight:700;color:#09131F;word-break:keep-all}' +
    '.v13-les-line::before{content:"";position:absolute;left:-7px;top:50%;margin-top:-7px;border:7px solid transparent;border-left:0;border-right-color:#F5F7F8}' +
    '.v13-les.talk .v13-les-line{box-shadow:inset 0 0 0 2px #09131F}' +
    /* 🔊 다시 듣기 */
    '.v13-les-snd{flex:none;width:44px;height:44px;border:0;border-radius:9999px;background:#F5F7F8;color:#09131F;font-size:20px;line-height:44px;padding:0;cursor:pointer;position:relative}' +
    '.v13-les-snd.on{background:#09131F}' +
    '.v13-les-snd:active{transform:scale(.97)}' +
    '.v13-les-snd.need::after{content:"";position:absolute;inset:-4px;border-radius:9999px;border:3px solid #09131F;animation:v13LesNeed 1.2s ease-in-out infinite}' +
    '@keyframes v13LesNeed{0%,100%{opacity:.25}50%{opacity:1}}' +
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
