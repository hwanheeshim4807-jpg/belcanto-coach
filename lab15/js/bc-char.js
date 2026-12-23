/* =====================================================================
   벨칸토 코치 — 캐릭터 4명(전문가 여·남 / 초보 여·남) x 12자세
   그림 자리(가정): img/char/{ef,em,bf,bm}_{hello,explain,praise,cheer,
     sing,breath,straw,hum,trill,jaw,listen,think}.webp (투명 배경, 폭 600)
   쓰는 법:
     BCChar.src('explain')            지금 파트·수준에 맞는 그림 주소
     BCChar.mount(el, {pose:'hello', text:'안녕하세요'})  전신+말풍선 붙이기
     BCChar.setPose(el, 'praise')     자세 바꾸기(el 또는 그 안의 .bc-char)
     BCChar.talk(true/false)          말할 때 끄덕임 켜기/끄기
     BCChar.refresh()                 파트·수준이 바뀐 뒤 그림 다시 맞추기
   움직임: 숨 쉬듯 살짝 오르내림 + 지휘봉 끝 반짝. 움직임 줄이기면 멈춤.
   캐릭터는 연습 중인 기능 화면의 해부도 위에 겹치지 않는다(안내 자리 전용).
   var/function만.
   ===================================================================== */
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
  /* bc-67 2차: 남·여를 정하는 하나뿐인 기준 — 캐릭터 그림, 안내 목소리, 숨 세는 목소리, 준비 시범 높이가 모두 이것을 씀.
     파트를 골랐으면 그 파트의 성별 / 파트가 '모르겠어요'면 처음에 고른 성별(bc3_prefs.sex) / 둘 다 없으면 예전과 같음(기본 파트) */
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
  /* ef 전문가 여 · em 전문가 남 · bf 초보 여 · bm 초보 남 */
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
  /* el 안에 전신 캐릭터(+말풍선)를 넣는다. o: {pose, text, who, cls} */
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
  /* 말하는 동안 끄덕임. root를 주면 그 안의 캐릭터만, 없으면 화면 전체 */
  function talk(on, root){
    var list = (root || document).querySelectorAll('.bc-char');
    for (var i = 0; i < list.length; i++) list[i].classList.toggle('bc-talk', !!on && !reduced());
  }
  function refresh(){
    var list = document.querySelectorAll('.bc-char');
    for (var i = 0; i < list.length; i++) paint(list[i]);
  }
  if (window.BCBreathVoice) BCBreathVoice.male = function(){ return sex() === 'm'; }; /* 이론 카드·안내 목소리가 묻는 곳 */
  window.BCChar = { src:src, who:who, sex:sex, mount:mount, make:make, setPose:setPose,
                    talk:talk, refresh:refresh, reduced:reduced, poses:POSES };
})();
