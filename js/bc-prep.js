

(function(){
  'use strict';
  if (window.BCPrep) return;
  var view = document.getElementById('view-neck');
  if (!view) return;
  function $(id){ return document.getElementById(id); }
  function reduced(){ try { return !!(window.BCChar && BCChar.reduced && BCChar.reduced()); } catch(e){ return false; } }
  function male(){ try { return !!(window.BCChar && /m$/.test(BCChar.who())); } catch(e){ return true; } }
  function buzzIt(){ try { if (typeof buzz === 'function') buzz(); } catch(e){} }

  var CHEV = '<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  function ic(d){ return '<span class="v13-thic" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg></span>'; }
   
  var EX = [
    { id:'breath', t:'숨 쉬기', d:'갈비뼈를 넓히고 “스—”', pose:'breath', fx:'rib', reps:3,
      icon:'<path d="M9 12H3M5.5 9.5 3 12l2.5 2.5M15 12h6M18.5 9.5 21 12l-2.5 2.5"/><path d="M12 5v14"/>',
      say:'손을 옆구리에 얹어요. 숨을 들이쉬어 갈비뼈를 옆으로 넓혀요.', doSay:'같이 해요. 들이쉬고, “스—” 길게 내쉬어요.',
       
       
      ph:[['prep',2,'어깨 힘을 빼요',{s:1,y:0,p:'breath',nofx:1}],['open',1.6,'입술을 가볍게 닫아요',{s:1,y:0,p:'hum'}] ,['in',3,'옆구리를 넓혀 들이쉬어요',{s:1,y:0}],['s',5,'“스—” 길게 내쉬어요',{s:1,y:0}]] },
    { id:'straw', t:'빨대 사이렌', d:'낮은 음에서 높은 음으로', pose:'straw', fx:'wind', reps:3,
      icon:'<path d="M5 19 16 6"/><path d="M19 15V5M15.5 8.5 19 5l3 3.5" transform="translate(-1 0)"/>',
      say:'빨대를 물고 “우—” 해요. 낮은 음에서 높은 음으로 미끄러지듯 올라가요.', doSay:'같이 해요. 소리를 따라 위로, 다시 아래로.',
      ph:[['bite',2,'빨대를 물거나 입술을 오므려요',{s:1.3,y:6}],['up',3,'“우—” 편한 데까지만 올라가요',{s:1.3,y:6}],['down',3,'다시 아래로 내려와요',{s:1.3,y:6}]] },
    { id:'hum', t:'허밍', d:'입 다물고 “음—”', pose:'hum', fx:'wave', reps:3,
      icon:'<path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/>',
      say:'입술을 가볍게 닫고 “음—” 해요. 입술과 코 둘레가 울리면 돼요.', doSay:'같이 해요. 들이쉬고, “음—”.',
      ph:[['in',2,'숨을 들이쉬어요',{s:1.3,y:8,p:'breath'}],['close',2,'입술을 가볍게 닫아요',{s:1.3,y:8}],['hum',5,'“음—” 하고 울려요',{s:1.3,y:8}]] },
    { id:'trill', t:'입술 떨기', d:'입술을 붙이고 “브르르”', pose:'trill', fx:'wave', reps:3,
      icon:'<path d="M3 12l2.5-4 3 8 3-8 3 8 3-8 2.5 4"/>',
      say:'입술을 가볍게 붙이고 바람을 불어 “브르르” 떨어요. 볼을 손가락으로 받치면 쉬워요.', doSay:'같이 해요. 들이쉬고, “브르르”.',
      ph:[['in',2,'숨을 들이쉬어요',{s:1.3,y:8,p:'breath'}],['close',2,'입술을 붙여요. 안 되면 볼을 받쳐요',{s:1.3,y:8}],['trill',4.5,'“브르르” 불어요',{s:1.3,y:8}]] },
    { id:'jaw', t:'턱 내리기', d:'턱 힘을 빼고 아래로', pose:'jaw', fx:'jaw', reps:4,
      icon:'<path d="M6 6c0 5 2.5 8 6 8s6-3 6-8"/><path d="M12 14v6M9 17.5l3 3 3-3"/>',
      say:'손을 턱에 대요. 하품하듯 턱을 천천히 아래로 내려요.', doSay:'같이 해요. 내리고, 다시 올려요.',
      ph:[['hand',2,'손을 턱에 대요',{s:1.5,y:13}],['down',2,'턱을 아래로 내려요',{s:1.5,y:13}],['back',2,'천천히 다시 올려요',{s:1.5,y:13}]] }
  ];
  function cycOf(x){ var s = 0; for (var i = 0; i < x.ph.length; i++) s += x.ph[i][1]; return s; }

   
  var root = document.createElement('div'); root.id = 'bcPrep';
  var h1 = view.querySelector('h1');
  if (h1 && h1.parentNode === view) view.insertBefore(root, h1.nextSibling); else view.insertBefore(root, view.firstChild);
  var listH = '<div class="sess-list bcp-list" id="bcpList">';
  for (var i = 0; i < EX.length; i++)
    listH += '<button type="button" class="th-card press press-dark bcp-item" data-bcp="' + i + '">' + ic(EX[i].icon) +
      '<span class="txt"><span class="t">' + EX[i].t + '</span><span class="d">' + EX[i].d + '</span></span>' + CHEV + '</button>';
  listH += '<button type="button" class="th-card press press-dark bcp-item bcp-knowrow" id="bcpKnowBtn">' +
    ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 7.6v.1"/>') +
    '<span class="txt"><span class="t">알아 두기</span><span class="d">목을 지키는 행동 6가지</span></span>' + CHEV + '</button></div>';
  root.innerHTML = listH +
    '<div class="bcp-know" id="bcpKnow" hidden><button type="button" class="back-btn press" id="bcpKnowBack"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>준비</button></div>' +
    '<div class="bcp-detail" id="bcpDetail" hidden>' +
      '<button type="button" class="back-btn press" id="bcpBack"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>준비</button>' +
      '<h2 class="bcp-title" id="bcpTitle"></h2>' +
      '<div class="v13-les bcp-les">' +
        '<div class="v13-les-top"><div class="v13-les-bar" id="bcpBar" role="img"></div><span class="v13-les-num" id="bcpNum"></span></div>' +
        '<div class="v13-les-fig bcp-fig" id="bcpFig"><div class="bcp-stage" id="bcpStage"></div>' +
          '<p class="bcp-cap" id="bcpCap" aria-live="polite"></p><span class="bcp-sec" id="bcpSec"></span></div>' +
        '<div class="v13-les-say"><p class="v13-les-line" id="bcpLine" aria-live="polite"></p>' +
          '<button type="button" class="v13-les-snd press" id="bcpSnd" aria-label="다시 듣기">' + (window.BC_SPK || '') + '</button></div>' +
        '<div class="v13-les-acts"><div class="v13-les-nav"><button type="button" class="v13-les-prev press" id="bcpPrev">‹ 이전</button>' +
          '<button type="button" class="v13-les-next press" id="bcpNext">다음 ›</button></div></div>' +
      '</div></div>';
  view.classList.add('bcp-on');

  var ST = { ex:-1, step:0, all:false, run:null, tok:0 };
  var LOG = { starts:0, nodes:0, lastT:0, frames:0 };

   
  function actx(){ try { if (typeof ensureCtx === 'function') ensureCtx(); } catch(e){} try { return (window.S && S.ctx) || null; } catch(e2){ return null; } }
  function outNode(c){ try { return (window.S && S.master) || c.destination; } catch(e){ return c.destination; } }
  var nodes = [];
  function keep(n){ nodes.push(n); LOG.nodes++; return n; }
  function stopNodes(){ var a = nodes; nodes = []; for (var i = 0; i < a.length; i++){ try { a[i].stop(); } catch(e){} try { a[i].disconnect(); } catch(e2){} } }
  var noiseBuf = null;
  function noiseOf(c){ if (noiseBuf && noiseBuf.sampleRate === c.sampleRate) return noiseBuf;
    var n = Math.floor(c.sampleRate * 2), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; noiseBuf = b; return b; }
  function env(g, t, dur, peak, a, r){ g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, Math.max(t + a, t + dur - r)); g.gain.linearRampToValueAtTime(0.0001, t + dur); }
  function sNoise(c, t, dur, freq, q, peak){ var s = c.createBufferSource(); s.buffer = noiseOf(c); s.loop = true;
    var f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; var g = c.createGain(); env(g, t, dur, peak, Math.min(0.5, dur * 0.3), Math.min(0.4, dur * 0.3));
    s.connect(f); f.connect(g); g.connect(outNode(c)); s.start(t); s.stop(t + dur + 0.05); keep(s); }
  function sGlide(c, t, dur, f1, f2, peak){ var o = c.createOscillator(), o2 = c.createOscillator(), g2 = c.createGain(), g = c.createGain();
    o.type = 'sine'; o2.type = 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    o2.frequency.setValueAtTime(f1 * 2, t); o2.frequency.exponentialRampToValueAtTime(f2 * 2, t + dur); g2.gain.value = 0.15;
    env(g, t, dur, peak, 0.2, 0.25); o.connect(g); o2.connect(g2); g2.connect(g); g.connect(outNode(c)); o.start(t); o2.start(t); o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05); keep(o); keep(o2); }
  function sTone(c, t, dur, f0, cut, peak, am){ var o = c.createOscillator(), lp = c.createBiquadFilter(), g = c.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(f0, t); lp.type = 'lowpass'; lp.frequency.value = cut; lp.Q.value = 0.7;
    var vib = c.createOscillator(), vg = c.createGain(); vib.frequency.value = 5.2; vg.gain.value = f0 * 0.006; vib.connect(vg); vg.connect(o.frequency); vib.start(t); vib.stop(t + dur + 0.05); keep(vib);
    env(g, t, dur, peak, 0.3, 0.35); o.connect(lp);
    if (am){ var tg = c.createGain(), l = c.createOscillator(), lg = c.createGain(); tg.gain.value = 0.55; l.type = 'square'; l.frequency.value = am; lg.gain.value = 0.45;
      l.connect(lg); lg.connect(tg.gain); lp.connect(tg); tg.connect(g); l.start(t); l.stop(t + dur + 0.05); keep(l); }
    else lp.connect(g);
    g.connect(outNode(c)); o.start(t); o.stop(t + dur + 0.05); keep(o); }
  function hzOf(m){ return 440 * Math.pow(2, (m - 69) / 12); }
  

  function sirenMidi(){ var top = male() ? 64 : 76, lo = male() ? 45 : 57, hi = top;
    try { if (window.BCPass && BCPass.siren){ var r = BCPass.siren(); lo = r.lo; hi = Math.min(r.hi, top);
      var P = (typeof partRangeFor === 'function' && typeof partVal !== 'undefined') ? partRangeFor(partVal, 'beginner') : null;
      if (P && !(window.BCDay && BCDay.unknown())) hi = Math.min(hi, P.hi);
      if (hi < lo + 5) lo = hi - 5; } } catch(e){}
    return [lo, hi]; }
  function sirenHz(){ var m = sirenMidi(); return [hzOf(m[0]), hzOf(m[1])]; }
   
  function humHz(){ var m = male() ? 57 : 62; try { var V = VOICES[BCPrefs.voice()]; if (V && V.def) m = Math.min(m, V.def); } catch(e){} return hzOf(m); }
  function schedule(c, x, kind, t, dur){
    var f0 = male() ? 146.8 : 293.7, R = sirenHz();
    if (kind === 'in') sNoise(c, t, dur, 1400, 0.7, 0.06);
    else if (kind === 's') sNoise(c, t, dur, 6500, 1.2, 0.18);
    else if (kind === 'up') sGlide(c, t, dur, R[0], R[1], 0.16);
    else if (kind === 'down' && x.id === 'straw') sGlide(c, t, dur, R[1], R[0], 0.16);
    else if (kind === 'hum') sTone(c, t, dur, humHz(), 1100, 0.34, 0);  
    else if (kind === 'trill'){ sTone(c, t, dur, f0, 900, 0.2, 24); sNoise(c, t, dur, 900, 0.8, 0.03); }
    else if (kind === 'down') sGlide(c, t, Math.min(dur, 0.9), 330, 196, 0.07);
    else if (kind === 'back') sGlide(c, t, Math.min(dur, 0.9), 196, 330, 0.07);
  }

   
  function mountStage(x, pose, nofx){
    var st = $('bcpStage'); st.innerHTML = '';
    st.setAttribute('data-fx', x.fx); st.setAttribute('data-pose', pose || x.pose);
    if (!window.BCChar) return;
    BCChar.mount(st, { pose: pose || x.pose });
    if (nofx || (pose && pose !== x.pose)) return;  
    var fig = st.querySelector('.bc-char'), im = st.querySelector('img.bc-char-img');
    var layer = document.createElement('div'); layer.className = 'bc-prep-fx bcp-fx'; layer.setAttribute('aria-hidden', 'true');
    if (fig) fig.appendChild(layer);
    function paint(){ try { if (!im || !im.naturalWidth || !window.BCPrepFx) return;
      layer.innerHTML = BCPrepFx.svg(x.fx, x.pose, BCChar.who(), 100 * im.naturalHeight / im.naturalWidth); } catch(e){} }
    if (im) im.addEventListener('load', paint); paint();
  }
  function each(sel, fn){ var l = $('bcpStage').querySelectorAll(sel); for (var i = 0; i < l.length; i++) fn(l[i], i); }
  function ease(p){ return p < 0 ? 0 : p > 1 ? 1 : (1 - Math.cos(Math.PI * p)) / 2; }
  function lerp(a, b, p){ return a + (b - a) * p; }
  function setTr(sel, tr, op){ each(sel, function(e){ e.style.transform = tr; e.style.opacity = op; }); }
   
  function drawFx(x, kind, p, t){
    var st = $('bcpStage'), R = reduced(), e = ease(p);
    st.setAttribute('data-ph', kind);
    if (x.id === 'breath'){
      var open = kind === 'in' ? e : kind === 's' ? 1 - 0.35 * p : 0, a = (kind === 'rest' || kind === 'prep') ? 0.12 : 1;
      if (R) open = kind === 'rest' ? 0 : 1;
       
      var fl = kind === 's' ? ' rotate(180deg)' : '';
      each('.bc-fx2-outl,.bc-fx2-outr', function(g){ g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%'; });
      setTr('.bc-fx2-outl', 'translateX(' + lerp(18, -8, open).toFixed(1) + 'px)' + fl, a);
      setTr('.bc-fx2-outr', 'translateX(' + lerp(-18, 8, open).toFixed(1) + 'px)' + fl, a);
      var on = kind === 's';
      each('.bc-fx2-dash', function(g){ g.style.opacity = on ? 1 : 0; var k = g.querySelector('.bc-fx2-ink'); if (k && !R) k.style.strokeDashoffset = (-t * 40).toFixed(1); });
      each('.bc-fx2-txt', function(g){ g.style.opacity = on ? 1 : 0; });
    } else if (x.id === 'straw'){
      var pos = kind === 'up' ? e : kind === 'down' ? 1 - e : 0, a2 = kind === 'bite' ? 0 : kind === 'rest' ? 0.1 : 1;  
      if (R) pos = kind === 'up' ? 1 : 0;
       
      each('.bc-fx2-up', function(g){ g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%'; });
      setTr('.bc-fx2-up', 'translateY(' + lerp(30, -12, pos).toFixed(1) + 'px)' + (kind === 'down' ? ' rotate(180deg)' : ''), a2);
      each('.bc-fx2-dash', function(g){ g.style.opacity = (kind === 'rest' || kind === 'bite') ? 0 : 1; var k = g.querySelector('.bc-fx2-ink'); if (k && !R) k.style.strokeDashoffset = (-t * 40).toFixed(1); });
    } else if (x.id === 'hum'){
      var hon = kind === 'hum';
      each('.bc-fx2-arc', function(g, i){ g.style.opacity = !hon ? 0   : R ? 1 : (0.15 + 0.85 * Math.max(0, Math.sin(2 * Math.PI * (t * 1.1 - i * 0.17)))).toFixed(2); });
      each('.bc-fx2-txt', function(g){ g.style.opacity = hon ? 1 : 0; });
    } else if (x.id === 'trill'){
      var ton = kind === 'trill';
      each('.bc-fx2-zz', function(g, i){ g.style.opacity = ton ? 1 : 0.1; g.style.transform = (ton && !R) ? 'translateY(' + (3.2 * Math.sin(2 * Math.PI * 11 * t + i * Math.PI)).toFixed(1) + 'px)' : 'none'; });
      each('.bc-fx2-txt', function(g){ g.style.opacity = ton ? 1 : 0; });
    } else if (x.id === 'jaw'){
      var dn = kind === 'down' ? e : kind === 'hold' ? 1 : kind === 'back' ? 1 - e : 0;
      if (R) dn = (kind === 'down' || kind === 'hold') ? 1 : 0;
       
      each('.bc-fx2-down', function(g){ g.style.transformBox = 'fill-box'; g.style.transformOrigin = '50% 50%'; });
      setTr('.bc-fx2-down', 'translateY(' + lerp(-12, 14, dn).toFixed(1) + 'px)' + (kind === 'back' ? ' rotate(180deg)' : ''), kind === 'hand' ? 0   : kind === 'rest' ? 0.12 : 1);
    }
  }
   
  function sceneShow(x, i, first){
    var ph = x.ph[i], tr = ph[3] || {}, st = $('bcpStage'), ch = st.querySelector('.bc-char'), cap = $('bcpCap'), h = '<i class="bcp-ns">', k;
    for (k = 0; k < x.ph.length; k++) h += '<b' + (k === i ? ' class="on"' : '') + '>' + (k + 1) + '</b>';
    cap.innerHTML = h + '</i><span class="bcp-ct"></span>'; cap.lastChild.textContent = ph[2]; cap.classList.add('bcp-scene');
    cap.classList.remove('bcp-pop'); void cap.offsetWidth; cap.classList.add('bcp-pop');
    if (ch){ ch.style.transformOrigin = '50% 34%'; ch.style.transform = 'translate(' + (tr.x || 0) + '%,' + (tr.y || 0) + '%) scale(' + (tr.s || 1) + ')'; }
    st.setAttribute('data-scene', i + 1);
    if (first){ try { if (window.BCTTS && BCTTS.say && BCTTS.has && BCTTS.has(ph[2])) BCTTS.say(ph[2], {}); } catch(e){} }
  }
  function sceneClear(){ try { var st = $('bcpStage'), ch = st.querySelector('.bc-char'), cap = $('bcpCap'); if (ch){ ch.style.transform = ''; } st.removeAttribute('data-scene'); cap.classList.remove('bcp-scene', 'bcp-pop'); } catch(e){} }
  function clearFx(){ var st = $('bcpStage'); st.removeAttribute('data-ph'); st.classList.remove('bcp-sync'); sceneClear();
    each('.bc-fx2 g, .bc-fx2 text, .bc-fx2 path', function(e){ e.style.transform = ''; e.style.opacity = ''; e.style.strokeDashoffset = ''; }); }

   
  function countOff(){ try { if (window.BCCount && BCCount.cancel) BCCount.cancel(); } catch(e){} }
   
  function segFill(p){ var f = root.querySelector('.bcp-fill'); if (f) f.style.transform = 'scaleX(' + Math.max(0, Math.min(1, p)).toFixed(3) + ')'; }
   
  var POSE = {};
  function warmPose(x){
    if (!x || !window.BCChar || !BCChar.src) return;
    var a = [x.pose, 'praise'], i;
    for (i = 0; i < x.ph.length; i++) if (x.ph[i][3] && x.ph[i][3].p) a.push(x.ph[i][3].p);
    for (i = 0; i < a.length; i++) (function(u){ if (POSE[u]) return; var im = new Image(); POSE[u] = im; im.src = u;
      if (im.decode) im.decode().then(null, function(){ delete POSE[u]; }); })(BCChar.src(a[i]));
  }

   
  function stopRun(){
    var r = ST.run; ST.run = null; segFill(0);
    if (r){ if (r.raf) cancelAnimationFrame(r.raf); if (r.tm) clearTimeout(r.tm); }
    stopNodes(); clearFx();
    $('bcpSec').textContent = ''; $('bcpFig').classList.remove('running');
    try { if (window.BCChar) BCChar.talk(false, root); } catch(e){}
  }
  function startRun(x, onDone){
    stopRun();
    var c = actx(), cyc = cycOf(x), total = cyc * x.reps, r = { raf:0, tm:0 }, wall0 = 0, T0 = 0, useCtx = !!c;
    ST.run = r; LOG.starts++;
    $('bcpStage').classList.add('bcp-sync'); $('bcpFig').classList.add('running');
    if (c){ try { if (c.state !== 'running' && c.resume) c.resume(); } catch(e){}
      T0 = c.currentTime + 0.12;
      for (var k = 0; k < x.reps; k++){ var at = T0 + k * cyc;
        for (var i = 0; i < x.ph.length; i++){ try { schedule(c, x, x.ph[i][0], at, x.ph[i][1]); } catch(e2){} at += x.ph[i][1]; } } }
    wall0 = performance.now() + 120;
    function now(){  
      if (useCtx && c.state === 'running') return c.currentTime - T0;
      return (performance.now() - wall0) / 1000; }
    function frame(){
      if (ST.run !== r) return;
      var t = now(); LOG.lastT = t; LOG.frames++;
      if (t >= total){ stopRun(); if (onDone) onDone(); return; }
      if (t < 0) t = 0;
      var ct = t % cyc, acc = 0, kind = x.ph[0][0], p = 0, cap = x.ph[0][2];
      for (var i = 0; i < x.ph.length; i++){ if (ct < acc + x.ph[i][1] || i === x.ph.length - 1){ kind = x.ph[i][0]; cap = x.ph[i][2]; p = (ct - acc) / x.ph[i][1]; break; } acc += x.ph[i][1]; }
      drawFx(x, kind, p, t);
      var scKey = Math.floor(t / cyc) + ':' + i; if (r.sc !== scKey){ r.sc = scKey; sceneShow(x, i, t < cyc); }
      var left = Math.max(0, Math.ceil(total - t)) + '초', se = $('bcpSec'); if (se.textContent !== left) se.textContent = left;
      if (document.hidden) r.tm = setTimeout(frame, 250); else r.raf = requestAnimationFrame(frame);
    }
    frame();
  }

   
  function hush(){ try { if (window.BCTTS) BCTTS.stop(); } catch(e){} try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch(e2){} }
  function say(text, onend){
    var tok = ++ST.tok, done = false;
    function end(){ if (done) return; done = true; $('bcpSnd').classList.remove('on'); if (tok === ST.tok && onend) onend(); }
    hush(); $('bcpLine').textContent = text; $('bcpSnd').classList.add('on');
    try { if (window.BCTTS && BCTTS.say) BCTTS.say(text, { onend:function(){ end(); } }); } catch(e){}
    setTimeout(end, 1500 + text.length * 190);  
  }

   
  

  function nSc(x){ return x.ph.length; }
  function bar(){ var x = EX[ST.ex], n = x ? nSc(x) : 3, h = ''; for (var i = 0; i < n; i++) h += '<span class="v13-les-seg' + (i < ST.step ? ' done' : '') + '"' + (i === ST.step ? ' aria-current="step"' : '') + '><i>' + (i === ST.step ? '<em class="bcp-fill"></em>' : '') + '</i></span>';
    $('bcpBar').innerHTML = h; $('bcpNum').textContent = ST.step < n ? (ST.step + 1) + '/' + n : '끝'; }
  function markWarm(){ try { if (window.BCToday && BCToday.setWarm){ BCToday.setWarm(); return; } } catch(e0){} try { if (typeof LS !== 'undefined' && typeof dayKey === 'function') LS.set('bc3_warm', dayKey()); } catch(e){} }
  

  var DKEY = 'bc3_habits_prep';
  var DID = {};  
  if (typeof window.BCResetAll === 'function'){ var _reset = window.BCResetAll; window.BCResetAll = function(){ DID = {}; return _reset.apply(this, arguments); }; }  
  function dayOf(t){ var d = t == null ? new Date() : new Date(t); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function rd(k){ try { return JSON.parse(localStorage.getItem(k)); } catch(e){ return null; } }
  function markOne(id){
    try {
      var day = dayOf(); if (DID[id] !== day) return;
      var m = rd(DKEY), ids = (m && m.d === day && m.ids && m.ids.length) ? m.ids : [], i, L;
      if (ids.indexOf(id) < 0) ids.push(id);
      localStorage.setItem(DKEY, JSON.stringify({ d:day, ids:ids }));
      for (i = 0; i < EX.length; i++) if (ids.indexOf(EX[i].id) < 0) return;
      L = rd('bc3_log') || [];  
      for (i = L.length - 1; i >= 0; i--) if (L[i] && L[i].k === 'warm' && typeof L[i].t === 'number' && dayOf(L[i].t) === day) return;
      if (!window.BCWire || !BCWire.log) return;
      BCWire.log('warm', { all:EX.length }); localStorage.setItem('bc3_warmlog', JSON.stringify(day));
    } catch(e){ if (window.console) console.warn(e); }
  }
   
  function playScene(x, i){
    stopRun();
    var ph = x.ph[i], kind = ph[0], dur = ph[1], c = actx(), r = { raf:0, tm:0 }, T0 = 0, wall0 = performance.now() + 120, useCtx = !!c;
    ST.run = r; LOG.starts++;
    $('bcpStage').classList.add('bcp-sync'); $('bcpFig').classList.add('running');
    sceneShow(x, i, false); drawFx(x, kind, 0, 0); void $('bcpStage').offsetWidth; $('bcpStage').classList.remove('bcp-wait');
    if (c){ try { if (c.state !== 'running' && c.resume) c.resume(); } catch(e){} T0 = c.currentTime + 0.12; try { schedule(c, x, kind, T0, dur); } catch(e2){} }
    function now(){ if (useCtx && c.state === 'running') return c.currentTime - T0; return (performance.now() - wall0) / 1000; }
    function frame(){
      if (ST.run !== r) return;
      var t = now(); LOG.lastT = t; LOG.frames++;
      if (t >= dur){ drawFx(x, kind, 1, dur); segFill(1); ST.played = true; DID[x.id] = dayOf(); ST.run = null; stopNodes(); $('bcpFig').classList.remove('running'); return; } 
      if (t < 0) t = 0;
      drawFx(x, kind, t / dur, t); segFill(reduced() ? 1 : t / dur);
      if (document.hidden) r.tm = setTimeout(frame, 250); else r.raf = requestAnimationFrame(frame);
    }
    frame();
  }
  function render(){
    var x = EX[ST.ex]; if (!x) return;
    stopRun(); countOff(); hush(); ST.tok++; ST.played = false;
    warmPose(x); if (ST.all) warmPose(EX[ST.ex + 1]);
    var n = nSc(x);
    $('bcpTitle').textContent = x.t + (ST.all ? ' · ' + (ST.ex + 1) + '/' + EX.length : '');
    bar(); $('bcpCap').textContent = ''; $('bcpSec').textContent = '';
    var prev = $('bcpPrev'), next = $('bcpNext');
    prev.disabled = ST.step === 0 && (!ST.all || ST.ex === 0);
    if (ST.step < n){
      var st0 = $('bcpStage'), o3 = x.ph[ST.step][3] || {}, wp = o3.p || x.pose, pk = wp + (o3.nofx ? '/n' : ''); if (st0.getAttribute('data-ex') !== x.id || st0.getAttribute('data-pk') !== pk){ mountStage(x, (wp === x.pose && !o3.nofx) ? undefined : wp, o3.nofx); st0.setAttribute('data-ex', x.id); st0.setAttribute('data-pk', pk); }
      next.textContent = '다음 ›';
      var ex = ST.ex, step = ST.step;
      st0.classList.add('bcp-sync', 'bcp-wait');   sceneShow(x, step, false);
      say(x.ph[step][2], function(){ if (ST.ex !== ex || ST.step !== step) return;
         
        var k = x.ph[step][0], snd = (k === 's' || k === 'up' || k === 'hum' || k === 'trill');
        if (snd && window.BCCount && BCCount.run){ BCCount.run({ beat:0.7, alive:function(){ return ST.ex === ex && ST.step === step; } }, function(){ playScene(x, step); }); }
        else playScene(x, step); });
    } else {
      mountStage(x, 'praise'); $('bcpStage').removeAttribute('data-ex'); markWarm(); markOne(x.id);
      var last = ST.ex === EX.length - 1;
      next.textContent = ST.all ? (last ? '끝내기' : '다음: ' + EX[ST.ex + 1].t + ' ›') : '목록으로';
      $('bcpCap').textContent = '잘했어요!';
      say(ST.all && last ? '준비 끝! 잘했어요.' : '잘했어요!', null);
    }
  }
  function go(step){ ST.step = step; render(); }
  function nextEx(){ if (ST.ex < EX.length - 1){ ST.ex++; ST.step = 0; render(); } else close(true); }
  function mode(m){  
    view.classList.toggle('bcp-detail-on', m === 'detail'); view.classList.toggle('bcp-know', m === 'know');
    $('bcpList').hidden = m !== 'list'; $('bcpDetail').hidden = m !== 'detail'; $('bcpKnow').hidden = m !== 'know';
    var ph = document.querySelector('.phone'); if (ph) ph.classList.toggle('bcp-nocta', m !== 'list');
    if (m === 'list') try { if (window.BCCard) BCCard.fit(); } catch(e1){}  
    try { window.scrollTo(0, 0); } catch(e){} }
  function open(i, all){ ST.ex = i; ST.step = 0; ST.all = !!all; mode('detail'); render();
     
    try { var t = $('bcpTitle'); if (!t.offsetWidth) t = $('bcpLine');   t.setAttribute('tabindex', '-1'); t.style.outline = 'none'; t.focus({ preventScroll:true }); } catch(e){} }
  function close(finished){
    var was = ST.ex >= 0 || view.classList.contains('bcp-know');
    stopRun(); countOff(); hush(); ST.tok++; ST.ex = -1; ST.all = false; mode('list'); ctaLabel();
     
    try { if (finished && was && window.BCTodayV13 && BCTodayV13.flow && BCTodayV13.flow() && window.BCToday && BCToday.goWarm && typeof current !== 'undefined' && current === 'neck') BCToday.goWarm(); } catch(e){}
  }
  function runAll(){ if (ST.ex >= 0 && ST.all) return; open(0, true); }
  function isOpen(){ return ST.ex >= 0 || view.classList.contains('bcp-know'); }

  root.addEventListener('click', function(e){
    var t = e.target, b;
    if (!t || !t.closest) return;
    if ((b = t.closest('.bcp-item[data-bcp]'))){ buzzIt(); open(+b.getAttribute('data-bcp'), false); return; }
    if (t.closest('#bcpKnowBtn')){ buzzIt(); try { if (window.BCWarm13) BCWarm13.setTab('know'); } catch(x){} mode('know'); return; }
    if (t.closest('#bcpBack') || t.closest('#bcpKnowBack')){ buzzIt(); close(false); return; }
    if (t.closest('#bcpSnd')){ buzzIt(); render(); return; }
    if (t.closest('#bcpPrev')){ buzzIt(); if (ST.step > 0) go(ST.step - 1); else if (ST.all && ST.ex > 0){ ST.ex--; ST.step = 0; render(); } return; }
    if (t.closest('#bcpNext')){ buzzIt(); if (ST.step < nSc(EX[ST.ex])) go(ST.step + 1); else if (ST.all) nextEx(); else close(true); return; }
  });

   
  var ALL_T = '준비 시작하기';  
  function ctaLabel(){ try { var b = $('ctaBtn'); if (!b || typeof current === 'undefined' || current !== 'neck') return;
    var tx = b.textContent; if (tx === '풀기 시작하기' || tx === '연습으로 돌아가기') b.textContent = ALL_T;  } catch(e){} }
  setInterval(function(){ if (!document.hidden) ctaLabel(); }, 400);
   
  document.addEventListener('click', function(e){
    var t = e.target; if (!t || !t.closest) return;
    var b = t.closest('#view-neck .pose-btn'); if (!b || root.contains(b)) return;
    e.preventDefault(); e.stopImmediatePropagation(); runAll();
  }, true);
  var tabClick = 0;
  document.addEventListener('click', function(e){ var t = e.target && e.target.closest && e.target.closest('.tab'); if (t) tabClick = Date.now(); }, true);
  function warmDoneNow(){ try { return !!(window.BCToday && BCToday.warmDone && BCToday.warmDone()); } catch(e){ return false; } }
  function stagger(){ var it = root.querySelectorAll('.bcp-item'); for (var i = 0; i < it.length; i++){ it[i].classList.add('bc-stagger-item'); it[i].style.setProperty('--bc-i', i); }
    view.classList.add('bc-stagger');  }
  if (typeof window.show === 'function'){
    var _show = window.show;
    window.show = function(name){
      var prev = (typeof current !== 'undefined') ? current : '';
      if (prev === 'neck' && name !== 'neck' && isOpen()) close(false);
      var r = _show.apply(this, arguments);
      try {
        if (name === 'neck' && prev !== 'neck'){ if (isOpen()) close(false); else mode('list'); stagger(); ctaLabel();
           
          if (prev === 'today' && Date.now() - tabClick > 600 && !warmDoneNow()) setTimeout(function(){ if (typeof current !== 'undefined' && current === 'neck') runAll(); }, 80); }
        else if (name === 'neck'){ if (isOpen() && Date.now() - tabClick < 600) close(false); ctaLabel(); }  
      } catch(e){}
      return r;
    };
  }
  if (typeof window.stopAll === 'function'){
    var _sa = window.stopAll;
    window.stopAll = function(){ try { if (ST.run){ stopRun(); hush(); ST.tok++; } } catch(e){} return _sa.apply(this, arguments); };
  }
  document.addEventListener('visibilitychange', function(){  
    if (document.hidden && ST.ex >= 0 && ST.step < nSc(EX[ST.ex]) && !ST.played){ stopRun(); countOff(); hush(); ST.tok++; $('bcpStage').classList.add('bcp-wait'); $('bcpCap').textContent = '다시 듣기를 누르면 이어서 해요'; } });
  mode('list'); stagger();
  window.BCPrep = { sirenMidi:sirenMidi, humHz:humHz, open:open, close:close, runAll:runAll, isOpen:isOpen, state:ST, log:LOG, list:EX };
})();
