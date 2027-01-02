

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
                { sel:'#pianoWrap',   t:'건반을 눌러 시작음을 정해요.' },
                { sel:CTA, t:'피아노를 따라 한 음씩 불러요.' } ],
    vibrato:  [ { sel:'.vb8-ex', t:'성악가 예시를 먼저 들어요.' },
                { sel:CTA, t:'누르고 한 음을 길게 불러요.' } ],
    resonance:[ { sel:'.bcj-open', t:'턱 여는 법을 먼저 봐요.' },
                { sel:'.v13r-exg', t:'옳은 예와 틀린 예를 들어요.' },
                { sel:'^.drill-btn', t:'모음을 골라요.' },
                { sel:CTA, t:'반주에 맞춰 불러요.' } ],
    larynx:   [ { sel:'^.dx-exbtn', t:'예시와 틀린 예를 먼저 들어요.' },
                { sel:'^.drill-btn', t:'허밍이나 스케일을 골라요.' },
                { sel:CTA, t:'피아노를 들은 뒤 ‘이제 불러 봐요’를 누르고 불러요.' } ],
    vowel:    [ { sel:'^.dx-exbtn', t:'올바른 예와 틀린 예를 들어요.' },
                { sel:'^.drill-btn', t:'모음을 골라요.' },
                { sel:CTA, t:'누르고 불러요.' } ],
    song:     [ { sel:'#scoreBtn', t:'곡을 골라요.' },
                { sel:'^.part-btn', t:'내 파트를 골라요.' },
                { sel:CTA, t:'반주와 함께 불러요.' } ]
  };
  var ST = { v:null, i:-1, steps:null }, box = null, btn = null, hl = null;
  function $(id){ return document.getElementById(id); }
  function cur(){ try { return (typeof current !== 'undefined') ? current : null; } catch(e){ return null; } }
  function vis(el){ if (!el) return false; var r = el.getBoundingClientRect(); if (!(r.width > 4 && r.height > 4)) return false; var c = getComputedStyle(el); return c.display !== 'none' && c.visibility !== 'hidden'; }  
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
   
  function place(){
    if (!btn) return;
    var v = cur(), on = !!TUT[v] && !(window.BCJaw && BCJaw.isOpen && BCJaw.isOpen());
    btn.classList.toggle('on', on); if (!on) return;
    var view = $('view-' + v); if (!view) return;
    var H = window.innerHeight, W = window.innerWidth, left = 12, bottom = 12;
    var nav = document.querySelector('nav[aria-label="주요 화면"]');
    if (nav && vis(nav)){ var r = nav.getBoundingClientRect(); if (r.height > r.width) left = Math.round(r.right + 12); else bottom = Math.max(bottom, Math.round(H - r.top + 8)); }
     
    var ph = document.querySelector('.phone'); if (ph){ var pl = ph.getBoundingClientRect().left; if (pl > 0) left = Math.max(left, Math.round(pl) + 12); }
    var bar = $('ctaBar');
    if (bar && vis(bar)){ var c = bar.getBoundingClientRect(); if (c.left < left + 120) bottom = Math.max(bottom, Math.round(H - c.top + 6)); }
    var bw = btn.offsetWidth || 76, bh = btn.offsetHeight || 36, x, y;
    var X = $('v13X'), xr = (X && vis(X)) ? X.getBoundingClientRect() : { left:W - 8, top:10, height:44 };
    

    var stay = stayView(v, view), sy = stay ? (window.scrollY || 0) : 0, key = '';
    var RT = rects(view, true, sy);
    if (stay){ key = [v, W, H, view.scrollHeight, Math.round(xr.left)].join(); if (key === KEEP && !hit(RT, parseFloat(btn.style.left) || 0, parseFloat(btn.style.top) || 0, bw, bh)){ veil(); return; } }
    KEEP = key;
    var RB = rects(view, false, sy);
    if (stay && topRow()) return;
     
    y = H - bottom - bh;
    for (x = left; x <= W - bw - 8; x += 8){ if (!hit(RB, x, y, bw, bh)){ put(x, y); return; } }
     
    if (!stay && topRow()) return;
    put(left, H - bottom - bh);  
    function topRow(){ var y = Math.round(xr.top + (xr.height - bh) / 2), x;
      for (x = Math.round(xr.left - bw - 8); x >= (left > 12 ? left : 8)  ; x -= 8){ if (!hit(RT, x, y, bw, bh)){ put(x, y); return true; } }
      return false; }
  }
  var KEEP = '';
  function stayView(v, view){ return v === 'voice' && view.classList.contains('reviewing'); }
  

  function veil(){
    if (!btn) return;
    var v = cur(), view = TUT[v] ? $('view-' + v) : null, on = false, rev = !!view && stayView(v, view);
    if (view && !isOpen() && (rev || (window.scrollY || 0) > 0)){
      var r = btn.getBoundingClientRect(), L = view.querySelectorAll('button,a,input' + (rev ? '' : ',#toneStatus,#toneFix,.vb8-res,.lx-res' + pvSel())), R = [];  
      for (var i = 0; i < L.length; i++) if (vis(L[i])){ var q = inPane(L[i], view, L[i].getBoundingClientRect()); if (q) R.push(q); }
      on = hit(R, r.left, r.top, r.width, r.height);
    }
    var to = on ? 'hidden' : ''; if (btn.style.visibility !== to) btn.style.visibility = to;
  }
   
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
  window.addEventListener('scroll', function(){ if (!veilT && TUT[cur()]) veilT = requestAnimationFrame(function(){ veilT = 0; if ((window.scrollY || 0) > 0) veil(); else place();   }); }, { passive:true });
  function put(x, y){ btn.style.bottom = 'auto'; btn.style.left = Math.round(x) + 'px'; btn.style.top = Math.round(y) + 'px'; veil(); }
   
   
  function pvSel(){ return (window.innerWidth < 700 && window.innerHeight > window.innerWidth) ? ',#krPv' : ''; }
  function rects(view, top, sy){ var sel = 'button,label,p,h1,h2,h3,#pianoKeys,.label' + ',#phaseWord,#phaseSec,#view-lesson .prog,#toneStatus,#toneFix,.vb8-res,.lx-res,#keyName,#krPv .kr-sm'     + (window.innerWidth > window.innerHeight ? ',#krPvScore' : '')   + (top ? '' : ',.anat-wrap,canvas') + pvSel(), list = view.querySelectorAll(sel), out = [], a = [$('ctaBtn'), $('v13X')], k;
    for (k = 0; k < list.length; k++) a.push(list[k]);
    for (k = 0; k < a.length; k++){ var e = a[k]; if (!e || e === btn || btn.contains(e) || !vis(e)) continue; var q = e.getBoundingClientRect(); if (k > 1 && !(q = inPane(e, view, q))) continue; if (sy && k > 1) q = { left:q.left, right:q.right, top:q.top + sy, bottom:q.bottom + sy }; out.push(q); } return out; }
   
  function inPane(e, view, q){ for (var p = e.parentElement; p && p !== view; p = p.parentElement){ if (p.scrollHeight <= p.clientHeight + 1) continue; var o = getComputedStyle(p).overflowY; if (o !== 'auto' && o !== 'scroll') continue;
      var b = p.getBoundingClientRect(), t = Math.max(q.top, b.top), m = Math.min(q.bottom, b.bottom); if (m - t < 1) return null; q = { left:q.left, right:q.right, top:t, bottom:m }; } return q; }
  function hit(R, x, y, w, h){ for (var k = 0; k < R.length; k++){ var r = R[k]; if (r.right > x - 6 && r.left < x + w + 6 && r.bottom > y + 1 && r.top < y + h - 1) return true;  } return false; }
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
   
  function cover(r){ var b = box.getBoundingClientRect(); return Math.max(0, Math.min(b.right, r.right) - Math.max(b.left, r.left)) * Math.max(0, Math.min(b.bottom, r.bottom) - Math.max(b.top, r.top)); }
  function place2(left, t){ var nav = document.querySelector('nav[aria-label="주요 화면"]'), nl = (nav && vis(nav)) ? Math.round(nav.getBoundingClientRect().right) : 0;
    if (left){ box.style.left = (nl + 12) + 'px'; box.style.right = 'auto'; } else { box.style.right = '12px'; box.style.left = 'auto'; }
    if (t === 'bottom'){ box.style.top = 'auto'; box.style.bottom = '8px'; box.style.transform = 'none'; } else { box.style.bottom = 'auto'; box.style.top = t; box.style.transform = t === '50%' ? 'translateY(-50%)' : 'none'; } }
  function go(i){
    ST.i = i; var s = ST.steps[i]; clearHl();
    var el = target(s); if (el && vis(el)){ hl = el; el.classList.add('bcpt-hl');
      var er = el.getBoundingClientRect();  
      if (el !== btn && (er.top < 0 || er.bottom > window.innerHeight)) try { el.scrollIntoView({ block:'nearest' }); } catch(e){} } else el = null;
    $('bcptT').textContent = s.t;
    $('bcptN').textContent = (i + 1) + ' / ' + ST.steps.length;
    $('bcptNext').textContent = i === ST.steps.length - 1 ? '알겠어요' : '다음 ›';  
     
    var H = window.innerHeight, r = el ? el.getBoundingClientRect() : null;
    box.style.top = ''; box.style.bottom = ''; box.style.left = ''; box.style.right = ''; box.style.width = ''; box.style.margin = ''; box.style.transform = '';
    var W = window.innerWidth;
    if (W > H * 1.2 && H <= 560){  
      var nav = document.querySelector('nav[aria-label="주요 화면"]'), nl = (nav && vis(nav)) ? Math.round(nav.getBoundingClientRect().right) : 0;
      var cx = r ? (r.left + r.right) / 2 : W, half = (W - nl) / 2, bw = Math.min(360, Math.round(half - 24));
      box.style.width = bw + 'px'; box.style.margin = '0'; box.style.top = '50%'; box.style.transform = 'translateY(-50%)';
      var side = function(left){ if (left){ box.style.left = (nl + 12) + 'px'; box.style.right = 'auto'; } else { box.style.right = '12px'; box.style.left = 'auto'; } };
      side(cx > nl + half);
      if (r && cover(r) > 0){  
        var best = null, L = [cx > nl + half, !(cx > nl + half)], T = ['50%', '8px', 'bottom'];
        for (var i = 0; i < 2; i++) for (var j = 0; j < 3; j++){ place2(L[i], T[j]); var c = cover(r); if (!best || c < best.c) best = { c:c, l:L[i], t:T[j] }; }
        place2(best.l, best.t); }
      return;
    }
    if (r && (r.top + r.bottom) / 2 > H * 0.5) box.style.top = 'calc(12px + env(safe-area-inset-top,0px))';
    else { var cb = $('ctaBar'), ob = 12; if (cb && vis(cb)){ var cr = cb.getBoundingClientRect(); if (cr.top < H) ob = Math.max(ob, Math.round(H - cr.top + 8)); } box.style.bottom = ob + 'px'; }  
    if (r && el !== $('ctaBtn') && cover(r) > 0){  
      var was = { t:box.style.top, b:box.style.bottom }, c0 = cover(r);
      if (was.t){ box.style.top = ''; box.style.bottom = ob2() + 'px'; } else { box.style.bottom = ''; box.style.top = 'calc(12px + env(safe-area-inset-top,0px))'; }
      if (cover(r) >= c0){ box.style.top = was.t; box.style.bottom = was.b; } }
    function ob2(){ var cb = $('ctaBar'), o = 12; if (cb && vis(cb)){ var cr = cb.getBoundingClientRect(); if (cr.top < H) o = Math.max(o, Math.round(H - cr.top + 8)); } return o; }
  }
  function open(v){
    if (!TUT[v]) return;
    css(); makeBtn(); place(); build();
    ST.v = v; ST.steps = TUT[v].concat([LAST]);
    box.hidden = false; document.documentElement.classList.add('bcpt-on'); veil(); go(0);
  }
  function close(){
    if (box && box.contains(document.activeElement) && btn && btn.classList.contains('on')) setTimeout(function(){ try { btn.focus({ preventScroll:true }); } catch(e){} }, 0);  
    clearHl(); if (ST.v){ try { localStorage.setItem('bc_tut_' + ST.v, '1'); } catch(e){} }
    ST.i = -1; ST.v = null; if (box) box.hidden = true; document.documentElement.classList.remove('bcpt-on'); veil();
  }
  function isOpen(){ return !!(box && !box.hidden); }
  function seen(v){ try { return localStorage.getItem('bc_tut_' + v) === '1'; } catch(e){ return true; } }
   
  function lessonRun(v){ try { return v === 'lesson' && typeof running !== 'undefined' && !!running; } catch(e){ return false; } }
   
  function coachOn(){ return !!document.querySelector('.m-coach.on'); }
  function enter(v){
    place();
    setTimeout(place, 150); setTimeout(place, 500);  
    if (!TUT[v] || seen(v) || isOpen() || window.BC_TUT_OFF) return;
    setTimeout(function(){ if (cur() === v && !seen(v) && !isOpen() && !lessonRun(v) && !coachOn()){ place(); open(v); } }, 450);
  }
  if (typeof window.show === 'function'){
    var _s = window.show;
    window.show = function(name){ if (isOpen()) close(); var r = _s.apply(this, arguments); try { enter(name); } catch(e){} return r; };
  }
   
  document.addEventListener('click', function(e){ var t = e.target; if (!t || !t.closest) return; if (t.closest('#ctaBtn') && isOpen() && !t.closest('#bcpt')) close(); }, true);
  window.addEventListener('resize', function(){ place(); if (isOpen()) go(ST.i); });
  setInterval(function(){ if (!document.hidden){ place(); band(); } }, 1000);
  

  (function(){
    if (!window.MutationObserver) return;
    var ph = document.querySelector('.phone'), vv = $('view-voice');
    function again(){ if (cur() !== 'voice' || !ph || ph.classList.contains('v13-singing')) return; place(); }
    var mo = new MutationObserver(again);
    if (ph) mo.observe(ph, { attributes:true, attributeFilter:['class', 'data-vf'] });
    if (vv) mo.observe(vv, { attributes:true, attributeFilter:['class'] });
  })();
  css(); makeBtn(); setTimeout(place, 300);
  window.BCPracTut = { will:function(v){ return !!TUT[v] && !seen(v) && !window.BC_TUT_OFF; },   open:open, close:close, isOpen:isOpen, state:ST, tut:TUT, place:place };
})();
