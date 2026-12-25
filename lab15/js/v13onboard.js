/* =====================================================================
   벨칸토 코치 13차 시험판 — 첫 화면(처음 쓰는 사람) 새 흐름 (12-13 사용자 피드백)
   성별 → 소리 진단 체험 → 파트(남: 테너·바리톤·베이스 / 여: 소프라노·메조·알토) → [모르겠어요: 음역 테스트] → 오늘
   (12-13 사용자: 진단을 먼저 보여 줘서 앱 장점을 처음에 느끼게, 테스트는 필요한 사람만)
   - 예전 첫 화면(#view-onboard의 3단계·obCta·obTeacher)은 지우지 않고 CSS로 숨김. 끝낼 때는 예전 흐름을 그대로 탐:
     숨은 파트 단추(.part-btn) 클릭 → setPart, obShowStep(3) → obCta 클릭(v3final saveProfile = bc3_profile·bc3_prefs 저장)
     → 다음부터는 v3final이 바로 오늘 화면을 엶. '나' 탭 '처음 설정 다시 하기'(obRedo)는 이 새 흐름을 처음부터 보여 줌
   - 음역 재기는 v3final '내 파트 찾기'(rfMeasure)와 같은 방식: BCMic 프레임의 f0(유성·약하지 않음)만, 처음 0.4초는 버림.
     결과는 BCDay.setRange(lo,hi)로 같은 키(bc3_range)에 저장
   - 소리 진단은 공용 BCMic + BCV3.judgeRecent(부르면서 확인하기와 같은 판정). 그림은 img/anat 새 해부도
   - 남자 파트면 안내 목소리도 남자(BCBreathVoice.pick)
   var/function만, 함수는 지우지 않음
   ===================================================================== */
(function(){
'use strict';
if (window.BCOnboard13) return;
var view = document.getElementById('view-onboard');
if (!view) return;
function $(id){ return document.getElementById(id); }
function bz(){ try { if (typeof buzz === 'function') buzz(); } catch(e){} }
function reduced(){ try { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(e){ return false; } }

/* ---------- 음 이름 · 파트 음역(편한 음역, MIDI) ---------- */
var NK = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
var SOL = ['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
function nm(m){ m = Math.round(m); return NK[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); }
function ko(m){ m = Math.round(m); return SOL[((m % 12) + 12) % 12] + (Math.floor(m / 12) - 1); }
function nmS(m){ return showHz() ? nm(m) : ko(m); } /* bc-67 2차: 초보에게는 '라3', 전문가는 전처럼 'A3' */
function midiOf(f){ return 69 + 12 * Math.log(f / 440) / Math.LN2; }
var PARTS = {
  '소프라노':{ lo:60, hi:81, f:true, d:'높은 여자 목소리' },
  '메조소프라노':{ lo:57, hi:77, f:true, d:'중간 여자 목소리' },
  '알토':{ lo:53, hi:74, f:true, d:'낮은 여자 목소리' },
  '테너':{ lo:48, hi:69, f:false, d:'높은 남자 목소리' },
  '바리톤':{ lo:43, hi:65, f:false, d:'중간 남자 목소리' },
  '베이스':{ lo:40, hi:62, f:false, d:'낮은 남자 목소리' }
};
/* 고침 최종리뷰 12-13: 결과 화면에 칠하는 파트 음역은 v3.html 음역 표(PART_FULL: 맨 아래 min ~ 파트 고음 pro)와 같은 값 — 테너 도3~도5, 베이스 미2~미4 … (위 숫자는 표가 없을 때만) */
(function(){ try { if (typeof PART_FULL === 'undefined') return; for (var k in PARTS) if (PART_FULL[k]){ PARTS[k].lo = PART_FULL[k].min; PARTS[k].hi = PART_FULL[k].pro; } } catch(e){} })();
/* 파트 고르기의 기준표(TYP)와 계산은 js/v3prep.js BCDay.classify 한 곳 — 오늘의 '내 파트 찾기'와 같이 씀(bc-67 2차) */
function showHz(){ try { return typeof level !== 'undefined' && level === 'expert'; } catch(e){ return false; } }/* Hz 숫자는 초보(첫 화면 기본)에게 숨김 */
var MP = ['테너','바리톤','베이스'], FP = ['소프라노','메조소프라노','알토'];
function josa(p, a, b){ var c = p.charCodeAt(p.length - 1) - 0xAC00; return (c >= 0 && c % 28) ? p + a : p + b; }
function short(p){ return p === '메조소프라노' ? '메조' : p; }

/* ---------- 상태 ---------- */
var S = { step:'sex', sex:'', part:'', lo:null, hi:null, cands:null, tested:false, mic:false, kinds:[], q:'' };
var ORDER = { sex:0, diagIntro:1, diagRun:1, diagLoad:1, diagDone:1, part:2, testIntro:2, testLo:2, testHi:2, result:2 };
var timers = [];
function later(fn, ms){ var t = setTimeout(fn, ms); timers.push(t); return t; }
function clearTimers(){ for (var i = 0; i < timers.length; i++) clearTimeout(timers[i]); timers = []; }

/* ---------- 틀 ---------- */
var root = document.createElement('div'); root.id = 'v13ob'; root.className = 'v13ob';
root.innerHTML =
  '<div class="v13ob-top">' +
    '<button type="button" class="v13ob-back" data-act="back" aria-label="이전"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>' +
    '<div class="v13ob-dots" aria-hidden="true"><i></i><i></i><i></i></div>' +
    '<button type="button" class="v13ob-skip" data-act="skip">건너뛰기</button>' +
  '</div>' +
  '<div class="v13ob-body" id="v13obBody" aria-live="polite"></div>';
view.appendChild(root);
view.classList.add('v13ob-on');
var body = $('v13obBody'), dots = root.querySelectorAll('.v13ob-dots i'), backB = root.querySelector('.v13ob-back'), skipB = root.querySelector('.v13ob-skip');

function teacherImg(p){ try { if (typeof TEACHER !== 'undefined' && TEACHER.beginner[p]) return TEACHER.beginner[p]; } catch(e){} return p && PARTS[p] && !PARTS[p].f ? 'img/v3/0042e45901.webp' : 'img/v3/9329512eb9.webp'; }

/* ---------- 피아노 띠(C2~C6) ---------- */
var KLO = 36, KHI = 84, X = {}, WHITE = [];
(function(){ var w = 0, isW = function(m){ return [0,2,4,5,7,9,11].indexOf(((m % 12) + 12) % 12) >= 0; };
  for (var m = KLO; m <= KHI; m++) if (isW(m)) WHITE.push(m);
  var n = WHITE.length;
  for (m = KLO; m <= KHI; m++){ if (isW(m)){ X[m] = (WHITE.indexOf(m) + 0.5) / n * 100; } else { X[m] = (WHITE.indexOf(m - 1) + 1) / n * 100; } }
})();
function xOf(m){ m = Math.max(KLO, Math.min(KHI, m)); var a = Math.floor(m), b = Math.min(KHI, a + 1), t = m - a; return X[a] + (X[b] - X[a]) * t; }
function keysHtml(extra){
  var h = '<div class="v13ob-keys">', n = WHITE.length;
  for (var i = 0; i < n; i++) h += '<i class="w' + (WHITE[i] % 12 === 0 ? ' c' : '') + '">' + (WHITE[i] % 12 === 0 ? '<b>' + (showHz() ? 'C' : '도') + (WHITE[i] / 12 - 1) + '</b>' : '') + '</i>';
  for (var m = KLO; m <= KHI; m++){ var k = m % 12; if (k === 1 || k === 3 || k === 6 || k === 8 || k === 10) h += '<span class="bk" style="left:' + X[m].toFixed(2) + '%"></span>'; }
  return h + (extra || '') + '</div>';
}

/* ---------- 안내 목소리(남자 파트면 남자 목소리) ---------- */
function isMale(){ if (S.sex) return S.sex === 'm'; if (S.part && PARTS[S.part]) return !PARTS[S.part].f; return false; }
function say(t){
  try {
    /* 12-13: 미리 만든 남/여 목소리 파일 먼저(js/v13tts.js) */
    if (window.BCTTS && BCTTS.say){ BCTTS.say(t, { sex:isMale() ? 'm' : 'f' }); return; }
    if (!window.BC_TTS_DEVICE) return; /* 2차 리뷰 C17: 기기 목소리로 대신 읽지 않음 */
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return;
    speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(t); u.lang = 'ko-KR'; u.rate = 1.0;
    if (isMale() && window.BCBreathVoice && BCBreathVoice.pick){ var pk = BCBreathVoice.pick(); if (pk && pk.v) u.voice = pk.v; u.pitch = pk && pk.male ? 1.0 : 0.55; }
    speechSynthesis.speak(u);
  } catch(e){}
}
function hush(){ try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch(e){} try { if (window.BCTTS) BCTTS.stop(); } catch(e2){} }
function tone(m){ try { if (window.ensureCtx) ensureCtx(); if (typeof window.playPianoTone === 'function') playPianoTone(Math.round(m)); } catch(e){} }

/* ---------- 마이크 ---------- */
var MC = { cb:null, tok:0 };
function micOff(){
  MC.tok++;
  var M = window.BCMic; if (!M) return;
  if (MC.cb){ var i = M.cbs.indexOf(MC.cb); if (i >= 0) M.cbs.splice(i, 1); MC.cb = null; }
  if (M.on || M.pending) try { M.stop(); } catch(e){}
  S.mic = false;
}
function micOn(cb){
  var M = window.BCMic;
  if (!M || !M.start) return Promise.resolve(false);
  try { if (window.ensureCtx) ensureCtx(); } catch(e){}
  var tok = ++MC.tok;
  var p = (M.on ? Promise.resolve(true) : M.start());
  return Promise.resolve(p).then(function(ok){
    if (tok !== MC.tok) return null;/* bc-70: 앱을 가렸다 돌아와 새로 시작했으면 앞 요청은 실패가 아님 */
    if (!ok) return false;
    S.mic = true;
    if (MC.cb){ var i = M.cbs.indexOf(MC.cb); if (i >= 0) M.cbs.splice(i, 1); }
    MC.cb = function(f){ if (tok !== MC.tok) return; try { cb(f); } catch(e){ if (window.console) console.warn(e); } };
    /* 1차 리뷰 A3: 마이크는 먼저 켜 두고, 3·2·1이 끝난 뒤부터 소리를 봄 */
    /* 2차 리뷰 C5: 안내 음성이 시작된 뒤에 세기 시작(BCCount가 음성이 끝날 때까지 기다림) — 음성과 3·2·1이 겹치지 않게 */
    if (window.BCCount && BCCount.run){ setTimeout(function(){ if (tok !== MC.tok) return; BCCount.run({ beat:0.7, alive:function(){ return tok === MC.tok; } }, function(){ T.start = D.start = Date.now(); /* bc-67: '안 들려요'는 세기가 끝난 때부터 잼 */ if (tok === MC.tok && MC.cb && M.cbs.indexOf(MC.cb) < 0) M.cbs.push(MC.cb); }); }, 1900); return true; }
    M.cbs.push(MC.cb);
    return true;
  }, function(){ return false; });
}
function levelText(){ try { var L = window.BCMic && BCMic.level ? BCMic.level() : null; if (L && L.state === 'noise') return L.text + (L.sub ? '. ' + L.sub : ''); if (L && L.state === 'silent') return L.text; } catch(e){} return ''; }

/* ---------- 그리기 ---------- */
function setTop(){
  var k = ORDER[S.step] || 0;
  for (var i = 0; i < dots.length; i++){ dots[i].classList.toggle('on', i === k); dots[i].classList.toggle('done', i < k); }
  backB.style.visibility = ((S.step === 'sex' && !hasProf()) || /* bc-68: 처음 설정 다시 하기에서는 뒤로(설정) */ S.step === 'diagRun' || S.step === 'diagLoad' || S.step === 'diagDone') ? 'hidden' : 'visible';
  skipB.style.visibility = S.step === 'sex' ? 'visible' : 'hidden';
  root.setAttribute('data-step', S.step);
}
function hasProf(){ try { return !!localStorage.getItem('bc3_profile'); } catch(e){ return false; } }
/* bc-68: 화면의 뒤로 단추와 폰 뒤로 가기(js/bc-nav.js)가 같이 씀. 첫 설정의 첫 화면에서는 false */
function goBack(run){
  var st = S.step, to = st === 'part' || st === 'diagIntro' ? 'sex' : st === 'testIntro' || st === 'result' ? 'part' : st === 'testLo' ? 'testIntro' : st === 'testHi' ? 'testLo' : st === 'sex' ? (hasProf() ? 'me' : '') : 'diagIntro';
  if (!to) return false;
  if (run){ if (to === 'me') show('me'); else go(to); }
  return true;
}
function go(step){
  clearTimers(); hush();
  if (step !== 'testLo' && step !== 'testHi' && step !== 'diagRun') micOff();
  S.step = step; setTop();
  var f = R[step]; body.innerHTML = ''; if (f) f();
  body.scrollTop = 0; try { window.scrollTo(0, 0); } catch(e){}
  var h = body.querySelector('h1'); if (h){ h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll:true }); } catch(e){} }
}

var R = {};
/* 1. 성별 — bc-67: 옛 사진 없이 처음부터 캐릭터. 자리(.v13ob-ph)는 그림과 같은 크기로 비워 두고, 두 장이 다 오면 함께 나타남.
   한 장을 못 받거나 8초가 넘으면 온 것만 보임. 그림이 없어도 이름과 칸은 바로 눌림. 모양은 css/bc-67-day.css, 미리 받기는 v3.html 머리말 */
function sexPic(w){ return '<span class="v13ob-ph ' + w + '" aria-hidden="true"><img class="bc-full" src="img/char/' + w + '_hello.webp" alt=""></span>'; }
function sexShow(){
  var box = body.querySelector('.v13ob-sex'), im = box.querySelectorAll('img'), left = im.length, i;
  function on(){ box.classList.add('pic-on'); }
  function one(){ if (--left <= 0) on(); }
  for (i = 0; i < im.length; i++){
    if (im[i].complete && im[i].naturalWidth) left--;
    else { im[i].addEventListener('load', one, { once:true }); im[i].addEventListener('error', one, { once:true }); }
  }
  if (left <= 0) on(); else setTimeout(on, 8000);
}
R.sex = function(){
  body.innerHTML =
    '<h1 class="v13ob-h">어느 쪽이세요?</h1>' +
    '<p class="v13ob-sub">남자·여자에 맞춰 파트와 안내 목소리를 준비해요</p>' +
    '<div class="v13ob-sex">' +
      '<button type="button" class="v13ob-sexc" data-act="sex" data-v="m">' + sexPic('bm') + '<b>남자예요</b></button>' +
      '<button type="button" class="v13ob-sexc" data-act="sex" data-v="f">' + sexPic('bf') + '<b>여자예요</b></button>' +
    '</div>';
  sexShow();
};
/* 2. 파트 */
R.part = function(){
  var L = S.sex === 'm' ? MP : S.sex === 'f' ? FP : FP.concat(MP), h = '';
  for (var i = 0; i < L.length; i++) h += '<button type="button" class="v13ob-pc" data-act="part" data-v="' + L[i] + '"><b>' + short(L[i]) + '</b><span>' + PARTS[L[i]].d + '</span></button>';
  body.innerHTML =
    '<h1 class="v13ob-h">내 파트는 어디예요?</h1>' +
    '<p class="v13ob-sub">나중에 ‘설정’에서 바꿀 수 있어요</p>' +
    '<div class="v13ob-parts' + (L.length > 3 ? ' six' : '') + '">' + h + '</div>' +
    '<button type="button" class="v13ob-pc v13ob-unk" data-act="unknown"><b>모르겠어요</b><span>소리로 테스트해서 찾아 줘요</span></button>';
};
/* 3. 음역 테스트 */
R.testIntro = function(){
  body.innerHTML =
    '<h1 class="v13ob-h">내 파트가 어딘지<br>테스트해 봐요!</h1>' +
    '<p class="v13ob-sub">낮은 음 한 번, 높은 음 한 번. 1분이면 돼요</p>' +
    '<div class="v13ob-introfig" aria-hidden="true">' + keysHtml('<i class="v13ob-sweep"></i>') + '</div>' +
    '<div class="v13ob-acts"><button type="button" class="v13ob-main" data-act="testGo">테스트 시작</button>' +
    '<button type="button" class="v13ob-link" data-act="toPart">그냥 고를게요</button></div>';
};
function liveHtml(title, sub, n){
  return '<p class="v13ob-k">' + n + ' / 2</p><h1 class="v13ob-h">' + title + '</h1><p class="v13ob-sub">' + sub + '</p>' +
    '<div class="v13ob-live"><div class="v13ob-note"><b id="v13obNote"></b><span id="v13obHz">소리를 기다려요</span></div>' +
    keysHtml('<i class="v13ob-mark" id="v13obMark"></i><i class="v13ob-span" id="v13obSpan"></i>') +
    '<div class="v13ob-bar"><i id="v13obBar"></i></div><p class="v13ob-hint" id="v13obHint"></p></div>' +
    '<div class="v13ob-acts"><button type="button" class="v13ob-sec" data-act="replay">시작음 다시 듣기</button>' +
    '<button type="button" class="v13ob-main" data-act="testNext" id="v13obNext" disabled>' + '다 했어요' + '</button></div>';
}
var T = { lo:[], hi:[], skip:0, voiced:0, last:0, start:0 };
function startMidi(which){ var b = S.sex === 'm' ? 45 : S.sex === 'f' ? 57 : 52; return which === 'lo' ? b : b + 7; }
function testRun(which){
  T.which = which; T.skip = 0; T.voiced = 0; T.last = 0; T.start = Date.now(); T.min = null; T.max = null; T.full = false;
  var need = 5;
  tone(startMidi(which));
  later(function(){ say(which === 'lo' ? '편한 낮은 음으로 아 하고 내 봐요. 천천히 내려가요.' : '이번엔 사이렌처럼 쭉 올라가요.'); }, 1300);
  micOn(function(f){
    var now = Date.now();
    if (f && f.voiced && f.f0 && !f.weak){
      var m = midiOf(f.f0); if (m < 30 || m > 96) return;
      if (T.skip < 8){ T.skip++; return; }
      T[which].push(m); T.voiced += T.last && now - T.last < 250 ? Math.max(0.05, (now - T.last) / 1000) : 0.05; /* bc-68: 느린 휴대폰은 조각이 드물게 와서 실제 지난 시간으로 */ T.last = now;
      if (T.min == null || m < T.min) T.min = m; if (T.max == null || m > T.max) T.max = m;
      var n = $('v13obNote'), hz = $('v13obHz'), mk = $('v13obMark'), sp = $('v13obSpan'), bar = $('v13obBar');
      if (n) n.textContent = nmS(m);
      if (hz) hz.textContent = showHz() ? Math.round(f.f0) + ' Hz · ' + ko(m) : ''; /* bc-67 2차: 초보는 큰 글이 이미 우리말 음 이름 */
      if (mk){ mk.style.left = xOf(m).toFixed(2) + '%'; mk.classList.add('on'); }
      if (sp){ var a = pct(T[which], .05), b = pct(T[which], .95); sp.style.left = xOf(a).toFixed(2) + '%'; sp.style.width = Math.max(0.8, xOf(b) - xOf(a)).toFixed(2) + '%'; }
      if (bar) bar.style.width = Math.min(100, T.voiced / need * 100) + '%';
      var nx = $('v13obNext'); if (nx && T.voiced >= 1.5) nx.disabled = false;
      var hi = $('v13obHint'); if (hi && hi.textContent) hi.textContent = '';
      /* 고침 최종리뷰 12-13(알토 7·베이스 8): 5초가 차도 끊지 않음 — 천천히 내려가거나 올라가는 사람이 끝까지 가게. 소리가 멈추면(아래) 넘어가고, 아주 길면(20초) 그때만 저절로 */
      if (T.voiced >= need && !T.full){ T.full = true; var sb = body.querySelector('.v13ob-sub'); if (sb) sb.textContent = which === 'lo' ? '끝까지 내려갔으면 소리를 멈춰요' : '끝까지 올라갔으면 소리를 멈춰요'; }
      if (T.voiced >= 20 && !T.doneAuto){ T.doneAuto = true; later(function(){ testNext(); }, 400); }
    } else if (T.voiced >= 3 && T.last && now - T.last > 1500 && !T.doneAuto){
      T.doneAuto = true; later(function(){ testNext(); }, 200);/* 3초 넘게 낸 뒤 1.5초 조용하면 다 한 것으로 */
    } else if (now - Math.max(T.last, T.start) > 4000){
      var hn = $('v13obHint'), tx = levelText() || '“아—” 소리가 아직 안 들려요';
      if (hn && hn.textContent !== tx) hn.textContent = tx;
    }
  }).then(function(ok){
    if (ok === null) return;
    if (!ok){ var hn = $('v13obHint'); if (hn) hn.textContent = (window.BCMic && BCMic.errShort) || '마이크를 켤 수 없어요';
      var a = body.querySelector('.v13ob-acts'); if (a && !a.querySelector('[data-act="toPart"]')) a.insertAdjacentHTML('beforeend', '<button type="button" class="v13ob-link" data-act="toPart">그냥 고를게요</button>'); }
  });
}
function pct(a, p){ if (!a.length) return null; var b = a.slice().sort(function(x, y){ return x - y; }); return b[Math.min(b.length - 1, Math.max(0, Math.round((b.length - 1) * p)))]; }
R.testLo = function(){ T.lo = []; T.doneAuto = false; body.innerHTML = liveHtml('편한 낮은 음으로 <span style="white-space:nowrap">“아—”</span>', /* bc-68: 320 폭에서 “아 / —” 로 쪼개지던 것 */ '피아노 음에서 시작해 천천히 내려가요. 다 내려가서 멈추면 넘어가요', 1); testRun('lo'); };
R.testHi = function(){ T.hi = []; T.doneAuto = false; body.innerHTML = liveHtml('이번엔 사이렌처럼 쭉 올라가요', '소리 지르지 말고, 편한 높은 음까지. 멈추면 결과가 나와요', 2); testRun('hi'); };
function testNext(){
  if (S.step === 'testLo'){ go('testHi'); return; }
  if (S.step !== 'testHi') return;
  var all = T.lo.concat(T.hi);
  if (all.length < 20){ var hn = $('v13obHint'); if (hn) hn.textContent = '소리가 잘 안 들렸어요. 휴대폰을 입 가까이 두고 다시 해요'; T.doneAuto = false; return; }
  var lo = Math.round(Math.min(pct(T.lo.length > 10 ? T.lo : all, .05), pct(all, .05) + 0)), hi = Math.round(pct(T.hi.length > 10 ? T.hi : all, .98));/* 고침 12-13: 위 5%를 자르면 사이렌 꼭대기가 1~2반음 낮게 잡힘 → 위 2%만 */
  if (hi - lo < 5){ var h2 = $('v13obHint'); if (h2) h2.textContent = '조금 더 높이 올라가 봐요'; T.doneAuto = false; return; }
  S.lo = lo; S.hi = hi; S.tested = true;
  try { if (window.BCDay && BCDay.setRange) BCDay.setRange(lo, hi); } catch(e){}
  S.cands = classify(lo, hi);
  go('result');
}
/* 성별 + 음역으로 파트 고르기. 두 후보 점수가 가까우면 둘 다 보여 줌 — 계산은 BCDay.classify */
function classify(lo, hi){ return BCDay.classify(lo, hi, S.sex); }
R.result = function(){
  var c = S.cands, p = c[0], P = PARTS[p];
  var fill = '<i class="v13ob-prange" style="left:' + xOf(P.lo).toFixed(2) + '%;width:' + (xOf(P.hi) - xOf(P.lo)).toFixed(2) + '%"></i>' +
             '<i class="v13ob-urange" style="left:' + xOf(S.lo).toFixed(2) + '%;width:' + (xOf(S.hi) - xOf(S.lo)).toFixed(2) + '%"></i>';
  var h = '<div class="v13ob-conf" aria-hidden="true">' + confetti() + '</div>';
  if (c.length === 1){
    h += '<p class="v13ob-k">테스트 결과</p><h1 class="v13ob-h v13ob-big">지금은 ' + josa(short(p), '이', '가') + ' <br>편해 보여요</h1>';
  } else {
    h += '<p class="v13ob-k">테스트 결과</p><h1 class="v13ob-h v13ob-big">' + josa(short(c[0]), '과', '와') + ' ' + short(c[1]) + ' 사이예요</h1>';
  }
  h += '<p class="v13ob-range">음역 <b>' + nmS(S.lo) + ' ~ ' + nmS(S.hi) + '</b></p>' +
    '<div class="v13ob-rbox">' + keysHtml(fill) +
    '<p class="v13ob-legend"><span><i class="u"></i>내 음역</span><span><i class="p"></i>' + short(p) + ' 음역</span></p></div>' +
    '<p class="v13ob-line">' + (c.length === 1 ? '이 음역이면 ' + josa(short(p), '이라고', '라고') + ' 볼 수 있어요' : '더 편한 쪽을 골라 주세요') + '</p>' +
    '<div class="v13ob-acts">';
  if (c.length === 1) h += '<button type="button" class="v13ob-main" data-act="pick" data-v="' + p + '">' + josa(short(p), '으로', '로') + ' 할게요</button>';
  else h += '<div class="v13ob-two"><button type="button" class="v13ob-main" data-act="pick" data-v="' + c[0] + '">' + short(c[0]) + '</button><button type="button" class="v13ob-main" data-act="pick" data-v="' + c[1] + '">' + short(c[1]) + '</button></div>';
  h += '<button type="button" class="v13ob-link" data-act="testGo">다시 해 볼게요</button></div>';
  body.innerHTML = h;
  tone(Math.round((S.lo + S.hi) / 2));
};
function confetti(){
  var C = ['#FF8369','#9CBFE9','#E4B45E','#09131F','#16B364'], h = '';
  for (var i = 0; i < 16; i++){ var a = (i / 16) * 360 + (i % 3) * 7, d = 70 + (i % 4) * 26; h += '<i style="--a:' + a + 'deg;--d:' + d + 'px;background:' + C[i % C.length] + ';animation-delay:' + (i % 5) * 30 + 'ms"></i>'; }
  return h;
}
/* 4. 소리 진단 체험 */
/* bc-58(사용자): 소리 진단 그림도 코드로 그린 해부도(BCHeadFig) + 공용 성대(BCFolds) */
function obFigCode(){
  try {
    var h = $('v13obSide'), fo = $('v13obFolds'), fig = $('v13obFig');
    if (h && !h.firstChild && window.BCHeadFig){ var f = BCHeadFig.create(h, { crop:'head' }); try { f.set(BCHeadFig.vowel('a')); } catch(e1){} }
    if (fo && !fo.firstChild && window.BCFolds){
      var bf = BCFolds.create(fo, { w:20, amp:12, hz:1.6, mode:'good' });
      var tick = function(){ if (!fo.isConnected) return; var on = !!(fig && (fig.classList.contains('sing') || fig.classList.contains('done')));
        try { bf.set({ mode: fig && fig.classList.contains('q-bad') ? 'pressed' : (fig && fig.classList.contains('q-warn') ? 'leak' : 'good') }); bf.draw(performance.now() / 1000, on); } catch(e2){}
        requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }
  } catch(e){}
}
function figHtml(){
  setTimeout(obFigCode, 0);
  return '<div class="v13ob-fig' + (S.sex === 'm' ? ' m' : '') + '" id="v13obFig">' + (window.BCHeadFig ? '<div class="v13ob-side v13ob-code" id="v13obSide" role="img" aria-label="머리와 목 옆 단면"></div>' : '<img class="v13ob-side" src="img/anat/oral_side_basic.webp" alt="머리와 목 옆 단면" decoding="async">') +
    '<i class="v13ob-glow" aria-hidden="true"></i>' +
    (window.BCFolds ? '<div class="v13ob-folds v13ob-code" id="v13obFolds" aria-hidden="true"></div>' : '<div class="v13ob-folds" aria-hidden="true"><img class="f-open" src="img/anat/vocal_folds_open.webp" alt=""><img class="f-vib" src="img/anat/vocal_folds_vibrate.webp" alt=""></div>') +
    '<div class="v13ob-load" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div></div>';
}
R.diagIntro = function(){
  body.innerHTML =
    '<div class="v13ob-diag">' + figHtml() +
    '<div class="v13ob-dtx"><h1 class="v13ob-h">부르면 몸속이 보여요</h1>' +
    '<p class="v13ob-sub">“아—”를 5초 부르면 성대와 목 상태를 바로 봐요</p>' +
    '<div class="v13ob-acts"><button type="button" class="v13ob-main" data-act="diagGo">해 보기</button>' +
    '<button type="button" class="v13ob-link" data-act="toPart">나중에 해도 돼요</button></div></div></div>';
};
var D = { voiced:0, last:0, start:0, busy:false, lastJ:0 };
R.diagRun = function(){
  body.innerHTML =
    '<div class="v13ob-diag">' + figHtml() +
    '<div class="v13ob-dtx"><div class="v13ob-ring"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="28" class="bg"/><circle cx="32" cy="32" r="28" class="fg" id="v13obRing"/></svg><b id="v13obSec">5</b></div>' +
    '<h1 class="v13ob-h">“아—”를 5초<br>불러 봐요</h1>' +
    '<p class="v13ob-sub" id="v13obDNote">편한 음으로 길게</p><p class="v13ob-hint" id="v13obDHint"></p>' +
    '<div class="v13ob-acts"><button type="button" class="v13ob-link" data-act="toPart" id="v13obLater">나중에 해도 돼요</button></div></div></div>';
  D.voiced = 0; D.last = 0; D.start = Date.now(); D.busy = false; D.lastJ = 0; S.kinds = []; S.q = '';
  var fig = $('v13obFig'), ring = $('v13obRing'), sec = $('v13obSec'), C = 2 * Math.PI * 28;
  if (ring){ ring.style.strokeDasharray = C.toFixed(1); ring.style.strokeDashoffset = C.toFixed(1); }
  later(function(){ say('아 하고 5초 불러 봐요.'); }, 200);
  micOn(function(f){
    var now = Date.now();
    var on = !!(f && f.voiced && f.f0 && !f.weak);
    if (fig) fig.classList.toggle('sing', on);
    if (on){
      D.voiced += D.last && now - D.last < 250 ? Math.max(0.05, (now - D.last) / 1000) : 0.05; D.last = now;/* bc-68 */
      var m = midiOf(f.f0), dn = $('v13obDNote'); if (dn) dn.textContent = showHz() ? nm(m) + ' · ' + Math.round(f.f0) + ' Hz' : ko(m);
      var hn = $('v13obDHint'); if (hn && hn.textContent) hn.textContent = '';
      if (ring) ring.style.strokeDashoffset = (C * (1 - Math.min(1, D.voiced / 5))).toFixed(1);
      if (sec) sec.textContent = Math.max(0, Math.ceil(5 - D.voiced));
      if (!D.busy && now - D.lastJ > 1200 && D.voiced > 0.8 && window.BCV3 && typeof BCV3.judgeRecent === 'function'){
        D.busy = true; D.lastJ = now; var tok = MC.tok;
        BCV3.judgeRecent(1.5, null).then(function(J){ D.busy = false; if (tok !== MC.tok || !J || J.q === 'none') return; S.kinds.push(J.kind); setQ(J.q); }, function(){ D.busy = false; });
      }
      if (D.voiced >= 5 && S.step === 'diagRun'){ S.step = 'diagLoad'; later(function(){ go('diagLoad'); }, 250); }
    } else if (now - Math.max(D.last, D.start) > 4500){
      var h2 = $('v13obDHint'), tx = levelText() || '소리가 아직 안 들려요';
      if (h2 && h2.textContent !== tx) h2.textContent = tx;
      var lb = $('v13obLater'); if (lb) lb.classList.add('strong');
    }
  }).then(function(ok){
    if (ok || ok === null) return;
    /* 2차 리뷰 C11: 거부 안내는 한 줄만(제목) — 띠·아래 줄은 겹치지 않게 */
    var den = !!(window.BCMic && BCMic.denied); if (den){ try { if (window.BCNav && BCNav.micBand) BCNav.micBand(false); } catch(e){} }
    var h3 = $('v13obDHint'); if (h3) h3.textContent = den ? '' : ((window.BCMic && BCMic.errShort) || '마이크를 켤 수 없어요');
    var lb = $('v13obLater'); if (lb) lb.classList.add('strong');
    var hh = body.querySelector('.v13ob-h'); if (hh) hh.innerHTML = '마이크를 못 켰어요';
    var rg = body.querySelector('.v13ob-ring'); if (rg) rg.style.display = 'none';
    var dn = $('v13obDNote'); if (dn) dn.textContent = ''; /* 1차 리뷰 A7: 마이크 안내 문구 없앰 */
  });
};
function setQ(q){ var fig = $('v13obFig'); if (!fig) return; fig.classList.remove('q-good', 'q-warn', 'q-bad'); if (q) fig.classList.add('q-' + q); S.q = q; }
R.diagLoad = function(){
  micOff();
  body.innerHTML = '<div class="v13ob-diag">' + figHtml() + '<div class="v13ob-dtx"><h1 class="v13ob-h">분석 중…</h1><p class="v13ob-sub">내 목소리에 맞추고 있어요</p></div></div>';
  var fig = $('v13obFig'); if (fig){ fig.classList.add('loading'); if (S.q) fig.classList.add('q-' + S.q); }
  later(function(){ go('diagDone'); }, 1800);
};
var KTX = {
  good:{ t:'성대가 고르게 닫혀요', c:'good', h:'성대가 고르게 닫혀요', s:'좋은 소리예요. 이대로 시작해요' },
  breath:{ t:'숨이 조금 섞여요. 연습하면 좋아져요', c:'warn', h:'숨이 조금 섞여요', s:'연습하면 좋아져요' },
  pitch:{ t:'음이 조금 흔들려요. 길게 내기부터 해 봐요', c:'warn', h:'음이 조금 흔들려요', s:'길게 내기부터 해 봐요' },
  throat:{ t:'목에 힘이 조금 들어가요. 풀기부터 해 봐요', c:'bad', h:'목에 힘이 조금 들어가요', s:'풀기부터 해 봐요' }
};
/* 고침 최종리뷰 12-13(레슨 선생 8): 제목이 '마이크 준비 완료!'라 진단이 마이크 점검처럼 끝났음 → 진단 결과가 제목(주인공), 고칠 길 한 줄, 마이크 준비는 작은 글 */
R.diagDone = function(){
  var cnt = {}, best = '', bn = 0;
  for (var i = 0; i < S.kinds.length; i++){ var k = S.kinds[i]; cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] > bn){ bn = cnt[k]; best = k; } }
  var r = KTX[best] || { t:'소리가 잘 들렸어요', c:'good', h:'소리가 잘 들렸어요', s:'이제 파트를 골라요' };
  body.innerHTML = '<div class="v13ob-diag">' + figHtml() +
    '<div class="v13ob-dtx"><p class="v13ob-k">소리 진단 결과</p>' +
    '<h1 class="v13ob-h v13ob-dres ' + r.c + '">' + r.h + '</h1>' +
    '<p class="v13ob-res ' + r.c + '"><i></i>' + r.s + '</p>' +
    '<p class="v13ob-micok">마이크 준비도 끝났어요</p>' +
    '<div class="v13ob-acts"><button type="button" class="v13ob-main" data-act="toPart">다음</button></div></div></div>';
  var fig = $('v13obFig'); if (fig) fig.classList.add('q-' + (r.c === 'good' ? 'good' : r.c), 'done');
};

/* ---------- 끝내기: 예전 첫 화면 흐름으로 저장 ---------- */
var skipLoader = false;
if (typeof window.mSetupFlow === 'function'){
  var _msf = window.mSetupFlow;
  window.mSetupFlow = function(g){ if (skipLoader){ skipLoader = false; try { show(g || 'today'); } catch(e){} return; } return _msf.apply(this, arguments); };
}
function applyPart(p){
  var b = view.querySelector('.ob-parts .part-btn[data-part="' + p + '"]');
  if (b) b.click(); else if (typeof setPart === 'function') setPart(p);
}
function finish(){
  micOff(); clearTimers(); hush();
  if (!S.part) applyPart('모르겠어요');
  try { if (window.BCPrefs && BCPrefs.set && S.sex) BCPrefs.set({ sex:S.sex }); } catch(e){}
  try {
    if (typeof obShowStep === 'function') obShowStep(3);
    skipLoader = true;
    var c = $('obCta'); if (c){ c.disabled = false; c.click(); }
    else if (typeof show === 'function') show('today');
  } catch(e){ skipLoader = false; if (window.console) console.warn(e); try { show('today'); } catch(e2){} }
  skipLoader = false;
}

/* ---------- 누름 ---------- */
root.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-act]'); if (!b || b.disabled) return;
  var a = b.getAttribute('data-act'), v = b.getAttribute('data-v');
  bz();
  if (a === 'sex'){ S.sex = v; S.part = ''; go('diagIntro'); }
  else if (a === 'skip'){ S.sex = ''; go('diagIntro'); }
  else if (a === 'part' || a === 'pick'){ S.part = v; applyPart(v); finish(); }
  else if (a === 'unknown'){ go('testIntro'); }
  else if (a === 'toPart'){ go('part'); }
  else if (a === 'testGo'){ go('testLo'); }
  else if (a === 'replay'){ tone(startMidi(S.step === 'testHi' ? 'hi' : 'lo')); }
  else if (a === 'testNext'){ testNext(); }
  else if (a === 'diagGo'){ go('diagRun'); }
  else if (a === 'finish'){ finish(); }
  else if (a === 'back'){ goBack(true); }
});

/* ---------- 화면 바뀔 때 ---------- */
var _show = window.show;
if (typeof _show === 'function'){
  window.show = function(name){
    var was = typeof current !== 'undefined' ? current : '';
    var r = _show.apply(this, arguments);
    try {
      if (name === 'onboard' && was !== 'onboard'){ S.sex = ''; S.part = ''; S.tested = false; go('sex'); }
      else if (name !== 'onboard' && was === 'onboard'){ micOff(); clearTimers(); hush(); }
    } catch(e){ if (window.console) console.warn(e); }
    return r;
  };
}
document.addEventListener('visibilitychange', function(){ if (document.hidden && (S.step === 'testLo' || S.step === 'testHi' || S.step === 'diagRun')){ micOff(); var h = $('v13obHint') || $('v13obDHint'); if (h) h.textContent = '잠깐 멈췄어요. 다시 해 주세요'; S.away = S.step; }
  /* bc-65: 돌아오면 멈춘 단계를 처음부터 다시 */ else if (!document.hidden && S.away){ var aw = S.away; S.away = ''; if (S.step === aw && typeof current !== 'undefined' && current === 'onboard') go(aw); } });

go('sex');
window.BCOnboard13 = { go:go, back:goBack, /* bc-68 */ state:function(){ return S; }, classify:classify, finish:finish };
})();

/* =====================================================================
   12-13 총괄: 예전 첫 화면의 '부르는 곳'·'고민' 고르기를 '나' 탭 '내 설정'으로 옮김(기능 유지)
   - 예전 칩(.ob-chips [data-place]·[data-concern])을 그대로 시트로 옮김 → 원래 클릭 처리(profilePlaces·profileConcerns·renderProfile)가 그대로 돎
   - 저장 키도 예전 그대로 bc3_profile({part,level,places,concerns}) — v3final이 다음 실행 때 읽어 복원, 오늘 '고민 맞춤 레슨'은 profileConcerns를 읽음
   ===================================================================== */
(function(){
'use strict';
var me = document.getElementById('view-me'), phone = document.querySelector('.phone');
if (!me || !phone || document.getElementById('v13meSet')) return;
var lv = document.getElementById('lvB2'), lvSec = lv && lv.closest ? lv.closest('section') : null;
var groups = document.querySelectorAll('#view-onboard .ob-step[data-obstep="3"] .ob-chips');
if (!groups.length) return;
function arr(n){ try { var v = window[n]; return v && v.length !== undefined ? v : []; } catch(e){ return []; } }
function sumText(){ var p = arr('profilePlaces'), c = arr('profileConcerns'), a = [];
  a.push(p.length ? p.join(', ') : '부르는 곳 없음'); a.push(c.length ? '고민 ' + c.length + '개' : '고민 없음'); return a.join(' · '); }

var sec = document.createElement('section'); sec.className = 'me-block v13me-set'; sec.id = 'v13meSet';
sec.innerHTML = '<p class="label">내 설정</p>' +
  '<button type="button" class="v13me-row press press-dark" id="v13meSetRow" aria-haspopup="dialog">' +
  '<span class="v13me-tx"><b>내 연습 정보</b><span id="v13meSetSum"></span></span>' +
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>';
if (lvSec && lvSec.parentNode) lvSec.parentNode.insertBefore(sec, lvSec.nextSibling); else me.appendChild(sec);

var dim = document.createElement('div'); dim.className = 'v13me-dim'; dim.setAttribute('aria-hidden', 'true');
var sh = document.createElement('div'); sh.className = 'v13me-sheet'; sh.id = 'v13meSheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', '내 연습 정보');
sh.innerHTML = '<div class="v13me-grab" aria-hidden="true"></div><h2 class="v13me-h">주로 어디서 불러요?</h2><div class="v13me-g1"></div>' +
  '<h2 class="v13me-h">신경 쓰이는 건 뭐예요?</h2><p class="v13me-sub">고르면 ‘연습 더 보기’에 맞춤 레슨이 생겨요</p><div class="v13me-g2"></div>' +
  '<button type="button" class="v13me-done">다 골랐어요</button>';
phone.appendChild(dim); phone.appendChild(sh);
sh.querySelector('.v13me-g1').appendChild(groups[0]);
if (groups[1]){ groups[1].style.marginTop = '0'; sh.querySelector('.v13me-g2').appendChild(groups[1]); }

function save(){
  try {
    var p = { part:(typeof profilePart !== 'undefined' ? profilePart : '') || '', level:(typeof level !== 'undefined' ? level : 'beginner'), places:arr('profilePlaces').slice(), concerns:arr('profileConcerns').slice() };
    if (!localStorage.getItem('bc3_profile')) return;/* 첫 설정 전에는 저장 안 함(예전과 같음) */
    if (window.LS && LS.set) LS.set('bc3_profile', p); else localStorage.setItem('bc3_profile', JSON.stringify(p));
  } catch(e){}
}
function paint(){ var s = document.getElementById('v13meSetSum'); if (s) s.textContent = sumText(); }
var last = null;
function open(){ last = document.activeElement; sh.classList.add('on'); dim.classList.add('on'); setTimeout(function(){ var b = sh.querySelector('.ob-chip'); if (b) try { b.focus({ preventScroll:true }); } catch(e){} }, 60); }
function close(){ if (!sh.classList.contains('on')) return; sh.classList.remove('on'); dim.classList.remove('on'); paint(); if (last && last.focus) try { last.focus({ preventScroll:true }); } catch(e){} }
document.getElementById('v13meSetRow').addEventListener('click', function(){ try { if (typeof buzz === 'function') buzz(); } catch(e){} open(); });
dim.addEventListener('click', close);
sh.querySelector('.v13me-done').addEventListener('click', close);
document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
/* 칩을 누르면(예전 처리 뒤) 저장 + 요약 */
sh.addEventListener('click', function(e){ var c = e.target.closest && e.target.closest('.ob-chip'); if (c) setTimeout(function(){ save(); paint(); }, 0); });
var _show = window.show;
if (typeof _show === 'function') window.show = function(n){ var r = _show.apply(this, arguments); try { if (n === 'me') paint(); else close(); } catch(e){} return r; };
paint();
window.BCMeSet13 = { open:open, close:close, save:save };
})();
