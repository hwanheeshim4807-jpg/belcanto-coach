/* 12-13 안내 목소리 — BCTTS.say(text, {sex, level})
   사용자: "안내 목소리가 남자도 여자도 중성처럼 들려. 좋은 TTS로 바꿔 줘."
   - 앱 안의 고정 안내 문장은 미리 만든 mp3(audio/tts/<목소리>/<번호>.mp3)를 틀어요.
     bc-65(사용자 12-22): 설명에 맞춘 목소리로 바꿈 — Qwen3-TTS(Apache-2.0)로 설계한 합성 목소리 2개: mq 남(낮고 차분) · fq 여(맑고 차분). 실존 인물 아님.
   - 표에 없는 문장만 기기 음성 합성(speechSynthesis)으로 대신 읽어요(남자면 남자 이름 목소리, 없으면 pitch 낮춤 — 예전 방식).
   - 재생 시작·끝에 window.BCChar.talk(true/false)를 불러 캐릭터 입을 움직여요.
   - 문장 → 파일: 띄어쓰기·문장부호·따옴표를 뺀 글자를 FNV-1a 32비트로 만든 8자리 16진 번호(만드는 쪽 collect.js와 같은 규칙).
   - 기계 합성 음성이에요(audio/CREDITS.txt). */
(function(){
'use strict';
var BASE = 'audio/tts/';
/* 만든 문장 번호 → 길이(초) [mq, fq] */
var HAS = /*@@HAS@@*/{"03e63f8e":[2.34,1.85],"064e0c0d":[8.73,8.66],"091ce2ae":[7.0,7.31],"09e4e38d":[5.28,5.62],"0ca9136c":[0.97,1.29],"0dbe16ce":[6.39,5.62],"0f707acd":[4.65,4.65],"13bcfc55":[7.05,6.83],"1446c93f":[1.72,1.64],"1535df45":[3.64,3.28],"15a43eb4":[8.99,7.85],"1615e482":[2.85,2.08],"168782bf":[1.06,1.15],"19a2c4e0":[3.94,3.69],"1c31dba1":[3.21,2.43],"20c611bf":[3.37,3.05],"20e67f70":[6.25,7.31],"2179f770":[6.89,6.26],"21ebb5bb":[1.82,1.88],"22ea34f4":[1.71,1.62],"24eb8c65":[1.54,1.39],"29f7c97f":[8.57,7.42],"2ef96bc0":[2.72,2.28],"2fef553f":[6.5,6.37],"3333227c":[2.95,2.44],"344c257b":[2.9,2.62],"37bdbb91":[6.34,6.25],"386e1d73":[4.32,4.16],"415370f8":[4.32,3.85],"4372f109":[9.2,8.34],"48397a04":[2.74,3.13],"4961578b":[8.1,7.69],"512439ee":[1.78,1.71],"529d05f9":[1.54,1.25],"550a9bec":[4.6,3.98],"55c332b5":[2.56,2.41],"56c64cf0":[6.09,5.28],"56f3fa9d":[2.21,1.73],"5cffe605":[3.4,3.49],"5da137bd":[6.1,5.58],"5f8070e0":[2.84,2.1],"6030b86b":[1.75,1.66],"61d9124c":[1.91,2.41],"646b1e18":[3.46,3.98],"664e75e5":[3.52,3.29],"6c6afd09":[1.4,1.43],"6d9f1dcd":[7.3,6.85],"6ed7da45":[5.2,5.37],"7967cae0":[2.61,2.41],"7b568e68":[2.9,2.65],"7d0ff3f9":[6.08,6.01],"7ea43821":[2.76,2.82],"7f28ee9d":[6.58,7.21],"81e7c562":[3.94,3.94],"82deefae":[3.62,3.05],"88dc6e09":[7.37,8.69],"8a88d732":[5.94,5.48],"8ab48fba":[1.77,1.55],"8fa25169":[3.13,2.81],"9388071f":[6.37,6.0],"98f85a70":[2.12,1.89],"9a4c2188":[2.74,2.13],"a0650bb6":[7.28,7.36],"a0ee3c6d":[6.14,5.35],"a2195289":[5.51,4.93],"a2d4cef0":[2.32,2.75],"a450449e":[3.55,3.36],"a4c48184":[5.27,3.98],"a5876781":[3.12,2.65],"ac9a6dda":[2.9,3.17],"b0bc42dd":[2.73,2.65],"b302d659":[7.94,7.29],"b576ff6e":[6.74,5.52],"b92709af":[1.1,1.2],"ba6459fa":[2.91,2.29],"bc9d6f4a":[5.72,5.58],"bc9fc7eb":[2.63,2.28],"bd44e0d4":[7.41,7.86],"bee6dba9":[1.16,0.96],"bf0bd305":[1.07,1.1],"c21fe97b":[5.61,5.85],"c387782b":[5.29,4.6],"c759a9a1":[2.25,1.41],"c85708d4":[2.41,1.69],"c95833f8":[2.55,2.73],"c98986b0":[3.44,3.13],"ca973133":[2.1,2.11],"cb619b5c":[6.48,6.21],"ccd95f09":[2.52,2.67],"d003bcfb":[3.51,3.85],"d019309c":[3.86,3.93],"d2a72523":[1.45,1.34],"d3da0753":[5.3,4.32],"d683842d":[0.75,0.69],"d78e232e":[3.3,2.65],"dca47f6b":[2.5,2.41],"ddb35ac4":[3.3,2.66],"de9c1fba":[2.36,1.85],"e2b9fc05":[1.38,1.24],"e490c6ae":[4.32,4.25],"e4b436fc":[1.56,1.36],"e4f402b6":[2.39,2.1],"e6e27348":[7.88,6.59],"e725c1d9":[7.1,6.91],"e94c72b4":[4.32,3.49],"ec64d111":[4.4,4.13],"ee02a31b":[1.03,1.07],"ef208b04":[3.08,2.91],"ef7528c3":[3.52,3.29],"f009b5e1":[3.46,3.11],"f0877414":[3.73,2.93],"f20f4c19":[0.88,0.99],"f3ab9f3a":[1.34,1.41],"f6d9ff00":[2.99,1.99],"f7673f02":[4.08,3.02],"fe0e6688":[4.68,4.4]};
var SLOTS = ['mq', 'fq'];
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
function slotOf(o){ return sexOf(o) + 'q'; }/* bc-65: 남·여 하나씩(초보·전문가 같은 목소리) */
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
  voices:{ mq:'Qwen3-TTS 설계 남(설명용)', fq:'Qwen3-TTS 설계 여(설명용)' }
};
})();
