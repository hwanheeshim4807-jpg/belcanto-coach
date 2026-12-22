/* =====================================================================
   v13replay.js — 내 녹음 다시 듣기 소리 키우기 (13차 시험판 bc-13-app, 사용자 피드백 12-13 "다시 들을 때 너무 작게 들려")
   - 녹음 재생은 모두 BCTake._play(v3more.js) 한 곳을 지남(부르면서 확인하기 다시 듣기·구간 누르기·꾹 반복·묶음 듣기·전체 듣기).
     그 함수만 감싸서: 소리 → 정규화 Gain → 리미터(DynamicsCompressor) → 원래 출력(S.master).
   - 정규화: 녹음마다 한 번 잼(소리 있는 부분의 RMS, 피크). 체감 크기 RMS -16 dBFS가 되게 올리되 최대 +24 dB,
     원래 큰 녹음(이미 -16 dBFS 이상)은 그대로(줄이지 않음). 피크는 리미터가 -1 dBFS 근처에서 막아 찢어지지 않음.
   - 녹음(마이크 입력·저장·잠금)은 건드리지 않음. window.BCReplay.gainFor(take) / .measure(take)로 값 확인. var/function만.
   ===================================================================== */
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
    /* 50ms 창마다 RMS → -50 dBFS 넘는 창(소리 있는 곳)만 평균 */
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
