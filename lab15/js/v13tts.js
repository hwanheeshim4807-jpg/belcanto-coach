/* 12-13 안내 목소리 — BCTTS.say(text, {sex, level})
   사용자: "안내 목소리가 남자도 여자도 중성처럼 들려. 좋은 TTS로 바꿔 줘."
   - 앱 안의 고정 안내 문장은 Supertonic 3(Supertone, OpenRAIL-M)로 미리 만든 mp3(audio/tts/<목소리>/<번호>.mp3)를 틀어요.
     목소리 4개: mb 남자·초보(M1, 따뜻하고 부드러움) · me 남자·전문가(M2, 단단함) · fb 여자·초보(F2, 밝음) · fe 여자·전문가(F1, 차분함)
   - 표에 없는 문장만 기기 음성 합성(speechSynthesis)으로 대신 읽어요(남자면 남자 이름 목소리, 없으면 pitch 낮춤 — 예전 방식).
   - 재생 시작·끝에 window.BCChar.talk(true/false)를 불러 캐릭터 입을 움직여요.
   - 문장 → 파일: 띄어쓰기·문장부호·따옴표를 뺀 글자를 FNV-1a 32비트로 만든 8자리 16진 번호(만드는 쪽 collect.js와 같은 규칙).
   - 기계 합성 음성이에요(audio/CREDITS.txt). */
(function(){
'use strict';
var BASE = 'audio/tts/';
/* 만든 문장 번호 → 길이(초) [mb, me, fb, fe] — gen.py가 만든 _dur.json에서 옮김 */
var HAS = /*@@HAS@@*/{"03e63f8e":[1.47,1.39,1.16,1.55],"0ca9136c":[1.01,0.95,0.91,1.01],"1446c93f":[1.05,1.04,1.14,1.22],"1535df45":[2.49,2.73,2.33,2.81],"1615e482":[1.86,1.85,1.74,2.01],"168782bf":[1.05,1.07,0.97,1.06],"19a2c4e0":[2.87,3.01,2.66,3.18],"20c611bf":[2.77,3.11,2.61,3.16],"20e67f70":[5.79,6.29,5.41,6.45],"22ea34f4":[1.29,1.44,1.19,1.51],"24eb8c65":[1.22,1.21,1.25,1.36],"2ef96bc0":[1.81,1.94,1.69,2.01],"3333227c":[2.12,2.3,2.1,2.41],"344c257b":[2.25,2.14,2.09,2.17],"48397a04":[1.98,2.34,1.87,2.33],"512439ee":[1.46,1.33,1.36,1.45],"529d05f9":[1.1,0.92,0.97,1.02],"550a9bec":[3.37,3.58,3.05,3.75],"55c332b5":[2.11,2.19,1.79,2.19],"56f3fa9d":[1.53,1.48,1.42,1.65],"5cffe605":[3.07,3.4,2.88,3.49],"5f8070e0":[1.71,1.7,1.6,1.89],"6030b86b":[1.25,1.18,1.14,1.29],"61d9124c":[1.5,1.39,1.39,1.56],"664e75e5":[2.71,2.9,2.65,3.21],"6c6afd09":[1.13,1.26,1,1.2],"7967cae0":[1.88,2.07,1.77,2.14],"7b568e68":[1.99,1.93,1.86,2.19],"7ea43821":[2.17,2.3,1.88,2.32],"8ab48fba":[1.4,1.27,1.21,1.42],"8fa25169":[2.15,2.27,1.97,2.29],"98f85a70":[1.53,1.53,1.44,1.67],"9a4c2188":[1.7,1.7,1.76,1.91],"a0ee3c6d":[4.7,5.27,4.35,5.31],"a2d4cef0":[1.93,1.67,1.75,2.14],"a450449e":[3.11,3.46,2.87,3.55],"a5876781":[2.19,2.36,1.86,2.47],"b0bc42dd":[2.04,2.04,1.69,2.12],"b92709af":[1.08,0.95,1.01,1.09],"ba6459fa":[1.71,1.92,1.73,1.89],"bc9d6f4a":[5.03,5.46,4.68,5.57],"bc9fc7eb":[1.62,1.56,1.53,1.79],"bee6dba9":[0.82,0.87,0.81,0.86],"bf0bd305":[0.9,0.95,0.85,1],"c387782b":[4.45,4.87,4.06,5.16],"c759a9a1":[1.08,1.09,1.11,1.32],"c85708d4":[1.35,1.41,1.3,1.45],"c95833f8":[1.74,1.66,1.51,1.93],"c98986b0":[2.69,2.8,2.41,3.01],"ca973133":[1.76,1.67,1.54,1.71],"ccd95f09":[2,1.9,1.89,2.15],"d019309c":[2.65,2.91,2.56,2.93],"d2a72523":[1.05,1.02,1,1.17],"d3da0753":[3.89,3.99,3.45,4.23],"d683842d":[0.86,0.84,0.8,0.85],"d78e232e":[2.08,2.24,1.99,2.18],"dca47f6b":[1.96,1.92,1.78,2.19],"ddb35ac4":[2.05,2.06,1.98,2.2],"de9c1fba":[1.64,1.57,1.47,1.65],"e2b9fc05":[0.98,0.99,1.03,1.08],"e4b436fc":[1.19,1.15,1.17,1.14],"e4f402b6":[1.74,1.82,1.7,1.77],"ef208b04":[2.52,2.72,2.27,2.94],"ef7528c3":[2.93,3.26,2.82,3.32],"f009b5e1":[2.48,2.66,2.24,2.85],"f20f4c19":[0.73,0.84,0.79,0.81],"f3ab9f3a":[1.28,1.21,1.23,1.2],"f6d9ff00":[1.88,1.75,1.61,1.98],"fe0e6688":[3.78,4.02,3.62,4.37],"4372f109":[8.54,9.24,8.04,9.65],"2179f770":[5.52,5.83,5.11,6.11],"88dc6e09":[7.32,7.69,6.69,7.81],"81e7c562":[3.56,3.77,3.26,3.87],"4961578b":[7.58,8.19,7.45,8.58],"415370f8":[3.33,3.66,3.11,3.83],"9388071f":[6.21,6.79,5.87,6.93],"56c64cf0":[4.59,5.02,4.31,5.1],"b576ff6e":[5.59,6.03,5.18,6.24],"f0877414":[2.43,2.66,2.47,2.83],"e725c1d9":[6.28,6.69,5.81,7.07],"cb619b5c":[6.06,6.53,5.6,6.64],"a2195289":[3.61,3.9,3.26,4.17],"7f28ee9d":[7.16,7.39,6.68,7.81],"8a88d732":[5.14,5.63,4.81,5.76],"f7673f02":[2.97,3.12,2.63,3.25],"c21fe97b":[4.84,5.15,4.27,5.19],"21ebb5bb":[1.45,1.34,1.31,1.59],"b302d659":[6.76,7.3,6.32,7.47],"0f707acd":[3.58,3.94,3.29,4.03],"13bcfc55":[6.04,6.64,5.79,6.85],"a4c48184":[3.55,3.68,3.13,4],"0dbe16ce":[5.43,5.77,5.11,5.91],"ec64d111":[3.32,3.56,3,3.67],"6ed7da45":[4.51,4.67,4.14,4.96],"ee02a31b":[0.93,0.87,0.88,0.9],"ac9a6dda":[2.38,2.49,2.17,2.69],"e6e27348":[7.48,8,6.94,8.06],"091ce2ae":[6.61,7.06,6.22,7.39],"29f7c97f":[6.97,7.53,6.54,7.58],"82deefae":[2.67,2.73,2.41,2.98],"bd44e0d4":[6.32,6.77,5.81,7.09],"e94c72b4":[3.49,3.67,3.14,3.87],"064e0c0d":[8.09,8.58,7.35,8.67],"1c31dba1":[2.08,2.35,1.93,2.54],"2fef553f":[5.74,6.2,5.12,6.44],"646b1e18":[3.48,3.75,3.25,3.88],"a0650bb6":[6.59,7.23,6.3,7.51],"386e1d73":[3.61,3.96,3.32,3.97],"6d9f1dcd":[5.83,6.38,5.5,6.54],"e490c6ae":[3.45,3.83,3.21,3.97],"15a43eb4":[6.82,7.27,6.51,7.47],"5da137bd":[5.01,5.36,4.72,5.72],"d003bcfb":[2.71,3.11,2.74,3.13],"09e4e38d":[5.08,5.5,4.67,5.43],"7d0ff3f9":[5.41,5.69,4.96,6.04],"37bdbb91":[5.57,6.17,5.1,6.35]};
var SLOTS = ['mb', 'me', 'fb', 'fe'];
var MALE_PART = { '테너':1, '바리톤':1, '베이스':1 };
var FEMALE_RE = /female|heami|sunhi|yuna|sora|seoyeon|jimin|yujin|해미|선히|유나|소라|서연|여성|여자|ko-kr-x-ism|ko-kr-x-koa/i;

function norm(s){ return String(s || '').replace(/[\s"“”'‘’.,!?~…·—\-]/g, ''); }
function hash(s){ var x = 0x811c9dc5; for (var i = 0; i < s.length; i++){ x ^= s.charCodeAt(i); x = Math.imul(x, 0x01000193) >>> 0; } return ('0000000' + x.toString(16)).slice(-8); }
function keyOf(text){ return hash(norm(text)); }

function curPart(){ try { if (typeof partVal !== 'undefined' && partVal) return partVal; } catch(e){} try { return localStorage.getItem('bc3_part') || ''; } catch(e2){ return ''; } }
function sexOf(o){
  if (o && (o.sex === 'm' || o.sex === 'f')) return o.sex;
  try { if (window.BCBreathVoice && BCBreathVoice.male) return BCBreathVoice.male() ? 'm' : 'f'; } catch(e){}
  return MALE_PART[curPart()] ? 'm' : 'f';
}
function levelOf(o){
  if (o && o.level) return o.level === 'expert' || o.level === 'e' ? 'e' : 'b';
  try { if (typeof level !== 'undefined' && level === 'expert') return 'e'; } catch(e){}
  return 'b';
}
function slotOf(o){ return sexOf(o) + levelOf(o); }
function urlOf(text, o){ var k = keyOf(text); return HAS[k] ? BASE + slotOf(o) + '/' + k + '.mp3' : null; }

/* ---------- 상태 ---------- */
var ST = { tok:0, src:null, el:null, utt:null, timer:0, talking:false, last:null, raw:{}, buf:{} };
var LOG = [];
function log(o){ o.ms = Math.round(performance.now()); LOG.push(o); if (LOG.length > 100) LOG.shift(); }
function talk(on){ if (ST.talking === on) return; ST.talking = on; try { if (window.BCChar && BCChar.talk) BCChar.talk(on); } catch(e){} }
function ctx(){ try { return typeof window.ensureCtx === 'function' ? window.ensureCtx() : null; } catch(e){ return null; } }

function fetchRaw(url){
  if (!ST.raw[url]) ST.raw[url] = fetch(url).then(function(r){ return r.ok ? r.arrayBuffer() : null; }).catch(function(){ return null; });
  return ST.raw[url];
}
function decode(url, c){
  if (ST.buf[url]) return Promise.resolve(ST.buf[url]);
  return fetchRaw(url).then(function(a){
    if (!a) return null;
    return new Promise(function(res){
      try { var p = c.decodeAudioData(a.slice(0), function(b){ res(b); }, function(){ res(null); }); if (p && p.catch) p.catch(function(){ res(null); }); } catch(e){ res(null); }
    });
  }).then(function(b){ if (b) ST.buf[url] = b; return b; });
}

function stop(){
  ST.tok++;
  clearTimeout(ST.timer);
  if (ST.src){ var s = ST.src; ST.src = null; try { s.onended = null; s.stop(); } catch(e){} }
  if (ST.el){ try { ST.el.onended = ST.el.onerror = null; ST.el.pause(); } catch(e2){} }
  if (ST.utt){ ST.utt = null; try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch(e3){} }
  talk(false);
}

/* ---------- 기기 음성 합성(표에 없는 문장) ---------- */
function koVoices(){ try { return window.speechSynthesis ? speechSynthesis.getVoices().filter(function(v){ return /^ko/i.test(v.lang || ''); }) : []; } catch(e){ return []; } }
function pickFemale(){
  var vs = koVoices(), fm = vs.filter(function(v){ return FEMALE_RE.test(v.name + ' ' + v.voiceURI); });
  fm.sort(function(a, b){ return (/natural|online/i.test(b.name) ? 1 : 0) - (/natural|online/i.test(a.name) ? 1 : 0); });
  return fm[0] || vs[0] || null;
}
function sayDevice(text, o, tok, fin){
  /* 1차 리뷰 B8: 기기 목소리(speechSynthesis)로 대신 읽지 않음 — 파일이 없으면 소리 없이 자막만 */
  if (!window.BC_TTS_DEVICE){ setTimeout(function(){ fin('none'); }, Math.min(4000, 600 + String(text || '').length * 90)); return false; }
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance){ setTimeout(function(){ fin('none'); }, 200); return false; }
  try {
    var u = new SpeechSynthesisUtterance(String(text).replace(/["“”]/g, '')), male = sexOf(o) === 'm';
    u.lang = 'ko-KR'; u.rate = 1.0; u.pitch = 1.0;
    if (male && window.BCBreathVoice && BCBreathVoice.pick){ var pk = BCBreathVoice.pick(); if (pk && pk.v) u.voice = pk.v; u.pitch = pk && pk.male ? 1.0 : 0.55; }
    else { var fv = pickFemale(); if (fv) u.voice = fv; }
    ST.last.voice = (u.voice ? u.voice.name : '(기본 한국어)') + ' · pitch ' + u.pitch;
    u.onstart = function(){ if (tok === ST.tok) talk(true); };
    u.onend = function(){ fin('end'); };
    u.onerror = function(ev){ fin('err:' + (ev && ev.error)); };
    ST.utt = u;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
    /* 끝 신호를 안 주는 기기 대비 */
    ST.timer = setTimeout(function(){ fin('timeout'); }, 1400 + String(text).length * 210);
    return true;
  } catch(e){ fin('fail'); return false; }
}

/* ---------- 파일 재생 ---------- */
function playFile(url, o, tok, fin, fallback){
  var c = ctx();
  try { if (c && c.state === 'suspended') c.resume(); } catch(e){}
  if (c){
    decode(url, c).then(function(b){
      if (tok !== ST.tok) return;
      if (!b){ fallback('decode'); return; }
      try {
        var s = c.createBufferSource(), g = c.createGain();
        g.gain.value = o && o.gain != null ? o.gain : 1;
        s.buffer = b; s.connect(g); g.connect(c.destination);
        s.onended = function(){ if (ST.src === s) ST.src = null; fin('end'); };
        ST.src = s; s.start();
        ST.last.dur = +b.duration.toFixed(2);
        talk(true);
        /* 소리 장치가 멈춰 있으면(손대기 전) 끝 신호가 안 오므로 길이+여유 뒤 넘어감 */
        ST.timer = setTimeout(function(){ fin(c.state === 'running' ? 'timeout' : 'blocked'); }, b.duration * 1000 + 1500);
      } catch(e){ fallback('start'); }
    });
    return;
  }
  /* 소리 장치가 없으면 audio 요소로 */
  try {
    var el = ST.el || (ST.el = new Audio());
    el.src = url; el.onended = function(){ fin('end'); }; el.onerror = function(){ fallback('el'); };
    var p = el.play(); talk(true);
    if (p && p.catch) p.catch(function(){ fallback('play'); });
  } catch(e){ fallback('el2'); }
}

/* text: 읽을 문장 / o: {sex:'m'|'f', level:'beginner'|'expert', onend(why), gain}
   돌려줌: {via:'file'|'device', file, slot} */
function say(text, o){
  o = o || {};
  stop();
  var tok = ST.tok, done = false, url = urlOf(text, o), slot = slotOf(o);
  ST.last = { text:String(text || ''), slot:slot, via:url ? 'file' : 'device', file:url || '' };
  log({ k:'say', s:ST.last.text, slot:slot, file:url || '' });
  function fin(why){
    if (done) return; done = true;
    if (tok === ST.tok){ clearTimeout(ST.timer); ST.src = null; ST.utt = null; talk(false); }
    log({ k:'end', why:why });
    if (tok === ST.tok && typeof o.onend === 'function') try { o.onend(why); } catch(e){ if (window.console) console.warn(e); }
  }
  function fallback(why){
    if (done || tok !== ST.tok) return;
    log({ k:'fallback', why:why });
    ST.last.via = 'device'; ST.last.fail = why;
    sayDevice(text, o, tok, fin);
  }
  if (!text){ setTimeout(function(){ fin('none'); }, 0); return ST.last; }
  if (url) playFile(url, o, tok, fin, fallback);
  else sayDevice(text, o, tok, fin);
  return ST.last;
}

/* 미리 받기: 목록(없으면 지금 목소리의 전부) — 받아 두면 sw.js가 오프라인용으로도 저장 */
function prefetch(list, o){
  var slot = slotOf(o), keys = list ? list.map(keyOf) : Object.keys(HAS);
  keys.forEach(function(k){ if (HAS[k]) fetchRaw(BASE + slot + '/' + k + '.mp3'); });
}

document.addEventListener('visibilitychange', function(){ if (document.hidden) stop(); });
try { if (window.SoundGuard && SoundGuard.register) SoundGuard.register(function(){ stop(); }); } catch(e){}
/* 첫 화면이 뜬 뒤 쉬는 때에 지금 목소리 파일을 받아 둠(1목소리 약 0.4MB) */
setTimeout(function(){ var f = function(){ try { prefetch(null, {}); } catch(e){} }; if (window.requestIdleCallback) requestIdleCallback(f, { timeout:8000 }); else f(); }, 4000);

window.BCTTS = {
  say:say, stop:stop, prefetch:prefetch,
  has:function(text){ return !!HAS[keyOf(text)]; },
  url:urlOf, key:keyOf, slot:slotOf,
  speaking:function(){ return ST.talking; },
  last:function(){ return ST.last; },
  log:LOG,
  voices:{ mb:'Supertonic3 M1', me:'Supertonic3 M2', fb:'Supertonic3 F2', fe:'Supertonic3 F1' }
};
})();
