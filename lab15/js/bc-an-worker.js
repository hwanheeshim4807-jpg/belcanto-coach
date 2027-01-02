

self.window = self;
if (!self.localStorage) self.localStorage = { getItem: function(){ return null; }, setItem: function(){}, removeItem: function(){} };
importScripts('engine.js' + (self.location.search || ''));
var JOBS = [], ON = false, LV = { key: null, A: null }, CH = new MessageChannel();
CH.port1.onmessage = step;
function next(){ if (JOBS.length){ ON = true; CH.port2.postMessage(0); } else ON = false; }
self.onmessage = function(e){
  var m = e.data;
  if (m.cancel){ JOBS = JOBS.filter(function(j){ return j.i !== m.cancel; }); return; }  
  if (m.live){
    try { if (LV.key !== m.live){ LV.key = m.live; LV.A = new Analyzer(m.sr); } self.postMessage({ i: m.i, fr: LV.A.frame(m.d) }); }
    catch (x){ self.postMessage({ i: m.i, err: String(x) }); }
    return;
  }
  try { JOBS.push({ i: m.i, d: m.d, sr: m.sr, H: m.hum ? humRun(m.d, m.sr) : null, A: new Analyzer(m.sr), hop: Math.round(m.sr * 0.02), end: 0, fr: [] }); }
  catch (x){ self.postMessage({ i: m.i, err: String(x) }); return; }
  if (!ON) next();
};
function step(){
  var j = JOBS.shift(), n = 0, f;
  if (!j){ ON = false; return; }
  try {
     
    if (j.H){ for (; n < 3; n++){ f = j.H.next(); if (f.done){ j.d = f.value; j.H = null; break; } } if (j.H){ JOBS.push(j); self.postMessage({ i: j.i, k: 0 }); next(); return; } n = 0; }
    if (!j.end) j.end = j.A.N;
    for (; j.end <= j.d.length && n < 4; j.end += j.hop, n++){ f = j.A.frame(j.d.subarray(j.end - j.A.N, j.end)); f.t = j.end / j.sr; j.fr.push(f); }
    if (j.end <= j.d.length){ JOBS.push(j); if (j.fr.length % 32 === 0) self.postMessage({ i: j.i, k: j.fr.length }); }
    else self.postMessage({ i: j.i, fr: j.fr });
  } catch (x){ self.postMessage({ i: j.i, err: String(x) }); }
  next();
}
