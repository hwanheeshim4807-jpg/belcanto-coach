/* 12-13 안내 목소리 — BCTTS.say(text, {sex, level})
   사용자: "안내 목소리가 남자도 여자도 중성처럼 들려. 좋은 TTS로 바꿔 줘."
   - 앱 안의 고정 안내 문장은 Supertonic 3(Supertone, OpenRAIL-M)로 미리 만든 mp3(audio/tts/<목소리>/<번호>.mp3)를 틀어요.
     목소리 4개: mb 남자·초보(M5, 따뜻하고 부드러움) · me 남자·전문가(M3, 단단함) · fb 여자·초보(F2, 밝음) · fe 여자·전문가(F1, 차분함)
   - 표에 없는 문장만 기기 음성 합성(speechSynthesis)으로 대신 읽어요(남자면 남자 이름 목소리, 없으면 pitch 낮춤 — 예전 방식).
   - 재생 시작·끝에 window.BCChar.talk(true/false)를 불러 캐릭터 입을 움직여요.
   - 문장 → 파일: 띄어쓰기·문장부호·따옴표를 뺀 글자를 FNV-1a 32비트로 만든 8자리 16진 번호(만드는 쪽 collect.js와 같은 규칙).
   - 기계 합성 음성이에요(audio/CREDITS.txt). */
(function(){
'use strict';
var BASE = 'audio/tts/';
/* 만든 문장 번호 → 길이(초) [mb, me, fb, fe] — gen.py가 만든 _dur.json에서 옮김 */
var HAS = /*@@HAS@@*/{"03e63f8e":[1.54,1.36,1.32,1.49],"0ca9136c":[1.08,0.96,0.97,0.97],"1446c93f":[1.17,1.12,1.04,1.26],"1535df45":[2.5,2.72,2.24,2.85],"1615e482":[1.71,1.83,1.76,1.92],"168782bf":[1.05,1,0.95,1.13],"19a2c4e0":[2.96,3.09,2.68,3.14],"20c611bf":[2.87,2.96,2.51,3.19],"20e67f70":[5.78,6.19,5.33,6.4],"22ea34f4":[1.43,1.35,1.37,1.6],"24eb8c65":[1.24,1.24,1.13,1.36],"2ef96bc0":[1.92,1.94,1.69,1.89],"3333227c":[2.14,2.24,1.97,2.39],"344c257b":[2.04,2.08,2.14,2.19],"48397a04":[2.11,2.22,1.87,2.47],"512439ee":[1.47,1.38,1.28,1.51],"529d05f9":[1.05,1.07,0.93,0.88],"550a9bec":[3.44,3.6,3.29,3.75],"55c332b5":[2.09,1.9,1.92,2.13],"56f3fa9d":[1.52,1.48,1.38,1.72],"5cffe605":[3.13,3.46,2.82,3.48],"5f8070e0":[1.78,1.79,1.54,1.78],"6030b86b":[1.2,1.26,1.12,1.36],"61d9124c":[1.46,1.5,1.31,1.57],"664e75e5":[2.69,2.93,2.58,3.16],"6c6afd09":[1.12,1.22,1.12,1.32],"7967cae0":[1.99,2.03,1.82,2.29],"7b568e68":[1.95,2.02,2.03,2.07],"7ea43821":[2.16,2.13,2.02,2.42],"8ab48fba":[1.4,1.31,1.31,1.48],"8fa25169":[2.14,2.17,1.92,2.37],"98f85a70":[1.59,1.64,1.52,1.66],"9a4c2188":[1.84,1.65,1.78,1.95],"a0ee3c6d":[4.72,5,4.47,5.29],"a2d4cef0":[1.79,1.85,1.67,2.01],"a450449e":[3.16,3.44,3.01,3.55],"a5876781":[2.15,2.29,1.96,2.27],"b0bc42dd":[1.9,1.97,1.64,2.08],"b92709af":[1,1.1,1.03,1.12],"ba6459fa":[1.93,1.79,1.75,2.01],"bc9d6f4a":[5.04,5.41,4.72,5.93],"bc9fc7eb":[1.57,1.63,1.55,1.74],"bee6dba9":[0.89,0.84,0.73,0.93],"bf0bd305":[0.96,0.85,0.83,0.94],"c387782b":[4.58,4.9,4.15,5.1],"c85708d4":[1.29,1.44,1.26,1.46],"c95833f8":[1.63,1.74,1.52,1.84],"c98986b0":[2.69,3.06,2.41,3.05],"ca973133":[1.59,1.48,1.59,1.72],"ccd95f09":[1.75,2.03,1.8,2.15],"d019309c":[2.74,2.8,2.54,3.08],"d3da0753":[3.82,3.95,3.53,4.26],"d683842d":[0.89,0.74,0.78,0.84],"d78e232e":[2.11,2.09,1.96,2.33],"dca47f6b":[1.99,1.9,1.78,2.12],"ddb35ac4":[1.89,2.03,1.79,2.28],"de9c1fba":[1.57,1.56,1.43,1.67],"e2b9fc05":[1.03,1.07,0.93,1.1],"e4b436fc":[1.15,1.15,1.13,1.25],"e4f402b6":[1.67,1.65,1.53,1.87],"ef208b04":[2.62,2.76,2.35,2.8],"ef7528c3":[2.86,3.25,2.91,3.33],"f009b5e1":[2.55,2.8,2.19,2.8],"f20f4c19":[0.73,0.73,0.73,0.81],"f3ab9f3a":[1.22,1.29,1.16,1.22],"f6d9ff00":[1.77,1.69,1.81,1.81],"fe0e6688":[3.79,4.01,3.4,4.35]};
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
