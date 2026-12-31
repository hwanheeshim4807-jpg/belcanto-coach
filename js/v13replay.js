

(function(){
  'use strict';
  if (!window.BCTake || window.BCTake._play0) return;
  var T = window.BCTake;
  var TARGET_RMS = -16, MAX_UP = 24;
  function db(x){ return x > 0 ? 20 * Math.log(x) / Math.LN10 : -200; }
  function measure(take){
    if (take._lv) return take._lv;
    var d = take.data, n = d ? d.length : 0, sr = take.sr || 48000, w = Math.max(64, Math.round(sr * 0.05)), pk = 0, se = 0, cnt = 0, i, j;
    if (!n){ take._lv = { peak:-200, rms:-200, gain:1 }; return take._lv; }
     
    for (i = 0; i < n; i += w){
      var e = Math.min(n, i + w), s = 0;
      for (j = i; j < e; j++){ var v = d[j], a = v < 0 ? -v : v; if (a > pk) pk = a; s += v * v; }
      var r = s / (e - i);
      if (db(Math.sqrt(r)) > -50){ se += r * (e - i); cnt += (e - i); }
    }
    var rms = cnt ? Math.sqrt(se / cnt) : 0, up = TARGET_RMS - db(rms);
    if (!(rms > 0)) up = 0;
    up = Math.max(0, Math.min(MAX_UP, up));
    take._lv = { peak:+db(pk).toFixed(1), rms:+db(rms).toFixed(1), up:+up.toFixed(1), gain:Math.pow(10, up / 20) };
    return take._lv;
  }
  function out(c){ try { if (typeof S !== 'undefined' && S && S.master && S.master.context === c) return S.master; } catch(e){} return c.destination; }
  function ctx(){ return window.ensureCtx ? ensureCtx() : null; }
  T._play0 = T._play;
  T._play = function(take, a, b, at, loop){
    var c = ctx();
    if (!c || !take || !take.data) return T._play0.apply(this, arguments);
    var lv = measure(take), s = c.createBufferSource(); s.buffer = this._buf(take);
    var g = c.createGain(); g.gain.value = lv.gain;
    var lim = c.createDynamicsCompressor();
    lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
    s.connect(g); g.connect(lim); lim.connect(out(c));
    s.onended = function(){ try { lim.disconnect(); g.disconnect(); } catch(e){} };
    if (loop){ s.loop = true; s.loopStart = a; s.loopEnd = b; s.start(at, a); } else s.start(at, a, Math.max(0.05, b - a));
    this._src.push(s); if (window.BCReplay) BCReplay.last = { lv:lv, g:g, lim:lim };
    return s;
  };
  window.BCReplay = { measure:measure, gainFor:function(t){ return measure(t).gain; }, last:null };
})();
