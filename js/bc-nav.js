/* bc-58: (1) 기기 뒤로가기 = 화면 안 ‹·✕와 같게  (2) 설정 탭 = 묶음 목록 → 눌러서 들어가기
   var/function만 씀. 다른 화면 파일은 건드리지 않음 */
(function(){
  if (window.BCNav) return;
  function $(id){ return document.getElementById(id); }
  function cur(){ return typeof current !== 'undefined' ? current : ''; }

  /* ---------- (2) 설정: 긴 묶음은 줄 하나로 접고, 누르면 그 묶음만 보임 ---------- */
  var ME = { built:false, open:'' };
  function meBuild(){
    var v = $('view-me'); if (!v || ME.built) return;
    var secs = [].filter.call(v.children, function(s){ return s.tagName === 'SECTION' && s.classList.contains('me-block') && (s.id === 'bsxAdv' || s.classList.contains('bc-set-group') || s.querySelector('.me-parts') || s.querySelector('.lv-row')); });
    if (secs.length < 2) return;
    ME.built = true;
    var list = document.createElement('div'); list.id = 'bcmeList'; list.className = 'bcme-list';
    secs.forEach(function(s, i){
      var lb = s.querySelector('.label'), name = lb ? lb.textContent.trim() : '설정', key = 'g' + i;
      s.classList.add('bcme-sec'); s.setAttribute('data-bcme', key);
      var b = document.createElement('button'); b.type = 'button'; b.className = 'bcme-row press'; b.setAttribute('data-bcme', key);
      b.innerHTML = '<span></span><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      b.firstChild.textContent = name;
      b.addEventListener('click', function(){ meOpen(key); });
      list.appendChild(b);
    });
    v.insertBefore(list, secs[0]);
    var back = document.createElement('button'); back.type = 'button'; back.id = 'bcmeBack'; back.className = 'back-btn bcme-back';
    back.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M15 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>설정</span>';
    back.addEventListener('click', meClose);
    v.insertBefore(back, v.firstChild);
    v.classList.add('bcme');
  }
  function meOpen(key){
    var v = $('view-me'); if (!v) return; ME.open = key;
    [].forEach.call(v.querySelectorAll('.bcme-sec'), function(s){ s.classList.toggle('bcme-cur', s.getAttribute('data-bcme') === key); });
    v.classList.add('bcme-open'); window.scrollTo(0, 0);
    try { if (window.BCFit) BCFit.check(); } catch(e){}
  }
  function meClose(){
    var v = $('view-me'); if (!v) return; ME.open = '';
    v.classList.remove('bcme-open');
    [].forEach.call(v.querySelectorAll('.bcme-cur'), function(s){ s.classList.remove('bcme-cur'); });
    window.scrollTo(0, 0);
    try { if (window.BCFit) BCFit.check(); } catch(e){}
  }

  /* ---------- (1) 기기 뒤로가기 ---------- */
  function sheetOn(){ var s = $('sheet'); return !!(s && s.classList.contains('on')); }
  function deep(){
    try {
      if (sheetOn()) return function(){ var d = $('sheetDim'); if (d) d.click(); else if (typeof window.closeSheet === 'function') closeSheet(); };
      var ts = document.querySelector('.v13t-sheet.on');
      if (ts) return function(){ var d = document.querySelector('.v13t-dim.on') || document.querySelector('.v13t-dim'); if (d) d.click(); };
      if (window.BCPrep && BCPrep.isOpen && BCPrep.isOpen()) return function(){ BCPrep.close(); };
      if (cur() === 'me' && ME.open) return meClose;
      if (window.BCClose13 && BCClose13.want && BCClose13.want()) return function(){ BCClose13.go(); };
    } catch(e){}
    return null;
  }
  var armed = false, skip = 0;
  function poll(){
    try {
      if (cur() === 'me') meBuild(); else if (ME.open) meClose();
      var d = !!deep();
      if (d && !armed){ armed = true; history.pushState({ bcDeep:1 }, ''); }
      else if (!d && armed){ armed = false; skip++; history.back(); }
    } catch(e){}
  }
  window.addEventListener('popstate', function(){
    if (skip > 0){ skip--; return; }
    if (!armed) return;
    armed = false;
    var f = deep(); if (f){ try { f(); } catch(e){} }
    setTimeout(poll, 30);
  });
  setInterval(poll, 250);
  window.BCNav = { deep: function(){ return !!deep(); }, armed: function(){ return armed; }, meOpen: meOpen, meClose: meClose, me: ME };
})();
