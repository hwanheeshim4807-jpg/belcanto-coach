

(function(){
  'use strict';
  if (window.BCPast || !window.BCTake || !window.indexedDB) return;
  var T = window.BCTake, KEEP_MAX = 10, LAB = /\/lab\d+\//.test(location.pathname);  
  var st = { open:false, L:[], a:null, b:null, pick:null, menu:null, mode:'', msg:'' };
  var P = { id:null, take:null, at:0, t0:0, src:null, raf:0, tok:0 };
  var cache = {}, root = null, pill = null, lastF = null, drawn = 0;
  var IC = {
    play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5Z"/></svg>',
    stop:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.5" height="14" rx="1.2"/><rect x="13.5" y="5" width="4.5" height="14" rx="1.2"/></svg>',
    more:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="18.5" cy="12" r="2"/></svg>',
    back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    past:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8"/><path d="M4 4v4h4"/><path d="M12 8v4.4l3 1.8"/></svg>'
  };
  var COL = { good:'#16C45E', warn:'#FFC400', bad:'#FF3B30' }, QN = { good:'좋은 소리', warn:'애매한 소리', bad:'나쁜 소리' };
  function esc(x){ return String(x == null ? '' : x).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }
  function mmss(x){ x = Math.max(0, Math.round(x)); return Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }
  function when(t, short){
    var d = new Date(t), n = new Date(), day = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
    var s = day === 0 ? '오늘' : day === 1 ? '어제' : (d.getFullYear() !== n.getFullYear() ? d.getFullYear() + '년 ' : '') + (d.getMonth() + 1) + '월 ' + d.getDate() + '일';
    if (short) return s;
    var h = d.getHours(); return s + ' ' + (h < 12 ? '오전 ' : '오후 ') + (h % 12 || 12) + ':' + ('0' + d.getMinutes()).slice(-2);
  }
  function get(id){ for (var i = 0; i < st.L.length; i++) if (st.L[i].id === id) return st.L[i]; return null; }
  function voiced(){ return st.L.filter(function(x){ return x.bars.length; }); }
   
  function pair(){
    var V = voiced(), b = V[0], a = null, i;
    if (V.length < 2){ st.a = st.b = null; return; }
    if (st.pick && get(st.pick) && st.pick !== b.id) a = get(st.pick);
    if (!a && b.title) for (i = V.length - 1; i > 0; i--) if (V[i].title === b.title){ a = V[i]; break; }
    if (!a) a = V[V.length - 1];
    st.a = a.id; st.b = b.id;
  }
  function reload(){ return T.list().then(function(L){ st.L = L; pair(); for (var k in cache) if (k !== st.a && k !== st.b && k !== P.id) delete cache[k]; }); }
  function load(id){ return cache[id] ? Promise.resolve(cache[id]) : T.load(id).then(function(t){ if (t && t.data && t.data.length){ cache[id] = t; return t; } return null; }, function(){ return null; }); }

   
  function halt(){ P.tok++; if (P.src){ P.src = null; try { T.stop(); } catch(e){} } P.id = null; P.take = null; P.at = 0; if (P.raf){ cancelAnimationFrame(P.raf); P.raf = 0; } paint(); }
  function pos(){ return P.src ? Math.max(P.at, P.at + ensureCtx().currentTime - P.t0) : P.at; }
  function play(id){
    if (P.id === id){ halt(); return; }
    var x = get(id), y = P.id ? get(P.id) : null, at = 0;
     
    if (x && y && P.src && x.title && x.title === y.title && pos() < x.dur - 1) at = pos();
    halt(); st.msg = '';
    var c = ensureCtx(); try { if (c.state !== 'running') c.resume(); } catch(e){}
    var tok = P.tok; P.id = id; P.at = at; paint();
    load(id).then(function(t){
      if (tok !== P.tok || !st.open) return;
      if (!t){ halt(); say('이 녹음은 열 수 없어요.'); return; }
      try { T.stop(); } catch(e){}
      c = ensureCtx(); P.take = t; P.at = Math.min(at, Math.max(0, t.dur - 0.1)); P.t0 = c.currentTime + 0.05; var s = P.src = T._play(t, P.at, t.dur, P.t0);
      s.addEventListener('ended', function(){ if (P.src === s) halt(); });  
      paint(); tick();
    });
  }
  function tick(){ P.raf = 0; if (!P.src || !st.open) return; if (P.src.context !== ensureCtx() || pos() >= P.take.dur){ halt(); return; } head(); P.raf = requestAnimationFrame(tick); }
  function head(){
    var x = P.id && get(P.id); if (!root || !x) return;
    var f = Math.max(0, Math.min(1, pos() / x.dur)) * 100;
    [].forEach.call(root.querySelectorAll('[data-head="' + x.id + '"]'), function(e){ e.style.left = f.toFixed(2) + '%'; });
  }
   
  function paint(){
    if (!root) return;
    [].forEach.call(root.querySelectorAll('[data-play]'), function(b){
      var id = b.getAttribute('data-play'), on = P.id === id, ic = b.querySelector('.bcpa-ic');
      if (b._on === on) return; b._on = on; b.setAttribute('aria-pressed', String(on)); b.classList.toggle('on', on); ic.innerHTML = on ? IC.stop : IC.play;
    });
    [].forEach.call(root.querySelectorAll('[data-head]'), function(e){ e.style.display = P.id === e.getAttribute('data-head') ? 'block' : 'none'; });
    head();
  }

   
  function band(x){
    var at = 0, o = [], e = '#D5DAE0', d = x.dur || 1;
    function pc(v){ return (Math.max(0, Math.min(1, v / d)) * 100).toFixed(2) + '%'; }
    x.bars.forEach(function(g){ if (g[0] > at + 0.01) o.push(e + ' ' + pc(at) + ' ' + pc(g[0])); o.push((COL[g[2]] || e) + ' ' + pc(g[0]) + ' ' + pc(g[1])); at = g[1]; });
    o.push(e + ' ' + pc(at) + ' 100%');
    return '<span class="bcpa-band" style="background:linear-gradient(90deg,' + o.join(',') + ')" aria-hidden="true"><i data-head="' + x.id + '"></i></span>';
  }
   
  function allNoise(x){ return x.bars.length > 0 && x.bars.every(function(g){ return g[2] === 'none'; }); }
  function counts(x){
    if (allNoise(x)) return '<span class="bcpa-ct">주변 소리가 커요</span>';
    if (!x.bars.length) return '<span class="bcpa-ct">판정 모름</span>';
    return '<span class="bcpa-ct">' + ['good', 'warn', 'bad'].map(function(q){ var n = x.count ? x.count[q] : 0; return '<span class="' + q + (n ? '' : ' zero') + '"><i aria-hidden="true"></i><span class="bcpa-sr">' + QN[q] + ' </span>' + n + '곳</span>'; }).join('') + '</span>';
  }
  function issues(x){ return Object.keys(x.iss || {}).sort(function(m, n){ return x.iss[n] - x.iss[m]; }).slice(0, 2).map(function(k){ return esc(k) + ' ' + x.iss[k] + '곳'; }).join(' · '); }
  function tile(id, name){
    var x = get(id), i = issues(x);
    return '<button type="button" class="bcpa-tile" data-play="' + id + '" data-k="t' + name + '" aria-pressed="false" aria-label="' + esc(name + ' 듣기, ' + when(x.t) + (x.title ? ', ' + x.title : '')) + '">' +
      '<span class="bcpa-tt"><b>' + name + '</b><span class="bcpa-ic" aria-hidden="true">' + IC.play + '</span></span><span class="bcpa-d">' + when(x.t, true) + '</span>' +
      '<span class="bcpa-n">' + (x.title ? esc(x.title) : mmss(x.dur)) + '</span>' + band(x) + counts(x) + '<span class="bcpa-is">' + (i || (x.bars.length && !allNoise(x) && !x.count.warn && !x.count.bad ? '고칠 곳 없음' : '')) + '</span></button>';
  }
  function menu(x){
    var h = '<div class="bcpa-menu">';
    if (st.mode === 'del') h += '<p>이 녹음을 지울까요? 되돌릴 수 없어요.</p><div class="bcpa-acts"><button type="button" class="bad" data-act="del2" data-k="m1">지우기</button><button type="button" data-act="cancel" data-k="m2">그대로 두기</button></div>';
    else if (st.mode === 'name'){
      var seen = {}, N = st.L.filter(function(y){ if (!y.title || y.title === x.title || seen[y.title]) return false; seen[y.title] = 1; return true; }).slice(0, 4);
      h += '<label for="bcpaName">곡 이름</label><div class="bcpa-nm"><input id="bcpaName" data-k="nm" type="text" maxlength="30" autocomplete="off" enterkeyhint="done" value="' + esc(x.title || '') + '" /><button type="button" class="pri" data-act="save" data-k="m1">저장</button></div>' +
        (N.length ? '<div class="bcpa-acts">' + N.map(function(y, i){ return '<button type="button" data-act="use" data-name="' + esc(y.title) + '" data-k="u' + i + '">' + esc(y.title) + '</button>'; }).join('') + '</div>' : '');
    } else {
      var V = voiced(), can = x.bars.length && V.length > 1 && V[0].id !== x.id;
      h += '<div class="bcpa-acts">' + (can ? '<button type="button" data-act="cmp" data-k="m1">지금과 견줘 듣기</button>' : '') + '<button type="button" data-act="name" data-k="m2">' + (x.title ? '이름 바꾸기' : '이름 붙이기') + '</button>' +
        '<button type="button" data-act="keep" data-k="m3">' + (x.keep ? '보관 풀기' : '오래 보관') + '</button><button type="button" class="bad" data-act="del" data-k="m4">지우기</button></div>';
    }
    return h + '</div>';
  }
  function row(x){
    var on = st.menu === x.id;
    return '<li class="bcpa-row" data-id="' + x.id + '"><div class="bcpa-line"><button type="button" class="bcpa-pb" data-play="' + x.id + '" data-k="p' + x.id + '" aria-pressed="false" aria-label="' + esc(when(x.t) + ' 녹음 듣기') + '"><span class="bcpa-ic" aria-hidden="true">' + IC.play + '</span></button>' +
      '<button type="button" class="bcpa-main" data-open="' + x.id + '" data-k="o' + x.id + '"><span class="bcpa-t">' + (x.title ? esc(x.title) : when(x.t)) + (x.keep ? '<em>보관</em>' : '') + '</span>' +
      '<span class="bcpa-s">' + (x.title ? when(x.t) + ' · ' : '') + mmss(x.dur) + '</span>' + band(x) + '<span class="bcpa-go">' + counts(x) + '<span class="bcpa-see">결과 보기 ›</span></span></button>' +
      '<button type="button" class="bcpa-mb" data-menu="' + x.id + '" data-k="b' + x.id + '" aria-expanded="' + on + '" aria-label="' + esc((x.title || when(x.t)) + ' 더보기') + '">' + IC.more + '</button></div>' + (on ? menu(x) : '') + '</li>';
  }
  function render(focus){
    if (!root) return;
    var f = document.activeElement, k = focus || (f && root.contains(f) && f.getAttribute('data-k')), b = root.querySelector('.bcpa-body'), h = '';
    var same = st.a && get(st.a).title && get(st.a).title === get(st.b).title;
    if (st.a) h += '<section class="bcpa-cmp" aria-label="견줘 듣기"><h2>예전과 지금</h2><div class="bcpa-two">' + tile(st.a, '예전') + tile(st.b, '지금') + '</div><p class="bcpa-hint">' + (same ? '듣다가 다른 쪽을 누르면 같은 자리부터 들려요.' : '번갈아 눌러 들어 봐요. 소리 크기는 똑같이 맞췄어요.') + '</p></section>';
    h += '<section class="bcpa-all"><h2>모든 녹음 <span>' + st.L.length + '</span></h2>' + (st.L.length ? '<ul>' + st.L.map(row).join('') + '</ul>' : '<p class="bcpa-empty">아직 녹음이 없어요. 부르면 여기에 모여요.</p>') +
      '<p class="bcpa-foot">녹음은 이 기기에만 있어요. 최근 20개, 맨 처음 녹음, 보관한 녹음(' + KEEP_MAX + '개까지)이 남아요.' + (LAB ? '<br><b>시험판 안내: 공식 앱에서 새로 부르면 최근 20개만 남고, 보관한 녹음도 지워질 수 있어요.</b>' : '') + '</p></section>';
    b.classList.toggle('one', !st.a); b.innerHTML = h; paint();
    if (k){ var e = root.querySelector('[data-k="' + k + '"]'); if (e) try { e.focus({ preventScroll:true }); if (k === 'nm') e.select(); } catch(er){} }
  }
  function say(t){ st.msg = t; var m = root && root.querySelector('.bcpa-msg'); if (!m) return; m.textContent = t; m.classList.toggle('on', !!t); clearTimeout(say.t); if (t) say.t = setTimeout(function(){ say(''); }, 3500); }

   
  function act(a, el){
    var id = st.menu, x = get(id), nm; if (!x) return;
    if (a === 'cancel'){ st.mode = ''; render('m4'); }
    else if (a === 'del'){ st.mode = 'del'; render('m2'); }
    else if (a === 'name'){ st.mode = 'name'; render('nm'); }
    else if (a === 'cmp'){ halt(); st.pick = id; st.menu = null; pair(); render('t예전'); root.querySelector('.bcpa-body').scrollTop = 0; load(id); }
    else if (a === 'del2'){ if (P.id === id) halt(); st.menu = null; st.mode = ''; delete cache[id]; T.remove(id).then(function(){ try { var V = window.BCV3 && BCV3.V3; if (V && V.take && V.take.id === id && typeof stopVoice === 'function') stopVoice(); } catch(e){}   }).then(reload).then(function(){ render(st.L.length ? 'o' + st.L[0].id : null); say('지웠어요.'); badge(); if (window.BCGuard) BCGuard.refresh(); }, function(){ say('지우지 못했어요. 다시 해 주세요.'); }); }
    else if (a === 'keep'){
      if (!x.keep && st.L.filter(function(y){ return y.keep; }).length >= KEEP_MAX){ say('보관은 ' + KEEP_MAX + '개까지 할 수 있어요.'); return; }
      if (!x.keep) try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().then(null, function(){}); } catch(e){}  
      save(id, { keep:!x.keep }, x.keep ? '보관을 풀었어요.' : '지워지지 않게 보관했어요.');
    }
    else if (a === 'save' || a === 'use'){ nm = a === 'use' ? el.getAttribute('data-name') : document.getElementById('bcpaName').value.replace(/\s+/g, ' ').trim(); st.pick = null; save(id, { title:nm }, nm ? '이름을 붙였어요.' : '이름을 지웠어요.'); }
  }
  function save(id, p, ok){ T.mark(id, p).then(function(hit){ st.menu = null; st.mode = ''; return reload().then(function(){ render('b' + id); say(hit ? ok : '이 녹음은 이미 지워졌어요.'); }); }).then(null, function(){ say('저장하지 못했어요. 다시 해 주세요.'); }); }
   
  var fromList = false;
  document.addEventListener('click', function(e){
    var t = e.target && e.target.closest && e.target.closest('button'); if (!fromList || !t) return;
    var back = !!t.closest('#view-voice .back-btn');
    if (back || t.id === 'ctaBtn' || t.id === 'v13X' || t.closest('.tab')) fromList = false;
    if (back) setTimeout(function(){ if (typeof current !== 'undefined' && current === 'practice') open(); }, 80);
  }, true);
  function openTake(id){
    var x = get(id); halt(); var tok = P.tok;
    load(id).then(function(t){ if (tok !== P.tok || !st.open) return; if (!t){ say('이 녹음은 열 수 없어요.'); return; } close(true); window.bcOpenTake(t, when(x.t, true) + ' 녹음'); badge(); fromList = true; });
  }
  function click(e){
    var b = e.target.closest && e.target.closest('button'); if (!b || !root.contains(b)) return;
    var v;
    if (b.classList.contains('bcpa-back')) close();
    else if ((v = b.getAttribute('data-play'))) play(v);
    else if ((v = b.getAttribute('data-open'))) openTake(v);
    else if ((v = b.getAttribute('data-menu'))){ st.menu = st.menu === v ? null : v; st.mode = ''; render('b' + v); var m = root.querySelector('.bcpa-menu'); if (m && m.scrollIntoView) m.scrollIntoView({ block:'nearest' }); }
    else if ((v = b.getAttribute('data-act'))) act(v, b);
  }
   
  function back(){ if (st.menu){ var m = st.menu; st.menu = null; st.mode = ''; render('b' + m); } else close(); }
  function build(){
    root = document.createElement('div'); root.id = 'bcPast'; root.className = 'bcpa'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'bcpaH');
    root.innerHTML = '<header><button type="button" class="bcpa-back" aria-label="돌아가기">' + IC.back + '</button><h1 id="bcpaH" tabindex="-1">지난 녹음</h1></header><div class="bcpa-body"></div><p class="bcpa-msg" role="status"></p>';
    root.addEventListener('click', click);
    root.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.isComposing && e.target.id === 'bcpaName'){ e.preventDefault(); act('save'); } });
    document.body.appendChild(root);
  }
  function open(){
    if (st.open || T.recording() || busy()) return;
    try { if (voicePhase === 'review') stopReview(); else if (voicePlaying) stopVoice(); } catch(e){}  
    try { if (window.BCSound) BCSound.stop(); if (window.BCTTS) BCTTS.stop(); } catch(e){}
    if (!root) build();
    lastF = document.activeElement; st.open = true; st.menu = null; st.mode = ''; st.pick = null; root.hidden = false; say('');
    var ph = document.querySelector('.phone'); if (ph) ph.setAttribute('inert', ''); document.documentElement.classList.add('bcpa-on');
    root.querySelector('.bcpa-body').innerHTML = ''; root.querySelector('h1').focus({ preventScroll:true });
    reload().then(function(){ if (!st.open) return; render(); root.querySelector('.bcpa-body').scrollTop = 0; if (st.a){ load(st.b); load(st.a); } }, function(){ say('녹음을 불러오지 못했어요.'); });
  }
  function close(stay){
    if (!st.open) return; halt(); st.open = false; st.menu = null; root.hidden = true; cache = {};
    var ph = document.querySelector('.phone'); if (ph) ph.removeAttribute('inert'); document.documentElement.classList.remove('bcpa-on');
    if (!stay && lastF && lastF.focus && document.body.contains(lastF)) try { lastF.focus({ preventScroll:true }); } catch(e){}
    lastF = null; badge();
  }
   
  function busy(){ if ((window.BCCount && BCCount.on && BCCount.on()) || document.querySelector('.phone.v13-singing') || document.querySelector('#bcCount.on')) return true; var v = document.getElementById('view-voice'); return !!(v && v.classList.contains('bc67-cut')) || (typeof voicePlaying !== 'undefined' && voicePlaying && !voiceIssue); }

   
  function badge(){
    var v = document.getElementById('view-voice'), bk = v && v.querySelector('.back-btn'); if (!bk) return;
    if (!pill){ pill = document.createElement('button'); pill.type = 'button'; pill.id = 'bcPastBtn'; pill.className = 'bcpa-pill press'; pill.hidden = true; pill.setAttribute('aria-label', '지난 녹음'); pill.innerHTML = IC.past + '<span>지난 녹음</span>'; pill.addEventListener('click', open); bk.parentNode.insertBefore(pill, bk.nextSibling); }
    var n = ++drawn; T.list().then(function(L){ if (n === drawn) pill.hidden = !L.length; }, function(){});
  }
  if (typeof window.show === 'function'){ var _sh = window.show; window.show = function(name){ if (st.open) close(true); if (name !== 'voice') fromList = false; var r = _sh.apply(this, arguments); if (name === 'voice') badge(); return r; }; }
  window.addEventListener('bc-takes', function(){ badge(); });
  document.addEventListener('visibilitychange', function(){ if (document.hidden && P.id) halt(); });
   
  var _ly = window.BCClose13 && BCClose13.layer;
  function viaList(){ var s = document.getElementById('sheet'), b = document.querySelector('#view-voice .back-btn'); return fromList && b && typeof current !== 'undefined' && current === 'voice' && !(s && s.classList.contains('on')) && !(_ly && _ly()) ? function(){ b.click(); } : null; }
  window.addEventListener('keydown', function(e){ if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented) return; var f = st.open ? back : viaList(); if (!f) return; e.preventDefault(); e.stopPropagation(); f(); }, true);
  if (_ly) BCClose13.layer = function(){ return st.open ? back : (_ly.apply(this, arguments) || viaList()); };
  badge();
  window.BCPast = { open:open, close:close, isOpen:function(){ return st.open; }, _st:st, _p:P, _pos:pos };
})();
