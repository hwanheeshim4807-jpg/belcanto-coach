

(function(){
  'use strict';
  var view = document.getElementById('view-neck');
  if (!view) return;
  var REDUCED = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var K = 1.25;  

   
  var h1 = view.querySelector('h1');
  var tabs = document.createElement('div'); tabs.className = 'v13w-tabs'; tabs.setAttribute('role', 'group'); tabs.setAttribute('aria-label', '보기 고르기');
  tabs.innerHTML = '<button type="button" class="v13w-tab press" data-v13w="do" aria-pressed="true">따라 하기</button>' +
                   '<button type="button" class="v13w-tab press" data-v13w="know" aria-pressed="false">알아 두기</button>';
  if (h1 && h1.parentNode === view) view.insertBefore(tabs, h1.nextSibling); else view.insertBefore(tabs, view.firstChild);
  var kids = view.children, seenHabit = false;
  for (var i = 0; i < kids.length; i++){
    var k = kids[i];
    if (k.classList.contains('habit-list') || k.id === 'neckProg') seenHabit = true;
    if (k.classList.contains('pose-card')) k.classList.add('v13w-do');
    else if (k.classList.contains('label')){
      var nx = k.nextElementSibling;
      if (nx && nx.classList.contains('habit-list')) k.classList.add('v13w-know'); else k.classList.add('v13w-do', 'v13w-lab');
    }
    else if (k.classList.contains('habit-list') || k.id === 'neckProg') k.classList.add('v13w-know');
  }
  function setTab(t){
    view.setAttribute('data-v13w', t);
    var b = tabs.querySelectorAll('.v13w-tab');
    for (var j = 0; j < b.length; j++){ var on = b[j].getAttribute('data-v13w') === t; b[j].classList.toggle('on', on); b[j].setAttribute('aria-pressed', on ? 'true' : 'false'); }
  }
  tabs.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('.v13w-tab'); if (!b) return; try { if (typeof buzz === 'function') buzz(); } catch(x){} setTab(b.getAttribute('data-v13w')); try { window.scrollTo(0, 0); } catch(x){} });
  setTab('do');

   
  var EFFECT = ['갈비뼈는 넓게, 숨은 천천히', '높은 음도 적은 힘으로, 끊기지 않게', '입 앞이 울리면 목은 편해요'];
  for (var p = 0; p < 3; p++){
    var card = document.getElementById('poseCard' + p); if (!card) continue;
    var ef = card.querySelector('.pose-effect'); if (ef){ ef.textContent = EFFECT[p]; }
    var ctr = card.querySelector('.pm-controls');
    if (ctr && !ctr.querySelector('.v13w-dots')){ var d = document.createElement('span'); d.className = 'v13w-dots'; d.id = 'v13wDots' + p; d.setAttribute('role', 'img'); ctr.insertBefore(d, ctr.firstChild); }
  }

   
   
  var WP = [ { at:0.32, ms:600, still:0.55 }, { at:0.50, ms:500, still:0.30 }, { at:0.14, ms:500, still:0.50 } ];
  var CAPS = [
    [[0,'손을 갈비뼈에 얹어요'],[0.10,'들이쉬어요'],[0.32,'“스—”'],[0.88,'천천히 돌아와요']],
    [[0,'빨대를 물어요'],[0.08,'위로 올라가요'],[0.50,'아래로 내려와요']],
    [[0,'입술은 가볍게 닫아요'],[0.14,'작게 “음—”']]
  ];
  var hasPoses = (typeof POSES !== 'undefined' && POSES && POSES.length >= 3 && typeof poseMotion !== 'undefined');
  if (hasPoses){
    for (var q = 0; q < 3; q++){ if (!POSES[q]._v13w){ POSES[q]._v13w = 1; POSES[q].dur = Math.round(POSES[q].dur * K); POSES[q].caps = CAPS[q]; } }
  }
   
  if (window.BCCards && BCCards.CARDS){
    var C = BCCards.CARDS, ADD = { rib:[0, 0.6], siren:[1, 0.5], hum:[0, 0.5] };  
    ['rib','siren','hum'].forEach(function(id){
      var c = C[id]; if (!c || !c.phases || c._v13w) return; c._v13w = 1;
      var out = [];
      for (var n = 0; n < c.phases.length; n++){
        var ph = c.phases[n]; out.push([ph[0], ph[1], +(ph[2] * K).toFixed(3)]);
        if (ADD[id] && ADD[id][0] === n) out.push(['rest', '', ADD[id][1]]);
      }
      c.phases = out;
    });
  }
  function cycOf(i){ return POSES[i].dur + WP[i].ms; }
  function virt(i, real){
    var D = POSES[i].dur, W = WP[i], cy = cycOf(i), c = Math.floor(real / cy), r = real - c * cy, vp = W.at * D, v;
    if (r < vp) v = r; else if (r < vp + W.ms) v = Math.max(0, vp - 1); else v = r - W.ms;
    return c * D + v;
  }
  function setDots(i, rep, reps){
    var d = document.getElementById('v13wDots' + i); if (!d) return;
    if (d.childNodes.length !== reps){ var h = ''; for (var n = 0; n < reps; n++) h += '<i></i>'; d.innerHTML = h; }
    var it = d.children; for (var m = 0; m < it.length; m++) it[m].classList.toggle('on', m < rep);
    d.setAttribute('aria-label', reps + '번 중 ' + rep + '번째');
  }
  if (hasPoses && typeof window.pmApply === 'function'){
    var _pa = window.pmApply;
    window.pmApply = function(i){
      var st = poseMotion[i], P = POSES[i];
      if (!st || !P || !WP[i]) return _pa.apply(this, arguments);
      var real = st.el, v = virt(i, real), D = P.dur;
      st.el = REDUCED ? (Math.floor(v / D) * D + WP[i].still * D) : v;
      var r;
      try { r = _pa.apply(this, arguments); } finally { st.el = real; }
       
      var cyc = v / D, ph = cyc % 1, rep = Math.floor(cyc) % P.reps + 1, cap = P.caps[0][1];
      for (var ci = 0; ci < P.caps.length; ci++) if (ph >= P.caps[ci][0]) cap = P.caps[ci][1];
      if (i === 2 && rep === P.reps && ph >= 0.68) cap = '“마—”로 열어요';
      var capEl = document.getElementById('pmCap' + i); if (capEl && capEl.textContent !== cap) capEl.textContent = cap;
      setDots(i, rep, P.reps);
      return r;
    };
  }

   
  var lists = view.querySelectorAll('.habit-list');
  for (var L = 0; L < lists.length; L++){
    var rows = lists[L].querySelectorAll('.step-row');
    for (var rr = 0; rr < rows.length; rr++){ rows[rr].setAttribute('aria-expanded', 'false'); var ck = rows[rr].querySelector('.step-check'); if (ck) ck.setAttribute('title', '지켰어요'); }
     
    lists[L].addEventListener('click', function(e){
      var row = e.target.closest && e.target.closest('.step-row'); if (!row) return;
      var kb = e.detail === 0, onCheck = !!(e.target.closest && e.target.closest('.step-check'));
      if (!onCheck && !kb){ e.stopPropagation(); }
      var open = kb ? true : (onCheck ? row.classList.contains('v13w-open') : !row.classList.contains('v13w-open'));
      row.classList.toggle('v13w-open', open); row.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!onCheck && !kb){ try { if (typeof buzz === 'function') buzz(); } catch(x){} }
    }, true);
  }

   
  var _show = window.show;
  window.show = function(name){
    var prev = (typeof current !== 'undefined') ? current : '';
    var r = _show.apply(this, arguments);
    try { if (name === 'neck' && prev !== 'neck') setTab('do'); } catch(e){}
    return r;
  };
  window.BCWarm13 = { setTab:setTab, virt:virt };
})();
