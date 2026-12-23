/* bc-67 소리 분석 일꾼(Worker) — 화면을 멈추지 않고 녹음을 0.02초 간격으로 분석.
   계산은 화면 쪽과 같은 js/engine.js의 Analyzer를 그대로 불러 씀(값이 같아야 함). 부르는 곳: js/v3wire.js BCAn
   받음 {i:번호표, d:Float32Array, sr}  →  돌려줌 {i, fr:[조각…]} · 하는 중 {i, k:조각 수} · 실패 {i, err}
   live가 있으면 한 조각(4096 표본)만 바로 재서 {i, fr:조각}. live 이름이 같은 동안 Analyzer 하나로 앞 음을 이어 봄
   긴 녹음은 4조각씩 끊어 재고, 그 사이에 live와 다른 요청을 번갈아 함 */
self.window = self;
if (!self.localStorage) self.localStorage = { getItem: function(){ return null; }, setItem: function(){}, removeItem: function(){} };
importScripts('engine.js' + (self.location.search || ''));
var JOBS = [], ON = false, LV = { key: null, A: null }, CH = new MessageChannel();
CH.port1.onmessage = step;
function next(){ if (JOBS.length){ ON = true; CH.port2.postMessage(0); } else ON = false; }
self.onmessage = function(e){
  var m = e.data;
  if (m.live){
    try { if (LV.key !== m.live){ LV.key = m.live; LV.A = new Analyzer(m.sr); } self.postMessage({ i: m.i, fr: LV.A.frame(m.d) }); }
    catch (x){ self.postMessage({ i: m.i, err: String(x) }); }
    return;
  }
  try { JOBS.push({ i: m.i, d: m.d, sr: m.sr, A: new Analyzer(m.sr), hop: Math.round(m.sr * 0.02), end: 0, fr: [] }); }
  catch (x){ self.postMessage({ i: m.i, err: String(x) }); return; }
  if (!ON) next();
};
function step(){
  var j = JOBS.shift(), n = 0, f;
  if (!j){ ON = false; return; }
  try {
    if (!j.end) j.end = j.A.N;
    for (; j.end <= j.d.length && n < 4; j.end += j.hop, n++){ f = j.A.frame(j.d.subarray(j.end - j.A.N, j.end)); f.t = j.end / j.sr; j.fr.push(f); }
    if (j.end <= j.d.length){ JOBS.push(j); if (j.fr.length % 32 === 0) self.postMessage({ i: j.i, k: j.fr.length }); }
    else self.postMessage({ i: j.i, fr: j.fr });
  } catch (x){ self.postMessage({ i: j.i, err: String(x) }); }
  next();
}
