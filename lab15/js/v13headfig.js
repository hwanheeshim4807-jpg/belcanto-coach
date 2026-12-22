/* =====================================================================
   v13headfig.js — 머리·목 옆 단면 해부도 (13차 시험판 bc-13-app, 12-12)
   window.BCHeadFig = { create(host, opts), vowel(v), mix(a, b, u), base(), AN }
   - xrayfig.js(BCFig.XRay)와 같은 방식으로 만든 그림: 코드로 그린 SVG, 같은 색표(AN), 같은 선 굵기·반투명,
     같은 좌표(머리뼈·위턱·이·코 안·물렁입천장·후두 묶음·숨길·식도·목뼈는 XRay 경로를 그대로 옮김).
     얼굴은 오른쪽을 봄. 글 이름표 없음.
   - XRay에 없던 것만 더함: 움직이는 아래턱(턱관절 기준 회전) · 아랫니 · 입술 · 모양이 바뀌는 혀 · 입 밖 소리 물결 · 표시(초록/빨강)
   - 쓰는 법:
       var f = BCHeadFig.create(div, { crop:'head' });      // crop: head(머리+목) · mouth(입) · neck(목)
       f.set(BCHeadFig.vowel('a'));                        // 모음 모양
       f.set({ lo:12, mark:{ lar:'down', tone:'good' } });  // 후두 내려감 + 초록 화살표
       f.set({ amp:1, t:time });                            // 성대 떨림·소리 물결(t는 초 — 움직임용)
     P 키: jaw(0~1 턱 열림) dx,dy(혀 등 가장 높은 곳) by(혀날 높이) rx(혀뿌리 앞뒤 = 목 안 넓이) lip(-1 옆으로 ~ +1 동그랗게)
           lo(후두 높이, XRay와 같은 값: +는 아래) amp(0~1 소리) ten(0~1 목 힘) mark{lar:'up'|'down', tone:'good'|'bad', glow:'neck'|'tongue'|'lip'|'jaw'}
   - 다른 화면(후두 안정 v13larynx · 턱 열기 v13res)에서도 그대로 쓸 수 있게 따로 둠. 이 파일은 어디에도 스스로 붙지 않음.
   var/function만.
   ===================================================================== */
(function(){
  'use strict';
  if (window.BCHeadFig) return;
  var NS = 'http://www.w3.org/2000/svg';
  /* xrayfig.js와 같은 색표 */
  var AN = { bone:'#e6d8bd', boneE:'#b9a888', cart:'#a9c6d6', cartE:'#6f93a8', musc:'#b8544d', muscL:'#d0786c', muc:'#e59aa1', skin:'#e2b596', lumen:'#1c0d12' };
  var GOOD = '#16B364', BAD = '#E5484D', NAVY = '#09131F';
  var CROPS = { head:'90 18 194 262', mouth:'138 62 142 160', neck:'128 96 150 190' };
  var PIV = [176, 114];          /* 턱관절 — 아래턱이 이 점을 중심으로 돎 */
  var JMAX = 16 * Math.PI / 180; /* 턱 다 열림 = 16도 */
  var ID = 0;

  var BASE = { jaw:0.1, dx:206, dy:126, by:131, rx:189, lip:0, lo:4, amp:0, ten:0, t:0, mark:null };
  var VOW = {
    a:{ jaw:1.00, dx:205, dy:134, by:138, rx:186.5, lip:0.15 },
    e:{ jaw:0.45, dx:222, dy:126, by:128, rx:192, lip:-0.4 },
    i:{ jaw:0.15, dx:227, dy:121.5, by:123, rx:196, lip:-0.8 },
    o:{ jaw:0.50, dx:203, dy:128, by:136, rx:188, lip:0.75 },
    u:{ jaw:0.22, dx:199, dy:122.5, by:136, rx:189, lip:1 }
  };
  function copy(o){ var r = {}, k; for (k in BASE) r[k] = BASE[k]; if (o) for (k in o) r[k] = o[k]; return r; }
  function vowel(v){ return copy(VOW[v] || VOW.a); }
  function mix(a, b, u){
    var r = copy(a), k; u = u < 0 ? 0 : u > 1 ? 1 : u;
    for (k in b){ if (typeof b[k] === 'number' && typeof a[k] === 'number') r[k] = a[k] + (b[k] - a[k]) * u; else if (u >= 0.5) r[k] = b[k]; }
    return r;
  }
  function el(tag, at, parent){ var e = document.createElementNS(NS, tag), k; for (k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }
  function A(e, at){ for (var k in at) e.setAttribute(k, at[k]); }
  function f1(n){ return Math.round(n * 10) / 10; }
  /* 턱 회전(u = 0~1 만큼만 따라 돎) */
  function rot(x, y, th){ var c = Math.cos(th), s = Math.sin(th), X = x - PIV[0], Y = y - PIV[1]; return [PIV[0] + X * c - Y * s, PIV[1] + X * s + Y * c]; }
  function pt(p){ return f1(p[0]) + ',' + f1(p[1]); }
  /* 점들을 부드럽게 잇기(캣멀롬 → 베지어) */
  function spline(ps){
    var d = '', i, p0, p1, p2, p3;
    for (i = 0; i < ps.length - 1; i++){
      p0 = ps[i - 1] || ps[i]; p1 = ps[i]; p2 = ps[i + 1]; p3 = ps[i + 2] || p2;
      d += ' C' + pt([p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6]) + ' ' + pt([p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6]) + ' ' + pt(p2);
    }
    return d;
  }

  function createPlain(host, opts){
    opts = opts || {};
    var id = 'hf' + (++ID);
    var svg = el('svg', { viewBox:CROPS[opts.crop] || CROPS.head, 'class':'bc-headfig', 'aria-hidden':'true', preserveAspectRatio:'xMidYMid meet' });
    svg.innerHTML =
      '<defs>' +
        '<pattern id="' + id + 'fib" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(55)"><line x1="0" y1="0" x2="0" y2="4" stroke="rgba(255,220,210,.18)" stroke-width="1"/></pattern>' +
        '<radialGradient id="' + id + 'gb"><stop offset="0" stop-color="' + BAD + '" stop-opacity=".75"/><stop offset="1" stop-color="' + BAD + '" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + 'gg"><stop offset="0" stop-color="' + GOOD + '" stop-opacity=".6"/><stop offset="1" stop-color="' + GOOD + '" stop-opacity="0"/></radialGradient>' +
      '</defs>' +
      '<path class="hf-body" fill="rgba(226,181,150,.18)" stroke="#D4B49A" stroke-width="1.3"/>' +
      '<g class="hf-spine"></g>' +
      '<path class="hf-eso" fill="none" stroke="rgba(214,130,130,.45)" stroke-width="7" stroke-linecap="round"/>' +
      '<path class="hf-trach" fill="none" stroke="' + AN.cart + '" stroke-width="9" stroke-dasharray="2.4 1.5"/>' +
      /* 머리뼈 · 코 안 · 단단한 입천장 (XRay 그대로) */
      '<path fill="rgba(230,216,189,.10)" stroke="' + AN.bone + '" stroke-opacity=".75" stroke-width="2" d="M130,112 C124,62 158,32 197,33 C236,35 252,62 249,92 L256,104 L258,111 L251,113 L249,121 L188,118 L172,112 L150,126 L134,124 Z"/>' +
      '<path fill="none" stroke="' + AN.boneE + '" stroke-opacity=".6" stroke-width="1" d="M232,72 Q240,80 238,94 M213,46 Q236,52 245,74"/>' +
      '<path fill="rgba(28,13,18,.55)" stroke="' + AN.muc + '" stroke-opacity=".55" stroke-width="1" d="M190,116 L248,114 L250,104 L236,94 Q214,90 194,98 Z"/>' +
      '<path fill="none" stroke="' + AN.muc + '" stroke-opacity=".7" stroke-width="1.6" d="M206,99 Q222,95 240,101 M204,106 Q222,103 242,108 M200,112 Q220,110 244,113"/>' +
      /* 아래턱뼈(움직임) — 목 안·입 안 빈 곳 아래에 깔아 선이 빈 곳을 가로지르지 않게 */
      '<g class="hf-jaw"><path fill="rgba(230,216,189,.12)" stroke="' + AN.bone + '" stroke-opacity=".75" stroke-width="2" d="M170,112 L176,150 Q200,162 236,160 L250,158 L250,140 L243,141 L236,152 Q206,152 186,146 L181,118 Z"/></g>' +
      '<path class="hf-phar" fill="' + AN.lumen + '" fill-opacity=".85" stroke="' + AN.muc + '" stroke-width="1.4"/>' +
      '<path class="hf-oral" fill="' + AN.lumen + '" fill-opacity=".8" stroke="' + AN.muc + '" stroke-opacity=".7" stroke-width="1"/>' +
      '<path fill="' + AN.bone + '" fill-opacity=".8" d="M188,116 L248,114 L248,118 L188,119 Z"/>' +
      '<g fill="#f4ecdc" stroke="' + AN.boneE + '" stroke-width=".6"><rect x="238" y="118" width="5" height="9" rx="1.5"/><rect x="244" y="118" width="5.5" height="10" rx="1.5"/></g>' +
      /* 아랫니(아래턱과 같이 돎) */
      '<g class="hf-jawT" fill="#f4ecdc" stroke="' + AN.boneE + '" stroke-width=".6"><rect x="238" y="131" width="5" height="8" rx="1.5"/><rect x="243.5" y="130" width="5" height="9" rx="1.5"/></g>' +
      '<path class="hf-velum" fill="' + AN.musc + '" fill-opacity=".85" stroke="' + AN.muscL + '" stroke-width=".8" d="M188,117 Q182,124 179,134 Q178,139 182,138 Q186,128 194,121 Z"/>' +
      '<path class="hf-tongue" fill="' + AN.musc + '" fill-opacity=".62" stroke="' + AN.muscL + '" stroke-width="1"/>' +
      '<path class="hf-tongueF" fill="url(#' + id + 'fib)"/>' +
      '<path class="hf-lipU" fill="' + AN.muc + '" fill-opacity=".6" stroke="' + AN.muscL + '" stroke-width=".8"/>' +
      '<path class="hf-lipL" fill="' + AN.muc + '" fill-opacity=".6" stroke="' + AN.muscL + '" stroke-width=".8"/>' +
      '<path class="hf-scm" fill="none" stroke-width="5" stroke-linecap="round" d="M150,142 Q192,192 224,242"/>' +
      /* 후두 묶음 (XRay 그대로) */
      '<g class="hf-lar">' +
        '<path fill="' + AN.bone + '" stroke="' + AN.boneE + '" stroke-width=".8" d="M184,190 Q196,186 210,190 L210,194 Q196,191 184,194 Z"/>' +
        '<path fill="' + AN.cart + '" fill-opacity=".9" stroke="' + AN.cartE + '" stroke-width=".8" d="M188,212 Q181,198 186,184 Q190,182 191,186 Q188,198 192,210 Z"/>' +
        '<rect x="178" y="202" width="26" height="18" rx="4" fill="' + AN.cart + '" fill-opacity=".35" stroke="' + AN.cartE + '" stroke-width="1.2"/>' +
        '<path fill="' + AN.cart + '" fill-opacity=".55" stroke="' + AN.cartE + '" stroke-width="1" d="M190,201 L206,199 L208,206 L205,223 L192,224 Z"/>' +
        '<path fill="' + AN.cart + '" fill-opacity=".6" stroke="' + AN.cartE + '" stroke-width="1" d="M180,224 L204,223 L203,232 L181,233 Z"/>' +
        '<path fill="' + AN.cart + '" stroke="' + AN.cartE + '" stroke-width=".8" d="M178,208 L184,206 L184,214 L179,215 Z"/>' +
        '<line class="hf-vf" x1="180" x2="203" y1="213" y2="213" stroke-width="3" stroke-linecap="round"/>' +
      '</g>' +
      /* 소리 물결 · 표시 */
      '<g class="hf-waves" fill="none" stroke-linecap="round"></g>' +
      '<g class="hf-mark" pointer-events="none">' +
        '<ellipse class="hf-glow" rx="22" ry="22" opacity="0"/>' +
        '<g class="hf-arrow" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity="0"><path class="hf-ar"/></g>' +
        '<path class="hf-ring" fill="none" stroke-width="2.5" stroke-dasharray="4 3" opacity="0"/>' +
      '</g>';
    host.appendChild(svg);
    function q(c){ return svg.querySelector('.' + c); }
    var E = { body:q('hf-body'), eso:q('hf-eso'), trach:q('hf-trach'), phar:q('hf-phar'), oral:q('hf-oral'), jaw:q('hf-jaw'), jawT:q('hf-jawT'), tongue:q('hf-tongue'), tongueF:q('hf-tongueF'),
      lipU:q('hf-lipU'), lipL:q('hf-lipL'), scm:q('hf-scm'), lar:q('hf-lar'), vf:q('hf-vf'), waves:q('hf-waves'), glow:q('hf-glow'), arrow:q('hf-arrow'), ar:q('hf-ar'), ring:q('hf-ring') };
    /* 목뼈: XRay와 같은 모양(위 7개) */
    var sp = q('hf-spine');
    for (var i = 0; i < 7; i++){
      var x = 156 - i * 1.4, y = 128 + i * 15.5, w = 12, h = 11, g = el('g', { transform:'rotate(' + (-6 + i) + ' ' + (x + w / 2) + ' ' + (y + h / 2) + ')' }, sp);
      el('rect', { x:x, y:y, width:w, height:h, rx:2.5, fill:AN.bone, 'fill-opacity':0.78, stroke:AN.boneE, 'stroke-width':0.8 }, g);
      el('path', { d:'M' + x + ',' + (y + h * 0.3) + ' L' + (x - 7) + ',' + (y + h * 0.55) + ' L' + x + ',' + (y + h * 0.8), fill:AN.bone, 'fill-opacity':0.55, stroke:AN.boneE, 'stroke-width':0.6 }, g);
    }
    var wv = []; for (var j = 0; j < 3; j++) wv.push(el('path', {}, E.waves));

    var cur = copy();
    function set(o){
      var P = copy(), k;
      for (k in cur) P[k] = cur[k];
      if (o) for (k in o) P[k] = o[k];
      cur = P;
      var th = JMAX * P.jaw, Ly = 192 + P.lo;
      var J = function(x, y, u){ return rot(x, y, th * (u == null ? 1 : u)); };
      /* 아래턱 */
      var jr = 'rotate(' + f1(th * 180 / Math.PI) + ' ' + PIV[0] + ' ' + PIV[1] + ')';
      A(E.jaw, { transform:jr }); A(E.jawT, { transform:jr });
      /* 입술: 동그랗게(+) 앞으로, 옆으로(-) 뒤로·얇게 */
      var pr = P.lip > 0 ? P.lip * 6 : P.lip * 2.5, thick = P.lip > 0 ? 1 + P.lip * 0.35 : 1 + P.lip * 0.3;
      var gap = Math.max(0, th * 180 / Math.PI * 0.75 - (P.lip > 0 ? P.lip * 2.2 : 0));
      var uTop = [256, 119.5], uFront = [258 + pr, 124.5], uLow = [256.5 + pr * 0.9, 129 - 0.5 * thick + 0.3], uIn = [250.5, 127.5];
      var lLowJ = J(257.5 + pr * 0.85, 135.5 + 0.8 * thick, 1), lTop = J(256.5 + pr * 0.9, 130 + 0.2, 1);
      lTop[1] = Math.max(lTop[1], uLow[1] + 0.6 + gap * 0.05);
      var lIn = J(250, 133, 1), fold = J(251, 141, 1), chin = J(253, 152, 1), ch2 = J(251, 163, 1), ch3 = J(240, 168, 1), jw = J(228, 170, 0.6);
      A(E.lipU, { d:'M249,121 L' + pt(uTop) + ' Q' + pt([uFront[0] + 1, uFront[1] - 2]) + ' ' + pt(uFront) + ' Q' + pt([uFront[0], uLow[1]]) + ' ' + pt(uLow) + ' L' + pt(uIn) + ' Z' });
      A(E.lipL, { d:'M' + pt(lIn) + ' L' + pt(lTop) + ' Q' + pt([lLowJ[0] + 1.5, lTop[1] + 1]) + ' ' + pt(lLowJ) + ' Q' + pt([lLowJ[0] - 2, fold[1] - 2]) + ' ' + pt(fold) + ' L' + pt(J(244, 141, 1)) + ' Z' });
      /* 피부 윤곽(XRay 몸 경로의 머리·목 부분 + 움직이는 아래 얼굴) */
      A(E.body, { d:'M150,192 C140,170 118,150 118,100 C118,48 155,22 196,24 C238,26 258,58 255,92 L266,114 L' + pt(uTop) + ' Q' + pt([uFront[0] + 1, uFront[1] - 2]) + ' ' + pt(uFront) + ' Q' + pt([uFront[0], uLow[1]]) + ' ' + pt(uLow) +
        ' L' + pt(lTop) + ' Q' + pt([lLowJ[0] + 1.5, lTop[1] + 1]) + ' ' + pt(lLowJ) + ' Q' + pt([lLowJ[0] - 2, fold[1] - 2]) + ' ' + pt(fold) + ' Q' + pt([fold[0] + 2, chin[1] - 6]) + ' ' + pt(chin) +
        ' C' + pt(ch2) + ' ' + pt(ch3) + ' ' + pt(jw) + ' L214,176 C212,186 214,196 220,206 C242,226 250,250 252,300 L100,300 C95,290 90,250 97,224 C108,204 140,202 150,192 Z' });
      /* 입 안(어두운 빈 곳): 입천장 ~ 입술 ~ 아래턱 바닥 */
      var tr = Ly - 30;
      A(E.oral, { d:'M190,118 L248,117 L' + pt(uIn) + ' L' + pt([uLow[0] - 1.5, uLow[1]]) + ' L' + pt([lTop[0] - 1.5, lTop[1]]) + ' L' + pt(lIn) + ' L' + pt(J(236, 150, 1)) + ' Q' + pt(J(212, 158, 0.8)) + ' ' + pt([196, tr + 2]) + ' L190,150 Z' });
      /* 혀: 끝·날은 아래턱을 다 따라가고, 등은 반만, 뿌리는 그대로 */
      var tip = J(240.5, 133.5, 1), bl = J(231, P.by, 0.85), D = J(P.dx, P.dy, 0.5), bk = J(Math.min(P.dx - 8, 197), Math.max(P.dy + 6, 132), 0.2),
        rt = [P.rx, tr - 6], rb = [P.rx + 4, tr + 5], fl1 = J(212, 158, 0.8), fl2 = J(234, 150, 1);
      var td = 'M' + pt(tip) + spline([tip, bl, D, bk, rt, rb]) + ' Q' + pt([P.rx + 12, tr + 4]) + ' ' + pt(fl1) + ' Q' + pt([fl2[0] - 6, fl2[1] + 3]) + ' ' + pt(fl2) + ' Q' + pt([tip[0] + 1, tip[1] + 8]) + ' ' + pt(tip) + ' Z';
      A(E.tongue, { d:td }); A(E.tongueF, { d:td });
      /* 목 안(인두): 뒷벽은 그대로, 앞벽 = 혀뿌리 */
      var pf = Math.max(P.rx + 1, 191);
      A(E.phar, { d:'M172,121 Q170,118 175,117 L188,117 L' + f1(P.rx + 1) + ',' + f1(tr - 4) + ' L' + f1(pf) + ',' + f1(Ly - 12) + ' Q' + f1(pf) + ',' + f1(Ly - 8) + ' ' + f1(pf - 4) + ',' + f1(Ly - 8) + ' L176,' + f1(Ly - 8) + ' Q172,' + f1(Ly - 8) + ' 172,' + f1(Ly - 12) + ' Z' });
      /* 후두 · 숨길 · 식도 */
      A(E.lar, { transform:'translate(0,' + f1(Ly - 212) + ')' });
      A(E.trach, { d:'M190,' + f1(Ly + 24) + ' L186,300' });
      A(E.eso, { d:'M177,' + f1(Ly - 12) + ' L176,' + f1(Ly + 24) + ' Q173,280 172,300' });
      var t = P.t || 0, amp = P.amp || 0;
      var vib = amp > 0 && !still() ? Math.sin(t * 8) * 0.5 * amp : 0; /* 고침 12-13: 느리고 작은 물결(매 프레임 뒤집힘 없음) */
      A(E.vf, { y1:f1(213 + vib), y2:f1(213 - vib), stroke:amp > 0.05 ? (P.ten > 0.5 ? '#ff5a4f' : '#f1e6da') : 'rgba(241,230,218,.45)' });
      A(E.scm, { stroke:P.ten > 0 ? 'rgba(229,72,77,' + (0.4 + 0.55 * P.ten).toFixed(2) + ')' : 'rgba(184,84,77,.35)' });
      /* 입 밖 소리 물결 */
      var mx = Math.max(uFront[0], lLowJ[0]) + 4, my = (uLow[1] + lTop[1]) / 2;
      for (var w = 0; w < wv.length; w++){
        if (amp <= 0.02){ wv[w].setAttribute('opacity', 0); continue; }
        var s = ((t * 0.9 + w / 3) % 1), xx = mx + s * 18, hh = 3 + s * 7 + Math.min(4, gap * 0.4);
        A(wv[w], { d:'M' + f1(xx) + ',' + f1(my - hh) + ' Q' + f1(xx + 4 + s * 3) + ',' + f1(my) + ' ' + f1(xx) + ',' + f1(my + hh), stroke:NAVY, 'stroke-width':1.6, opacity:((1 - s) * 0.7 * amp).toFixed(2) });
      }
      /* 표시: 후두 화살표(초록 내려감/빨강 올라감) · 빨간/초록 빛 */
      var M = P.mark, col = M && M.tone === 'bad' ? BAD : GOOD, pulse = 0.75 + 0.25 * Math.sin(t * 5);
      if (M && M.lar){
        var ax = 222, ay = Ly - 2, up = M.lar === 'up';
        A(E.ar, { d:up ? 'M' + ax + ',' + (ay + 12) + ' L' + ax + ',' + (ay - 12) + ' M' + (ax - 6) + ',' + (ay - 6) + ' L' + ax + ',' + (ay - 12) + ' L' + (ax + 6) + ',' + (ay - 6)
                        : 'M' + ax + ',' + (ay - 12) + ' L' + ax + ',' + (ay + 12) + ' M' + (ax - 6) + ',' + (ay + 6) + ' L' + ax + ',' + (ay + 12) + ' L' + (ax + 6) + ',' + (ay + 6) });
        A(E.arrow, { stroke:col, opacity:1 });
      } else A(E.arrow, { opacity:0 });
      var G = M && M.glow, gx = 0, gy = 0, gr = 22;
      if (G === 'neck'){ gx = 194; gy = Ly - 4; gr = 26; }
      else if (G === 'tongue'){ gx = P.rx + 6; gy = tr - 4; gr = 18; }
      else if (G === 'tonguetop'){ gx = D[0]; gy = D[1] + 2; gr = 16; }
      else if (G === 'lip'){ gx = mx - 4; gy = my; gr = 13; }
      else if (G === 'jaw'){ gx = chin[0] - 6; gy = chin[1] - 4; gr = 16; }
      if (G){
        A(E.glow, { cx:f1(gx), cy:f1(gy), rx:gr, ry:gr, fill:'url(#' + id + (M.tone === 'bad' ? 'gb' : 'gg') + ')', opacity:pulse.toFixed(2) });
        A(E.ring, { d:'M' + f1(gx - gr * 0.7) + ',' + f1(gy) + ' a' + f1(gr * 0.7) + ',' + f1(gr * 0.7) + ' 0 1,0 ' + f1(gr * 1.4) + ',0 a' + f1(gr * 0.7) + ',' + f1(gr * 0.7) + ' 0 1,0 ' + f1(-gr * 1.4) + ',0', stroke:col, opacity:0.95 });
      } else { A(E.glow, { opacity:0 }); A(E.ring, { opacity:0 }); }
      return P;
    }
    set();
    return {
      svg:svg, set:set, get:function(){ return copy(cur); },
      crop:function(c){ svg.setAttribute('viewBox', CROPS[c] || c); },
      destroy:function(){ if (svg.parentNode) svg.parentNode.removeChild(svg); }
    };
  }

  /* ---------- 고침 12-13(사용자): 예전 배포판 해부도(xrayfig.js BCFig.XRay) 그대로 쓰기 ----------
     "예전에 배포했던 앱의 해부학 이미지가 깔끔했다" → 머리·목 단면도 새로 그리지 않고 XRay 그림을 그 자리에 잘라 보여 줌.
     후두 높이·목 안 넓이·목 힘·성대(작은 원)·소리 물결은 XRay.update(예전 방식) 그대로.
     XRay에 없던 움직임(아래턱·혀·입술)만 XRay의 같은 요소 위에 덧씀. 부르는 쪽(set·vowel·mix·mark)은 그대로. */
  var RMQ = null;
  function still(){ try { if (RMQ === null) RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : false; return !!((RMQ && RMQ.matches) || document.documentElement.getAttribute('data-reduced') === '1'); } catch(e){ return false; } }
  var XCROPS = { head:'14 10 262 236', mouth:'150 74 124 112', neck:'96 84 190 190', full:'18 8 272 506' };
  function xCss(){
    if (document.getElementById('bcHfxCss')) return;
    var st = document.createElement('style'); st.id = 'bcHfxCss';
    st.textContent = '.bc-hfx{width:100%;height:100%;display:flex;align-items:center;justify-content:center;min-width:0;min-height:0}' +
      '.bc-hfx > svg{display:block;width:100%;height:100%}' +
      '.bc-hfx svg .labels,.bc-hfx svg [class^="l-"],.bc-hfx svg [class^="ld-"],.bc-hfx svg [class^="ldd-"],.bc-hfx svg .tags,.bc-hfx svg .cmp,.bc-hfx svg .xr-tiny{display:none}' +
      '.bc-hfx.xr-light .body{fill:rgba(226,181,150,.18);stroke:#D4B49A}.bc-hfx.xr-light .organs{stroke:rgba(160,70,60,.35)}' +
      '.bc-hfx.no-inset svg .inset{display:none}';
    document.head.appendChild(st);
  }
  function createX(host, opts){
    opts = opts || {};
    var F = window.BCFig, id = 'hx' + (++ID);
    xCss();
    var box = document.createElement('div'); box.className = 'bc-hfx xr-light' + (opts.inset === false ? ' no-inset' : '');
    var xr = new F.XRay(box); /* 아직 화면에 붙기 전에 만듦 → 그림 밖 안내 글(누르면 이름…)은 생기지 않음 */
    var svg = box.querySelector('svg');
    var bgs = box.querySelectorAll('svg > rect'); for (var b = 0; b < 2 && b < bgs.length; b++) bgs[b].parentNode.removeChild(bgs[b]);
    box.removeAttribute('role'); box.removeAttribute('tabindex'); box.removeAttribute('aria-pressed'); box.removeAttribute('aria-label');
    svg.setAttribute('viewBox', XCROPS[opts.crop] || XCROPS.head); svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('aria-hidden', 'true'); svg.removeAttribute('role'); svg.removeAttribute('aria-label'); svg.classList.add('bc-headfig');
    var X = xr.el, jawP = svg.querySelector('path[d^="M170,112 L176,150"]'), lowT = [].slice.call(svg.querySelectorAll('rect[y="137"]'));
    /* 이름표(BCPartLabel)가 찾는 이름 */
    X.tongue.classList.add('hf-tongue'); X.lar.classList.add('hf-lar'); X.vf.classList.add('hf-vf'); X.oral.classList.add('hf-oral'); X.phar.classList.add('hf-phar'); X.body.classList.add('hf-body'); X.scm.classList.add('hf-scm');
    if (jawP) jawP.classList.add('hf-jaw');
    var defs = svg.querySelector('defs');
    var gb = el('radialGradient', { id:id + 'gb' }, defs); el('stop', { offset:0, 'stop-color':BAD, 'stop-opacity':0.75 }, gb); el('stop', { offset:1, 'stop-color':BAD, 'stop-opacity':0 }, gb);
    var gg = el('radialGradient', { id:id + 'gg' }, defs); el('stop', { offset:0, 'stop-color':GOOD, 'stop-opacity':0.6 }, gg); el('stop', { offset:1, 'stop-color':GOOD, 'stop-opacity':0 }, gg);
    var lipU = el('path', { 'class':'hf-lipU', fill:AN.muc, 'fill-opacity':0.6, stroke:AN.muscL, 'stroke-width':0.8 }), lipL = el('path', { 'class':'hf-lipL', fill:AN.muc, 'fill-opacity':0.6, stroke:AN.muscL, 'stroke-width':0.8 });
    X.scm.parentNode.insertBefore(lipU, X.scm); X.scm.parentNode.insertBefore(lipL, X.scm);
    var mk = el('g', { 'class':'hf-mark', 'pointer-events':'none' }, svg);
    var E = { glow:el('ellipse', { 'class':'hf-glow', rx:22, ry:22, opacity:0 }, mk) };
    E.arrow = el('g', { 'class':'hf-arrow', fill:'none', 'stroke-width':4, 'stroke-linecap':'round', 'stroke-linejoin':'round', opacity:0 }, mk);
    E.ar = el('path', { 'class':'hf-ar' }, E.arrow);
    E.ring = el('path', { 'class':'hf-ring', fill:'none', 'stroke-width':2.5, 'stroke-dasharray':'4 3', opacity:0 }, mk);
    host.appendChild(box);
    var cur = copy();
    function set(o){
      var P = copy(), k;
      for (k in cur) P[k] = cur[k];
      if (o) for (k in o) P[k] = o[k];
      cur = P;
      var t = P.t || 0, amp = P.amp || 0, Q = F.bodyParams(F.GOOD_ST, 'rest', 1);
      Q.lo = P.lo; Q.pw = Math.max(5, Math.min(24, 2 * (P.rx - 181))); Q.ten = P.ten > 0 ? P.ten : 0;
      if (amp > 0.02){ Q.gap = P.leak ? 5 : 0; Q.amp = (P.ten > 0.5 ? 0.8 : P.leak ? 3 : 2.6) * amp; Q.th = P.ten > 0.5 ? 4 : 0; Q.leak = P.leak ? 1 : 0; Q.wave = amp * (P.leak ? 0.55 : 1); Q.ring = (P.ten > 0.5 || P.leak) ? 0.12 : amp; Q.air = amp; }
      if (P.fx) Q.fx = P.fx;
      try { xr.update(Q, t); } catch(e){}
      var th = JMAX * P.jaw, Ly = 192 + P.lo, tr = Ly - 30;
      var J = function(x, y, u){ return rot(x, y, th * (u == null ? 1 : u)); };
      var jr = 'rotate(' + f1(th * 180 / Math.PI) + ' ' + PIV[0] + ' ' + PIV[1] + ')';
      if (jawP) jawP.setAttribute('transform', jr);
      for (var i = 0; i < lowT.length; i++) lowT[i].setAttribute('transform', jr);
      var pr = P.lip > 0 ? P.lip * 6 : P.lip * 2.5, thick = P.lip > 0 ? 1 + P.lip * 0.35 : 1 + P.lip * 0.3;
      var gap = Math.max(0, th * 180 / Math.PI * 0.75 - (P.lip > 0 ? P.lip * 2.2 : 0));
      var uTop = [256, 119.5], uFront = [258 + pr, 124.5], uLow = [256.5 + pr * 0.9, 129 - 0.5 * thick + 0.3], uIn = [250.5, 127.5];
      var lLowJ = J(257.5 + pr * 0.85, 135.5 + 0.8 * thick, 1), lTop = J(256.5 + pr * 0.9, 130 + 0.2, 1);
      lTop[1] = Math.max(lTop[1], uLow[1] + 0.6 + gap * 0.05);
      var lIn = J(250, 133, 1), fold = J(251, 141, 1), chin = J(253, 152, 1), ch2 = J(251, 163, 1), ch3 = J(240, 168, 1), jw = J(228, 170, 0.6);
      A(lipU, { d:'M249,121 L' + pt(uTop) + ' Q' + pt([uFront[0] + 1, uFront[1] - 2]) + ' ' + pt(uFront) + ' Q' + pt([uFront[0], uLow[1]]) + ' ' + pt(uLow) + ' L' + pt(uIn) + ' Z' });
      A(lipL, { d:'M' + pt(lIn) + ' L' + pt(lTop) + ' Q' + pt([lLowJ[0] + 1.5, lTop[1] + 1]) + ' ' + pt(lLowJ) + ' Q' + pt([lLowJ[0] - 2, fold[1] - 2]) + ' ' + pt(fold) + ' L' + pt(J(244, 141, 1)) + ' Z' });
      /* 피부 윤곽: XRay 몸 경로에서 코 아래 ~ 턱 밑만 움직이는 아래 얼굴로 바꿈(몸통은 XRay 그대로) */
      var bd = X.body.getAttribute('d') || '', i0 = bd.indexOf('L266,114'), i1 = bd.indexOf(' C212,186');
      if (i0 > 0 && i1 > i0){
        X.body.setAttribute('d', bd.slice(0, i0) + 'L266,114 L' + pt(uTop) + ' Q' + pt([uFront[0] + 1, uFront[1] - 2]) + ' ' + pt(uFront) + ' Q' + pt([uFront[0], uLow[1]]) + ' ' + pt(uLow) +
          ' L' + pt(lTop) + ' Q' + pt([lLowJ[0] + 1.5, lTop[1] + 1]) + ' ' + pt(lLowJ) + ' Q' + pt([lLowJ[0] - 2, fold[1] - 2]) + ' ' + pt(fold) + ' Q' + pt([fold[0] + 2, chin[1] - 6]) + ' ' + pt(chin) +
          ' C' + pt(ch2) + ' ' + pt(ch3) + ' ' + pt(jw) + ' L214,176' + bd.slice(i1));
      }
      A(X.oral, { d:'M190,118 L248,117 L' + pt(uIn) + ' L' + pt([uLow[0] - 1.5, uLow[1]]) + ' L' + pt([lTop[0] - 1.5, lTop[1]]) + ' L' + pt(lIn) + ' L' + pt(J(236, 150, 1)) + ' Q' + pt(J(212, 158, 0.8)) + ' ' + pt([196, tr + 2]) + ' L190,150 Z' });
      var tip = J(240.5, 133.5, 1), bl = J(231, P.by, 0.85), D = J(P.dx, P.dy, 0.5), bk = J(Math.min(P.dx - 8, 197), Math.max(P.dy + 6, 132), 0.2),
        rt = [P.rx, tr - 6], rb = [P.rx + 4, tr + 5], fl1 = J(212, 158, 0.8), fl2 = J(234, 150, 1);
      var td = 'M' + pt(tip) + spline([tip, bl, D, bk, rt, rb]) + ' Q' + pt([P.rx + 12, tr + 4]) + ' ' + pt(fl1) + ' Q' + pt([fl2[0] - 6, fl2[1] + 3]) + ' ' + pt(fl2) + ' Q' + pt([tip[0] + 1, tip[1] + 8]) + ' ' + pt(tip) + ' Z';
      A(X.tongue, { d:td }); A(X.tongueF, { d:td });
      var mx = Math.max(uFront[0], lLowJ[0]) + 4, my = (uLow[1] + lTop[1]) / 2;
      var M = P.mark, col = M && M.tone === 'bad' ? BAD : GOOD, pulse = still() ? 0.9 : 0.75 + 0.25 * Math.sin(t * 5);
      if (M && M.lar){
        var ax = 222, ay = Ly - 2, up = M.lar === 'up';
        A(E.ar, { d:up ? 'M' + ax + ',' + (ay + 12) + ' L' + ax + ',' + (ay - 12) + ' M' + (ax - 6) + ',' + (ay - 6) + ' L' + ax + ',' + (ay - 12) + ' L' + (ax + 6) + ',' + (ay - 6)
                        : 'M' + ax + ',' + (ay - 12) + ' L' + ax + ',' + (ay + 12) + ' M' + (ax - 6) + ',' + (ay + 6) + ' L' + ax + ',' + (ay + 12) + ' L' + (ax + 6) + ',' + (ay + 6) });
        A(E.arrow, { stroke:col, opacity:1 });
      } else A(E.arrow, { opacity:0 });
      var G = M && M.glow, gx = 0, gy = 0, gr = 22;
      if (G === 'neck'){ gx = 194; gy = Ly - 4; gr = 26; }
      else if (G === 'tongue'){ gx = P.rx + 6; gy = tr - 4; gr = 18; }
      else if (G === 'tonguetop'){ gx = D[0]; gy = D[1] + 2; gr = 16; }
      else if (G === 'lip'){ gx = mx - 4; gy = my; gr = 13; }
      else if (G === 'jaw'){ gx = chin[0] - 6; gy = chin[1] - 4; gr = 16; }
      if (G){
        A(E.glow, { cx:f1(gx), cy:f1(gy), rx:gr, ry:gr, fill:'url(#' + id + (M.tone === 'bad' ? 'gb' : 'gg') + ')', opacity:pulse.toFixed(2) });
        A(E.ring, { d:'M' + f1(gx - gr * 0.7) + ',' + f1(gy) + ' a' + f1(gr * 0.7) + ',' + f1(gr * 0.7) + ' 0 1,0 ' + f1(gr * 1.4) + ',0 a' + f1(gr * 0.7) + ',' + f1(gr * 0.7) + ' 0 1,0 ' + f1(-gr * 1.4) + ',0', stroke:col, opacity:0.95 });
      } else { A(E.glow, { opacity:0 }); A(E.ring, { opacity:0 }); }
      return P;
    }
    set();
    return {
      svg:svg, set:set, get:function(){ return copy(cur); }, xr:xr, box:box,
      crop:function(c){ svg.setAttribute('viewBox', XCROPS[c] || c); },
      destroy:function(){ if (box.parentNode) box.parentNode.removeChild(box); }
    };
  }
  function create(host, opts){
    if (window.BCFig && BCFig.XRay && opts && opts.xray){ /* 예전 배포판 해부도 위에 그리기는 opts.xray일 때만(아직 눈으로 확인 전) */ try { return createX(host, opts); } catch(e){ if (window.console) console.warn(e); } }
    return createPlain(host, opts);
  }

  window.BCHeadFig = { create:create, createPlain:createPlain, vowel:vowel, mix:mix, base:function(){ return copy(); }, AN:AN, crops:CROPS, xcrops:XCROPS };
})();
