/* =====================================================================
   bc-jaw.js — bc-59(사용자): '높은 음에서 턱 열기' 설명을 캐릭터 확대 장면 5개로.
   · '다음'을 눌러야 넘어감(스스로 안 넘어감). 이전 · 다시 듣기 · 1/5.
   · 움직임은 확대·이동·강조 테두리만. 연습 기능(판정·해부도)은 건드리지 않음.
   · 그림: img/char/{사람}_jaw_ok · _jaw_wide · _jaw_stiff (없으면 얼굴 그림 + 입 모양 그림으로 대신)
   var/function만.
   ===================================================================== */
(function(){
  'use strict';
  var view = document.getElementById('view-resonance'); if (!view) return;
  var SC = [
    { say:'높은 음에서 턱을 어떻게 여는지 보여 줄게요.', cap:'턱 여는 법을 보여 줄게요', k:'hello' },
    { say:'입과 턱을 가까이서 볼게요.', cap:'입과 턱을 가까이', k:'zoom' },
    { say:'턱을 아래로 툭 떨어뜨려요. 입이 세로로 열려요.', cap:'턱은 아래로, 입은 세로로', k:'ok' },
    { say:'입꼬리를 옆으로 벌리거나 턱을 내밀면 안 돼요.', cap:'옆으로 벌리거나 턱을 내밀지 않아요', k:'bad' },
    { say:'옆으로 말고 아래로 열어요. 이제 불러 봐요.', cap:'옆으로 말고 아래로', k:'both' }
  ];
  /* 12-13: 뮤즈 클로즈업은 입 모양이 설명과 맞지 않아(옳은 예가 작게, 틀린 예가 세로로 크게) 쓰지 않음 → 입 모양은 그림(SVG)으로. window.BC_JAW_IMG=1이면 그림 파일을 씀 */
  var ST = { i:-1, tok:0, miss:(window.BC_JAW_IMG ? {} : { jaw_ok:1, jaw_wide:1, jaw_stiff:1 }) }, root = null;
  function who(){ try { return (window.BCChar && BCChar.who) ? BCChar.who() : 'bf'; } catch(e){ return 'bf'; } }
  function src(n){ return 'img/char/' + who() + '_' + n + '.webp'; }
  function mouth(kind){ /* 그림이 없을 때 대신 쓰는 입 모양 */
    var ok = kind === 'ok', wide = kind === 'wide';
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><rect width="200" height="200" rx="24" fill="#F7D9C4"/>' +
      '<path d="M40 30 Q100 ' + (kind === 'stiff' ? 18 : 10) + ' 160 30" fill="none" stroke="#C58F73" stroke-width="5" stroke-linecap="round"/>' +
      (ok ? '<ellipse cx="100" cy="112" rx="34" ry="56" fill="#7A2530"/><ellipse cx="100" cy="112" rx="26" ry="47" fill="#2A1216"/><rect x="80" y="62" width="40" height="11" rx="4" fill="#fff"/><ellipse cx="100" cy="152" rx="22" ry="10" fill="#D9707A"/><path d="M92 78 q8 14 16 0" fill="#E08A93"/>'
          : wide ? '<ellipse cx="100" cy="112" rx="72" ry="20" fill="#7A2530"/><ellipse cx="100" cy="112" rx="64" ry="13" fill="#2A1216"/><rect x="46" y="101" width="108" height="10" rx="4" fill="#fff"/><rect x="52" y="114" width="96" height="8" rx="4" fill="#fff"/>'
          : '<ellipse cx="100" cy="120" rx="34" ry="14" fill="#7A2530"/><ellipse cx="100" cy="120" rx="27" ry="8" fill="#2A1216"/><path d="M52 168 Q100 196 148 168" fill="none" stroke="#E5484D" stroke-width="6" stroke-linecap="round"/><path d="M60 150 l-12 8 M140 150 l12 8" stroke="#E5484D" stroke-width="5" stroke-linecap="round"/>') +
      '</svg>';
  }
  function pic(kind, mark, label){
    var n = 'jaw_' + kind, h = '<figure class="bcj-pic" data-m="' + mark + '">';
    h += ST.miss[n] ? mouth(kind) : '<img src="' + src(n) + '" alt="" data-n="' + n + '" data-k="' + kind + '">';
    h += '<i class="bcj-mark" aria-hidden="true">' + (mark === 'ok' ? '<svg viewBox="0 0 24 24"><path d="M5.5 12.5l4.2 4.2 8.8-9.4" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/></svg>') + '</i>';
    if (label) h += '<figcaption>' + label + '</figcaption>';
    return h + '</figure>';
  }
  function build(){
    if (root) return root;
    root = document.createElement('div'); root.id = 'bcJaw'; root.className = 'bcj'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', '높은 음에서 턱 열기 설명');
    root.innerHTML =
      '<div class="bcj-top"><button type="button" class="bcj-close press" id="bcjClose"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>턱 열기</button><b class="bcj-num" id="bcjNum"></b></div>' +
      '<div class="bcj-stage" id="bcjStage"></div>' +
      '<p class="bcj-cap" id="bcjCap"></p>' +
      '<div class="bcj-nav"><button type="button" class="bcj-prev press" id="bcjPrev">‹ 이전</button><button type="button" class="bcj-snd press" id="bcjSnd" aria-label="다시 듣기"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4Z"/><path d="M15.5 9a4 4 0 010 6"/></svg></button><button type="button" class="bcj-next press" id="bcjNext">다음 ›</button></div>';
    document.body.appendChild(root);
    root.addEventListener('click', function(e){
      var t = e.target; if (!t || !t.closest) return;
      if (t.closest('#bcjClose')){ close(false); return; }
      if (t.closest('#bcjPrev')){ if (ST.i > 0) go(ST.i - 1); return; }
      if (t.closest('#bcjSnd')){ speak(); return; }
      if (t.closest('#bcjNext')){ if (ST.i < SC.length - 1) go(ST.i + 1); else close(true); return; }
    });
    root.addEventListener('error', function(e){ var im = e.target; if (!im || im.tagName !== 'IMG') return; var n = im.getAttribute('data-n');
      if (n && !ST.miss[n]){ ST.miss[n] = 1; if (ST.i >= 0) render(); } }, true);
    return root;
  }
  function hush(){ try { if (window.BCTTS) BCTTS.stop(); } catch(e){} try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch(e2){} }
  function speak(){ hush(); var s = SC[ST.i]; if (!s) return; try { if (window.BCTTS && BCTTS.say) BCTTS.say(s.say); } catch(e){} }
  function render(){
    var s = SC[ST.i], st = document.getElementById('bcjStage'), h = '';
    if (s.k === 'hello' || s.k === 'zoom') h = '<div class="bcj-char' + (s.k === 'zoom' ? ' zoom' : '') + '"><img src="' + src('explain') + '" alt=""></div>';
    else if (s.k === 'ok') h = '<div class="bcj-one">' + pic('ok', 'ok', '') + '</div>';
    else if (s.k === 'bad') h = '<div class="bcj-two">' + pic('wide', 'bad', '옆으로 벌림') + pic('stiff', 'bad', '턱을 내밂') + '</div>';
    else h = '<div class="bcj-two">' + pic('ok', 'ok', '아래로') + pic('wide', 'bad', '옆으로') + '</div>';
    if (s.k === 'zoom' && st.querySelector('.bcj-char')){ st.querySelector('.bcj-char').classList.add('zoom'); }
    else st.innerHTML = h;
    st.setAttribute('data-k', s.k);
    document.getElementById('bcjCap').textContent = s.cap;
    document.getElementById('bcjNum').textContent = (ST.i + 1) + '/' + SC.length;
    document.getElementById('bcjPrev').disabled = ST.i === 0;
    document.getElementById('bcjNext').textContent = ST.i === SC.length - 1 ? '연습 시작 ›' : '다음 ›';
  }
  function go(i){ ST.i = i; render(); speak(); }
  function open(){ build(); try { if (typeof stopAll === 'function') stopAll(); } catch(e){} root.hidden = false; document.documentElement.classList.add('bcj-on'); go(0); }
  function close(start){ hush(); ST.i = -1; if (root) root.hidden = true; document.documentElement.classList.remove('bcj-on');
    if (start) setTimeout(function(){ try { if (typeof current !== 'undefined' && current === 'resonance' && window.ctaBtn) ctaBtn.click(); } catch(e){} }, 120); }
  function isOpen(){ return !!(root && !root.hidden); }
  /* 들어가는 단추: 예시·틀린 예 옆 '설명' */
  function addBtn(){ var row = view.querySelector('.v13r-ex'); if (!row || row.querySelector('.bcj-open')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'bcj-open'; b.textContent = '설명'; b.addEventListener('click', function(){ open(); }); row.insertBefore(b, row.firstChild); }
  addBtn(); setTimeout(addBtn, 800); setTimeout(addBtn, 2500);
  if (typeof window.show === 'function'){ var _s = window.show; window.show = function(name){ if (isOpen()) close(false); var r = _s.apply(this, arguments); if (name === 'resonance') setTimeout(addBtn, 50); return r; }; }
  window.BCJaw = { open:open, close:close, isOpen:isOpen, go:go, state:ST, scenes:SC };
})();
