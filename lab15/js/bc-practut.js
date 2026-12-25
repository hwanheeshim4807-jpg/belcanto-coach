/* =====================================================================
   bc-practut.js — bc-60(사용자): 연습 기능 화면마다 사용법 안내
   · 연습 탭의 소제목(숨 쉬기·소리 내기 등)을 눌러 기능 화면에 처음 들어가면 그 화면 사용법이 한 번 나옴.
   · 그 화면의 단추를 하나씩 짚어 줌. '다음'을 눌러야 넘어감(스스로 안 넘어감). 글은 한 줄.
   · 왼쪽 아래 작은 '사용법' 단추를 누르면 그 화면 사용법이 다시 나옴.
   · 연습 탭 목록·다른 화면은 건드리지 않음. var/function만.
   · 다시 안 나오게: localStorage 'bc_tut_<화면>'='1'
   ===================================================================== */
(function(){
  'use strict';
  var CTA = '#ctaBtn', BTN = '#bcptBtn';
  var LAST = { sel:BTN, t:'이 단추로 사용법을 다시 볼 수 있어요.' };
  var TUT = {
    lesson:   [ { sel:'.anat-wrap', t:'그림을 보며 숨을 따라 해요.' },
                { sel:'#brSndBtn', t:'숨소리를 끄고 켤 수 있어요.' },
                { sel:CTA, t:'누르면 3·2·1 뒤에 시작해요.' } ],
    voice:    [ { sel:'.anat-wrap', t:'노래하면 그림이 지금 소리를 보여 줘요.' },
                { sel:'^.issue-btn', t:'틀리기 쉬운 소리를 미리 들어 봐요.' },
                { sel:CTA, t:'누르고 노래해요.' } ],
    sound:    [ { sel:'^.pattern-btn', t:'연습 방식을 골라요.' },
                { sel:'#pianoWrap', /* bc-68: 건반 띠는 화면보다 넓어 테두리가 밖에 그려짐 */ t:'건반을 눌러 시작음을 정해요.' },
                { sel:CTA, t:'피아노를 따라 한 음씩 불러요.' } ],
    vibrato:  [ { sel:'.vb8-ex', t:'성악가 예시를 먼저 들어요.' },
                { sel:CTA, t:'누르고 한 음을 길게 불러요.' } ],
    resonance:[ { sel:'.bcj-open', t:'턱 여는 법을 먼저 봐요.' },
                { sel:'.v13r-exg', t:'옳은 예와 틀린 예를 들어요.' },
                { sel:'^.drill-btn', t:'모음을 골라요.' },
                { sel:CTA, t:'반주에 맞춰 불러요.' } ],
    larynx:   [ { sel:'^.dx-exbtn', t:'예시와 틀린 예를 먼저 들어요.' },
                { sel:'^.drill-btn', t:'허밍이나 스케일을 골라요.' },
                { sel:CTA, t:'누르고 불러요.' } ],
    vowel:    [ { sel:'^.dx-exbtn', t:'올바른 예와 틀린 예를 들어요.' },
                { sel:'^.drill-btn', t:'모음을 골라요.' },
                { sel:CTA, t:'누르고 불러요.' } ],
    song:     [ { sel:'#scoreBtn', t:'악보를 넣어요.' },
                { sel:'^.part-btn', t:'내 파트를 골라요.' },
                { sel:CTA, t:'반주와 함께 불러요.' } ]
  };
  var ST = { v:null, i:-1, steps:null }, box = null, btn = null, hl = null;
  function $(id){ return document.getElementById(id); }
  function cur(){ try { return (typeof current !== 'undefined') ? current : null; } catch(e){ return null; } }
  function vis(el){ if (!el) return false; var r = el.getBoundingClientRect(); if (!(r.width > 4 && r.height > 4)) return false; var c = getComputedStyle(el); return c.display !== 'none' && c.visibility !== 'hidden'; } /* 고정 위치 요소는 offsetParent가 없어서 크기·표시로만 봄 */
  function css(){
    if ($('bcptCss')) return;
    var s = document.createElement('style'); s.id = 'bcptCss';
    s.textContent =
      '#bcptBtn{position:fixed;z-index:40;display:none;align-items:center;gap:4px;height:36px;padding:0 12px 0 9px;border-radius:18px;border:1px solid rgba(9,19,31,.14);background:rgba(255,255,255,.96);color:#4E5968;font-family:inherit;font-size:13px;font-weight:600;line-height:1;box-shadow:0 2px 8px rgba(9,19,31,.08)}' +
      '#bcptBtn::before{content:"";position:absolute;inset:-4px}' +
      '#bcptBtn.on{display:inline-flex}' +
      'html.bcpt-on #bcptBtn{z-index:10002}' +
      '.bcpt-hl{position:relative;z-index:10001 !important;border-radius:14px;box-shadow:0 0 0 4px #FF8369,0 0 0 200vmax rgba(9,19,31,.55) !important}' +
      '#bcpt{position:fixed;left:16px;right:16px;z-index:10003;max-width:420px;margin:0 auto;background:#fff;color:#09131F;border-radius:20px;padding:18px 18px 14px;box-shadow:0 8px 28px rgba(9,19,31,.25)}' +
      '#bcpt[hidden]{display:none}' +
      '#bcpt .bcpt-t{margin:0 0 14px;font-family:inherit;font-size:18px;font-weight:700;line-height:1.45;word-break:keep-all}' +
      '#bcpt .bcpt-row{display:flex;align-items:center;gap:8px}' +
      '#bcpt .bcpt-n{font-family:inherit;font-size:13px;font-weight:600;color:#6B7684;margin-right:auto}' +
      '#bcpt button{min-height:44px;padding:0 16px;border-radius:12px;border:0;font-family:inherit;font-size:15px;font-weight:600}' +
      '#bcpt .bcpt-skip{background:transparent;color:#6B7684}' +
      '#bcpt .bcpt-next{background:#09131F;color:#fff}';
    document.head.appendChild(s);
  }
  function makeBtn(){
    if (btn) return btn;
    btn = document.createElement('button'); btn.type = 'button'; btn.id = 'bcptBtn'; btn.className = 'press';
    btn.setAttribute('aria-label', '이 연습 사용법 다시 보기');
    btn.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.6 9.3a2.5 2.5 0 0 1 4.8.9c0 1.7-2.4 2.2-2.4 3.6"/><path d="M12 17.2h.01"/></svg>사용법';
    btn.addEventListener('click', function(){ var v = cur(); if (TUT[v]) open(v); });
    document.body.appendChild(btn);
    return btn;
  }
  /* 왼쪽 아래: 큰 단추 띠 바로 위 왼쪽(가로 화면에서 탭바가 왼쪽에 있으면 그 오른쪽) */
  function place(){
    if (!btn) return;
    var v = cur(), on = !!TUT[v] && !(window.BCJaw && BCJaw.isOpen && BCJaw.isOpen());
    btn.classList.toggle('on', on); if (!on) return;
    var view = $('view-' + v); if (!view) return;
    var H = window.innerHeight, W = window.innerWidth, left = 12, bottom = 12;
    var nav = document.querySelector('nav[aria-label="주요 화면"]');
    if (nav && vis(nav)){ var r = nav.getBoundingClientRect(); if (r.height > r.width) left = Math.round(r.right + 12); else bottom = Math.max(bottom, Math.round(H - r.top + 8)); }
    var bar = $('ctaBar');
    if (bar && vis(bar)){ var c = bar.getBoundingClientRect(); if (c.left < left + 120) bottom = Math.max(bottom, Math.round(H - c.top + 6)); }
    var bw = btn.offsetWidth || 76, bh = btn.offsetHeight || 36, x, y;
    var X = $('v13X'), xr = (X && vis(X)) ? X.getBoundingClientRect() : { left:W - 8, top:10, height:44 };
    /* bc-67: 부르기 결과에서만 — ✕ 왼쪽 위 줄을 먼저 고르고, 화면 모양이 그대로면 밀어도 다시 안 고름(맨 위까지 올렸을 때의 내용으로 잼).
       밀어서 누를 것과 겹치는 동안은 veil()이 숨김. 다른 화면은 예전 그대로 */
    var stay = stayView(v, view), sy = stay ? (window.scrollY || 0) : 0, key = '';
    var RT = rects(view, true, sy);
    if (stay){ key = [v, W, H, view.scrollHeight, Math.round(xr.left)].join(); if (key === KEEP && !hit(RT, parseFloat(btn.style.left) || 0, parseFloat(btn.style.top) || 0, bw, bh)){ veil(); return; } }
    KEEP = key;
    var RB = rects(view, false, sy);
    if (stay && topRow()) return;
    /* 1) 아래 줄: 왼쪽부터 오른쪽으로 옮겨 가며 아무것도 안 가리는 첫 자리 */
    y = H - bottom - bh;
    for (x = left; x <= W - bw - 8; x += 8){ if (!hit(RB, x, y, bw, bh)){ put(x, y); return; } }
    /* 2) 위 줄: 오른쪽 위 ✕ 왼쪽부터 왼쪽으로 */
    if (!stay && topRow()) return;
    put(left, H - bottom - bh); /* 자리가 전혀 없으면 왼쪽 아래 */
    function topRow(){ var y = Math.round(xr.top + (xr.height - bh) / 2), x;
      for (x = Math.round(xr.left - bw - 8); x >= (left > 12 ? left : 8) /* bc-67: 가로에서 왼쪽 탭을 덮지 않게 */; x -= 8){ if (!hit(RT, x, y, bw, bh)){ put(x, y); return true; } }
      return false; }
  }
  var KEEP = '';
  function stayView(v, view){ return v === 'voice' && view.classList.contains('reviewing'); }
  /* bc-67: 부르기 결과와, 밀린 연습 화면 — 지금 자리가 누를 것(연습 화면은 결과 글도)과 겹치는 동안 숨김(눌리지도 않음). 안 겹치면 다시 보임.
     연습 화면은 1초마다 빈자리를 다시 고르고(place), 안 민 상태에서는 늘 보임 */
  function veil(){
    if (!btn) return;
    var v = cur(), view = TUT[v] ? $('view-' + v) : null, on = false, rev = !!view && stayView(v, view);
    if (view && !isOpen() && (rev || (window.scrollY || 0) > 0)){
      var r = btn.getBoundingClientRect(), L = view.querySelectorAll('button,a,input' + (rev ? '' : ',#toneStatus,#toneFix,.vb8-res,.lx-res' + pvSel())), R = []; /* bc-68 */
      for (var i = 0; i < L.length; i++) if (vis(L[i])){ var q = inPane(L[i], view, L[i].getBoundingClientRect()); if (q) R.push(q); }
      on = hit(R, r.left, r.top, r.width, r.height);
    }
    var to = on ? 'hidden' : ''; if (btn.style.visibility !== to) btn.style.visibility = to;
  }
  /* bc-70: 낮은 세로 화면에서 밀면 떠 있는 ✕·‘사용법’ 뒤로 글·그림이 겹치던 것 — 윗줄에 화면과 같은 바탕 띠(안 밀었을 때는 없음). 부르기 화면은 css D8 */
  function band(){
    var el = $('bcptBand'), v = cur(), view = v ? $('view-' + v) : null, X = $('v13X');
    var on = !!view && v !== 'voice' && window.innerHeight > window.innerWidth && (window.scrollY || 0) > 4 && !!X && vis(X);
    var root = document.documentElement; root.classList.toggle('bc70-band', on);
    if (!on){ if (el) el.style.display = 'none'; return; }
    if (!el){ el = document.createElement('div'); el.id = 'bcptBand'; el.setAttribute('aria-hidden', 'true');
      el.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:30;pointer-events:none;height:calc(58px + env(safe-area-inset-top,0px))'; document.body.appendChild(el); }
    var c = '#fff';
    for (var e = view; e; e = e.parentElement){ var b = getComputedStyle(e).backgroundColor; if (b && b !== 'transparent' && !/,\s*0\)$/.test(b)){ c = b; break; } }
    if (el.style.backgroundColor !== c) el.style.backgroundColor = c; el.style.display = 'block';
  }
  window.addEventListener('scroll', band, { passive:true });
  window.addEventListener('resize', band);
  var veilT = 0;
  window.addEventListener('scroll', function(){ if (!veilT && TUT[cur()]) veilT = requestAnimationFrame(function(){ veilT = 0; if ((window.scrollY || 0) > 0) veil(); else place(); /* 맨 위로 돌아오면 1초를 기다리지 않고 제자리로 */ }); }, { passive:true });
  function put(x, y){ btn.style.bottom = 'auto'; btn.style.left = Math.round(x) + 'px'; btn.style.top = Math.round(y) + 'px'; veil(); }
  /* 겹침 검사: 큰 단추·✕·단추·글·건반(아래 줄은 그림도). 자리를 한 번 재 두고 비교 */
  /* bc-70: 좁은 세로 화면의 곡 화면 — ‘사용법’이 내 파트 악보 상자(#krPv)를 덮지 않게 그 상자도 겹침 검사에 넣음 */
  function pvSel(){ return (window.innerWidth < 700 && window.innerHeight > window.innerWidth) ? ',#krPv' : ''; }
  function rects(view, top, sy){ var sel = 'button,label,p,h1,h2,h3,#pianoKeys,.label' + ',#phaseWord,#phaseSec,#view-lesson .prog,#toneStatus,#toneFix,.vb8-res,.lx-res,#keyName,#krPv .kr-sm' /* bc-68: 후두 결과 카드도 덮지 않음 */ /* 3차: 소리 내기 '시작음' 글, 노래 연습 '내 파트 악보' 글도 피함 */ + (window.innerWidth > window.innerHeight ? ',#krPvScore' : '') /* bc-67: 숨 쉬기 단계 글·진행 막대, 결과 글도 피함 */ + (top ? '' : ',.anat-wrap,canvas') + pvSel(), list = view.querySelectorAll(sel), out = [], a = [$('ctaBtn'), $('v13X')], k;
    for (k = 0; k < list.length; k++) a.push(list[k]);
    for (k = 0; k < a.length; k++){ var e = a[k]; if (!e || e === btn || btn.contains(e) || !vis(e)) continue; var q = e.getBoundingClientRect(); if (k > 1 && !(q = inPane(e, view, q))) continue; if (sy && k > 1) q = { left:q.left, right:q.right, top:q.top + sy, bottom:q.bottom + sy }; out.push(q); } return out; }
  /* 3차: 위아래로 밀리는 판(가로의 녹음 결과) 안에서는 판에 보이는 만큼만 셈. 밀려 나가 안 보이면 null */
  function inPane(e, view, q){ for (var p = e.parentElement; p && p !== view; p = p.parentElement){ if (p.scrollHeight <= p.clientHeight + 1) continue; var o = getComputedStyle(p).overflowY; if (o !== 'auto' && o !== 'scroll') continue;
      var b = p.getBoundingClientRect(), t = Math.max(q.top, b.top), m = Math.min(q.bottom, b.bottom); if (m - t < 1) return null; q = { left:q.left, right:q.right, top:t, bottom:m }; } return q; }
  function hit(R, x, y, w, h){ for (var k = 0; k < R.length; k++){ var r = R[k]; if (r.right > x - 6 && r.left < x + w + 6 && r.bottom > y + 1 && r.top < y + h - 1) return true;/* bc-65: 옆 단추와 6px 띄움 */ } return false; }
  function target(s){
    if (s.sel === CTA) return $('ctaBtn');
    if (s.sel === BTN) return btn;
    var view = $('view-' + ST.v); if (!view) return null;
    if (s.sel.charAt(0) === '^'){ var e = view.querySelector(s.sel.slice(1)); return e ? e.parentElement : null; }
    if (s.sel.charAt(0) === '#') return $(s.sel.slice(1));
    return view.querySelector(s.sel);
  }
  function clearHl(){ if (hl){ hl.classList.remove('bcpt-hl'); hl = null; } }
  function build(){
    if (box) return box;
    box = document.createElement('div'); box.id = 'bcpt'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '연습 사용법');
    box.innerHTML = '<p class="bcpt-t" id="bcptT"></p><div class="bcpt-row"><span class="bcpt-n" id="bcptN"></span>' +
      '<button type="button" class="bcpt-skip press" id="bcptSkip">닫기</button><button type="button" class="bcpt-next press" id="bcptNext">다음 ›</button></div>';
    document.body.appendChild(box);
    $('bcptSkip').addEventListener('click', function(){ close(); });
    $('bcptNext').addEventListener('click', function(){ if (ST.i < ST.steps.length - 1) go(ST.i + 1); else close(); });
    return box;
  }
  function go(i){
    ST.i = i; var s = ST.steps[i]; clearHl();
    var el = target(s); if (el && vis(el)){ hl = el; el.classList.add('bcpt-hl'); } else el = null;
    $('bcptT').textContent = s.t;
    $('bcptN').textContent = (i + 1) + ' / ' + ST.steps.length;
    $('bcptNext').textContent = i === ST.steps.length - 1 ? '시작하기' : '다음 ›';
    /* 안내 상자는 짚는 곳과 겹치지 않는 쪽에 */
    var H = window.innerHeight, r = el ? el.getBoundingClientRect() : null;
    box.style.top = ''; box.style.bottom = ''; box.style.left = ''; box.style.right = ''; box.style.width = ''; box.style.margin = ''; box.style.transform = '';
    var W = window.innerWidth;
    if (W > H * 1.2){ /* 가로 화면: 짚는 곳의 반대쪽 절반, 세로 가운데 */
      var nav = document.querySelector('nav[aria-label="주요 화면"]'), nl = (nav && vis(nav)) ? Math.round(nav.getBoundingClientRect().right) : 0;
      var cx = r ? (r.left + r.right) / 2 : W, half = (W - nl) / 2, bw = Math.min(360, Math.round(half - 24));
      box.style.width = bw + 'px'; box.style.margin = '0'; box.style.top = '50%'; box.style.transform = 'translateY(-50%)';
      if (cx > nl + half){ box.style.left = (nl + 12) + 'px'; box.style.right = 'auto'; } else { box.style.right = '12px'; box.style.left = 'auto'; }
      return;
    }
    if (r && (r.top + r.bottom) / 2 > H * 0.5) box.style.top = 'calc(12px + env(safe-area-inset-top,0px))';
    else { var cb = $('ctaBar'), ob = 12; if (cb && vis(cb)){ var cr = cb.getBoundingClientRect(); if (cr.top < H) ob = Math.max(ob, Math.round(H - cr.top + 8)); } box.style.bottom = ob + 'px'; } /* 큰 단추를 덮지 않게 그 위에 */
  }
  function open(v){
    if (!TUT[v]) return;
    css(); makeBtn(); place(); build();
    ST.v = v; ST.steps = TUT[v].concat([LAST]);
    box.hidden = false; document.documentElement.classList.add('bcpt-on'); veil(); go(0);
  }
  function close(){
    clearHl(); if (ST.v){ try { localStorage.setItem('bc_tut_' + ST.v, '1'); } catch(e){} }
    ST.i = -1; ST.v = null; if (box) box.hidden = true; document.documentElement.classList.remove('bcpt-on'); veil();
  }
  function isOpen(){ return !!(box && !box.hidden); }
  function seen(v){ try { return localStorage.getItem('bc_tut_' + v) === '1'; } catch(e){ return true; } }
  /* bc-67: '오늘'의 시작으로 들어와 숨 쉬기가 이미 돌고 있으면 덮지 않음(봤다고 치지 않아서 다음에 멈춘 채 들어올 때 나옴) */
  function lessonRun(v){ try { return v === 'lesson' && typeof running !== 'undefined' && !!running; } catch(e){ return false; } }
  /* bc-67: 설정의 '앱 안내'가 떠 있으면 그 위에 덮지 않음('봤음'도 안 남김) */
  function coachOn(){ return !!document.querySelector('.m-coach.on'); }
  function enter(v){
    place();
    setTimeout(place, 150); setTimeout(place, 500); /* bc-67: 화면이 자리 잡은 뒤 다시 잼(들어온 순간에는 크기가 덜 정해져 있을 수 있음) */
    if (!TUT[v] || seen(v) || isOpen() || window.BC_TUT_OFF) return;
    setTimeout(function(){ if (cur() === v && !seen(v) && !isOpen() && !lessonRun(v) && !coachOn()){ place(); open(v); } }, 450);
  }
  if (typeof window.show === 'function'){
    var _s = window.show;
    window.show = function(name){ if (isOpen()) close(); var r = _s.apply(this, arguments); try { enter(name); } catch(e){} return r; };
  }
  /* 연습을 시작하면(큰 단추) 단추를 가리지 않게 안내를 닫음 */
  document.addEventListener('click', function(e){ var t = e.target; if (!t || !t.closest) return; if (t.closest('#ctaBtn') && isOpen() && !t.closest('#bcpt')) close(); }, true);
  window.addEventListener('resize', function(){ place(); if (isOpen()) go(ST.i); });
  setInterval(function(){ if (!document.hidden){ place(); band(); } }, 1000);
  /* bc-67: 부르는 동안 숨었던 단추(bc-65.css .v13-singing)가 다시 나타날 때 — 화면이 그려지기 전에 자리부터 다시 재서, 부르는 동안의 자리에 잠깐 보이지 않게.
     부르기 결과가 열리고 닫힐 때도 같음. 부르는 동안에는 아무것도 안 함 */
  (function(){
    if (!window.MutationObserver) return;
    var ph = document.querySelector('.phone'), vv = $('view-voice');
    function again(){ if (cur() !== 'voice' || !ph || ph.classList.contains('v13-singing')) return; place(); }
    var mo = new MutationObserver(again);
    if (ph) mo.observe(ph, { attributes:true, attributeFilter:['class', 'data-vf'] });
    if (vv) mo.observe(vv, { attributes:true, attributeFilter:['class'] });
  })();
  css(); makeBtn(); setTimeout(place, 300);
  window.BCPracTut = { will:function(v){ return !!TUT[v] && !seen(v) && !window.BC_TUT_OFF; }, /* bc-68 */ open:open, close:close, isOpen:isOpen, state:ST, tut:TUT, place:place };
})();
