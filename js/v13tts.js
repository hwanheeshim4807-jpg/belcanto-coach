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
var HAS = /*@@HAS@@*/{"03e63f8e":[1.39,1.59,1.19,1.37],"1535df45":[2.58,2.62,2.38,2.84],"1615e482":[1.81,1.87,1.77,2.27],"168782bf":[1.02,1.01,1.03,1.04],"22ea34f4":[1.46,1.45,1.15,1.46],"24eb8c65":[1.15,1.21,1.12,1.42],"2ef96bc0":[1.75,1.99,1.66,2.02],"3333227c":[2.02,2.29,1.96,2.32],"344c257b":[2.14,2.18,1.86,2.17],"512439ee":[1.44,1.41,1.27,1.38],"55c332b5":[1.99,2.11,1.78,2.23],"5f8070e0":[1.64,1.71,1.56,1.8],"664e75e5":[2.78,2.95,2.61,3.1],"7967cae0":[2,1.99,1.8,2.1],"7b568e68":[1.9,2.01,1.93,2.1],"7ea43821":[2.45,2.19,2,2.28],"8fa25169":[2.28,2.26,1.97,2.37],"9a4c2188":[1.73,1.76,1.54,1.9],"a2d4cef0":[1.82,2.17,1.65,2.12],"a450449e":[3.25,3.52,2.87,3.52],"a5876781":[2.04,2.36,1.94,2.39],"b0bc42dd":[2.2,2.13,1.72,2.08],"ba6459fa":[1.71,1.88,1.79,2.11],"bc9fc7eb":[1.55,1.53,1.54,1.79],"c98986b0":[2.52,2.8,2.34,3.07],"ccd95f09":[2.12,1.97,1.87,2.12],"d3da0753":[3.75,4.01,3.4,4.15],"d78e232e":[2.07,2.07,1.83,2.27],"dca47f6b":[1.9,1.93,1.64,2.01],"ddb35ac4":[2.04,2.06,1.73,2.29],"de9c1fba":[1.5,1.62,1.52,1.61],"e4f402b6":[1.74,1.71,1.64,1.87],"ef208b04":[2.44,2.87,2.45,2.86],"f009b5e1":[2.52,2.72,2.31,2.79],"f20f4c19":[0.87,0.81,0.61,0.83],"f3ab9f3a":[1.2,1.2,1.16,1.33]};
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
  voices:{ mb:'Supertonic3 M5', me:'Supertonic3 M3', fb:'Supertonic3 F2', fe:'Supertonic3 F1' }
};
})();
