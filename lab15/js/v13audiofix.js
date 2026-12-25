/* 고침 12-13: 앱을 나갔다 오면 피아노가 아예 안 나던 버그.
   아이폰은 앱을 떠나면 AudioContext가 'interrupted'·'suspended'로 멈추고, 화면을 누르지 않으면 다시 깨워지지 않음.
   때로는 'running'인데 시간이 멈춘 채(소리 없음)로 남음 → 그럴 땐 AudioContext를 새로 만들어야 함.
   1) 돌아오면 바로 깨우기 시도  2) 돌아온 뒤 첫 터치에서 다시 깨우기  3) 그래도 안 되거나 시간이 안 흐르면 새로 만들기(피아노 음원은 다음 소리 때 다시 불러옴) */
(function(){
  if (window.BCAudioFix) return;
  var hidAt = 0, armed = false;
  function ctx(){ return (window.S && S.ctx) || null; }
  function wake(c){ try { if (c && c.state !== 'closed') { var p = c.resume(); if (p && p.catch) p.catch(function(){}); } } catch(e){} }
  function rebuild(){
    var old = ctx(); if (!old) return;
    try { if (window.SoundGuard) SoundGuard.stopAll('rebuild'); } catch(e){}
    try { var kb = window.BCKaraoke; if (kb && kb.state && /^(play|load)$/.test(kb.state.st)) kb.pause(); } catch(e){}/* bc-70: 새 소리 장치는 시각이 0부터라 재생 중이던 노래방이 멎어 보임 — 그 자리에서 멈춰 둠 */
    S.ctx = null; S.master = null; S.vol = null; S.voiceBus = null;
    try { if (old.state !== 'closed') { var q = old.close(); if (q && q.catch) q.catch(function(){}); } } catch(e){}
    try { if (typeof window.ensureCtx === 'function') window.ensureCtx(); } catch(e){}
    /* 고침 12-22: 피아노 음원을 새 오디오에 다시 불러옴(안 그러면 합성음으로 남음) */
    try { if (window.BCSound && BCSound.piano && BCSound.piano.ready){ var pr = BCSound.piano.ready(); if (pr && pr.catch) pr.catch(function(){}); } } catch(e){}
    try { if (window.BCMic && BCMic.on && BCMic.regraph) BCMic.regraph();/* 고침 12-22: MIC는 v3wire 안 이름이라 여기서 안 보였음 */ } catch(e){}
  }
  /* 시간이 실제로 흐르는지 0.3초 재 봄 */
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
    wake(c);   /* 터치 안에서 깨워야 아이폰이 허락함 */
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
  /* 소리를 내기 직전에도 한 번: 멈춰 있으면 깨우고, 닫혔으면 새로 */
  window.BCAudioFix = { rebuild: rebuild, check: check, arm: function(){ armed = true; } };
})();
