/* =====================================================================
   v13label.js — 해부도 부위 이름표 공용 함수 (13차 시험판 bc-13-app, 12-13)
   모든 해부도 공통 규칙(사용자 12-13): 카드마다 다루는 부위 하나(필요하면 둘)만 밝게 빛나고 나머지는 조금 흐리게,
   짧은 지시선 + 흰 바탕 이름표 칩(네이비 15px/700 '횡격막') + 그 아래 움직임 한 줄(14px '숨 쉴 때 내려가요'),
   이름표는 그 부위가 움직이기 시작할 때 0.3초 페이드인. 바른 카드 = 초록 빛, 틀린 카드 = 빨강 빛.

   window.BCPartLabel.show(svg, part, name, line, color, opts) → 손잡이 { update(), reveal(), hide(), remove(), el }
     svg   : 해부도 <svg> (BCFig.XRay · BCHeadFig · 직접 그린 SVG 모두)
     part  : 빛낼 부위 — 선택자 문자열(예 '.diaph', '.hf-lar', '.L, .R') 또는 요소 또는 요소 배열
     name  : 이름표 글(예 '횡격막')       line : 움직임 한 줄(예 '숨 쉴 때 내려가요', 빈 값이면 이름만)
     color : 빛 색 — 'good'(#16B364) · 'bad'(#E5484D) · 'info'(#09131F) 또는 색 코드
     opts  : { box: 이름표를 올릴 상자(기본 svg.parentNode, position:relative가 됨),
               dim: 나머지 흐리게(기본 true), dimColor: 흐림 막 색(기본 그 상자 바탕색, 없으면 흰색), dimAlpha: 0.45,
               side: 'left'|'right'(기본 = 부위 반대쪽 빈 곳), top: 칩을 놓지 않을 위쪽 여백 px(기본 52 — 카드 '바른 것' 표 자리),
               avoid: true면 칩이 빛 고리를 덮지 않게 위아래로 비킴(그림만),
               at: [x0~1, y0~1] 지시선 끝(부위 상자 안 비율, 기본 [0.5,0.5]), revealed: true면 바로 보임 }
     · 빛 = 부위 요소를 <use>로 흐림 막 위에 다시 그리고 색 번짐 필터. <use>는 원본과 이어져 있어 원본이 움직이면 같이 움직임.
     · 그림이 움직이면 그리는 고리에서 손잡이.update()를 불러 이름표·지시선 자리를 따라가게.
   window.BCPartLabel.clear(svg) — 그 그림의 빛·이름표 모두 지움

   ■ 그림(img) 위에서도 됨 (12-13, 뮤즈 새 해부도 img/anat/*.webp)
     BCPartLabel.show(img, part, name, line, color, opts)
       part : MAP 부위 id 문자열(예 'diaph' — 그림 파일 이름으로 MAP에서 찾음) 또는 {x,y,r}(그림 원본 비율 0~1, r = 그림 너비 비율)
              또는 function(){ return {x,y,r} } (상자 안 px — 그림을 겹쳐 바꿀 때 직접 계산)
       빛 = 부위 둘레 색 고리 + 번짐, 흐림 = 부위만 뚫린 반투명 막. 칩·지시선은 svg 때와 같음.
       그림이 object-fit(contain/cover)이어도, 직접 left/top/width/height로 잘라 놓았어도 화면에 보이는 그림 자리로 계산.
     BCPartLabel.MAP[파일 이름][부위 id] = [x, y, r] — 그림을 직접 열어 픽셀로 잰 값(원본 크기 비율). 다른 화면도 이 표를 씀.
     BCPartLabel.imgPoint(img, x, y, box) → 상자 안 px {x, y, k(그림 1px당 화면 px)}
   다른 화면에 스스로 붙지 않음. var/function만.
   ===================================================================== */
(function(){
  'use strict';
  if (window.BCPartLabel) return;
  var NS = 'http://www.w3.org/2000/svg', XL = 'http://www.w3.org/1999/xlink';
  var COL = { good:'#16B364', bad:'#E5484D', info:'#09131F' };
  /* 새 해부도 부위 좌표표 (원본 그림 크기 비율, 12-13 그림을 열어 격자로 잼)
     oral_side_*·oral_cavity_section·tongue_vowels = 1440×960(옆얼굴은 그림 왼쪽 절반), breath_front_* = 1080×1440, vocal_folds_* = 1024×1024
     부위 id: diaph 횡격막 · ribs 갈비뼈(오른쪽 옆) · ribsL 갈비뼈(왼쪽 옆) · lungs 폐 · trach 숨길 · shoulder 어깨·쇄골(왼쪽) · shoulderR(오른쪽) · sternum 가슴뼈
              folds 성대(두 줄) · glottis 성대 틈 · ary 피열연골 · lar 후두 · vf 성대(옆에서) · tongue 혀 · jaw 아래턱 · lips 입술 · oral 입 안 · phar 목 안
              velum 물렁입천장 · nose 코 안 · neck 목 근육 */
  var SIDE = { lar:[0.355,0.64,0.035], vf:[0.352,0.632,0.022], tongue:[0.40,0.505,0.045], jaw:[0.445,0.575,0.03], lips:[0.478,0.47,0.022], oral:[0.41,0.455,0.035], phar:[0.322,0.53,0.025], velum:[0.37,0.455,0.02], nose:[0.405,0.415,0.03], trach:[0.335,0.74,0.025], neck:[0.27,0.62,0.05] };
  function sideWith(o){ var r = {}, k; for (k in SIDE) r[k] = SIDE[k]; for (k in o) r[k] = o[k]; return r; }
  var MAP = {
    oral_side_basic: sideWith({}),
    oral_side_breath_in: sideWith({ tongue:[0.40,0.51,0.045] }),
    oral_side_hum: sideWith({ tongue:[0.43,0.515,0.045], nose:[0.47,0.37,0.035] }),
    oral_side_ma: sideWith({ lar:[0.355,0.645,0.035], jaw:[0.44,0.59,0.03], tongue:[0.40,0.535,0.045], lips:[0.48,0.48,0.025], oral:[0.41,0.47,0.035] }),
    oral_side_larynx_stable: sideWith({ tongue:[0.40,0.53,0.045], jaw:[0.45,0.60,0.03], lips:[0.475,0.50,0.025], phar:[0.325,0.53,0.025], vf:[0.35,0.63,0.022] }),
    oral_side_larynx_wrong: sideWith({ lar:[0.373,0.572,0.035], vf:[0.37,0.575,0.022], neck:[0.38,0.59,0.045], /* 최종리뷰 12-13: 후두는 원본 (540,545)px 근처, 목 힘은 목 앞(후두 둘레) — 예전 값은 흐린 뒷목 */ tongue:[0.41,0.51,0.045], jaw:[0.45,0.57,0.03], phar:[0.33,0.52,0.025], lips:[0.48,0.45,0.025] }),
    oral_cavity_section: { lar:[0.565,0.615,0.035], tongue:[0.595,0.53,0.045], oral:[0.60,0.47,0.035], phar:[0.545,0.47,0.025], nose:[0.64,0.33,0.035], velum:[0.565,0.44,0.02], lips:[0.70,0.46,0.022], trach:[0.55,0.72,0.025] },
    /* 세 칸: 왼쪽 '아'(x 0~0.335) · 가운데 '이'(0.335~0.665) · 오른쪽 '우'(0.665~1) */
    tongue_vowels: { tongueA:[0.24,0.54,0.04], jawA:[0.28,0.585,0.03], lipsA:[0.31,0.48,0.022], tongueI:[0.555,0.455,0.035], lipsI:[0.60,0.46,0.022], tongueU:[0.86,0.455,0.035], lipsU:[0.955,0.47,0.022], larA:[0.20,0.64,0.03], larI:[0.50,0.64,0.03], larU:[0.81,0.64,0.03] },
    breath_front_rest: { diaph:[0.5,0.77,0.12], ribs:[0.88,0.56,0.06], ribsL:[0.12,0.56,0.06], lungs:[0.30,0.45,0.1], trach:[0.5,0.15,0.04], shoulder:[0.28,0.22,0.06], shoulderR:[0.72,0.22,0.06], sternum:[0.5,0.52,0.04] },
    breath_front_inhale: { diaph:[0.5,0.83,0.13], ribs:[0.92,0.56,0.06], ribsL:[0.08,0.56,0.06], lungs:[0.28,0.47,0.11], trach:[0.5,0.15,0.04], shoulder:[0.28,0.22,0.06], shoulderR:[0.72,0.22,0.06], sternum:[0.5,0.55,0.04] },
    breath_front_exhale: { diaph:[0.5,0.75,0.12], ribs:[0.86,0.56,0.06], ribsL:[0.14,0.56,0.06], lungs:[0.30,0.45,0.1], trach:[0.5,0.15,0.04], shoulder:[0.28,0.22,0.06], shoulderR:[0.72,0.22,0.06], sternum:[0.5,0.52,0.04] },
    vocal_folds_open: { folds:[0.5,0.55,0.2], glottis:[0.5,0.55,0.08], ary:[0.22,0.83,0.08] },
    vocal_folds_closed: { folds:[0.5,0.55,0.2], glottis:[0.5,0.55,0.05], ary:[0.4,0.83,0.08] },
    vocal_folds_vibrate: { folds:[0.5,0.55,0.2], glottis:[0.5,0.55,0.06], ary:[0.4,0.85,0.08] }
  };
  function fileKey(img){ var m = /([^\/]+)\.(webp|png|jpe?g)(\?|$)/i.exec(img.currentSrc || img.src || ''); return m ? m[1] : ''; }
  /* 그림 원본 비율 (x,y) → 상자 안 화면 px */
  function imgPoint(img, x, y, box){
    var R = img.getBoundingClientRect(), B = (box || img.parentNode).getBoundingClientRect();
    var W = img.naturalWidth || R.width, H = img.naturalHeight || R.height;
    var cs = getComputedStyle(img), fit = cs.objectFit || 'fill', dw = R.width, dh = R.height, ox = 0, oy = 0;
    if ((fit === 'contain' || fit === 'cover' || fit === 'scale-down') && W && H){
      var k = fit === 'cover' ? Math.max(R.width / W, R.height / H) : Math.min(R.width / W, R.height / H);
      dw = W * k; dh = H * k;
      var pos = (cs.objectPosition || '50% 50%').split(' ');
      var fx = parseFloat(pos[0]) / 100, fy = parseFloat(pos[1] || '50%') / 100; if (isNaN(fx)) fx = 0.5; if (isNaN(fy)) fy = 0.5;
      ox = (R.width - dw) * fx; oy = (R.height - dh) * fy;
    }
    return { x:R.left - B.left + ox + dw * x, y:R.top - B.top + oy + dh * y, k:dw / (W || 1), dw:dw };
  }
  var N = 0;
  function reduced(){ return !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || document.documentElement.getAttribute('data-reduced') === '1'); }
  function mk(tag, at, parent){ var e = document.createElementNS(NS, tag), k; for (k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; }

  function css(){
    if (document.getElementById('bcplCss')) return;
    var s = document.createElement('style'); s.id = 'bcplCss';
    s.textContent =
      '.bcpl-lay{position:absolute;inset:0;pointer-events:none;z-index:3}' +
      '.bcpl-lay svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}' +
      '.bcpl-chip{position:absolute;max-width:min(46%,190px);padding:6px 12px;border-radius:12px;background:#fff;color:#09131F;box-shadow:0 2px 8px rgba(9,19,31,.14);opacity:0;transition:opacity .3s ease;word-break:keep-all}' +
      '.bcpl-chip b{display:block;font-size:15px;line-height:22px;font-weight:700;color:#09131F}' +
      '.bcpl-chip span{display:block;font-size:14px;line-height:20px;font-weight:600;color:#09131F}' +
      '.bcpl-chip i{position:absolute;left:0;top:8px;bottom:8px;width:4px;border-radius:9999px}' +
      '.bcpl-chip.l i{left:auto;right:0}' +
      '.bcpl-lead{opacity:0;transition:opacity .3s ease}' +
      '.bcpl-on .bcpl-chip,.bcpl-on .bcpl-lead{opacity:1}' +
      '.bcpl-glow{transition:opacity .3s ease}' +
      '@media (prefers-reduced-motion:reduce){.bcpl-chip,.bcpl-lead,.bcpl-glow{transition:none !important}}' +
      'html[data-reduced="1"] .bcpl-chip,html[data-reduced="1"] .bcpl-lead,html[data-reduced="1"] .bcpl-glow{transition:none !important}';
    document.head.appendChild(s);
  }
  function filterFor(svg, col){
    var id = 'bcplF' + col.replace(/[^0-9a-z]/gi, '');
    if (svg.querySelector('#' + id)) return id;
    var defs = svg.querySelector('defs') || mk('defs', {}, null);
    if (!defs.parentNode) svg.insertBefore(defs, svg.firstChild);
    var f = mk('filter', { id:id, x:'-60%', y:'-60%', width:'220%', height:'220%' }, defs);
    mk('feMorphology', { 'in':'SourceAlpha', operator:'dilate', radius:'1.6', result:'d' }, f);
    mk('feGaussianBlur', { 'in':'d', stdDeviation:'3', result:'b' }, f);
    mk('feFlood', { 'flood-color':col, 'flood-opacity':'1', result:'c' }, f);
    mk('feComposite', { 'in':'c', in2:'b', operator:'in', result:'g' }, f);
    var m = mk('feMerge', {}, f); mk('feMergeNode', { 'in':'g' }, m); mk('feMergeNode', { 'in':'g' }, m); mk('feMergeNode', { 'in':'SourceGraphic' }, m);
    return id;
  }
  function bgOf(box){
    var e = box;
    while (e && e.nodeType === 1){ var c = getComputedStyle(e).backgroundColor; if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c; e = e.parentNode; }
    return '#fff';
  }
  /* 부모들의 변환(그룹 translate 등)을 <use> 바깥 g에 그대로 */
  function parentMatrix(svg, el){
    try {
      var a = svg.getScreenCTM(), b = el.parentNode.getScreenCTM();
      if (!a || !b) return '';
      var m = a.inverse().multiply(b);
      return 'matrix(' + [m.a, m.b, m.c, m.d, m.e, m.f].map(function(v){ return +v.toFixed(4); }).join(' ') + ')';
    } catch(e){ return ''; }
  }

  /* 칩 + 지시선 덧층(그림·svg 공통) */
  function chipLayer(box, gid, col, name, line, opts){
    var lay = document.createElement('div'); lay.className = 'bcpl-lay bcpl-' + gid;
    var ls = mk('svg', { 'aria-hidden':'true' }, null); lay.appendChild(ls);
    var ln = mk('line', { 'class':'bcpl-lead', stroke:'#09131F', 'stroke-width':1.5, 'stroke-linecap':'round' }, ls);
    var dot = mk('circle', { 'class':'bcpl-lead', r:4, fill:'#fff', stroke:'#09131F', 'stroke-width':1.5 }, ls);
    var chip = document.createElement('div'); chip.className = 'bcpl-chip';
    chip.innerHTML = '<i></i><b></b>' + (line ? '<span></span>' : '');
    chip.querySelector('b').textContent = name || '';
    if (line) chip.querySelector('span').textContent = line;
    chip.querySelector('i').style.background = col;
    chip.setAttribute('role', 'note');
    lay.appendChild(chip); box.appendChild(lay);
    var av = 0, avK = '', lastP = '';
    function place(px, py, bw, bh, edge){
      var cw = chip.offsetWidth, ch = chip.offsetHeight, pad = 12, topM = opts.top == null ? 52 : opts.top;
      var side = opts.side || (px > bw / 2 ? 'left' : 'right');
      var cx = side === 'left' ? pad : bw - cw - pad;
      var cy = Math.max(topM, Math.min(bh - ch - pad, py - ch / 2));
      /* bc-67: opts.avoid(이론 카드만) — 칩이 고리를 덮으면 고리 아래(자리가 없으면 위)로 비켜 놓음. 한 번 비키면 상자 크기가 바뀔 때까지 그쪽에 */
      if (opts.avoid && edge > 0){
        if (avK !== bw + 'x' + bh){ avK = bw + 'x' + bh; av = 0; }
        var hit = px + edge + 4 > cx && px - edge - 4 < cx + cw && py + edge + 4 > cy && py - edge - 4 < cy + ch, dn = py + edge + 8, up = py - edge - 8 - ch;
        if (!av && hit) av = dn <= bh - ch - 6 ? 1 : up >= 6 ? 2 : 0;
        if (av) cy = av === 1 ? Math.min(dn, bh - ch - 6) : Math.max(up, 6);
      }
      /* 속도(12-23): 자리가 그대로면 다시 넣지 않음(매 장 배치를 새로 하던 것) */
      var pk = [cx, cy, side, px, py, edge, cw, ch, av].join(); if (pk === lastP) return; lastP = pk;
      chip.style.left = cx + 'px'; chip.style.top = cy + 'px';
      chip.classList.toggle('l', side === 'left');
      var ex = side === 'left' ? cx + cw : cx;
      /* 지시선 끝은 빛 고리 가장자리(그림) 또는 부위 점(svg) */
      var tx = px, ty = py;
      if (edge > 0){ var dx = ex - px, dy = cy + ch / 2 - py, dd = Math.sqrt(dx * dx + dy * dy) || 1; if (dd > edge){ tx = px + dx / dd * edge; ty = py + dy / dd * edge; } }
      var ey = cy + ch / 2;
      if (av){ ex = Math.max(cx + 14, Math.min(cx + cw - 14, px)); ey = av === 1 ? cy : cy + ch; var ax = ex - px, ay = ey - py, ad = Math.sqrt(ax * ax + ay * ay) || 1; tx = px + ax / ad * Math.min(edge, ad); ty = py + ay / ad * Math.min(edge, ad); }
      ln.setAttribute('x1', ex); ln.setAttribute('y1', ey); ln.setAttribute('x2', tx); ln.setAttribute('y2', ty);
      dot.setAttribute('cx', tx); dot.setAttribute('cy', ty);
    }
    return { lay:lay, chip:chip, place:place };
  }
  /* 그림(img) 위 이름표: 부위만 뚫린 흐림 막 + 색 고리 빛 */
  function showImg(img, part, name, line, col, opts){
    var box = opts.box || img.parentNode;
    if (!opts.defer && getComputedStyle(box).position === 'static') box.style.position = 'relative';
    var gid = ++N, dimC = opts.dimColor || bgOf(box), a = opts.dimAlpha == null ? 0.45 : opts.dimAlpha;
    var dim = document.createElement('div'); dim.className = 'bcpl-dim bcpl-glow bcpl-' + gid;
    dim.style.cssText = 'position:absolute;inset:0;pointer-events:none;z-index:2';
    var ring = document.createElement('div'); ring.className = 'bcpl-ring bcpl-glow bcpl-' + gid;
    ring.style.cssText = 'position:absolute;pointer-events:none;z-index:2;border-radius:50%;border:3px solid ' + col + ';box-shadow:0 0 14px 4px ' + col + ',inset 0 0 12px 2px ' + col + ';background:transparent';
    if (opts.dim !== false) box.appendChild(dim);
    box.appendChild(ring);
    var C = chipLayer(box, gid, col, name, line, opts);
    function rgba(c){ var m = /rgba?\(([^)]+)\)/.exec(c); if (m){ var p = m[1].split(','); return 'rgba(' + p[0] + ',' + p[1] + ',' + p[2] + ',' + a + ')'; } if (/^#([0-9a-f]{6})$/i.test(c)){ var n = parseInt(c.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; } return 'rgba(255,255,255,' + a + ')'; }
    var dimRGBA = rgba(dimC), lastU = '';
    function where(){
      var p = part;
      if (typeof p === 'function') return p();
      if (typeof p === 'string'){ var m = MAP[fileKey(img)]; p = m && m[p]; if (p) p = { x:p[0], y:p[1], r:p[2] }; }
      if (!p) return null;
      var q = imgPoint(img, p.x, p.y, box);
      return { x:q.x, y:q.y, r:Math.max(14, (p.r || 0.04) * q.dw) };
    }
    function update(){
      var B = box.getBoundingClientRect(); if (!B.width) return;
      var w = where(); if (!w) return;
      var r = w.r;
      var uk = [w.x, w.y, r].join(); if (uk !== lastU){ lastU = uk;
      dim.style.background = 'radial-gradient(circle at ' + w.x.toFixed(1) + 'px ' + w.y.toFixed(1) + 'px, transparent ' + (r * 1.05).toFixed(1) + 'px, ' + dimRGBA + ' ' + (r * 1.7).toFixed(1) + 'px)';
      ring.style.left = (w.x - r).toFixed(1) + 'px'; ring.style.top = (w.y - r).toFixed(1) + 'px';
      ring.style.width = ring.style.height = (2 * r).toFixed(1) + 'px'; }
      C.place(w.x, w.y, B.width, B.height, r);
    }
    function reveal(){ C.lay.classList.add('bcpl-on'); update(); }
    function hide(){ C.lay.classList.remove('bcpl-on'); }
    function remove(){ [C.lay, dim, ring].forEach(function(e){ if (e.parentNode) e.parentNode.removeChild(e); }); }
    if (!opts.defer) update();/* defer: 부르는 쪽이 첫 장을 그릴 때 update()를 부름(js/v13les.js) */
    if (opts.revealed || reduced()) reveal();
    return { update:update, reveal:reveal, hide:hide, remove:remove, el:C.lay, chip:C.chip, setPart:function(p){ part = p; update(); } };
  }

  function show(svg, part, name, line, color, opts){
    css(); opts = opts || {};
    var col = COL[color] || color || COL.info;
    if (svg && svg.tagName && svg.tagName.toLowerCase() !== 'svg') return showImg(svg, part, name, line, col, opts);
    var list = typeof part === 'string' ? [].slice.call(svg.querySelectorAll(part)) : (part && part.length != null ? [].slice.call(part) : (part ? [part] : []));
    var box = opts.box || svg.parentNode;
    if (!opts.defer && getComputedStyle(box).position === 'static') box.style.position = 'relative';
    var gid = ++N;
    /* 1) 흐림 막 + 빛나는 복제 */
    var top = mk('g', { 'class':'bcpl-top bcpl-' + gid, 'pointer-events':'none' }, svg);
    if (opts.dim !== false){
      mk('rect', { x:-2000, y:-2000, width:5000, height:5000, fill:opts.dimColor || bgOf(box), 'fill-opacity':opts.dimAlpha == null ? 0.45 : opts.dimAlpha }, top);
    }
    var fid = filterFor(svg, col), wraps = [];
    list.forEach(function(el){
      if (!el.id) el.id = 'bcplP' + gid + '_' + Math.random().toString(36).slice(2, 7);
      var w = mk('g', { 'class':'bcpl-glow', filter:'url(#' + fid + ')' }, top);
      var u = mk('use', {}, w); u.setAttribute('href', '#' + el.id); try { u.setAttributeNS(XL, 'xlink:href', '#' + el.id); } catch(e){}
      wraps.push({ el:el, w:w });
    });
    /* 2) 이름표 칩 + 지시선(HTML 위 덧층 — 글 크기가 그림 확대와 상관없이 15px/14px) */
    var CL = chipLayer(box, gid, col, name, line, opts), lay = CL.lay, chip = CL.chip;
    svg.setAttribute('data-bcpl', '1');

    function update(){
      var B = box.getBoundingClientRect(); if (!B.width) return;
      wraps.forEach(function(x){ var m = parentMatrix(svg, x.el); if (m === x.m) return; x.m = m; if (m) x.w.setAttribute('transform', m); else x.w.removeAttribute('transform'); });
      var r = null;
      list.forEach(function(el){ var q = el.getBoundingClientRect(); if (!q.width && !q.height) return; if (!r) r = { l:q.left, t:q.top, r:q.right, b:q.bottom }; else { r.l = Math.min(r.l, q.left); r.t = Math.min(r.t, q.top); r.r = Math.max(r.r, q.right); r.b = Math.max(r.b, q.bottom); } });
      if (!r) return;
      var at = opts.at || [0.5, 0.5];
      var px = r.l + (r.r - r.l) * at[0] - B.left, py = r.t + (r.b - r.t) * at[1] - B.top;
      CL.place(px, py, B.width, B.height, 0);
    }
    function reveal(){ lay.classList.add('bcpl-on'); update(); }
    function hide(){ lay.classList.remove('bcpl-on'); }
    function remove(){ if (lay.parentNode) lay.parentNode.removeChild(lay); if (top.parentNode) top.parentNode.removeChild(top); }
    if (!opts.defer) update();
    if (opts.revealed || reduced()) reveal();
    return { update:update, reveal:reveal, hide:hide, remove:remove, el:lay, chip:chip };
  }
  function clear(svg){
    var t = svg.querySelectorAll('.bcpl-top'); for (var i = 0; i < t.length; i++) t[i].parentNode.removeChild(t[i]);
    var b = svg.parentNode ? svg.parentNode.querySelectorAll('.bcpl-lay,.bcpl-dim,.bcpl-ring') : []; for (var j = 0; j < b.length; j++) b[j].parentNode.removeChild(b[j]);
  }
  window.BCPartLabel = { show:show, clear:clear, colors:COL, MAP:MAP, imgPoint:imgPoint, fileKey:fileKey };
})();
