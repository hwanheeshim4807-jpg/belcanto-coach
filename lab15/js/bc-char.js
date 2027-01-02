

(function(){
  'use strict';
  var POSES = { hello:1, explain:1, praise:1, cheer:1, sing:1, breath:1,
                straw:1, hum:1, trill:1, jaw:1, listen:1, think:1 };
  var FEMALE = { '소프라노':1, '메조소프라노':1, '알토':1 };

  function reduced(){
    try {
      return !!((window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) ||
        document.documentElement.getAttribute('data-reduced') === '1');
    } catch(e){ return false; }
  }
  function partNow(){
    try { if (typeof partVal !== 'undefined' && partVal) return partVal; } catch(e){}
    try { if (typeof profilePart !== 'undefined' && profilePart) return profilePart; } catch(e2){}
    try {
      var p = JSON.parse(localStorage.getItem('bc3_profile') || '{}');
      if (p && p.part) return p.part;
    } catch(e3){}
    return '소프라노';
  }
  

  function sex(){
    try {
      var pp = typeof profilePart !== 'undefined' ? profilePart : '', dv = typeof PART_DEFAULT !== 'undefined' ? PART_DEFAULT : '알토';
      if (pp === '모르겠어요' || (!pp && (typeof partVal === 'undefined' || !partVal || partVal === dv))){
        var s = (window.BCPrefs && BCPrefs.get ? BCPrefs.get() : JSON.parse(localStorage.getItem('bc3_prefs') || 'null')) || {};
        if (s.sex === 'm' || s.sex === 'f') return s.sex;
      }
    } catch(e){}
    return FEMALE[partNow()] ? 'f' : 'm';
  }
  function levelNow(){
    try { if (typeof level !== 'undefined' && level) return level; } catch(e){}
    try {
      var p = JSON.parse(localStorage.getItem('bc3_profile') || '{}');
      if (p && p.level) return p.level;
      return localStorage.getItem('bc3_level') || 'beginner';
    } catch(e2){ return 'beginner'; }
  }
   
  function who(){
    return (levelNow() === 'expert' ? 'e' : 'b') + sex();
  }
  function src(pose, w){
    if (!POSES[pose]) pose = 'explain';
    return 'img/char/' + (w || who()) + '_' + pose + '.webp';
  }
  function charOf(el){
    if (!el) return null;
    if (el.classList && el.classList.contains('bc-char')) return el;
    return el.querySelector ? el.querySelector('.bc-char') : null;
  }
  function paint(fig){
    if (!fig) return;
    var img = fig.querySelector('img.bc-char-img');
    if (!img) return;
    var pose = fig.getAttribute('data-pose') || 'explain';
    var w = fig.getAttribute('data-who') || who();
    var s = src(pose, w);
    if (img.getAttribute('src') !== s) img.setAttribute('src', s);
  }
  function make(pose, w){
    var fig = document.createElement('span');
    fig.className = 'bc-char';
    fig.setAttribute('data-pose', POSES[pose] ? pose : 'explain');
    if (w) fig.setAttribute('data-who', w);
    fig.setAttribute('aria-hidden', 'true');
    fig.innerHTML = '<img class="bc-char-img" alt="" decoding="async">' +
      '<i class="bc-char-spark"></i>';
    paint(fig);
    return fig;
  }
   
  function mount(el, o){
    if (!el) return null;
    o = o || {};
    var old = charOf(el);
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var fig = make(o.pose || 'hello', o.who || '');
    if (o.cls) fig.className += ' ' + o.cls;
    if (o.text){
      var row = document.createElement('span');
      row.className = 'bc-char-row';
      var bub = document.createElement('span');
      bub.className = 'bc-bubble';
      bub.textContent = o.text;
      row.appendChild(fig);
      row.appendChild(bub);
      el.appendChild(row);
    } else {
      el.appendChild(fig);
    }
    return fig;
  }
  function setPose(el, pose){
    var fig = charOf(el);
    if (!fig || !POSES[pose]) return;
    fig.setAttribute('data-pose', pose);
    paint(fig);
  }
   
  function talk(on, root){
    var list = (root || document).querySelectorAll('.bc-char');
    for (var i = 0; i < list.length; i++) list[i].classList.toggle('bc-talk', !!on && !reduced());
  }
  function refresh(){
    var list = document.querySelectorAll('.bc-char');
    for (var i = 0; i < list.length; i++) paint(list[i]);
  }
  if (window.BCBreathVoice) BCBreathVoice.male = function(){ return sex() === 'm'; };  
  window.BCChar = { src:src, who:who, sex:sex, mount:mount, make:make, setPose:setPose,
                    talk:talk, refresh:refresh, reduced:reduced, poses:POSES };
})();
