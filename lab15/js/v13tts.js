/* 12-13 안내 목소리 — BCTTS.say(text, {sex, level})
   사용자: "안내 목소리가 남자도 여자도 중성처럼 들려. 좋은 TTS로 바꿔 줘."
   - 앱 안의 고정 안내 문장은 미리 만든 mp3(audio/tts/<목소리>/<번호>.mp3)를 틀어요.
     bc-65(사용자 12-22): 설명에 맞춘 목소리로 바꿈 — Qwen3-TTS(Apache-2.0)로 설계한 합성 목소리 2개: mq 남(밝은 중저음) · fq 여(밝고 맑음) — 12-22 "차분한 건 딱딱하다"로 밝은 목소리로 다시 바꿈. 실존 인물 아님.
   - 표에 없는 문장만 기기 음성 합성(speechSynthesis)으로 대신 읽어요(남자면 남자 이름 목소리, 없으면 pitch 낮춤 — 예전 방식).
   - 재생 시작·끝에 window.BCChar.talk(true/false)를 불러 캐릭터 입을 움직여요.
   - 문장 → 파일: 띄어쓰기·문장부호·따옴표를 뺀 글자를 FNV-1a 32비트로 만든 8자리 16진 번호(만드는 쪽 collect.js와 같은 규칙).
   - 기계 합성 음성이에요(audio/CREDITS.txt). */
(function(){
'use strict';
var BASE = 'audio/tts/';
var VER = '?v=2';/* bc-67: 목소리 파일을 다시 만들면 숫자를 올림(안 올리면 휴대폰에 남은 옛 목소리가 나올 수 있음) */
/* 만든 문장 번호 → 길이(초) [mq, fq] */
var HAS = /*@@HAS@@*/{"03e63f8e":[1.78,2.1],"064e0c0d":[7.59,7.97],"091ce2ae":[6.59,6.62],"09e4e38d":[4.92,5.4],"0b2aff94":[6.04,6.72],"0ca9136c":[1.05,1.37],"0dbe16ce":[5.81,5.46],"0f707acd":[3.39,3.98],"13bcfc55":[5.52,7.02],"1446c93f":[1.51,1.64],"1535df45":[3.32,2.97],"15a43eb4":[7.53,8.7],"1615e482":[1.97,2.26],"168782bf":[1.08,1.28],"19a2c4e0":[3.45,3.48],"1c31dba1":[2.19,2.86],"20c611bf":[2.89,3.16],"20e67f70":[5.25,5.72],"2179f770":[5.15,5.46],"21ebb5bb":[1.75,1.82],"22ea34f4":[1.75,2.85],"24eb8c65":[1.42,1.77],"29f7c97f":[6.77,7.17],"2ef96bc0":[1.93,2.17],"2f4e73cb":[8.83,8.6],"2fef553f":[4.68,6.7],"3333227c":[2.43,2.38],"344c257b":[2.4,2.63],"37bdbb91":[6.74,6.28],"386e1d73":[3.75,4.34],"415370f8":[4.1,3.41],"43701ae2":[2.36,3.22],"4372f109":[7.37,8.07],"48397a04":[3.5,3.8],"4961578b":[6.87,7.27],"4e845a3f":[2.49,2.13],"512439ee":[1.21,1.77],"529d05f9":[1.16,1.39],"550a9bec":[3.6,4.06],"55c332b5":[2.18,2.13],"56c64cf0":[4.14,4.7],"56f3fa9d":[1.59,2.2],"5cffe605":[3.41,3.73],"5da137bd":[4.84,5.58],"5f8070e0":[2.08,1.98],"6030b86b":[1.24,2.08],"61d9124c":[2.14,2.04],"646b1e18":[3.36,5.0],"664e75e5":[2.75,3.27],"6c6afd09":[1.18,1.48],"6d9f1dcd":[6.26,6.1],"6ed7da45":[4.36,5.5],"7967cae0":[2.0,2.3],"7b568e68":[2.39,2.29],"7d0ff3f9":[5.22,6.29],"7ea43821":[3.09,2.68],"7f28ee9d":[6.71,7.0],"81e7c562":[3.53,4.01],"82deefae":[2.75,2.94],"88dc6e09":[6.09,6.84],"8a88d732":[5.25,5.63],"8ab48fba":[1.65,2.05],"8fa25169":[2.41,2.3],"9388071f":[5.91,6.59],"98f85a70":[1.92,2.13],"9a4c2188":[2.08,2.11],"a0650bb6":[5.86,7.06],"a0ee3c6d":[4.49,5.22],"a2195289":[4.19,4.17],"a2d4cef0":[2.34,2.18],"a450449e":[2.9,3.86],"a4c48184":[4.42,3.64],"a5876781":[2.63,2.61],"ac9a6dda":[2.89,3.11],"b0bc42dd":[2.63,2.45],"b302d659":[6.29,6.7],"b576ff6e":[5.51,5.74],"b92709af":[0.97,1.41],"ba6459fa":[2.68,2.01],"bc9d6f4a":[4.91,5.79],"bc9fc7eb":[1.87,1.81],"bd44e0d4":[6.78,6.45],"bee6dba9":[0.91,0.97],"bf0bd305":[1.01,1.24],"c21fe97b":[4.86,4.94],"c387782b":[4.04,5.08],"c759a9a1":[1.31,1.48],"c85708d4":[1.71,1.79],"c95833f8":[2.43,2.79],"c98986b0":[2.87,3.2],"ca973133":[1.71,2.36],"cb619b5c":[5.16,6.61],"ccd95f09":[2.15,2.77],"d003bcfb":[2.98,3.48],"d019309c":[3.6,3.93],"d2a72523":[1.0,1.06],"d3da0753":[4.04,3.79],"d683842d":[0.69,0.82],"d78e232e":[2.37,2.7],"dca47f6b":[2.38,2.06],"ddb35ac4":[2.04,2.67],"de9c1fba":[2.13,2.34],"e2b9fc05":[1.03,1.06],"e490c6ae":[3.8,3.53],"e4b436fc":[1.65,1.47],"e4f402b6":[1.85,2.46],"e6e27348":[6.16,7.39],"e725c1d9":[6.22,6.91],"e94c72b4":[3.73,4.12],"ec64d111":[3.69,3.64],"ee02a31b":[0.97,1.23],"ef208b04":[2.91,2.91],"ef7528c3":[2.84,3.38],"f009b5e1":[2.32,2.71],"f0877414":[2.82,3.35],"f20f4c19":[0.73,0.98],"f3ab9f3a":[1.37,1.73],"f6d9ff00":[2.41,2.9],"f7673f02":[2.94,3.09],"fb2cf970":[2.04,2.87],"fe0e6688":[3.29,4.76]};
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
function fileOf(slot, k){ return BASE + slot + '/' + k + '.mp3' + VER; }
function urlOf(text, o){ var k = keyOf(text); return HAS[k] ? fileOf(slotOf(o), k) : null; }

/* ---------- 상태 ---------- */
var ST = { tok:0, src:null, el:null, utt:null, timer:0, talking:false, last:null, raw:{}, buf:{} };
var LOG = [];
function log(o){ o.ms = Math.round(performance.now()); LOG.push(o); if (LOG.length > 100) LOG.shift(); }
function talk(on){ if (ST.talking === on) return; ST.talking = on; try { if (window.BCChar && BCChar.talk) BCChar.talk(on); } catch(e){} }
function ctx(){ try { return typeof window.ensureCtx === 'function' ? window.ensureCtx() : null; } catch(e){ return null; } }

function fetchRaw(url, low){
  if (!ST.raw[url]){
    /* bc-68: 답이 끝내 안 오면 10초(미리 받기 40초) 뒤 그만 기다림 → 기기 음성으로 넘어감 */
    var ac = typeof AbortController === 'function' ? new AbortController() : null, tm = ac ? setTimeout(function(){ ac.abort(); }, low ? 40000 : 10000) : 0;
    var p = ST.raw[url] = fetch(url, { priority:low ? 'low' : 'high', signal:ac ? ac.signal : undefined }).then(function(r){ return r.ok ? r.arrayBuffer() : null; }).catch(function(){ return null; });
    p.then(function(){ clearTimeout(tm); });
    /* bc-67: 못 받은 것은 기억하지 않음 → 인터넷이 돌아오면 다시 받음 */
    p.then(function(a){ if (!a && ST.raw[url] === p) delete ST.raw[url]; });
  }
  return ST.raw[url];
}
function decode(url, c){
  if (ST.buf[url]) return Promise.resolve(ST.buf[url]);
  return fetchRaw(url).then(function(a){
    if (!a) return null;
    return new Promise(function(res){
      try { var p = c.decodeAudioData(a.slice(0), function(b){ res(b); }, function(){ res(null); }); if (p && p.catch) p.catch(function(){ res(null); }); } catch(e){ res(null); }
    });
  }).then(function(b){ if (b) ST.buf[url] = b; else delete ST.raw[url];/* 풀지 못한 것도 다음에 다시 받음 */ return b; });
}

function cutSrc(){ if (ST.src){ var s = ST.src; ST.src = null; try { s.onended = null; s.stop(); } catch(e){} } }
function stop(){
  ST.tok++;
  clearTimeout(ST.timer);
  cutSrc();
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
        ST.src = s; var c0 = c.currentTime; s.start();
        ST.last.dur = +b.duration.toFixed(2);
        talk(true);
        /* 소리 장치가 멈춰 있으면(손대기 전) 끝 신호가 안 오므로 길이+여유 뒤 넘어감 */
        ST.timer = setTimeout(function late(){
          /* bc-67: 소리 장치가 늦게 깨어났으면 아직 나오는 중 — 소리 장치 시각으로 남은 만큼 한 번만 더 기다림(말을 자르지 않게) */
          var left = c.state === 'running' ? b.duration - (c.currentTime - c0) : 0;
          if (left > 0 && !late.more){ late.more = true; ST.timer = setTimeout(late, left * 1000 + 500); return; }
          fin(c.state === 'running' ? 'timeout' : 'blocked');
        }, b.duration * 1000 + 1500);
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

/* bc-67: 화면이 가려진 동안 불린 말 — 소리는 내지 않고, 화면이 다시 보이면 '소리 없이 끝남'(onend 'none')을 알림.
   기다리던 흐름은 돌아왔을 때 다음으로 넘어가고, 가려진 동안에는 다음 소리로 넘어가지 않음. stop()이나 새 say()가 오면 없던 일이 됨 */
function sayHidden(tok, fin){
  ST.last.hidden = true;
  (function wait(){ if (tok !== ST.tok) return; if (!document.hidden){ fin('none'); return; } ST.timer = setTimeout(wait, 300); })();
}

/* text: 읽을 문장 / o: {sex:'m'|'f', level:'beginner'|'expert', onend(why), gain}
   돌려줌: {via:'file'|'device', file, slot} */
/* bc-67 2차: 숨 세는 문장(js/v3breath.js SAYTXT)은 파트만 보고 성별을 넘김 → 남·여 공통 기준(BCChar.sex)으로 맞춤 */
function breathSex(text, o){
  try { var T = window.BCBreathVoice && BCBreathVoice.text; if (o.sex && T && window.BCChar && BCChar.sex) for (var k in T) if (T[k] === text) return { sex:BCChar.sex(), level:o.level, onend:o.onend, gain:o.gain }; } catch(e){}
  return o;
}
function say(text, o){
  o = breathSex(text, o || {});
  stop();
  var tok = ST.tok, done = false, url = urlOf(text, o), slot = slotOf(o);
  ST.last = { text:String(text || ''), slot:slot, via:url ? 'file' : 'device', file:url || '' };
  log({ k:'say', s:ST.last.text, slot:slot, file:url || '' });
  function fin(why){
    if (done) return; done = true;
    if (tok === ST.tok){ clearTimeout(ST.timer); cutSrc();/* bc-67: 끝났다고 알린 뒤에 소리가 남지 않게 */ ST.utt = null; talk(false); }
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
  if (document.hidden){ sayHidden(tok, fin); return ST.last; }
  if (url) playFile(url, o, tok, fin, fallback);
  else sayDevice(text, o, tok, fin);
  return ST.last;
}

/* 미리 받기: 목록(없으면 지금 목소리의 전부) — 받아 두면 sw.js가 오프라인용으로도 저장 */
function prefetch(list, o){
  var slot = slotOf(o), keys = list ? list.map(keyOf) : Object.keys(HAS);
  keys.forEach(function(k){ var u = fileOf(slot, k); if (HAS[k] && !ST.raw[u] && PQ.list.indexOf(u) < 0) PQ.list.push(u); });
  pump();
}
/* bc-67: 한꺼번에 받지 않고 4개씩 차례로. 지금 말할 문장은 say()가 줄과 상관없이 바로 받음. 4번 잇달아 못 받으면 그만둠(필요할 때 받음) */
var PQ = { list:[], on:0, fail:0 };
function pump(){
  while (PQ.on < 4 && PQ.list.length){
    var u = PQ.list.shift(); if (ST.raw[u]) continue;
    PQ.on++;
    fetchRaw(u, true).then(function(a){ PQ.on--; PQ.fail = a ? 0 : PQ.fail + 1; if (PQ.fail >= 4) PQ.list = []; pump(); });
  }
}

document.addEventListener('visibilitychange', function(){ if (document.hidden) stop(); });
try { if (window.SoundGuard && SoundGuard.register) SoundGuard.register(function(){ stop(); }); } catch(e){}
/* 첫 화면(그림까지)이 다 뜬 뒤 쉬는 때에 지금 목소리 파일을 받아 둠(1목소리 약 2.3MB). 통신 절약 모드면 미리 받지 않음 */
function autoPrefetch(){
  try { if (navigator.connection && navigator.connection.saveData) return; } catch(e){}
  setTimeout(function(){ var f = function(){ try { prefetch(null, {}); } catch(e){} }; if (window.requestIdleCallback) requestIdleCallback(f, { timeout:8000 }); else f(); }, 1500);
}
if (document.readyState === 'complete') autoPrefetch(); else window.addEventListener('load', autoPrefetch);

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
