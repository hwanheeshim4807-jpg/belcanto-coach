

(function(){
  if (window.BCNav) return;
  function $(id){ return document.getElementById(id); }
  function cur(){ return typeof current !== 'undefined' ? current : ''; }

   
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

   
  var FB_IC = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M4 5.5h16v11H9.5L5 20v-3.5H4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.8h5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  function fbOpen(){ try { var u = (typeof bcFeedbackUrl === 'function') ? bcFeedbackUrl() : ''; if (u) window.open(u, '_blank', 'noopener'); } catch(e){} }
  function fbBuild(){
    try {
      if (typeof bcFeedbackUrl !== 'function' || !bcFeedbackUrl()) return;
      var v = $('view-me');
      if (v && !$('bcFbBig')){
        var b = document.createElement('button'); b.type = 'button'; b.id = 'bcFbBig'; b.className = 'bcfb-big press';
        b.innerHTML = '<span class="ic">' + FB_IC + '</span><span class="tx"><b>피드백 보내기</b><i>불편한 점·아이디어를 알려 주세요</i></span><svg class="go" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        b.addEventListener('click', fbOpen);
        var h = v.querySelector('h1'); if (h && h.parentNode === v) v.insertBefore(b, h.nextSibling); else v.insertBefore(b, v.firstChild);
      }
      var hd = document.querySelector('#view-today .v13t-head');
      if (window.BC_FB_MINI && hd && !$('bcFbMini')){  
        var m = document.createElement('button'); m.type = 'button'; m.id = 'bcFbMini'; m.className = 'bcfb-mini press'; m.setAttribute('aria-label', '피드백 보내기');
        m.innerHTML = FB_IC + '<span>피드백</span>'; m.addEventListener('click', fbOpen); hd.appendChild(m);
      }
    } catch(e){}
  }
  setTimeout(fbBuild, 600); setInterval(function(){ if (!document.hidden) fbBuild(); }, 3000);

   
  function sheetOn(){ var s = $('sheet'); return !!(s && s.classList.contains('on')); }
  function deep(){
    try {
       
      var ly = window.BCClose13 && BCClose13.layer && BCClose13.layer(); if (ly) return ly;
      if (sheetOn()) return function(){ var d = $('sheetDim'); if (d) d.click(); else if (typeof window.closeSheet === 'function') closeSheet(); };
      var ts = document.querySelector('.v13t-sheet.on');
      if (ts) return function(){ var d = document.querySelector('.v13t-dim.on') || document.querySelector('.v13t-dim'); if (d) d.click(); };
      if (window.BCPrep && BCPrep.isOpen && BCPrep.isOpen()) return function(){ BCPrep.close(); };
      if (cur() === 'onboard' && window.BCOnboard13 && BCOnboard13.back && BCOnboard13.back(false)) return function(){ BCOnboard13.back(true); };  
      if (cur() === 'me' && ME.open) return meClose;
      if (cur() === 'done' && window.bcLessonTab === 'practice') return function(){ if (typeof window.show === 'function') window.show('practice'); };  
      if (window.BCClose13 && BCClose13.want && BCClose13.want()) return function(){ BCClose13.go(); };
    } catch(e){}
    return null;
  }
  var armed = false, skip = 0;
  function poll(){
    try {
       
      if (window.BC_ME_GROUPS){ if (cur() === 'me') meBuild(); else if (ME.open) meClose(); }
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
  setInterval(function(){ if (!document.hidden) poll(); }, 250);
  

  var MF = { tried:0, ok:false, busy:false, gesture:false, band:null };
  function mfBand(on, keep){
    if (!on){ if (MF.band) MF.band.classList.remove('on'); return; }
    if (!MF.band){ var b = document.createElement('button'); b.type = 'button'; b.className = 'bcmic-toast bcmic-off'; b.textContent = '마이크가 꺼져 있어요 · 다시 켜기';
      b.addEventListener('click', function(){ mfBand(false); mfAsk(true); }); document.body.appendChild(b); MF.band = b; }
    MF.band.classList.add('on');
    clearTimeout(MF.bandT); if (keep) return;   MF.bandT = setTimeout(function(){ mfBand(false); }, 8000);
  }
   
  function mfTell(on){ if (!on){ if (MF.tell) MF.tell.classList.remove('on'); return; }
    if (!MF.tell){ var b = document.createElement('div'); b.className = 'bcmic-toast bcmic-off'; b.setAttribute('role', 'status'); b.textContent = '소리는 이 기기에서만 분석해요'; document.body.appendChild(b); MF.tell = b; }
    MF.tell.classList.add('on'); }
  function mfAsk(byUser){
    var M = window.BCMic;
    if (!M || !M.start || MF.busy) return;
    if (M.on || M.pending || (M.warm && M.warm.stream && M.warm.stream.active)){ MF.ok = true; mfTell(false); mfBand(false); return; }
    if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){ mfTell(false); return; }
    MF.busy = true; MF.tried++; MF.quiet = true;
    try { var G = window.BCMicGate; if (G && G.autoSheet && !G._bcq){ var _as = G.autoSheet; G._bcq = 1; G.autoSheet = function(){ if (MF.quiet) return; return _as.apply(this, arguments); }; } } catch(e0){}
    var p; try { if (byUser) M.userAsk = true; p = M.start(); M.userAsk = false; } catch(e){ M.userAsk = false; MF.busy = false; MF.quiet = false; mfTell(false); return; }  
    var n0 = M.nst;  
    Promise.resolve(p).then(function(ok){
      MF.busy = false; mfTell(false); setTimeout(function(){ MF.quiet = false; }, 400);
      if (ok){ MF.ok = true; mfBand(false);
         
        try { if (M.on && M.nst === n0 && !(M.cbs && M.cbs.length)) M.stop();   } catch(e1){}
      } else if (byUser && M.denied && window.BCMicGate && BCMicGate.help) BCMicGate.help(function(){ mfAsk(true); });  
      else if (byUser || MF.gesture) mfBand(true);
    }, function(){ MF.busy = false; MF.quiet = false; mfTell(false); if (byUser || MF.gesture) mfBand(true); });
  }
   
  setTimeout(function(){ try {
    if (typeof window.openSheet === 'function' && !window.openSheet._bcm){ var _os = window.openSheet;
      window.openSheet = function(t){ if (typeof t === 'string' && !(window.BCMicGate && BCMicGate.helpOn) &&   !(typeof current !== 'undefined' && current === 'song') && (t.indexOf('마이크가 꺼져') >= 0 || t.indexOf('마이크를 켜') >= 0 || t.indexOf('마이크 허락') >= 0)){ return; } return _os.apply(this, arguments); };
      window.openSheet._bcm = 1; }
    var G = window.BCMicGate; if (G && !G._bcA){ G._bcA = 1; G.autoSheet = function(){}; G._bcq = 1; }
  } catch(e){} }, 700);
  function mfFirstTouch(){ MF.gesture = true; document.removeEventListener('pointerdown', mfFirstTouch, true); document.removeEventListener('touchend', mfFirstTouch, true); document.removeEventListener('click', mfFirstTouch, true);
    if (!MF.ok) setTimeout(function(){ mfAsk(false); }, 0); }
  document.addEventListener('pointerdown', mfFirstTouch, true); document.addEventListener('touchend', mfFirstTouch, true); document.addEventListener('click', mfFirstTouch, true);
  setTimeout(function(){ if (document.hidden) return;
    try { navigator.permissions.query({ name:'microphone' }).then(function(q){ if (q.state === 'denied') mfBand(true); else if (q.state === 'prompt'){ mfTell(true); setTimeout(function(){ if (document.hidden){ mfTell(false); return; } mfAsk(false); }, 900); } else mfAsk(false); }, function(){ mfAsk(false); }); } catch(e){ mfAsk(false); }
  }, 900);
   
  document.addEventListener('visibilitychange', function(){ if (document.hidden) return; var was = MF.ok; MF.ok = false; if (was) setTimeout(function(){ if (!document.hidden) mfAsk(false); }, 500); });
   
  function pianoCenter(){ try { if (typeof current !== 'undefined' && current === 'sound' && typeof srScrollPiano === 'function') srScrollPiano(); } catch(e){} }
  document.addEventListener('click', function(e){ var t = e.target; if (t && t.closest && t.closest('#view-sound .pattern-btn, #view-sound .transpose-btn, .tab, .prow, .sess-row, .focus-row')){ setTimeout(pianoCenter, 200); setTimeout(pianoCenter, 700); } }, true);
  setInterval(function(){ if (document.hidden) return; var c = (typeof current !== 'undefined') ? current : ''; if (c === 'sound' && pianoCenter._c !== 'sound') setTimeout(pianoCenter, 250); pianoCenter._c = c; }, 400);
  

  var PD = null, PNO = 0, PL = null;
  function pkFire(el, type, P){ try { var ev = new PointerEvent(type, { bubbles:true, cancelable:true, pointerId:P.id, pointerType:P.pt, button:0, buttons:type === 'pointerdown' ? 1 : 0, clientX:P.x, clientY:P.y, isPrimary:true }); ev._bcPass = 1; if (type === 'pointerdown') window._bcKeyTapT = Date.now();   el.dispatchEvent(ev); } catch(e){} }
   
  function pkFree(){ try { if (typeof soundPlaying !== 'undefined' && !soundPlaying && typeof window.stopGuidePreview === 'function') { window.stopGuidePreview(); if (typeof markPiano === 'function') markPiano(null); } } catch(e){} }
  function pkOctSnap(w, from, dir){ try { if (!w || w.scrollWidth <= w.clientWidth + 2) return; var ks = w.querySelectorAll('.pkey.bc-oct'), best = null, bd = 1e9, i, d, max = w.scrollWidth - w.clientWidth, pts = dir ? [0, max] : [];
      for (i = 0; i < ks.length; i++) pts.push(Math.min(max, ks[i].offsetLeft));
      for (i = 0; i < pts.length; i++){ var l = pts[i]; if (dir && ((dir > 0 && l <= from + 2) || (dir < 0 && l >= from - 2))) continue;   d = Math.abs(l - w.scrollLeft); if (d < bd){ bd = d; best = l; } }
      if (best != null && bd > 1){ PNO = Date.now() + 1600; if (w.scrollTo) w.scrollTo({ left:best, behavior:'smooth' }); else w.scrollLeft = best; } } catch(e){} }
  document.addEventListener('pointerdown', function(e){ try { if (e._bcPass) return; if (e.button !== undefined && e.button > 0) return;
      var k = e.target && e.target.closest ? e.target.closest('#pianoKeys .pkey') : null; if (!k) return; var w = document.getElementById('pianoWrap'); if (!w) return;
      e.stopPropagation(); if (PD && PD.tm) clearTimeout(PD.tm);
      var P = { id:e.pointerId, pt:e.pointerType || 'mouse', x:e.clientX, y:e.clientY, k:k, w:w, l:w.scrollLeft, st:'wait', tm:0 }; PD = P;
      P.tm = setTimeout(function(){ if (PD !== P || P.st !== 'wait') return; P.st = 'hold'; pkFire(k, 'pointerdown', P); }, 150); } catch(er){} }, true);
  document.addEventListener('pointermove', function(e){ try { var P = PD; if (!P || e.pointerId !== P.id) return; var dx = e.clientX - P.x;
      if (P.st !== 'drag' && Math.abs(dx) >= 8){ clearTimeout(P.tm); if (P.st === 'hold') pkFire(P.k, 'pointerup', P); P.st = 'drag'; pkFree(); if (P.pt === 'mouse') P.w.style.scrollSnapType = 'none'; }
      if (P.st === 'drag' && P.pt === 'mouse') P.w.scrollLeft = P.l - dx; } catch(er){} }, true);
  function pkUp(e){ if (e && e._bcPass) return;   try { var P = PD; if (!P || (e && e.pointerId !== P.id)) return; PD = null; clearTimeout(P.tm); if (e && e.type === 'pointercancel') pkFree(); if (P.pt !== 'mouse' && (P.st === 'drag' || (e && e.type === 'pointercancel'))) PL = { l:P.l, t:Date.now() };  
      if (P.st === 'wait' && e && e.type === 'pointerup'){ e.stopPropagation();   pkFire(P.k, 'pointerdown', P); setTimeout(function(){ pkFire(P.k, 'pointerup', P); }, 180); }
      else if (P.st === 'drag'){ if (P.pt === 'mouse'){ var w0 = P.w; setTimeout(function(){ if (!PD) w0.style.scrollSnapType = ''; }, 1700); var mv = P.w.scrollLeft - P.l; pkOctSnap(P.w, P.l, Math.abs(mv) > 40 ? (mv > 0 ? 1 : -1) : 0); } } } catch(er){} }
  document.addEventListener('pointerup', pkUp, true); document.addEventListener('pointercancel', pkUp, true);
   
  (function(){ var tm = 0; document.addEventListener('scroll', function(e){ try { var w = e.target; if (!w || w.id !== 'pianoWrap') return; clearTimeout(tm); if (Date.now() < PNO || (PD && PD.st === 'drag' && PD.pt === 'mouse')) return;
      tm = setTimeout(function(){ if (PD) return; if (Date.now() < PNO) return; if (!PL || Date.now() - PL.t >= 4000) return;   var mv = w.scrollLeft - PL.l; if (Math.abs(mv) > 40) pkOctSnap(w, PL.l, mv > 0 ? 1 : -1); else pkOctSnap(w); PL = null; }, 160); } catch(er){} }, true); })();
   
  function pianoOct(){ try { var ks = document.querySelectorAll('#pianoKeys .pkey:not(.black)'); if (!ks.length || ks[0]._bco) return; ks[0]._bco = 1;
      for (var i = 0; i < ks.length; i++){ var l = ks[i].querySelector('.klabel'); if (l && /^도/.test(l.textContent || '')) ks[i].classList.add('bc-oct'); } } catch(e){} }
  setInterval(function(){ if (document.hidden) return; try { if (typeof current === 'undefined' || current !== 'sound') return; pianoOct();
      var w = document.getElementById('pianoWrap'), k = w && w.querySelector('.pkey.now'); if (!w || !k || w.scrollWidth <= w.clientWidth + 2) return;
      var a = k.offsetLeft, b = a + k.offsetWidth; if (a >= w.scrollLeft + 4 && b <= w.scrollLeft + w.clientWidth - 4) return;
      var to = Math.max(0, Math.min(w.scrollWidth - w.clientWidth, a + k.offsetWidth / 2 - w.clientWidth / 2));
      PNO = Date.now() + 900; if (w.scrollTo) w.scrollTo({ left:to, behavior:'smooth' }); else w.scrollLeft = to; } catch(e){} }, 300);
   
  var CNT = { on:false, tm:0, el:null, tok:0 };
  function cntEl(){ if (!CNT.el){ var d = document.createElement('div'); d.id = 'bcCount'; d.className = 'bc-count'; d.setAttribute('aria-live', 'assertive'); d.innerHTML = '<b></b>'; document.body.appendChild(d); CNT.el = d; } return CNT.el; }
  function cntHide(){ CNT.on = false; CNT.tok++; clearTimeout(CNT.tm); if (CNT.el) CNT.el.classList.remove('on'); }
  function cntRun(o, done){
    cntHide(); o = o || {}; var tok = ++CNT.tok, beat = Math.max(0.45, Math.min(1.5, o.beat || 0.8)), n = 3, el = cntEl(), b = el.firstChild;
    function alive(){ try { return tok === CNT.tok && (!o.alive || o.alive()); } catch(e){ return false; } }
    function wait(fn){  
      var t0 = Date.now(); (function w(){ if (!alive()){ cntHide(); return; } var sp = false; try { sp = !!(window.BCTTS && BCTTS.speaking && BCTTS.speaking()) || !!(window.speechSynthesis && speechSynthesis.speaking); } catch(e){}
        if (document.hidden || (sp && Date.now() - t0 < 8000)){ CNT.tm = setTimeout(w, 150); return; } fn(); })(); }
    CNT.on = true;
    wait(function(){
      el.classList.add('on');
      if (o.midi != null) try { if (typeof ensureCtx === 'function') ensureCtx(); BCSound.piano.note(o.midi, { dur:beat * 2.6, vel:0.7 }); } catch(e){}
      (function step(){ if (!alive()){ cntHide(); return; }
        if (document.hidden){ n = 3; b.className = ''; b.textContent = ''; CNT.tm = setTimeout(step, 300); return; }  
        if (n > 0){ b.textContent = String(n); b.className = ''; void b.offsetWidth; b.className = 'tick'; n--; CNT.tm = setTimeout(step, beat * 1000); return; }
        b.textContent = o.go || '부르세요'; b.className = 'go'; CNT.on = false;
        CNT.tm = setTimeout(function(){ if (tok === CNT.tok && CNT.el) CNT.el.classList.remove('on'); }, 600);
        try { done(); } catch(e2){ if (window.console) console.warn(e2); } })();
    });
  }
  window.BCCount = { run:cntRun, cancel:cntHide, on:function(){ return CNT.on; } };
   
  function cntBusy(k){ try {
      if (k === 'voice') return typeof voicePhase !== 'undefined' && (voicePhase === 'singing' || voicePhase === 'ready' || voicePhase === 'review');
      if (k === 'song') return (typeof songPlaying !== 'undefined' && songPlaying) || !!(window.BCKaraoke && BCKaraoke.state && (BCKaraoke.state.st === 'play' || BCKaraoke.state.st === 'load'));
      if (typeof drillState !== 'undefined' && drillState[k]) return !!drillState[k].running || !!(window.BCDrills && BCDrills.DS && BCDrills.DS[k] && BCDrills.DS[k].run);
    } catch(e){} return false; }
   
  setTimeout(function(){ try { if (typeof window.startVoice !== 'function' || window.startVoice._bcc) return; var _sv = window.startVoice;
      window.startVoice = function(issue){ var self = this, args = arguments; if (!issue) return _sv.apply(self, args); if (CNT.on){ cntHide(); return; }
        cntRun({ beat:0.7, go:'들어 보세요', alive:function(){ return typeof current !== 'undefined' && current === 'voice'; } }, function(){ _sv.apply(self, args); }); };
      window.startVoice._bcc = 1; } catch(e){} }, 1300);
  function cntMidi(k){ try { if (k === 'voice' || k === 'vibrato'){ var m0 = null; try { var vg = (typeof voiceGuess === 'function') ? voiceGuess(null) : null, VV = (typeof VOICES !== 'undefined' && VOICES && vg) ? VOICES[vg] : null; m0 = (VV && VV.def) || (/sop|mezzo|alto/.test(String(vg)) ? 69 : 57); } catch(e0){ m0 = 57; } return (m0 != null && isFinite(m0)) ? m0 : null; } if ((k === 'resonance' || k === 'larynx' || k === 'vowel') && window.BCDrills && BCDrills.rootOf) return BCDrills.rootOf(k); } catch(e){} return null; }
  function cntWrap(k){ try { if (typeof CTA === 'undefined' || !CTA[k] || CTA[k]._bcc) return; var c = CTA[k], act = c.act; c._bcc = 1;
      c.act = function(){ var self = this, args = arguments;
        if (CNT.on){ cntHide(); return; }
        if (cntBusy(k)) return act.apply(self, args);
        cntRun({ midi:cntMidi(k), beat:0.8, alive:function(){ return typeof current !== 'undefined' && current === k; } }, function(){ act.apply(self, args); }); };
    } catch(e){} }
  setTimeout(function(){ var ks = ['voice', 'vibrato', 'resonance', 'larynx', 'vowel'];   for (var i = 0; i < ks.length; i++) cntWrap(ks[i]); }, 1200);
  if (typeof window.stopAll === 'function'){ var _saC = window.stopAll; window.stopAll = function(){ cntHide(); return _saC.apply(this, arguments); }; }
  window.BCNav = { micBand: mfBand, mic: MF, micAsk: mfAsk, fbOpen: fbOpen, deep: function(){ return !!deep(); }, armed: function(){ return armed; }, meOpen: meOpen, meClose: meClose, me: ME };
})();
