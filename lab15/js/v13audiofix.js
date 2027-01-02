

(function(){
  if (window.BCAudioFix) return;
  var hidAt = 0, armed = false;
  function ctx(){ return (window.S && S.ctx) || null; }
  function wake(c){ try { if (c && c.state !== 'closed') { var p = c.resume(); if (p && p.catch) p.catch(function(){}); } } catch(e){} }
  function rebuild(){
    var old = ctx(); if (!old) return;
    try { if (window.SoundGuard) SoundGuard.stopAll('rebuild'); } catch(e){}
    try { var kb = window.BCKaraoke; if (kb && kb.state && /^(play|load)$/.test(kb.state.st)) kb.pause(); } catch(e){} 
    try { if (window.BCSongRe && BCSongRe.stop) BCSongRe.stop(); } catch(e){} 
    try { if (typeof voicePhase !== 'undefined' && voicePhase === 'review' && typeof stopReview === 'function') stopReview(); } catch(e){}
    S.ctx = null; S.master = null; S.vol = null; S.voiceBus = null;
    try { if (old.state !== 'closed') { var q = old.close(); if (q && q.catch) q.catch(function(){}); } } catch(e){}
    try { if (typeof window.ensureCtx === 'function') window.ensureCtx(); } catch(e){}
     
    try { if (window.BCSound && BCSound.piano && BCSound.piano.ready){ var pr = BCSound.piano.ready(); if (pr && pr.catch) pr.catch(function(){}); } } catch(e){}
    try { if (window.BCMic && BCMic.on && BCMic.regraph) BCMic.regraph();  } catch(e){}
  }
   
  function check(){
    var c = ctx(); if (!c) return;
    if (c.state === 'closed'){ rebuild(); return; }
    var t0 = c.currentTime;
    wake(c);
    setTimeout(function(){
      var c2 = ctx(); if (!c2 || c2 !== c) return;
      if (c.state !== 'running' || c.currentTime - t0 < 0.05) rebuild();
    }, 320);
  }
  function onGesture(){
    if (!armed) return; armed = false;
    var c = ctx(); if (!c) return;
    wake(c);    
    check();
  }
  function back(){
    if (document.visibilityState === 'hidden') return;
    var c = ctx(); if (!c) return;
    wake(c);
    if (hidAt && Date.now() - hidAt > 800) armed = true;
    hidAt = 0;
    setTimeout(function(){ var c2 = ctx(); if (c2 && c2.state === 'running') { var t0 = c2.currentTime; setTimeout(function(){ if (ctx() === c2 && c2.currentTime - t0 < 0.05) armed = true; }, 300); } else armed = true; }, 250);
  }
  document.addEventListener('visibilitychange', function(){ if (document.hidden) hidAt = Date.now(); else back(); });
  window.addEventListener('pagehide', function(){ hidAt = Date.now(); });
  window.addEventListener('pageshow', back);
  window.addEventListener('focus', back);
  ['pointerdown','touchend','keydown','click'].forEach(function(k){ document.addEventListener(k, onGesture, true); });
   
  window.BCAudioFix = { rebuild: rebuild, check: check, arm: function(){ armed = true; } };
})();
