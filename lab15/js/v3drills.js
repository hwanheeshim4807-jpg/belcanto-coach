/* v3drills — 후두 안정(#view-larynx) · 세로로 내는 소리(#view-resonance) · 모음과 딕션(#view-vowel) 실제 훈련 (훈련 12-11)
   설계: out/bc-final/검증/v3훈련설계/훈련3_설계.md (사용자 승인 2026-12-11) 그대로.
   틀(세 화면 같음): 이렇게 해요(3줄) → 예시 듣기(올바른/틀린, 합성 흉내) → 정해진 음으로 시작 → 피아노가 음을 짚음
                    → 소리 내면 실시간 지적(이유 한 줄 + 고치는 법 한 줄) → 끝나면 결과 카드.
   측정: 실시간 프레임(v3wire BCMic, 0.05초: f0·F1·F2·alpha·ring·h1h2·cpp·db) + 2.4초 묶음 엔진 판정(BCSound.analyze: throat·pressed·ring).
   흔들림 막기: 최근 0.8초 가운데값 → 같은 지적 0.6초 유지 → 빨강은 노랑을 거쳐서. 신뢰도 높음/참고/모름(모름이면 지적 안 함, 회색).
   화면을 떠나면(show·stopAll·탭 가림 visibilitychange·pagehide) 피아노·예시·마이크 모두 멈춤. 마이크 빠른 재시작은 토큰으로 막음.
   디자인의 id·클래스·함수는 지우거나 이름을 바꾸지 않음 — drillCta·stopDrill·drillDraw·drillSetStatus·show·stopAll을 감싸기만 함.
   더한 화면 요소(이렇게 해요 상자·오늘 음 띠·결과 카드·모음 지도의 '나' 점)는 모두 클래스 dx-* / id dx* — 주석 '더함(훈련 12-11)'.
   필요: v3.html(drillState·drillCta·stopDrill·stopDrills·drillDraw·drillSetStatus·ctaBtn·current·show·stopAll) · engine.js(VOICES·VOW·hzToMidi)
         · soundkit.js(BCSound) · v3wire.js(BCMic·ensureCtx) · v3more.js(BCPrefs) · parts.js(hiZone, 없어도 됨) */

/* ===================================================================================
   판정 문턱 — 전부 여기 한 곳. 나중에 실제 성악 녹음 수치로 총괄이 이 값만 바꿈.
   =================================================================================== */
window.BCDrillTH = {
  common: {
    median: 0.8,      /* 설계 0절 '흔들림 막기': 최근 0.8초 값의 가운데값(중앙값)으로 판정 */
    hold: 0.6,        /* 설계 0절: 같은 지적이 0.6초 이어질 때만 바꿈(빨강은 노랑을 거친 뒤 다시 0.6초) */
    startAfter: 1.0,  /* 설계 0절: 판정은 소리를 1초 넘게 낸 뒤부터 */
    baseMin: 1.0,     /* 설계 0절 '기준 잡기': 1~1.5초 고른 소리의 가운데값 → 쓸 만한 프레임이 1.0초어치(0.05초 × 20) 모이면 기준선 */
    baseSkip: 0.3,    /* 기준 잡기: 음 시작 0.3초는 버림(시작 흔들림·'ㅁ' 자음) — 설계 3절 'ㅁ 뒤 0.3초부터'와 같은 생각 */
    f2Hi: 1.6,        /* 설계 0절 '잘못 읽은 값 버리기': F2가 기준선의 1.6배 넘으면 LPC가 F3을 잡은 것 → 그 프레임 버림 */
    f2Lo: 0.6,        /* 같은 규칙: 0.6배 밑이면 버림 */
    minVals: 5,       /* 0.8초(16프레임) 안에 F1·F2가 5개 미만이면 포먼트 '모름'(헛경보보다 침묵) */
    engEvery: 0.6,    /* 설계 0절: 2.4초 묶음 판정을 0.5초마다 → 휴대폰 부담을 줄여 0.6초마다(앞 판정이 끝나야 다음) */
    engWin: 2.4,      /* 설계 0절: 2.4초 묶음(BCSound.analyze = 앱 발성 판정과 같은 엔진) */
    engKeep: 1.6,     /* 묶음 판정 결과를 1.6초 동안만 씀(그 뒤엔 새 판정을 기다림) */
    engMinWin: 1.0,   /* 묶음 판정에 넣을 소리가 1.0초보다 짧으면 판정하지 않음(엔진은 0.3초 넘게 필요, 여유를 둠) */
    engLoad: 3,       /* 느린 기기: 묶음 판정이 걸린 시간의 3배는 쉬었다가 다음 판정(그동안 마이크 프레임이 끊기지 않게) */
    gap: 0.35,        /* 소리가 0.35초 넘게 끊겨야 '소리 이어짐'을 새로 셈(무거운 판정 중 프레임이 몇 개 빠져도 판정이 멈추지 않게) */
    /* 더함(마이크 점검 12-11): 이어폰 없이 스피커로 들을 때 피아노 소리를 목소리로 세지 않게 */
    f0Min: 70,        /* f0 70 Hz 밑(전기 웅웅 60 Hz 등)은 목소리로 세지 않음 */
    pianoVel: 0.2,    /* 부르는 동안 피아노 세기(원래 0.34~0.38) — 메아리를 줄임 */
    echoUp: 6,        /* 메아리 크기보다 6 dB 넘게 클 때만 목소리로 셈 */
    echoVelDb: 6,     /* 메아리는 화음(세기 0.4) 동안 잼 → 부르는 동안 음(세기 0.2)은 6 dB 작다고 봄 */
    echoSeen: 10,     /* 화음 메아리가 바닥 잡음보다 10 dB 넘게 크면 '스피커 소리가 들려요'로 봄 */
    baseF1: [0.5, 1.5], /* 기준 F1이 모음 기준값의 0.5~1.5배 밖이면 다시 잡음(잡음 속 잘못 읽음) */
    baseF2: [0.6, 1.6], /* 기준 F2가 모음 기준값의 0.6~1.6배 밖이면 다시 잡음(F3을 잡은 것) */
    silentDb: -65,    /* 이보다 작으면 '소리가 안 들어와요' */
    soundDb: -55,     /* 이보다 크면 '소리는 들려요'(목소리로 안 읽힐 때) */
    maleF0: 165,      /* 파트를 안 골랐으면 처음 1초 f0 가운데값이 이보다 낮을 때 남성 기준 */
    guessSec: 1.0
  },
  lar: {
    r1Red: 1.20, r2Red: 1.08,   /* 뮤즈 5차 실측(쌍 27/164): 후두 올림을 잘 가르는 문턱이 없어 빨강은 드물게(원래 설계 1.20/1.12에서 F2만 1.08로) — 검증/v3훈련설계/뮤즈5차_분석.md */
      /* 설계 1(d): 기준선 대비 F1/F1₀ > 1.20 그리고 F2/F2₀ > 1.12 → '후두가 올라갔어요' 빨강 */
    r1Warn: 1.10, r2Warn: 1.00, /* 뮤즈 5차: 조합 중 가장 나음(후두 올림 30% 잡음, 편한 소리 헛경보 13%). 원래 1.12/1.08 */
    /* 설계 1(d): 노랑 단계 F1 > 1.12배 그리고 F2 > 1.08배 → '후두가 조금 올라가요' */
    darkR1: 1.05, darkR2: 0.90, /* 뮤즈 5차: 후두 누름은 F2 ×0.91, F1 거의 그대로. 원래 0.88/0.85 */
    /* 설계 1(d): '소리가 무겁고 먹혔어요' F1 < 0.88배 그리고 F2 < 0.85배 */
    darkAlpha: 99,  /* 뮤즈 5차: 누른 소리에서 alpha 차이 없음(0 dB) → 밝기 조건은 끔(99). 원래 −6 */
                 /* 설계 1(d): 그리고 alpha가 기준선보다 6 dB 넘게 어두움(노랑까지만, 참고) */
    hiF0: 0.8,                  /* 설계 1(d): f0 > 0.8×F1₀이면 포먼트가 음을 따라 올라갈 수밖에 없는 높이 → 모름 */
    dotK: 13,                   /* 설계 1(d) 후두 점: cy = 57 − (ln r1 + ln r2)/2 ÷ ln1.12 × 13 */
    warnNotes: 3                /* 더함(마이크 점검 12-11): '조금 올라가요'(노랑)는 두 음 넘게(세 음째까지) 이어질 때만 결과에 셈 — 화면 색은 그대로 */
  },
  res: {
    f2Red: 9,      /* 뮤즈 5차: 찢은/세로 소리의 F2 차이를 실측에서 못 찾음(×0.99~1.02) → 빨강은 끄고(9) 노랑(참고)만. 원래 1.25 */
      /* 설계 2(d): F2/F2₀ > 1.25 그리고 F1/F1₀ < 1.12 그리고 alpha ≥ 기준 +3 dB → '옆으로 찢어진 소리예요' 빨강 */
    f2Warn: 1.25,  /* 뮤즈 5차: 아주 심하게 퍼졌을 때만 노랑. 원래 1.15 */
     /* 설계 2(d): F2/F2₀ 1.15~1.25는 노랑 */
    f1Max: 1.12,   /* 설계 2(d): F1/F1₀ < 1.12(F2만 오름 = 입이 옆으로 퍼짐). F1도 오르면 '후두가 올라갔거나 입이 퍼졌어요'로 묶음 */
    alphaUp: 3,    /* 설계 2(d): alpha ≥ 기준선 +3 dB(밝고 납작해짐) */
    jawF1: 0.8,    /* 설계 2(d) '턱이 덜 열렸어요': '아'에서 F1 < max(0.8×모음 기준 F1, 1.1×f0) — 모음 기준 남 650 / 여 800 Hz(engine VOW) */
    jawF0: 1.1,    /* 같은 식의 1.1×f0 */
    jawUp: 1,      /* '음이 오르는데'만: 시작음보다 1반음 넘게 높을 때만 턱 판정(첫 음엔 안 함) */
    meterLo: 0.6, meterHi: 1.3, /* 설계 2(c) 막대 = 턱 열림(모음별 F1 범위 안의 위치): 모음 기준 F1의 0.6배 → 0%, 1.3배 → 100% */
    ringWarnU: false            /* '우'의 '공명이 약해요'(노랑): 합성 좋은 '우' 24곳 중 9곳에 잘못 걸림(12-11 시험) → 헛경보보다 침묵, 빨강(없음)만 지적. true면 노랑도 지적 */
  },
  vow: {
    m: { a:[650,1080], e:[440,1800], i:[290,2150], o:[430,800], u:[320,700] },   /* 설계 3(d): 모음 기준값(engine VOW, Hz) 남 F1/F2 */
    f: { a:[800,1200], e:[500,2000], i:[320,2500], o:[500,900], u:[360,800] },   /* 설계 3(d): 여 F1/F2 */
    scale: { soprano:1.04, mezzo:1.0, alto:0.96, tenor:1.06, baritone:0.98, bass:0.94 }, /* 성부별 성도 길이 차이(voice.js REF_TUNE fs·diction.js target과 같은 생각, 대략 ±7%) — 모음 기준값에 곱함 */
    spreadF2: 1.3, /* 설계 3(d): 고른 모음 '아'에서 F2 > 기준 F2×1.3 */
    spreadF1: 0.8, /* 설계 3(d): 그리고 F1 ≥ 기준 F1×0.8(F2만 높음) → '옆으로 찢어진 아예요' */
    hold: 0.8,     /* 설계 3(d): '○가 △처럼 들려요'는 그 차이가 0.8초 이어질 때 */
    hiF1: 0.75,    /* 설계 3(d) 높은 음 모음 수정: f0 > 고른 모음 F1×0.75(엔진 hiZone과 같은 생각) → 지적 안 함 */
    refMale: 'iu'  /* 설계 3(d): 남성 '이'·'우'는 참고(노랑까지만) — 남성 '이'는 엔진 조임 판정도 참고로 낮춤 */
  }
};

(function(){
'use strict';
if(typeof drillState==='undefined'||!drillState.larynx||!drillState.resonance||!drillState.vowel||!document.getElementById('larCard'))return;
var TH=window.BCDrillTH,C=TH.common;
function E(id){return document.getElementById(id);}
function setT(el,s){if(el&&el.textContent!==s)el.textContent=s;}
function med(a){if(!a||!a.length)return null;var b=a.slice().sort(function(x,y){return x-y;}),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2;}
function clamp(v,a,b){return v<a?a:(v>b?b:v);}
function voiceId(){try{var v=window.BCPrefs&&BCPrefs.voice?BCPrefs.voice():'tenor';return (typeof VOICES!=='undefined'&&VOICES[v])?v:'tenor';}catch(e){return 'tenor';}}
function VV(){return (typeof VOICES!=='undefined'&&VOICES[voiceId()])||{def:57,female:false};}
/* 더함(마이크 점검 12-11): 파트를 안 골랐으면 처음 1초 목소리 높이로 남·여 기준을 고름(GUESS 'm'|'f'|null) */
var GUESS=null;
function partUnknown(){try{if(window.BCDay&&BCDay.unknown&&BCDay.unknown())return true;/* bc-65: '모르겠어요'는 저장된 기본 파트(알토)로 보지 않음 */var p=window.BCPrefs&&BCPrefs.get?BCPrefs.get():null,s=p&&p.part;if(!s){var raw=localStorage.getItem('bc3_part');s=raw?JSON.parse(raw):null;}
  return !s||s==='모르겠어요'||(typeof PART_V!=='undefined'&&!PART_V[s]);}catch(e){return true;}}
function voiceJ(){if(GUESS&&partUnknown())return GUESS==='m'?'baritone':(typeof VOICES!=='undefined'&&VOICES[voiceId()]&&VOICES[voiceId()].female?voiceId():'alto');return voiceId();}
function fem(){if(GUESS&&partUnknown())return GUESS==='f';return !!VV().female;}
var NK=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'],NE=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
function ko(m){m=Math.round(m);return NK[((m%12)+12)%12]+(Math.floor(m/12)-1);}
function en(m){m=Math.round(m);return NE[((m%12)+12)%12]+(Math.floor(m/12)-1);}
function midiOf(f){if(!(f>0))return null;return (typeof hzToMidi==='function')?hzToMidi(f):69+12*Math.log(f/440)/Math.LN2;}
function actx(){try{return window.ensureCtx?ensureCtx():null;}catch(e){return null;}}
var VKO={a:'아',e:'에',i:'이',o:'오',u:'우'},VSYL={a:'마',e:'메',i:'미',o:'모',u:'무'},VORDER=['i','e','a','o','u'];
var STEPS=[0,2,4,5,7,5,4,2,0];
var ROUNDS={larynx:5,resonance:5,vowel:2};

/* ---------- 모양(더함(훈련 12-11)) — 디자인 미리보기(v3drills-preview.html)의 dx-* 그대로 + 넘침 막기 ---------- */
var css=document.createElement('style');
css.textContent=
'.dx-guide{background:#fff;border:1px solid rgba(25,31,40,.07);border-radius:16px;padding:12px 14px;margin:0 0 14px}'+
'.dx-guide h3{margin:0 0 6px;font-size:13px;line-height:18px;font-weight:800;color:var(--teal-dark)}'+
'.dx-guide ol{list-style:none;margin:0;padding:0;counter-reset:dxg}'+
'.dx-guide li{position:relative;padding-left:24px;font-size:14px;line-height:21px;color:var(--ink-2);margin-top:4px;overflow-wrap:anywhere}'+
'.dx-guide li::before{counter-increment:dxg;content:counter(dxg);position:absolute;left:0;top:2px;width:17px;height:17px;border-radius:50%;background:var(--teal-soft);color:var(--teal-dark);font-size:11px;font-weight:800;line-height:17px;text-align:center}'+
'.dx-guide li b{color:var(--ink)}'+
'.dx-ex{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}'+
'.dx-exbtn{flex:1 1 0;min-width:120px;min-height:40px;border-radius:999px;border:1.5px solid var(--teal);background:#fff;color:var(--teal-dark);font-size:14px;font-weight:700;font-family:inherit;cursor:pointer}'+
'.dx-exbtn.dx-wrong{border-color:#B9C2CC;color:var(--ink-2)}'+
'.dx-exbtn.dx-on{background:var(--teal-soft)}'+
'.dx-exbtn[disabled]{opacity:.45;cursor:default}'+
'.dx-exnote{margin:6px 0 0;font-size:12px;line-height:17px;color:var(--sub)}'+
'.dx-plan{margin-top:14px;min-width:0}'+
'.dx-planhd{font-size:12px;font-weight:700;color:var(--sub);overflow-wrap:anywhere}'+
'.dx-plan .scale-row{margin-top:6px;flex-wrap:nowrap}'+
'.dx-plan .scale-row span{flex:1 1 0;min-width:0;font-size:11.5px;letter-spacing:-0.04em;padding:6px 0;overflow:hidden;white-space:nowrap;text-overflow:clip}'+
'.dx-plan .scale-row span.dx-c-good{background:var(--good);color:#fff}'+
'.dx-plan .scale-row span.dx-c-warn{background:var(--warn);color:#fff}'+
'.dx-plan .scale-row span.dx-c-bad{background:var(--bad);color:#fff}'+
'.drill-card.dx-good{background:var(--good-soft)}.drill-card.dx-good .drill-status{color:var(--good-dark)}'+
'.drill-card.dx-warn{background:var(--warn-soft)}.drill-card.dx-warn .drill-status{color:var(--warn-dark)}'+
'.drill-card.dx-bad{background:var(--bad-soft)}.drill-card.dx-bad .drill-status{color:var(--bad-dark)}'+
'.drill-card.dx-wait .drill-status{color:var(--sub)}'+
'.drill-card.dx-base .drill-status{color:var(--teal-dark)}'+
'.drill-card.dx-good .dr-val{color:var(--good)}.drill-card.dx-warn .dr-val{color:var(--warn-dark)}.drill-card.dx-bad .dr-val{color:var(--bad)}.drill-card.dx-wait .dr-val{color:var(--sub)}'+
'.drill-card.dx-good .drill-meter i{background:var(--good)}.drill-card.dx-warn .drill-meter i{background:var(--warn)}.drill-card.dx-bad .drill-meter i{background:var(--bad)}'+
'.drill-card[data-dx] .drill-read .dr-label{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'.drill-card[data-dx] .drill-read .dr-val{font-size:17px;white-space:nowrap;flex:0 0 auto}'+
'.drill-card[data-dx] .drill-sub{white-space:pre-line}'+
'.drill-card[data-dx] .drill-status,.drill-card[data-dx] .drill-sub{overflow-wrap:anywhere}'+
'.dx-tag{display:inline-block;vertical-align:3px;margin-left:6px;padding:2px 7px;border-radius:999px;background:#fff;color:var(--sub);font-size:11px;font-weight:700;line-height:15px;border:1px solid var(--line)}'+
'.dx-result{margin-top:16px;background:#fff;border:1px solid rgba(25,31,40,.07);border-radius:16px;padding:14px}'+
'.dx-result h3{margin:0 0 8px;font-size:16px;font-weight:800}'+
'.dx-rdots{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px}'+
'.dx-rd{flex:1 1 0;min-width:44px;text-align:center;padding:6px 0;border-radius:999px;color:#fff;font-size:12.5px;font-weight:700;background:#B0B8C1}'+
'.dx-rd.dx-c-good{background:var(--good)}.dx-rd.dx-c-warn{background:var(--warn)}.dx-rd.dx-c-bad{background:var(--bad)}'+
'.dx-result p{margin:4px 0 0;font-size:14.5px;line-height:21px;color:var(--ink-2);overflow-wrap:anywhere}'+
'.dx-result p.dx-next{color:var(--teal-dark);font-weight:700}'+
'.dx-again{margin-top:10px;min-height:40px;padding:0 16px;border-radius:999px;background:var(--teal-soft);color:var(--teal-dark);font-size:14px;font-weight:700;border:0;font-family:inherit;cursor:pointer}'+
'#view-vowel .dx-vrow .drill-btn{flex:1 1 0;min-width:0;padding:8px 4px}'+
'#dxVowMeTxt{fill:#191F28 !important}'+
/* 더함(뮤즈6 12-11): 글 줄이기 — '이렇게 해요' 3줄·디자인 단계 3줄은 감춤(요소는 그대로), 빈 상태 글은 자리 없앰, 그림 자리 */
'.dx-guide{background:none;border:0;padding:0;border-radius:0}.dx-guide>h3,.dx-guide>ol{display:none}.dx-guide .dx-ex{margin-top:0}'+
'#view-larynx .drill-steps,#view-resonance .drill-steps,#view-vowel .drill-steps{display:none}'+
'.drill-card[data-dx] .drill-status:empty,.drill-card[data-dx] .drill-sub:empty{display:none}'+
'.dx6-figs{display:grid;grid-template-columns:minmax(0,1fr);gap:10px;margin-top:14px;justify-items:center}'+
/* 더함(디자인 11차 D28): 아이폰 SE(높이 667)처럼 낮은 화면에서 후두 그림·연습 그림을 줄여 판정 글이 아래 단추 줄에 가리지 않게 */
'#larNote,#resNote,#vowNote{scroll-margin-bottom:calc(var(--tab-h,64px) + var(--cta-h,76px) + 16px)}'+
'@media (max-height:700px) and (orientation:portrait){#view-larynx .dx6-fig{max-width:240px;margin:0 auto}#view-larynx .drill-svg{height:72px;width:auto;max-width:100%;margin-left:auto;margin-right:auto}}'+
'.dx6-fig{margin:0;width:100%;max-width:320px;background:#fff;border:1px solid rgba(25,31,40,.07);border-radius:16px;overflow:hidden}'+
'.dx6-fig .dx6-svg,.dx6-fig .dx6-img{display:block;width:100%;height:auto;aspect-ratio:3/2}.dx6-fig .dx6-img[hidden]{display:none}'+
'@media (min-width:600px){.dx6-figs.dx6-two{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
'@media (orientation:landscape) and (max-height:500px){.dx6-fig{max-width:260px}}'+
'.drill-view.dx6-run .dx6-figs{display:none}';
document.head.appendChild(css);

/* ---------- 화면 요소 더하기 ---------- */
var CFG={
  larynx:{card:'larCard',st:'larStatus',sub:'larSub',read:'larRead',note:'larNote',title:'후두 안정',
    guide:['음이 올라가도 목울대(후두)가 따라 올라가지 않게 연습해요.','<b>허밍</b>은 입을 다물고 “음—” 하고 코로 울리는 소리예요. 피아노를 따라 “음—마아아” 하고 입을 열어요.','점이 초록 띠 안에 있으면 좋아요. 띠 위로 나가면 후두가 올라간 거예요.']},
  resonance:{card:'resCard',st:'resStatus',sub:'resSub',read:'resRead',note:'resNote',title:'세로로 내는 소리',
    guide:['음이 오를수록 턱을 세로로 열어, 울림이 막히지 않게 연습해요.','피아노를 따라 “아—”로 도레미파솔파미레도. 처음엔 손가락 하나, 음이 오를수록 둘까지 턱을 내려요.','봉우리(첫 울림)가 점선(부르는 음)보다 오른쪽에 있고, 막대(턱 열림)가 음과 함께 늘면 좋아요.']},
  vowel:{card:'vowCard',st:'vowStatus',sub:'vowSub',read:'vowRead',note:'vowNote',title:'모음과 딕션',
    guide:['모음 다섯 개를 또렷하고 순수하게 내는 연습이에요.','피아노 음에 맞춰 “미—메—마—모—무”를 하나씩 길게 불러요. ‘ㅁ’은 짧게, 모음은 길게.','검은 점(내 소리)이 지금 모음 동그라미 안에 들어가면 좋아요.']}
};
var UI={};
function mk(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;}
function buildUI(key){var cf=CFG[key],card=E(cf.card);if(!card)return;card.setAttribute('data-dx',key);var u=UI[key]={card:card};
  /* 더함(훈련 12-11): 이렇게 해요 3줄 + 예시 단추 2개 — drill-card 맨 위 */
  var g=mk('div','dx-guide');g.innerHTML='<h3>이렇게 해요</h3><ol><li>'+cf.guide.join('</li><li>')+'</li></ol>';
  var ex=mk('div','dx-ex');u.exGood=mk('button','dx-exbtn','▶ 올바른 예 듣기');u.exBad=mk('button','dx-exbtn dx-wrong','▶ 틀린 예 듣기');
  u.exGood.type='button';u.exBad.type='button';ex.appendChild(u.exGood);ex.appendChild(u.exBad);g.appendChild(ex);
  u.exNote=mk('p','dx-exnote','');g.appendChild(u.exNote);card.insertBefore(g,card.firstChild);u.guide=g;
  u.exGood.addEventListener('click',function(){exPlay(key,false);});u.exBad.addEventListener('click',function(){exPlay(key,true);});
  /* 더함(훈련 12-11): 오늘 음 띠 — .drill-row 바로 뒤, v3.html .scale-row 모양 그대로 */
  var row=card.querySelector('.drill-row'),plan=mk('div','dx-plan');plan.innerHTML='<div class="dx-planhd"><span></span></div><div class="scale-row"></div>';
  if(row&&row.nextSibling)card.insertBefore(plan,row.nextSibling);else card.appendChild(plan);u.plan=plan;u.planHd=plan.querySelector('.dx-planhd span');u.band=plan.querySelector('.scale-row');
  if(key==='vowel'&&row)row.classList.add('dx-vrow');
  /* 더함(훈련 12-11): 결과 카드 — 오늘 음 띠 뒤, 끝났을 때만 보임 */
  var res=mk('div','dx-result');res.style.display='none';res.innerHTML='<h3></h3><div class="dx-rdots"></div><p class="dx-r1"></p><p class="dx-r2"></p><p class="dx-next"></p><button type="button" class="dx-again">다시 하기</button>';
  card.insertBefore(res,plan.nextSibling);u.res=res;
  res.querySelector('.dx-again').addEventListener('click',function(){if(!DS[key].run)window.drillCta(key);});
  u.panel=card.querySelector('.drill-panel');
  /* status 글 + (참고) 표 */
  u.st=E(cf.st);u.sub=E(cf.sub);u.read=E(cf.read);u.note=E(cf.note);}
buildUI('larynx');buildUI('resonance');buildUI('vowel');
if(!UI.larynx||!UI.resonance||!UI.vowel)return;
/* 더함(훈련 12-11): 모음 지도에 검은 '나' 점(svg 원 하나 + 글자) */
(function(){var any=document.querySelector('#view-vowel .vow-dot'),svg=any&&any.ownerSVGElement;if(!svg)return;var NS='http://www.w3.org/2000/svg';
  var c=document.createElementNS(NS,'circle');c.setAttribute('id','dxVowMe');c.setAttribute('r','6.5');c.setAttribute('fill','#191F28');c.setAttribute('stroke','#FFFFFF');c.setAttribute('stroke-width','2.2');c.style.display='none';
  var t=document.createElementNS(NS,'text');t.setAttribute('id','dxVowMeTxt');t.textContent='나';t.style.display='none';svg.appendChild(c);svg.appendChild(t);UI.vowel.me=c;UI.vowel.meTxt=t;})();

/* ===================================================================================
   상태
   =================================================================================== */
function newD(key){return{key:key,run:false,tok:0,timers:[],iv:0,segs:[],round:0,base:null,baseF:[],baseTry:0,win:[],runStart:null,lastV:-9,lastFT:-1,
  shown:null,cand:null,eng:null,engBusy:false,engT:-9,engNext:0,rr:{},events:[],syl:[],root0:0,top:0,tEnd:0,mode:'',micOk:false,done:false,msg:'',
  /* 더함(마이크 점검 12-11) */lvs:{},eb:null,fb:null,chordDb:null,floorDb:null,echoDb:null,echoOn:false,guessOn:false,guessF:[],baseBad:0,baseBadSeg:-1,larRun:null,quietDone:false,rl:[]};}
var DS={larynx:newD('larynx'),resonance:newD('resonance'),vowel:newD('vowel')};
function mine(key){return key==='larynx'||key==='resonance'||key==='vowel';}
function rootOf(key){var d=VV().def||57;return key==='vowel'?d-3:d-5;} /* 설계 0절 표: 세로 소리·후두 시작음 def−5, 모음 시작음 def−3 */
/* F13·F8·F9(리뷰 12-11): 후두 안정·세로 소리의 시작음과 판 수 — 맨 위 음(시작음+판−1+5도)이 파사지오를 조금 넘게.
   남성 = parts.js 첫 전환 아래 끝~둘째 위 끝(테너 레4~솔4), 여성 = 첫 전환(미4~솔4 근처) 위. 기본: 띠 위 1반음, 전문가 +1(한 판 더),
   '고음이 어려워요' +2(두 판 더). 그 파트 음역 맨 위(VOICES.hi)−1을 넘지 않음. 원래 값(def−5 · 5판)보다 낮아지지는 않음.
   목이 뻐근한 날(BCDay.light) = def−6에서 3판(위가 def+3). 파트 모름(음역 재기 전) = 솔3에서 3판(솔3~미4, 남녀 함께 낼 수 있는 쪽). 모음은 그대로 */
var ROUNDS0={larynx:5,resonance:5,vowel:2};
function plan(key){var V=VV(),d=V.def||57,day=window.BCDay;
  if(key==='vowel'){var vr=d-3;if(day&&day.light())vr=d-5;if(day&&day.unknown()){var M0=day.range();vr=M0?Math.max(M0.lo+2,Math.min(M0.hi-4,Math.round((M0.lo+M0.hi)/2)-2)):57;}
    /* 고침 12-22: 여성 '이'·'우'만 골라 연습할 때 — F1이 낮아 이 높이에선 모음을 못 재므로(judgeVow의 hiF1) 잴 수 있는 음으로 내림.
       파트 음역 아래 끝(V.lo)보다 낮아야 하면(소프라노 '이') 내리지 않고, 결과에서 이 높이에서는 재지 않는다고 알림. 전체 순서는 음을 그대로 둠 */
    var st=2,mv=modeOf('vowel');if((mv==='i'||mv==='u')&&fem()){var top=Math.floor(69+12*Math.log2(vref(mv)[0]*TH.vow.hiF1/440)-0.4),lo=V.lo||57;
      if(vr+2>top&&top>=lo){vr=Math.min(vr,top);st=vr-1>=lo?-1:0;}}
    return{root:vr,N:ROUNDS0.vowel,step:st};}
  if(day&&day.unknown()){var M=day.range();if(!M)return{root:55,N:3};var n=(M.hi-M.lo)>=14?5:3;return{root:Math.max(M.lo+1,M.hi-1-7-(n-1)),N:n};}
  if(day&&day.light())return{root:d-6,N:3};
  var N=ROUNDS0[key],root=d-5,hiC=typeof profileConcerns!=='undefined'&&profileConcerns.indexOf('고음이 어려워요')>=0,ex=typeof level!=='undefined'&&level==='expert';
  var zone=null;try{var vb=window.BCPass&&BCPass.band(voiceId());zone=vb?vb.hi:null;}catch(e){}
  if(zone==null)return{root:root,N:N};
  var target=zone+1+(ex?1:0)+(hiC?2:0);N+=(ex?1:0)+(hiC?2:0);target=Math.min(target,(V.hi||d+15)-1);
  root=Math.max(root,target-7-(N-1));return planTop(key,{root:root,N:N},ex);}
/* 고침 최종리뷰 12-13(소프라노 교수 2·테너 4·알토 6): 맨 위 음을 v3.html 음역 표(partRangeFor)에 맞춤.
   - 전문가의 '높은 음에서 턱 열기'는 파트 고음까지(소프라노 라5·테너 도5 …). 판은 8번까지만 늘리고 시작음을 올림. 초보·후두 안정은 그대로
   - 잰 내 음역이 있으면 그 꼭대기를 넘지 않음(재활 중이라 편한 꼭대기가 낮은 사람): 시작음을 내리고, 그래도 넘으면 판 수를 줄임 */
function planTop(key,pl,ex){var PR=null,PX=null;try{PR=typeof partRangeFor==='function'?partRangeFor(voiceId()):null;PX=PR?partRangeFor(voiceId(),'expert'):null;}catch(e){}
  if(!PR)return pl;var root=pl.root,N=pl.N,top=root+N-1+7;
  if(key==='resonance'&&ex&&PR.hi>top){N=Math.min(8,Math.max(N,PR.hi-7-root+1));root=Math.max(root,PR.hi-7-(N-1));top=root+N-1+7;}
  /* 잰 꼭대기(파트 한계 안) — 초보 사다리 꼭대기가 아니라 잰 값 그대로 */
  if(PX&&PX.mine&&PX.hi<top){root=Math.max(PX.lo,PX.hi-7-(N-1));while(N>2&&root+N-1+7>PX.hi)N--;}
  /* 고침 12-22: 시작음이 파♯4(370 Hz) 이상이면 기준(내 편한 자리)을 못 잡으므로, 첫 판만 미4에서 불러 기준을 잡고 둘째 판부터 원래 자리 */
  return key==='resonance'&&root>=66?{root:root,N:N,r1:64}:{root:root,N:N};}
function rootAt(D,r){return D.key==='vowel'?D.root0+(r-1)*(D.vstep!=null?D.vstep:2):(r<=1&&D.r1!=null)?D.r1:D.root0+(r-1);}
/* 남성이 '아'를 덮기 시작하는 음(첫 전환 아래 끝, 테너 레4) — 그 위로는 턱을 더 여는 대신 모음을 살짝 닫아 이음. 여성·파트 모름은 null */
function coverFrom(){try{if(fem())return null;var b=window.BCPass&&BCPass.band(voiceJ());return b?b.lo:null;}catch(e){return null;}}
function coverName(){var c=coverFrom();return c==null?'':ko(c);}
function rootOf(key){var p=plan(key);return p.r1!=null?p.r1:p.root;}
function modeOf(key){return drillState[key].mode;}
function vowelOf(key,seg){if(key==='larynx')return 'a';if(key==='resonance')return modeOf('resonance')||'a';return (seg&&seg.vowel)||'a';}
function vref(v){var g=fem()?TH.vow.f:TH.vow.m,sc=(GUESS&&partUnknown())?1:(TH.vow.scale[voiceId()]||1),r=g[v]||g.a;return [r[0]*sc,r[1]*sc];}

/* ===================================================================================
   판정(순수 함수 — 시험에서 바로 부름). 반환 {k,q,conf,t,s,tw,sw,read}
   q: good/warn/bad · none(모름, 회색) / conf: 'mid'(보통·지적함) · 'ref'(참고, 노랑까지만)
   =================================================================================== */
var TXT={
  throat:{k:'throat',q:'bad',conf:'mid',t:'목을 조였어요',s:'소리 반으로, ‘하’ 하듯 가볍게',read:'조임'},
  throatV:{k:'throat',q:'bad',conf:'mid',t:'목을 조였어요',s:'소리 반으로, ‘하’ 하듯 가볍게',read:'조임'}
};
function cp(o){var r={};for(var k in o)r[k]=o[k];return r;}
var UNK_NOISY={k:'unk',q:'none',t:'소리가 작거나 시끄러워 못 재요',s:'폰을 입에서 한 뼘, 조용한 곳에서',read:'못 재요'};/* 더함(마이크 점검 12-11) */
function judgeLar(m,base,eng){var L=TH.lar;
  if(eng&&eng.throat)return cp(TXT.throat);
  if(!base)return{k:'unk',q:'none',t:'기준을 못 잡았어요',s:'편한 음에서 “마—” 크게',read:'못 재요'};
  /* 더함(마이크 점검 12-11): '못 재요'를 원인별로 — 높이 탓 / 소리가 작거나 시끄러움 */
  if(m&&m.f0>0&&(m.f0>=380||m.f0>L.hiF0*base.F1))return{k:'unk',q:'none',t:'이 높이에서는 못 재요',s:'음이 내려오면 다시 봐요',read:'못 재요'};
  if(!m||m.F1==null||m.F2==null||!(m.f0>0))return cp(UNK_NOISY);
  var r1=m.F1/base.F1,r2=m.F2/base.F2;
  if(r1>L.r1Red&&r2>L.r2Red)return{k:'lar',q:'bad',conf:'mid',t:'후두가 올라갔어요',s:'턱·혀 힘 빼고 하품하듯',tw:'조금 올라가요',sw:'턱·혀 힘 빼고 하품하듯',read:'올라감',r1:r1,r2:r2};
  if(r1>L.r1Warn&&r2>L.r2Warn)return{k:'lar',q:'warn',conf:'mid',t:'조금 올라가요',s:'턱·혀 힘 빼고 하품하듯',read:'조금 올라감',r1:r1,r2:r2};
  if(r1<L.darkR1&&r2<L.darkR2&&m.alpha!=null&&base.alpha!=null&&m.alpha<base.alpha+L.darkAlpha)
    return{k:'dark',q:'warn',conf:'ref',t:'먹힌 소리예요',s:'누르지 말고 말하듯 편하게',read:'무거움',r1:r1,r2:r2};
  return{k:'good',q:'good',t:'편안한 자리예요',s:'음이 올라도 그대로',read:'편안한 자리',r1:r1,r2:r2};}

function judgeRes(m,base,eng,ci){var R=TH.res,v=ci.vowel||'a';
  if(eng&&eng.throat){var o=cp(TXT.throat);o.s='소리 반으로, 가볍게 다시';if(v==='i'&&!ci.female)o.conf='ref';return o;}
  var fUnk=!base||!m||m.F1==null||m.F2==null||!(m.f0>0)||m.f0>=380,r1=null,r2=null;
  if(!fUnk){r1=m.F1/base.F1;r2=m.F2/base.F2;
    if(v!=='u'){/* '우'는 F2를 자주 잘못 잡아 찢어짐 판정을 쉼(설계 2(d)) */
      var aUp=m.alpha!=null&&base.alpha!=null&&m.alpha>=base.alpha+R.alphaUp,cf=v==='a'?'mid':'ref';
      if(r2>R.f2Red&&r1>=R.f1Max)return{k:'larsp',q:'warn',conf:'ref',t:'옆으로 퍼져요',s:'입꼬리 놓고 하품하듯',read:'울림이 올라가요'};
      if(r2>R.f2Red&&r1<R.f1Max&&aUp)return{k:'spread',q:'bad',conf:cf,t:'옆으로 찢어졌어요',s:'입꼬리 놓고 턱은 세로로',tw:'옆으로 퍼져요',sw:'입꼬리 놓고 턱은 세로로',read:'옆으로 퍼짐'};
      if(r2>R.f2Warn&&r1<R.f1Max&&aUp)return{k:'spread',q:'warn',conf:cf,t:'옆으로 퍼져요',s:'입꼬리 놓고 턱은 세로로',read:'조금 퍼짐'};}}
  if(eng&&eng.ring==='bad')return{k:'ring',q:'bad',conf:'mid',t:'울림이 없어요',s:'하품하듯, 소리는 앞으로',tw:'울림이 약해요',sw:'하품하듯, 소리는 앞으로',read:'울림 없음'};
  if(eng&&eng.ring==='warn'&&(v!=='u'||R.ringWarnU))return{k:'ring',q:'warn',conf:'mid',t:'울림이 약해요',s:'하품하듯, 소리는 앞으로',read:'울림 약함'};
  /* 고침 최종리뷰 12-13(테너 5): 남성은 전환(파사지오)부터 위로는 '아'를 '어' 쪽으로 살짝 닫아 덮는 것(커버)이 맞음 → F1이 내려가도 '턱이 덜 열렸어요'로 벌주지 않음.
     '턱이 덜 열렸어요'는 여성, 그리고 남성의 전환 아래에서만. 글은 한 음 판정(parts.js '전환 위 — 모음을 조금 닫아요')과 같은 말 */
  if(!fUnk&&v==='a'&&!ci.cover&&ci.midi!=null&&ci.root!=null&&ci.midi>ci.root+R.jawUp&&m.F1<base.F1&&m.F1<Math.max(R.jawF1*vrefRaw('a')[0],R.jawF0*m.f0))
    return{k:'jaw',q:'warn',conf:'ref',t:'턱이 덜 열렸어요',s:'음 오를수록 턱을 세로로',read:'턱 열림 조금'};
  if(fUnk){/* 더함(마이크 점검 12-11): 원인별 — 기준 없음 / 높이 탓 / 소리가 작거나 시끄러움 */
    var hiU=m&&m.f0>=380,u0=!base?{t:'기준을 못 잡았어요'}:(hiU?{t:'이 높이에서는 못 재요'}:UNK_NOISY);
    /* 고침 최종리뷰 12-13: 높아서 못 재는 구간 — 남성 전환 위는 '살짝 닫아요', 여성 고음은 '세로로 더 열어요'(한 음 판정의 포먼트 맞추기 안내와 같은 말) */
    var hiS=base&&hiU?(ci.cover?'‘아’를 ‘어’ 쪽으로 살짝 닫아요':(ci.female?'턱을 세로로 더 열어요':'')):'';
    return{k:'unk',q:'none',t:u0.t,s:eng&&eng.ring==='good'?'울림은 살아 있어요':(hiS||(base&&!hiU?UNK_NOISY.s:'울림·조임은 계속 봐요')),read:'못 재요'};}
  if(ci.cover)return{k:'good',q:'good',t:'잘 이어져요',s:eng&&eng.ring==='good'?'울림도 살아 있어요':'‘아’를 ‘어’ 쪽으로 살짝 닫아요',read:null};
  return{k:'good',q:'good',t:'세로로 열렸어요',s:eng&&eng.ring==='good'?'울림도 살아 있어요':'이대로 이어가요',read:null};}
function vrefRaw(v){var g=fem()?TH.vow.f:TH.vow.m;return g[v]||g.a;}

var VFIX={ie:'혀를 앞쪽 위로 더',ei:'입을 조금 더 열어요',ao:'입술 풀고 턱을 내려요',ou:'입을 조금 더 열어요',uo:'입술을 더 내밀어요',oa:'입술을 동그랗게 모아요'};
var VDEF={a:'턱을 세로로 내려요',e:'혀 앞, 입은 조금만',i:'혀를 앞쪽 위로',o:'입술을 동그랗게',u:'입술을 내밀어요'};
function nearestVowel(F1,F2){var best=null,bd=1e9;for(var i=0;i<VORDER.length;i++){var v=VORDER[i],r=vref(v),d=Math.pow(Math.log(F1/r[0]),2)+Math.pow(Math.log(F2/r[1]),2);if(d<bd){bd=d;best=v;}}return best;}
function judgeVow(m,eng,ci){var V=TH.vow,tg=ci.target||'a',ref=vref(tg),male=!ci.female,refV=male&&V.refMale.indexOf(tg)>=0;
  if(eng&&eng.throat){var o=cp(TXT.throatV);if(male&&tg==='i')o.conf='ref';return o;}
  if(m&&m.f0>0&&(m.f0>=380||m.f0>ref[0]*V.hiF1))return{k:'hi',q:'none',t:'높은 음은 열려도 돼요',s:'편하게 열어요',read:'—'};
  if(!m||m.F1==null||m.F2==null||!(m.f0>0))return cp(UNK_NOISY);/* 더함(마이크 점검 12-11): 잡음·작은 소리로 못 잰 것은 '높은 음' 탓으로 말하지 않음 */
  if(tg==='a'&&m.F2>ref[1]*V.spreadF2&&m.F1>=ref[0]*V.spreadF1)return{k:'spread',q:'bad',conf:'mid',t:'찢어진 ‘아’예요',s:'입꼬리 놓고 턱은 세로로',tw:'‘아’가 조금 퍼져요',sw:'입꼬리 놓고 턱은 세로로',read:'찢어짐'};
  var nv=nearestVowel(m.F1,m.F2);
  if(nv&&nv!==tg){var t='‘'+VKO[nv]+'’처럼 들려요',fx=VFIX[tg+nv]||VDEF[tg];
    return{k:'v_'+nv,q:ci.prior>=1?'bad':'warn',conf:refV?'ref':'mid',t:t,s:fx,tw:t,sw:fx,read:'‘'+VKO[nv]+'’ 쪽',heard:nv};}
  if(eng&&eng.ring&&eng.ring!=='good'&&'aei'.indexOf(tg)>=0)return{k:'ring',q:'warn',conf:'mid',t:'울림이 약해요',s:'목 안 넓히고 앞으로',read:'울림 약함'};
  return{k:'good',q:'good',conf:refV?'ref':'mid',t:'또렷한 ‘'+VKO[tg]+'’예요',s:ci.next?'그대로 ‘'+VSYL[ci.next]+'’로':'그대로 이어가요',read:VKO[tg]+' ✓'};}

/* 2.4초 묶음 엔진 판정 읽기 → {throat:bool, ring:'good'|'warn'|'bad'|null(모름)} */
function engRead(a,voice,vowel){if(!a||!a.ok)return null;var F=a.F||[],V=(typeof VOICES!=='undefined'&&VOICES[voice])||{},s=a.s||{};
  /* 조임: 앱 실시간 판정(v3wire bcPressed)과 같은 뼈대 — 눌림(pressed)·pressGuard(여성 고음은 뺌)·목 힘(throat) 근거.
     단 이 훈련에서 따로 보거나 스케일 때문에 생기는 근거는 뺌: '비브라토 없음'(혼자서는 약함)·'음정이 위로 뜸'(스케일, free)·
     '포먼트 상승'(후두·찢어짐은 내 기준선과 견주어 따로 판정)·'빠르고 잘게 떨림'('이'에서 음높이 잔물결로 좋은 소리에도 걸림 — 합성 시험).
     '고음역이 거칠게 퍼지지만 울림 핵은 없음'은 울림 문제와 겹쳐서, '비브라토 없음'(후두 고정)과 함께일 때만 조임으로 봄. 엔진 phon 'pressed'도 조임 */
  var throat=a.phon==='pressed',ring=null,ringHold=false,
      hiP=!!(V.female&&s.f0&&((typeof hiZone==='function'&&hiZone(s.f0,vowel,voice))||s.f0>=380||(s.midi!=null&&s.midi>=71.5)));
  var DROP=['비브라토 없음','음정이 위로 뜸','포먼트 상승','빠르고 잘게 떨림'];
  for(var j=0;j<F.length;j++){var g=F[j];if(g.hold||g.level==='good')continue;
    if(g.key==='pressed')throat=true;
    else if(g.key==='pressGuard'&&!hiP)throat=true;
    else if(g.key==='throat'){var ev=String(g.ev||'').split(' · '),still=ev.indexOf('비브라토 없음 (후두 고정)')>=0||ev.some(function(x){return x.indexOf('비브라토 없음')===0;});
      var rest=ev.filter(function(x){if(!x)return false;for(var d=0;d<DROP.length;d++)if(x.indexOf(DROP[d])===0)return false;if(hiP&&(x.indexOf('H1')===0||x.indexOf('알파비')===0))return false;return true;});
      var ringEv=rest.filter(function(x){return x.indexOf('고음역이 거칠게')===0;}),other=rest.length-ringEv.length;
      if(other>0||(ringEv.length&&still))throat=true;}}
  for(var i=0;i<F.length;i++){var f=F[i];
    if(f.key==='ringF'){ringHold=true;continue;}
    if(f.key==='ring'){if(f.hold)ringHold=true;else ring=f.level;}}
  if(ringHold)ring=null;
  return{throat:throat,ring:ring,f0:s.f0||null};}

/* ===================================================================================
   흔들림 막기: 유지 시간 → 바꿈, 빨강은 노랑을 거쳐서
   =================================================================================== */
function warnize(c){var o=cp(c);o.q='warn';if(c.tw){o.t=c.tw;o.s=c.sw||c.s;}return o;}
function capRef(c){if(c.conf==='ref'){c.tag=true;if(c.q==='bad'){var w=warnize(c);w.tag=true;return w;}}return c;}
function holdFor(D,c){return (D.key==='vowel'&&c.k&&c.k.indexOf('v_')===0)?TH.vow.hold:C.hold;}
function stab(D,c,now,seg){c=capRef(c);var sh=D.shown;
  if(!sh){sh=D.shown={k:'init',q:'wait',t:'듣고 있어요',s:'조금 더 이어 불러요',read:'듣는 중'};}
  if(sh.k===c.k&&sh.q===c.q){D.shown=c;D.cand=null;return c;}
  if(!D.cand||D.cand.k!==c.k||D.cand.q!==c.q){D.cand={k:c.k,q:c.q,t0:now};return sh;}
  if(now-D.cand.t0<holdFor(D,c))return sh;
  var nx=c;
  if(c.q==='bad'&&sh.q!=='warn'&&sh.q!=='bad'){nx=warnize(c);D.cand={k:c.k,q:c.q,t0:now};}else D.cand=null;
  noteEvent(D,sh,nx,seg);D.shown=nx;return nx;}
function noteEvent(D,prev,nx,seg){if(nx.q!=='warn'&&nx.q!=='bad')return;
  if(D.key==='larynx'&&nx.k==='lar'&&nx.q==='warn')return;/* 더함(마이크 점검 12-11): 후두 노랑은 evaluate에서 두 음 넘게 이어질 때만 셈 */
  var last=D.events.length?D.events[D.events.length-1]:null;
  if(prev&&prev.k===nx.k&&last&&last.k===nx.k&&last.r===(seg?seg.r:0)){if(nx.q==='bad')last.q='bad';return;}
  D.events.push({k:nx.k,q:nx.q,midi:seg?seg.midi:null,r:seg?seg.r:0,vowel:seg?seg.vowel:null,heard:nx.heard||null,si:seg?seg.si:null});}
var QN={good:1,warn:2,bad:3};
function worse(a,b){return (QN[b]||0)>(QN[a]||0)?b:a;}

/* ===================================================================================
   화면 그리기
   =================================================================================== */
function render(key,o){var u=UI[key];if(!u)return;
  var cls={good:'dx-good',warn:'dx-warn',bad:'dx-bad',wait:'dx-wait',none:'dx-wait',base:'dx-base'}[o.q]||'';
  ['dx-good','dx-warn','dx-bad','dx-wait','dx-base'].forEach(function(c){u.card.classList.toggle(c,c===cls);});
  var t=o.t||'',sig=t+(o.tag?'|r':'');
  if(u.st&&u.st.getAttribute('data-dxs')!==sig){u.st.setAttribute('data-dxs',sig);u.st.textContent=t;
    if(o.tag){var sp=document.createElement('span');sp.className='dx-tag';sp.textContent='참고';u.st.appendChild(sp);}}
  setT(u.sub,o.s||'');}
var COLV={good:'var(--good)',warn:'var(--warn)',bad:'var(--bad)'};
function bandSet(key,cells,hd){var u=UI[key];setT(u.planHd,hd);var b=u.band,html='';
  for(var i=0;i<cells.length;i++)html+='<span class="'+(cells[i].c||'')+'">'+cells[i].t+'</span>';
  if(b.getAttribute('data-dxh')!==html){b.setAttribute('data-dxh',html);b.innerHTML=html;}}
function scaleCells(root,nowI,doneAll){var a=[];for(var i=0;i<STEPS.length;i++){var c='';if(doneAll||(nowI!=null&&i<nowI))c='done';else if(nowI===i)c='now';a.push({t:ko(root+STEPS[i]),c:c});}return a;}
function vowSeq(key){var m=modeOf('vowel');return (m&&m!=='all')?[m,m,m,m]:VORDER.slice();}

/* --- 후두: 음 높이 점·후두 점 --- */
function drawLar(D,m,sh){var pd=E('larPitchDot'),ld=E('larDot');if(!pd||!ld)return;
  var lo=D.root0-1,hi=D.top+1,mm=m&&m.f0?midiOf(m.f0):null,p=mm==null?0:clamp((mm-lo)/(hi-lo),0,1),x=20+p*260;
  pd.setAttribute('cx',x.toFixed(1));pd.setAttribute('cy',(76-p*56).toFixed(1));ld.setAttribute('cx',x.toFixed(1));
  var cy=57,col='#09131F';
  if(sh&&sh.r1&&sh.r2&&sh.q!=='none'){cy=57-((Math.log(sh.r1)+Math.log(sh.r2))/2)/Math.log(1.12)*TH.lar.dotK;cy=clamp(cy,10,86);}
  if(sh&&COLV[sh.q])col=COLV[sh.q];else if(sh&&(sh.q==='none'))col='#B0B8C1';
  ld.setAttribute('cy',cy.toFixed(1));ld.style.fill=col;LH('live',D,m,sh);}
/* 더함(fb10 12-12): 새 후두 그림(js/v13larynx.js)에 알림 — 없으면 아무 일 없음 */
function LH(n,a,b,c){var h=window.BCLar13;if(h&&h[n])try{return h[n](a,b,c);}catch(e){}}
function idleLar(){LH('idle');var pd=E('larPitchDot'),ld=E('larDot');if(pd){pd.setAttribute('cx','20');pd.setAttribute('cy','76');}if(ld){ld.setAttribute('cx','20');ld.setAttribute('cy','57');ld.style.fill='';}}
/* --- 세로 소리: 봉우리(F1)·점선(f0)·막대(턱 열림) --- */
function xHz(f){return 14+clamp(Math.log(f/80)/Math.log(1300/80),0,1)*272;}
function drawRes(D,m,sh,vw){var cv=E('resCurve'),f0l=E('resF0'),f0t=E('resF0Txt'),mt=E('resMeter');if(!cv)return;
  var d='M14 78 L286 78';
  if(m&&m.F1){var cx=xHz(m.F1);d='';for(var x=14;x<=286;x+=6){var y=78-52*Math.exp(-Math.pow(x-cx,2)/1800);d+=(x===14?'M':' L')+x+' '+y.toFixed(1);}}
  cv.setAttribute('d',d);cv.style.stroke=sh&&COLV[sh.q]?COLV[sh.q]:'';
  if(m&&m.f0){var fx=xHz(m.f0).toFixed(1);f0l.setAttribute('x1',fx);f0l.setAttribute('x2',fx);f0t.setAttribute('x',fx);}
  var open=null;if(m&&m.F1){var r=vrefRaw(vw||'a')[0],R=TH.res;open=clamp((m.F1/r-R.meterLo)/(R.meterHi-R.meterLo),0,1);}
  if(mt)mt.style.width=open==null?'0%':Math.round(open*100)+'%';
  var rd=sh&&sh.read?sh.read:(open==null?'—':(open<0.4?'턱 열림 조금':(open<0.7?'턱 열림 중간':'턱 열림 크게')));
  setT(UI.resonance.read,rd);}
function idleRes(){var cv=E('resCurve'),f0l=E('resF0'),f0t=E('resF0Txt'),mt=E('resMeter');
  if(cv){var d='',cx=200;for(var x=14;x<=286;x+=6){var y=78-52*Math.exp(-Math.pow(x-cx,2)/1800);d+=(x===14?'M':' L')+x+' '+y.toFixed(1);}cv.setAttribute('d',d);cv.style.stroke='#B0B8C1';}
  if(f0l){f0l.setAttribute('x1','110');f0l.setAttribute('x2','110');}if(f0t)f0t.setAttribute('x','110');if(mt)mt.style.width='0%';}
/* --- 모음: 동그라미 자리 고정, 지금 모음 청록, '나' 점 --- */
var VHOME={a:[150,82],e:[86,48],i:[52,24],o:[214,48],u:[248,24]};
function vowDots(target){var dots=document.querySelectorAll('#view-vowel .vow-dot'),txts=document.querySelectorAll('#view-vowel .vow-txt');
  for(var i=0;i<dots.length;i++){var v=dots[i].getAttribute('data-v'),h=VHOME[v];if(!h)continue;dots[i].setAttribute('cx',h[0]);dots[i].setAttribute('cy',h[1]);
    dots[i].style.fill=v===target?'#F5F7F8':'#F2F4F6';dots[i].style.stroke=v===target?'#09131F':'#B9C2CC';dots[i].style.strokeWidth=v===target?'2.2':'2';}
  for(var j=0;j<txts.length;j++){var w=txts[j].getAttribute('data-v'),hh=VHOME[w];if(!hh)continue;txts[j].setAttribute('x',hh[0]);txts[j].setAttribute('y',hh[1]+4);}}
function drawMe(m,sh){var u=UI.vowel;if(!u.me)return;
  if(!m||m.F1==null||m.F2==null||!sh||sh.q==='none'||sh.q==='wait'){u.me.style.display='none';u.meTxt.style.display='none';return;}
  var ri=vref('i'),ru=vref('u'),ra=vref('a');
  var x=52+(Math.log(ri[1])-Math.log(m.F2))/(Math.log(ri[1])-Math.log(ru[1]))*(248-52),y=24+(Math.log(m.F1)-Math.log(ri[0]))/(Math.log(ra[0])-Math.log(ri[0]))*(82-24);
  x=clamp(x,8,292);y=clamp(y,8,98);u.me.setAttribute('cx',x.toFixed(1));u.me.setAttribute('cy',y.toFixed(1));u.me.style.fill=COLV[sh.q]||'#191F28';
  u.meTxt.setAttribute('x',(x>270?x-16:x+10).toFixed(1));u.meTxt.setAttribute('y',(y<16?y+14:y-8).toFixed(1));u.me.style.display='';u.meTxt.style.display='';}

/* 고침 최종리뷰 12-13(테너 5): 턱 열기 안내 글을 남·여에 맞게 — 남성은 전환 위에서 턱을 더 여는 대신 모음을 살짝 닫음(한 음 판정과 같은 말). 여성·파트 모름은 원래 글 */
var RES_TX=null;
function resGuideSync(){var u=UI.resonance;if(!u||!u.guide)return;var lis=u.guide.querySelectorAll('ol li'),v=E('view-resonance'),sub=v?v.querySelector(':scope > p.sub'):null,
    st=u.card.querySelectorAll('.drill-steps li'),row=document.querySelector('.prow[data-go="resonance"] .d');
  if(!RES_TX)RES_TX={g0:lis[0]?lis[0].innerHTML:'',g1:lis[1]?lis[1].innerHTML:'',sub:sub?sub.textContent:'',s1:st[1]?st[1].textContent:'',row:row?row.textContent:''};
  var cn=coverName(),male=!!cn;
  if(lis[0])lis[0].innerHTML=male?'낮은 음은 턱을 세로로 열고, 전환 위('+cn+'부터)는 ‘아’를 ‘어’ 쪽으로 살짝 닫아 이어요.':RES_TX.g0;
  if(lis[1])lis[1].innerHTML=male?'피아노를 따라 “아—”로 도레미파솔파미레도. '+cn+' 위에서는 입을 더 벌리지 않아요.':RES_TX.g1;
  if(sub)setT(sub,male?'낮은 음은 세로로, 전환 위는 살짝 닫아요':RES_TX.sub);
  if(st[1])setT(st[1],male?'반음씩 올려요. 전환 아래에서는 턱을 세로로, 전환 위에서는 모음을 살짝 닫아요.':RES_TX.s1);
  if(row)setT(row,male?'낮은 음은 세로로 열고, 전환 위는 살짝 닫아 이어요.':RES_TX.row);}
/* ---------- 시작 전(대기) 화면 ---------- */
function idle(key){var D=DS[key],u=UI[key],pl=plan(key),r=pl.root;if(D.run)return;ROUNDS[key]=pl.N;if(key==='resonance')try{resGuideSync();}catch(e){}
  u.card.classList.remove('dx-good','dx-warn','dx-bad','dx-wait','dx-base');
  if(key==='larynx'){render(key,{q:'',t:'',s:''});/* 뮤즈6 12-11: 대기 글은 빼고 그림·한 줄 안내로 */
    bandSet(key,scaleCells(r,null),'오늘 연습 음 · '+ko(r)+'~'+ko(r+pl.N-1+7)+' · '+pl.N+'번');setT(u.read,'시작 전');setT(u.note,'소리를 1초 넘게 내면 판정해요');idleLar();
    setT(u.exNote,'예시는 합성 목소리예요');}
  else if(key==='resonance'){var v=modeOf(key)||'a';
    render(key,{q:'',t:'',s:''});/* 뮤즈6 12-11 */
    bandSet(key,scaleCells(pl.r1!=null?pl.r1:r,null),'오늘 연습 음 · “'+VKO[v]+'” · '+ko(pl.r1!=null?pl.r1:r)+'~'+ko(r+pl.N-1+7)+' · '+pl.N+'번');setT(u.read,'시작 전');setT(u.note,'첫 음은 1.5초 길게 내요');idleRes();
    setT(u.exNote,'예시는 합성 목소리예요');}
  else{var md=modeOf(key),all=!md||md==='all',seq=vowSeq(key);
    render(key,{q:'',t:'',s:''});/* 뮤즈6 12-11 */
    bandSet(key,seq.map(function(v){return{t:VSYL[v],c:''};}),(all?'오늘 순서':'오늘 “'+VSYL[md]+'” 네 번')+' · '+ko(r)+' · 2번');
    setT(u.read,'시작 전');setT(u.note,'‘ㅁ’은 짧게, 모음은 길게');vowDots(all?'i':md);drawMe(null,null);
    setT(u.exNote,'예시는 합성 목소리예요');}
  exButtons();}

/* ===================================================================================
   음 순서(판) 만들기 — 피아노는 판마다 미리 예약, 멈추면 BCSound.stop()으로 예약까지 지움
   seg: {r, kind:'chord'|'hum'|'base'|'open'|'rest', t0, t1, midi, i(띠 칸), vowel, si(음절 번호)}
   =================================================================================== */
function P(){return window.BCSound&&BCSound.piano;}
function pNote(m,t,d,vel){var p=P();if(p)try{p.note(m,{at:t,dur:d,vel:vel||0.38});}catch(e){}}
function pChord(r,t){var p=P();if(p)try{p.chord([r-12,r,r+4,r+7],{at:t,dur:1.0,vel:0.4});}catch(e){}}
function addSeg(D,s){s.id=D.segs.length;D.segs.push(s);if(D.segs.length>200)D.segs.shift();return s;}
function buildRound(D,r,T){var key=D.key,t=T;
  if(!D.quietDone){D.quietDone=true;/* 더함(마이크 점검 12-11): 맨 처음 0.7초 조용히 — 바닥 잡음을 재서 스피커 메아리를 가려냄 */
    addSeg(D,{r:r,kind:'quiet',t0:t,t1:t+0.7,midi:null});t+=0.7;}
  if(key==='larynx'&&r===0){/* 0판(기준 잡기, 6초): 화음 → 허밍 2초 → '마—' 3초. 피아노: 화음 한 번 + 시작음 길게 */
    var R0=D.root0;pChord(R0,t);addSeg(D,{r:0,kind:'chord',t0:t,t1:t+1.0,midi:R0});t+=1.0;pNote(R0,t,1.0,0.36);/* 더함(마이크 점검 12-11): 시작음은 1초만(원래 5초 내내 → 스피커 소리가 기준으로 잡힘) */
    addSeg(D,{r:0,kind:'hum',t0:t,t1:t+2.0,midi:R0,i:0});t+=2.0;addSeg(D,{r:0,kind:'base',t0:t,t1:t+3.0,midi:R0,i:0});t+=3.0;
    addSeg(D,{r:0,kind:'rest',t0:t,t1:t+1.2,midi:null});return t+1.2;}
  if(key==='larynx'||key==='resonance'){var root=rootAt(D,r);
    pChord(root,t);addSeg(D,{r:r,kind:'chord',t0:t,t1:t+1.2,midi:root});t+=1.2;
    if(key==='larynx'&&modeOf('larynx')!=='scale'){pNote(root,t,1.1,C.pianoVel);addSeg(D,{r:r,kind:'hum',t0:t,t1:t+1.2,midi:root,i:0});t+=1.2;}
    var firstLong=key==='resonance'&&!D.base;/* 설계 2(b): 첫 음 1.5초로 길게(기준 잡기). 기준을 못 잡았으면 다음 판 첫 음도 길게 */
    for(var i=0;i<STEPS.length;i++){var d=(i===0&&firstLong)?1.5:(i===STEPS.length-1?1.6:0.8),mm=root+STEPS[i];
      pNote(mm,t,d*0.92,C.pianoVel);addSeg(D,{r:r,kind:'open',t0:t,t1:t+d,midi:mm,i:i,base:i===0&&firstLong});t+=d;}
    addSeg(D,{r:r,kind:'rest',t0:t,t1:t+2.0,midi:null});return t+2.0;}
  /* 모음: 화음 → 모음마다 피아노가 같은 음을 다시 짚음, 한 모음 2.5초, 사이 숨 1초. 2판째는 온음 위 */
  var rt=rootAt(D,r),seq=vowSeq(key);pChord(rt,t);addSeg(D,{r:r,kind:'chord',t0:t,t1:t+1.2,midi:rt});t+=1.2;
  for(var k=0;k<seq.length;k++){pNote(rt,t,2.3,C.pianoVel);var sg=addSeg(D,{r:r,kind:'open',t0:t,t1:t+2.5,midi:rt,i:k,vowel:seq[k],next:seq[k+1]||null,si:D.syl.length});
    D.syl.push({r:r,vowel:seq[k],q:null,seg:sg.id});t+=2.5;if(k<seq.length-1){addSeg(D,{r:r,kind:'rest',t0:t,t1:t+1.0,midi:null,short:true});t+=1.0;}}
  addSeg(D,{r:r,kind:'rest',t0:t,t1:t+1.5,midi:null});return t+1.5;}
function segAt(D,t){for(var i=D.segs.length-1;i>=0;i--){var s=D.segs[i];if(t>=s.t0&&t<s.t1)return s;if(s.t1<=t)break;}return null;}

function later(D,ms,fn){var tok=D.tok;var id=setTimeout(function(){var k=D.timers.indexOf(id);if(k>=0)D.timers.splice(k,1);if(tok!==D.tok||!D.run)return;fn();},Math.max(0,ms));D.timers.push(id);return id;}
function startRound(D,r){var c=actx();if(!c||!D.run)return;var T=Math.max(c.currentTime+0.15,D.tEnd);D.round=r;
  if(!D.rr[r])D.rr[r]={worst:null,ring:null,lar:null};D.shown=null;D.cand=null;
  var end=buildRound(D,r,T);D.tEnd=end;later(D,(end-c.currentTime)*1000-80,function(){endRound(D,r);});}
function endRound(D,r){var key=D.key,N=ROUNDS[key];
  if(key==='larynx'&&r===0){
    if(!D.base){D.baseTry++;if(D.baseTry<3){D.msg='retry';startRound(D,0);return;}D.msg='nobase';}
    startRound(D,1);return;}
  if(r<N){startRound(D,r+1);return;}
  D.done=true;window.stopDrill(key);}

/* ===================================================================================
   실시간: 프레임 받기 → 가운데값 → 판정 → 유지 → 그리기
   =================================================================================== */
/* 더함(마이크 점검 12-11): 메아리(스피커 피아노)·바닥 잡음 재기.
   바닥 = 시작 전 조용한 0.7초('quiet')와 판 끝 쉼의 뒤쪽(피아노 꼬리가 사라진 뒤) 가운데값.
   메아리 = 화음 동안(사용자는 듣는 중) 가운데값. 화음이 바닥보다 10 dB 넘게 크면 스피커 소리가 들어오는 것 →
   그때부터 '부르는 음(세기 0.2) 메아리' = 화음 − 6 dB, 그보다 6 dB 넘게 커야 목소리로 셈. */
function pctl(a,p){var b=a.slice().sort(function(x,y){return x-y;});return b[Math.min(b.length-1,Math.max(0,Math.floor(p*(b.length-1)+0.5)))];}
function echoUpd(D){if(D.chordDb==null||D.floorDb==null)return;var on=D.chordDb-D.floorDb>=C.echoSeen;
  D.echoDb=on?D.chordDb-C.echoVelDb:null;if(on&&!D.echoOn){D.echoOn=true;var u=UI[D.key];if(u)setT(u.note,'스피커 소리가 들려요 · 이어폰을 끼면 더 정확해요');}}
/* 화음 동안 사용자가 앞 음을 계속 부르면 그건 메아리가 아님 → 화음 음(근음·3도·5도)과 다른 높이의 목소리 프레임이 절반 넘으면 그 화음은 메아리로 안 씀 */
function chordTone(f0,root){var m=midiOf(f0);if(m==null||root==null)return true;var d=(((m-root)%12)+12)%12,best=99;[0,4,7].forEach(function(c){var x=Math.abs(d-c);x=Math.min(x,12-x);if(x<best)best=x;});return best<=0.6;}
function echoTrack(D,seg,ft,db,f,raw){var e=seg?ft-seg.t0:0;
  if(seg&&seg.kind==='chord'&&e>=0.15&&e<=0.95){if(!D.eb||D.eb.sid!==seg.id)D.eb={sid:seg.id,a:[],own:0};
    if(raw&&!chordTone(f.f0,seg.midi))D.eb.own++;else D.eb.a.push(db);}
  else if(D.eb&&(!seg||seg.id!==D.eb.sid)){if(D.eb.a.length>=6&&D.eb.own<=D.eb.a.length){D.chordDb=pctl(D.eb.a,0.5);echoUpd(D);}D.eb=null;}
  var fl=seg&&((seg.kind==='quiet'&&e>=0.2)||(seg.kind==='rest'&&!seg.short&&e>=0.9));
  if(fl){if(!D.fb||D.fb.sid!==seg.id)D.fb={sid:seg.id,a:[]};D.fb.a.push(db);}
  else if(D.fb&&(!seg||seg.id!==D.fb.sid)){if(D.fb.a.length>=4){D.floorDb=med(D.fb.a);echoUpd(D);}D.fb=null;}}
/* 판(구간)마다 소리 크기·목소리 프레임 수 — 기준 잡기·'소리를 기다려요' 안내를 원인별로 나눔 */
function lvAdd(L,db,raw,v){L.n++;if(db>L.max)L.max=db;if(raw)L.nRaw++;if(v)L.nV++;if(db>C.soundDb)L.nLoud++;}
function lvNew(){return{max:-200,n:0,nRaw:0,nV:0,nLoud:0};}
function lvTrack(D,seg,ft,db,raw,v){if(!seg)return;lvAdd(D.lvs[seg.id]||(D.lvs[seg.id]=lvNew()),db,raw,v);
  if(seg.kind!=='chord'&&seg.kind!=='quiet'){D.rl.push({t:ft,db:db,raw:raw,v:v});while(D.rl.length&&ft-D.rl[0].t>3)D.rl.shift();}}
function lvRecent(D,sec){var L=lvNew(),t=D.rl.length?D.rl[D.rl.length-1].t:0;for(var i=0;i<D.rl.length;i++){var x=D.rl[i];if(t-x.t<=sec)lvAdd(L,x.db,x.raw,x.v);}return L;}
/* 공용 BCMic.level()이 있으면 씀(모양을 몰라 숫자·{max|maxDb|peak|db, dead} 모두 받음), 없으면 내 프레임 기록으로 */
function sharedLevel(sec){try{if(window.BCMic&&typeof BCMic.level==='function'){var r=BCMic.level(sec);
  if(typeof r==='number'&&isFinite(r))return{db:r,dead:false};
  if(r&&typeof r==='object'){var d=r.max!=null?r.max:(r.maxDb!=null?r.maxDb:(r.peak!=null?r.peak:r.db));return{db:typeof d==='number'&&isFinite(d)?d:null,dead:!!(r.dead||r.state==='dead'||r.state==='none'||r.kind==='none')};}}}catch(e){}
  if(window.BCMic&&BCMic.recent){var F=BCMic.recent(sec)||[],mx=null;for(var i=0;i<F.length;i++){var x=F[i].db;if(x!=null&&isFinite(x)&&(mx==null||x>mx))mx=x;}return{db:mx,dead:!!BCMic.dead};}
  return null;}
/* 왜 목소리로 못 읽었나: 'silent'(소리가 안 들어옴) · 'echo'(피아노 메아리만) · 'novoice'(소리는 들리는데 목소리로 안 읽힘) · 'quiet'(작음) · 'uneven'(기준 고르지 않음) */
function whyNot(D,seg,sec){var L=seg?D.lvs[seg.id]:lvRecent(D,sec||2),sl=sharedLevel(sec||2),mx=L&&L.n?L.max:(sl?sl.db:null);
  if(seg&&D.baseBadSeg===seg.id&&L&&L.nV>=8)return 'uneven';
  if((sl&&sl.dead)||mx==null||mx<C.silentDb)return D.echoOn&&!(sl&&sl.dead)?'nosing':'silent';/* 피아노는 마이크로 들렸으니 마이크는 살아 있음 */
  if(L&&D.echoOn&&L.nRaw>=6&&L.nV<4)return 'echo';
  if(L&&L.nV<6&&(mx>C.soundDb||L.nLoud>=4))return 'novoice';
  return 'quiet';}
var WHY={silent:{t:'마이크에 소리가 안 들어와요',s:'마이크 구멍을 막지 않았는지 봐요'},
  echo:{t:'피아노 소리만 들려요',s:'조금 더 크게 · 이어폰을 끼면 더 정확해요'},
  novoice:{t:'소리는 들려요',s:'한 음을 길게 내 주세요'},
  nosing:{t:'목소리가 안 들려요',s:'피아노 다음에 소리 내어 불러요'},
  uneven:{t:'소리가 고르지 않아요',s:'폰을 입에서 한 뼘'}};
function ingest(D,f,ft){var seg=segAt(D,ft),db=(f.db!=null&&isFinite(f.db))?f.db:-200;
  var raw=!!(f.voiced&&f.f0&&!f.weak&&f.f0>=C.f0Min);/* 더함(마이크 점검 12-11): 70 Hz 밑은 목소리 아님 */
  echoTrack(D,seg,ft,db,f,raw);
  var v=raw&&(D.echoDb==null||db>D.echoDb+C.echoUp)&&!(seg&&(seg.kind==='chord'||seg.kind==='quiet'));/* 메아리보다 6 dB 넘게 클 때만 · 화음 동안은 듣는 때 */
  lvTrack(D,seg,ft,db,raw,v);
  /* 파트를 안 골랐으면 처음 1초 목소리 높이로 남·여 기준 */
  if(v&&D.guessOn&&!GUESS&&seg&&(seg.kind==='hum'||seg.kind==='base'||seg.kind==='open')){D.guessF.push(f.f0);
    if(D.guessF.length>=Math.round(C.guessSec/0.05)){GUESS=med(D.guessF)<C.maleF0?'m':'f';
      if(GUESS==='m'){var u=UI[D.key];if(u&&!D.echoOn)setT(u.note,'목소리가 낮아 남성 기준으로 봐요');}}}
  if(v){if(D.runStart==null||ft-D.lastV>C.gap)D.runStart=ft;D.lastV=ft;}
  D.win.push({t:ft,v:v,f0:v?f.f0:null,F1:v&&f.F1!=null?f.F1:null,F2:v&&f.F2!=null?f.F2:null,al:v&&f.alpha!=null?f.alpha:null,seg:seg?seg.id:-1});
  while(D.win.length&&ft-D.win[0].t>Math.max(C.median,0.8)+0.05)D.win.shift();
  /* 기준선(내 편안한 자리) 모으기 */
  if(!D.base&&seg&&v&&f.F1!=null&&f.F2!=null&&f.alpha!=null&&f.f0<380&&ft-seg.t0>=C.baseSkip){
    var ok=(D.key==='larynx'&&seg.kind==='base')||(D.key==='resonance'&&seg.kind==='open'&&(seg.base||(seg.midi===rootAt(D,1)&&seg.r===1)));
    if(ok){D.baseF.push({F1:f.F1,F2:f.F2,al:f.alpha});
      if(D.baseF.length>=Math.round(C.baseMin/0.05)){var b={F1:med(D.baseF.map(function(x){return x.F1;})),F2:med(D.baseF.map(function(x){return x.F2;})),alpha:med(D.baseF.map(function(x){return x.al;}))};
        /* 기준 F2에서 크게 벗어난 프레임(F3을 잡은 것)을 빼고 다시 */
        var keep=D.baseF.filter(function(x){return x.F2<b.F2*C.f2Hi&&x.F2>b.F2*C.f2Lo;});
        if(keep.length>=Math.round(C.baseMin/0.05)*0.8){b.F1=med(keep.map(function(x){return x.F1;}));b.F2=med(keep.map(function(x){return x.F2;}));
          /* 더함(마이크 점검 12-11): 기준이 모음 기준값(vref)에서 크게 벗어나면(잡음 속 F2를 F3로 읽음 등) 버리고 다시 모음 */
          var rf=vref(vowelOf(D.key,seg)),q1=b.F1/rf[0],q2=b.F2/rf[1];
          if(q1<C.baseF1[0]||q1>C.baseF1[1]||q2<C.baseF2[0]||q2>C.baseF2[1]){D.baseF=[];D.baseBad=(D.baseBad||0)+1;D.baseBadSeg=seg.id;
            if(window.__DXDBG)(D.dbg||(D.dbg=[])).push('baseBad F1 '+Math.round(b.F1)+' F2 '+Math.round(b.F2)+' ref '+Math.round(rf[0])+'/'+Math.round(rf[1]));}
          else{D.base=b;D.baseAt=ft;}}}}}}
function measure(D,seg){var W=D.win,F1=[],F2=[],al=[],f0=[],b=D.base,ref=null;
  if(D.key==='vowel'&&seg&&'ou'.indexOf(seg.vowel)>=0)ref=vref(seg.vowel)[1];/* 모음: '오'·'우'에서 F2를 2.5 kHz로 잘못 잡는 일(설계 3(d)) → 기준값으로 버림 */
  for(var i=0;i<W.length;i++){var w=W[i];if(!w.v)continue;if(D.key==='vowel'&&seg&&w.seg!==seg.id)continue;
    f0.push(w.f0);if(w.al!=null)al.push(w.al);
    if(w.F1!=null&&w.F2!=null){var r2=b?b.F2:ref;if(r2&&(w.F2>r2*C.f2Hi||w.F2<r2*C.f2Lo))continue;F1.push(w.F1);F2.push(w.F2);}}
  if(!f0.length)return null;var ok=F1.length>=C.minVals;
  return{f0:med(f0),F1:ok?med(F1):null,F2:ok?med(F2):null,alpha:al.length?med(al):null,n:F1.length};}
function tick(key){var D=DS[key];if(!D.run)return;
  if(D.noMic&&(!window.BCMic||!BCMic.on)){var c9=actx();if(c9){try{evaluate(D,c9.currentTime);}catch(e9){}}return;}/* bc-60: 마이크 없이 — 진행 표시만 */
  if(!window.BCMic||!BCMic.on){if(D.micOk)window.stopDrill(key);return;}
  var c=actx();if(!c)return;
  /* 고침 12-22: 오디오를 새로 만들었으면 예약한 판의 시각이 맞지 않으니 여기까지로 멈춤. 마이크를 다시 켰으면 조각 시각이 0부터 다시 셈 */
  if(D.cx&&D.cx!==c){window.stopDrill(key);return;}D.cx=c;if(D.mt0!==BCMic.t0){D.mt0=BCMic.t0;D.lastFT=-1;}
  var now=c.currentTime,pn=performance.now()/1000,fr=BCMic.frames||[],any=false;
  for(var i=0;i<fr.length;i++){var f=fr[i];if(!(f.t>D.lastFT))continue;D.lastFT=f.t;any=true;ingest(D,f,now-(pn-BCMic.t0-f.t));}
  evaluate(D,now);maybeEngine(D,now);}
function baseSegOf(D,seg){for(var i=D.segs.length-1;i>=0;i--){var s=D.segs[i];if(s.id<seg.id&&s.r===seg.r&&s.kind==='base')return s;}return null;}
function phaseMsg(D,seg){var key=D.key,r=seg.r,N=ROUNDS[key];
  if(seg.kind==='quiet')return{q:'wait',t:'잠깐 조용히',s:'주변 소리를 들어요'};/* 더함(마이크 점검 12-11) */
  if(seg.kind==='chord'){if(key==='larynx'&&r===0)return{q:'wait',t:'기준을 잡아요',s:'피아노 듣고 “음—”'};
    return{q:'wait',t:r+'번 · 피아노 음을 들어요',s:key==='vowel'?'다음은 “'+VSYL[vowSeq(key)[0]]+'—”':'다음 음부터 따라 불러요'};}
  if(seg.kind==='rest'){if(seg.short)return{q:'wait',t:'짧게 숨 쉬어요',s:seg&&D.segs[seg.id+1]&&D.segs[seg.id+1].vowel?'다음은 “'+VSYL[D.segs[seg.id+1].vowel]+'—”':''};
    if(key==='larynx'&&r===0){if(D.base)return{q:'base',t:'기준을 잡았어요 ✓',s:'이제 스케일이에요'};
      /* 더함(마이크 점검 12-11): 늘 같던 '“마—”를 조금 더 크게'를 원인별로 */
      var bs=baseSegOf(D,seg),why=bs?whyNot(D,bs,3):'quiet';
      if(WHY[why])return{q:'wait',t:WHY[why].t,s:why==='novoice'?'“마—”를 한 음으로 길게':WHY[why].s};
      return{q:'wait',t:'“마—”를 조금 더 크게',s:'기준을 다시 잡아요'};}
    return r<N?{q:'wait',t:'숨 쉬어요',s:(r+1)+'번째는 '+(key==='vowel'?(D.vstep===-1?'반음 아래':D.vstep===0?'같은 음':'온음 위'):(D.r1!=null&&r===1)?ko(rootAt(D,2)):'반음 위')+'에서'}:{q:'wait',t:'숨 쉬어요',s:'곧 결과가 나와요'};}
  if(seg.kind==='hum')return{q:'wait',t:'“음—” 다음 “마—”로',s:'허밍 동안은 판정 안 해요'};
  return null;}
function evaluate(D,now){var key=D.key,seg=segAt(D,now),u=UI[key];if(!seg)return;
  var N=ROUNDS[key],m=measure(D,seg),sh=null;
  /* 오늘 음 띠 */
  if(key==='vowel'){var seq=vowSeq(key),rs=D.syl.filter(function(x){return x.r===seg.r;}),cells=[];
    for(var i=0;i<seq.length;i++){var sy=rs[i]||null,cc=sy&&sy.q?'dx-c-'+sy.q:'';
      if(seg.kind==='open'&&seg.i===i)cc='now';else if(!cc&&sy&&sy.seg<seg.id)cc='done';cells.push({t:VSYL[seq[i]],c:cc});}
    bandSet(key,cells,seg.r+' / '+N+'번 · '+ko(seg.midi||rootAt(D,seg.r)));}
  else{var rr=seg.r===0?1:seg.r,root=rootAt(D,rr),nowI=seg.r===0?null:(seg.kind==='open'?seg.i:(seg.kind==='rest'?STEPS.length:null));
    bandSet(key,scaleCells(root,nowI,seg.kind==='rest'&&seg.r>0),seg.r===0?'기준 잡기 · 시작음 '+ko(D.root0):seg.r+' / '+N+'번 · '+(key==='larynx'?'“음—마아아…”':'“'+VKO[vowelOf(key)]+'—”'));}
  var pm=phaseMsg(D,seg);
  if(pm){render(key,pm);D.shown=null;D.cand=null;
    if(key==='larynx'){drawLar(D,m,null);setT(u.read,seg.kind==='hum'?'허밍':(D.base&&seg.r===0&&seg.kind==='rest'?'기준 ✓':'—'));}
    else if(key==='resonance')drawRes(D,m,null,vowelOf(key));else drawMe(null,null);return;}
  if(key==='larynx'&&seg.kind==='base'){/* 0판 '마—': 기준선 잡는 중 */
    var bm={q:'wait',t:'“마—”를 고르게 이어요',s:'1초쯤 고르게 내요'};
    if(!D.base&&now-seg.t0>1.2&&now-D.lastV>0.4){var wy=whyNot(D,seg,Math.min(3,now-seg.t0));if(WHY[wy])bm={q:'wait',t:WHY[wy].t,s:wy==='novoice'?'“마—”를 한 음으로 길게':WHY[wy].s};}
    else if(!D.base&&D.baseBadSeg===seg.id)bm={q:'wait',t:WHY.uneven.t,s:WHY.uneven.s};/* 더함(마이크 점검 12-11) */
    render(key,D.base?{q:'base',t:'기준을 잡았어요 ✓',s:'여기가 편안한 자리예요'}:bm);
    drawLar(D,m,D.base?{q:'good',r1:1,r2:1}:null);setT(u.read,D.base?'기준 ✓':'기준 잡는 중');return;}
  if(key==='resonance'&&seg.base&&!D.base){var rb=D.baseBadSeg===seg.id?{q:'wait',t:WHY.uneven.t,s:WHY.uneven.s}:{q:'wait',t:'첫 음은 길게',s:'편하게 “'+VKO[vowelOf(key)]+'—”'};/* 더함(마이크 점검 12-11) */
    render(key,rb);drawRes(D,m,null,vowelOf(key));return;}
  /* 소리 없음·짧음 */
  var voiced=now-D.lastV<C.gap+0.05,run=voiced&&D.runStart!=null?D.lastV-D.runStart:0;
  if(!voiced){var wm={q:'wait',t:'소리를 기다려요',s:key==='vowel'?'“'+VSYL[seg.vowel]+'—” 길게':'피아노 음을 따라 불러요'};
    /* 더함(마이크 점검 12-11): 1.2초 넘게 목소리가 없으면 원인별 안내(소리가 안 들어옴 · 피아노만 · 소리는 들림) */
    var o0=seg.t0;if(key!=='vowel')for(var q0=0;q0<D.segs.length;q0++){if(D.segs[q0].r===seg.r&&D.segs[q0].kind==='open'){o0=D.segs[q0].t0;break;}}
    var since=Math.min(now-D.lastV,now-o0);
    if(since>1.2){var wn=whyNot(D,null,Math.min(3,since));if(WHY[wn]&&wn!=='uneven')wm={q:'wait',t:WHY[wn].t,s:WHY[wn].s};}
    render(key,wm);D.cand=null;
    if(key==='larynx'){drawLar(D,null,null);setT(u.read,'—');}else if(key==='resonance')drawRes(D,null,null,vowelOf(key));else drawMe(null,null);return;}
  if(run<C.startAfter){render(key,{q:'wait',t:'조금 더 길게',s:'1초 넘게 내면 판정해요'});
    if(key==='larynx')drawLar(D,m,null);else if(key==='resonance')drawRes(D,m,null,vowelOf(key));else drawMe(null,null);return;}
  var eng=D.eng&&now-D.eng.t<C.engKeep&&(key!=='vowel'||D.eng.seg===seg.id)?D.eng:null,c;
  if(key==='larynx')c=judgeLar(m,D.base,eng);
  else if(key==='resonance')c=judgeRes(m,D.base,eng,{vowel:vowelOf(key),midi:seg.midi,root:D.r1!=null&&seg.r===1?D.r1:D.root0,female:fem(),cover:(function(){var cf=coverFrom();return cf!=null&&vowelOf(key)==='a'&&seg.midi>=cf;})()});
  else{var prior=0;/* 같은 모음에서 앞 음절에 이미 '○가 △처럼'이 있었으면 이번엔 빨강까지(설계 3(d) '2번째부터') */
    for(var e=0;e<D.events.length;e++)if(D.events[e].vowel===seg.vowel&&D.events[e].k.indexOf('v_')===0&&D.events[e].si!==seg.si)prior++;
    c=judgeVow(m,eng,{target:seg.vowel,female:fem(),next:seg.next,prior:prior});}
  sh=stab(D,c,now,seg);
  if(window.__DXDBG){var dl=D.dbg||(D.dbg=[]);dl.push([now.toFixed(2),seg.r,seg.midi,m?Math.round(m.f0):0,m&&m.F1?Math.round(m.F1):0,m&&m.F2?Math.round(m.F2):0,m&&m.alpha!=null?m.alpha.toFixed(1):'',c.k+':'+c.q,sh.k+':'+sh.q,eng?(eng.throat?'T':'')+(eng.ring||'-'):''].join(' '));if(dl.length>600)dl.shift();}
  render(key,{q:sh.q,t:sh.t,s:sh.s,tag:sh.tag});
  /* 더함(마이크 점검 12-11): 후두 노랑('조금 올라가요')은 두 음 넘게(TH.lar.warnNotes 음) 이어질 때만 결과에 셈. 화면 색은 그대로 */
  var cq=sh.q;
  if(key==='larynx'){if(sh.k==='lar'){var LR=D.larRun;if(!LR||LR.r!==seg.r)LR=D.larRun={r:seg.r,ids:[],midi:seg.midi,done:false};
      if(LR.ids.indexOf(seg.id)<0)LR.ids.push(seg.id);
      if(sh.q==='warn'&&!LR.done){if(LR.ids.length>=TH.lar.warnNotes){LR.done=true;
          var lastE=D.events.length?D.events[D.events.length-1]:null;if(!(lastE&&lastE.k==='lar'&&lastE.r===seg.r))D.events.push({k:'lar',q:'warn',midi:LR.midi,r:seg.r,vowel:null,heard:null,si:null});}
        else cq=null;}
      if(sh.q==='bad')LR.done=true;}
    else D.larRun=null;}
  /* 결과 모으기 */
  if(key==='vowel'&&c.k==='hi')D.hiN=(D.hiN||0)+1;
  if(cq==='good'||cq==='warn'||cq==='bad'){var R=D.rr[seg.r]||(D.rr[seg.r]={});R.worst=worse(R.worst,cq);
    if(key==='vowel'&&seg.si!=null&&D.syl[seg.si])D.syl[seg.si].q=worse(D.syl[seg.si].q,sh.q);}
  else if(sh.q==='none'){var R2=D.rr[seg.r]||(D.rr[seg.r]={});R2.unk=(R2.unk||0)+1;}
  if(eng&&eng.ring){var R3=D.rr[seg.r]||(D.rr[seg.r]={});R3.ring=worse(R3.ring,eng.ring==='good'?'good':eng.ring);}
  if(key==='larynx'){drawLar(D,m,sh);setT(u.read,sh.read||'—');}
  else if(key==='resonance')drawRes(D,m,sh.q==='good'?null:sh,vowelOf(key));
  else{drawMe(m,sh);setT(u.read,sh.read||'—');vowDots(seg.vowel);}}

/* 2.4초 묶음 판정(엔진) — 앞 판정이 끝나야 다음, 멈추면 토큰으로 버림 */
function maybeEngine(D,now){if(D.engBusy||now-D.engT<C.engEvery||!window.BCSound||!BCSound.analyze||!BCMic.raw)return;
  var seg=segAt(D,now);if(!seg||seg.kind!=='open'||now-D.lastV>0.2||D.runStart==null||now<D.engNext)return;
  var run=D.lastV-D.runStart;if(run<C.startAfter)return;
  var o0=seg.t0;if(D.key!=='vowel')for(var i=0;i<D.segs.length;i++){if(D.segs[i].r===seg.r&&D.segs[i].kind==='open'){o0=D.segs[i].t0;break;}}
  var from=D.key==='vowel'?seg.t0+0.3:Math.max(D.runStart,o0),win=Math.min(C.engWin,now-from,run);if(win<C.engMinWin)return;
  var data=BCMic.raw(win);if(!data||!BCMic.sr)return;
  D.engBusy=true;D.engT=now;var tok=D.tok,voice=voiceJ(),vw=vowelOf(D.key,seg),sid=seg.id,p0=performance.now();
  var pr;try{pr=BCSound.analyze(data,BCMic.sr,{voice:voice,vowel:vw,mode:'take',free:true});}catch(e){D.engBusy=false;return;}
  Promise.resolve(pr).then(function(a){if(tok!==D.tok||!D.run)return;D.engBusy=false;var c=actx(),r=engRead(a,voice,vw),cost=(performance.now()-p0)/1000;D.engNext=(c?c.currentTime:now)+cost*C.engLoad;if(r){r.t=c?c.currentTime:now;r.seg=sid;D.eng=r;}},
    function(){if(tok===D.tok)D.engBusy=false;});}

/* ===================================================================================
   결과 카드
   =================================================================================== */
function showResult(key){var D=DS[key],u=UI[key],res=u.res,N=ROUNDS[key],i,dots='',r1='',r2='',nx='';
  var played=[];for(i=1;i<=N;i++)if(D.rr[i]&&(D.rr[i].worst||D.rr[i].unk))played.push(i);
  var anyQ=played.length||(key==='vowel'&&D.syl.some(function(s){return s.q;}));
  if(!anyQ&&!(D.done||D.round>=2)){res.style.display='none';return false;}
  res.querySelector('h3').textContent=CFG[key].title+' 결과'+(D.done?'':' (중간에 멈춤)');
  function cls(q){return q?'dx-c-'+q:'';}
  /* 더함(마이크 점검 12-11): 판정된 것이 충분할 때만 칭찬 */
  var nJ0=key==='vowel'?D.syl.filter(function(s){return s.q;}).length:0,enough;
  if(key==='vowel'){var md=modeOf('vowel'),all=!md||md==='all';enough=nJ0>=2;
    if(all){VORDER.forEach(function(v){var q=null;D.syl.forEach(function(s){if(s.vowel===v)q=worse(q,s.q);});dots+='<span class="dx-rd '+cls(q)+'">'+VKO[v]+(q?'':' · 모름')+'</span>';});}
    else{for(i=1;i<=N;i++){var q2=null;D.syl.forEach(function(s){if(s.r===i)q2=worse(q2,s.q);});dots+='<span class="dx-rd '+cls(q2)+'">'+i+'번'+(q2?'':' · 모름')+'</span>';}}
    var conf={},top=null;D.events.forEach(function(e){if(e.k.indexOf('v_')===0&&e.vowel){var kk=e.vowel+e.heard;conf[kk]=(conf[kk]||0)+1;if(!top||conf[kk]>conf[top])top=kk;}});
    r1=top?'‘'+VKO[top[0]]+'’가 '+conf[top]+'번 ‘'+VKO[top[1]]+'’처럼 들렸어요.':(enough?'모음이 서로 또렷하게 갈렸어요.':'잰 모음이 적어 모음 구분은 모름이에요.');
    var nS=D.events.filter(function(e){return e.k==='spread';}).length,nT=D.events.filter(function(e){return e.k==='throat';}).length,nR=D.events.filter(function(e){return e.k==='ring';}).length;
    r2=nT?'목을 조인 곳이 '+nT+'번 있었어요.':(nS?'옆으로 찢어진 ‘아’가 '+nS+'번 있었어요.':(nR?'울림이 약한 곳이 '+nR+'번 있었어요.':(enough?'목 조임·찢어짐은 없었어요.':'')));
    nx=top?'다음엔 ‘'+VKO[top[0]]+'’ 단추로 그 모음만 연습해요. '+(VFIX[top]||VDEF[top[0]]):(nT?'다음엔 소리를 반으로 줄여 가볍게 시작해요.':(!enough?'다음엔 폰을 입에서 한 뼘 두고 모음마다 길게 불러요.':(all?'좋아요. 다음엔 한 모음씩 골라 더 높은 음에서도 해 봐요.':'좋아요. 다음엔 다른 모음도 해 봐요.')));}
  else{for(i=1;i<=N;i++){var w=D.rr[i]&&D.rr[i].worst;dots+='<span class="dx-rd '+cls(w)+'">'+i+'번'+(w?'':(D.rr[i]?' · 모름':''))+'</span>';}
    var good=0,judged=0;for(i=1;i<=N;i++)if(D.rr[i]&&D.rr[i].worst){judged++;if(D.rr[i].worst==='good')good++;}
    enough=judged>=Math.max(2,Math.ceil(N/2));
    if(key==='larynx'){r1=judged?judged+'번 중 '+good+'번 편안했어요.':'이번엔 후두 자리를 거의 못 쟀어요(모름).';
      var lm=null;D.events.forEach(function(e){if(e.k==='lar'&&e.midi!=null&&(lm==null||e.midi<lm))lm=e.midi;});
      var nT2=D.events.filter(function(e){return e.k==='throat';}).length,nD=D.events.filter(function(e){return e.k==='dark';}).length;
      r2=lm!=null?ko(lm)+'('+en(lm)+')부터 후두가 올라갔어요.':(nT2?'목을 조인 곳이 '+nT2+'번 있었어요.':(nD?'소리가 무거워진 곳이 '+nD+'번 있었어요(참고).':(enough?'끝까지 후두가 편안했어요.':'')));
      if(D.msg==='nobase')r2='기준을 못 잡아 후두 자리는 못 쟀어요(모름). 조임만 봤어요.';
      nx=lm!=null?(lm-1>=D.root0?'다음엔 '+ko(lm-1)+'까지만 올려 편안함을 먼저 익혀요.':'다음엔 소리를 작게, 허밍으로 천천히 시작해요.'):(nT2?'다음엔 소리를 반으로 줄이고 가볍게 해요.':(good===judged&&enough?'좋아요. 다음엔 “스케일로”도 해 봐요.':'다음에도 같은 순서로 해요.'));}
    else{var sp=D.events.filter(function(e){return e.k==='spread';}),ns=[];sp.forEach(function(e){var n=ko(e.midi);if(e.midi!=null&&ns.indexOf(n)<0)ns.push(n);});
      r1=sp.length?'찢어진 소리 '+sp.length+'번'+(ns.length?'('+ns.slice(0,4).join('·')+')':''):(enough?'찢어진 소리는 없었어요.':judged+'번만 쟀어요. 나머지는 모름이에요.');
      var rk=0,rg=0;for(i=1;i<=N;i++)if(D.rr[i]&&D.rr[i].ring){rk++;if(D.rr[i].ring==='good')rg++;}
      r2=rk?'울림 좋음 '+rg+'/'+rk+(rk<played.length?' (나머지는 못 잼)':''):'울림은 이 높이에서 못 쟀어요(모름).';
      var nJ=D.events.filter(function(e){return e.k==='jaw';}).length,nT3=D.events.filter(function(e){return e.k==='throat';}).length;
      nx=sp.length?'다음엔 입꼬리를 놓고 턱만 세로로 내려 봐요.':(nT3?'다음엔 소리를 반으로 줄이고 가볍게 해요.':(rk&&rg<rk?'다음엔 하품하듯 목 안을 넓혀 울림을 먼저 살려요.':(nJ?'음이 오를수록 턱을 조금 더 세로로 열어요.':(enough?'좋아요. 다음엔 “이”·“우”로도 해 봐요.':'다음엔 폰을 입에서 한 뼘 두고 해요.'))));}}
  /* 판정된 판·음절이 하나도 없으면 이 한 줄만 */
  if(!anyQ||(key!=='vowel'&&!judged&&!(D.events.length))||(key==='vowel'&&!nJ0)){r1=key==='vowel'&&D.hiN>10?'이 모음은 이 높이에서는 재지 않아요(모름).':'이번엔 소리를 거의 못 쟀어요(모름).';r2='';nx='';}
  res.querySelector('.dx-rdots').innerHTML=dots;res.querySelector('.dx-r1').textContent=r1;res.querySelector('.dx-r2').textContent=r2;res.querySelector('.dx-r2').style.display=r2?'':'none';
  res.querySelector('.dx-next').textContent=nx;res.querySelector('.dx-next').style.display=nx?'':'none';res.style.display='';if(u.panel)u.panel.style.display='none';
  if(typeof current!=='undefined'&&current===key&&res.scrollIntoView){try{res.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(e){}}
  render(key,{q:'',t:D.done?'다 했어요':'멈췄어요',s:'결과를 보고 다음에 이어가요.'});
  if(key==='vowel'){var seq=vowSeq(key),per=[];D.syl.forEach(function(s){var ix=D.syl.filter(function(x){return x.r===s.r;}).indexOf(s);per[ix]=worse(per[ix]||null,s.q);});
    bandSet(key,seq.map(function(v,ix){return{t:VSYL[v],c:per[ix]?'dx-c-'+per[ix]:'done'};}),'오늘 순서 · 끝');}
  else{var rr=Math.max(1,D.round),root=rootAt(D,rr);bandSet(key,scaleCells(root,null,true),'오늘 연습 음 · 끝 · '+(D.done?N:Math.max(0,D.round))+'번');}
  return true;}

/* ===================================================================================
   켜고 끄기
   =================================================================================== */
/* 더함(뮤즈6 12-11): 부르는 동안은 그림도 접어 판정·그래프가 한 화면에 */
function guideShow(key,on){var u=UI[key],vw=E('view-'+key);if(u&&u.guide)u.guide.style.display=on?'':'none';if(vw)vw.classList.toggle('dx6-run',!on);}
function anyRun(){return DS.larynx.run||DS.resonance.run||DS.vowel.run;}
function start(key){var D=DS[key],st=drillState[key],u=UI[key];exStop();
  if(window.BCSound)BCSound.stop();
  var tok=D.tok+1,nd=newD(key);for(var k in nd)D[k]=nd[k];D.tok=tok;D.run=true;var pl=plan(key);ROUNDS[key]=pl.N;D.root0=pl.root;D.r1=pl.r1!=null?pl.r1:null;D.vstep=pl.step!=null?pl.step:2;D.hiN=0;D.mt0=null;D.cx=null;D.top=key==='vowel'?D.root0+Math.max(0,D.vstep):D.root0+(pl.N-1)+7;/* F13: 판 수·맨 위 음은 plan */D.mode=modeOf(key);
  st.running=true;st.start=performance.now();ctaBtn.textContent='그만하기';ctaBtn.classList.add('weak');
  u.res.style.display='none';if(u.panel)u.panel.style.display='';guideShow(key,false);/* 부르는 동안은 '이렇게 해요'를 접어 판정·그림이 한 화면에 보이게 */exButtons();
  render(key,{q:'wait',t:'마이크 켜는 중',s:'잠시만요.'});setT(u.read,'—');
  GUESS=null;D.guessOn=partUnknown();/* bc-65: 첫 화면에서 고른 성별이 있으면 그것 먼저 */try{var sx=D.guessOn&&window.BCPrefs&&(BCPrefs.get()||{}).sex;if(sx==='m'||sx==='f'){GUESS=sx;D.guessOn=false;}}catch(e){}setT(u.note,'이어폰을 끼면 더 정확해요');/* 더함(마이크 점검 12-11) */
  /* 더함(디자인 11차 D28): 낮은 화면(아이폰 SE 등)에서는 판정 글(아래 설명 줄)이 아래 단추 줄 위로 보이게 살짝 내림 */
  setTimeout(function(){var n=document.getElementById({larynx:'larNote',resonance:'resNote',vowel:'vowNote'}[key]);if(!n||!D.run)return;/* 12-13 화면 배치: 높이 700 넘는 태블릿·PC 가로도 판정 글이 아래 고정 단추 밑이면 올려 보여 줌 */if(window.innerHeight>700){var cb13=document.getElementById('ctaBar'),lim13=cb13&&cb13.classList.contains('on')?cb13.getBoundingClientRect().top:window.innerHeight;if(n.getBoundingClientRect().bottom<=lim13)return;}try{n.scrollIntoView({block:'end',behavior:'smooth'});}catch(e){n.scrollIntoView(false);}},120);
  if(!window.BCMic){D.run=false;st.running=false;guideShow(key,true);render(key,{q:'bad',t:'마이크를 쓸 수 없어요',s:'이 화면을 다시 열어 주세요.'});ctaReset(key);return;}
  BCMic.start().then(function(ok){
    if(tok!==D.tok)return;/* 빠르게 멈춤·다시 시작: 앞 요청 결과는 버림 */
    if(!D.run){if(ok&&!anyRun()&&(BCMic.on||BCMic.pending))BCMic.stop();return;}
    D.noMic=false;
    /* bc-60(사용자): 턱 열기 — 마이크가 꺼져 있어도 시범·3·2·1·반주는 끝까지, 판정·결과만 없음(소리 내기 E9와 같은 방식). 위 띠 유지 */
    if((!ok||!BCMic.on)&&key==='resonance'&&BCMic.denied&&!window.BC_RES_DENY_STOP){D.noMic=true;D.micOk=false;try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(true,true);}catch(e){}render(key,{q:'none',t:'',s:''});
      var c0=actx();D.tEnd=c0?c0.currentTime+0.1:0;startRound(D,1);D.iv=setInterval(function(){tick(key);},50);return;}
    if(!ok||!BCMic.on){D.run=false;st.running=false;guideShow(key,true);render(key,BCMic.denied?{q:'none',t:'',s:''}:{q:'bad',t:'마이크를 쓸 수 없어요',s:BCMic.err||'마이크를 확인해 주세요.'});/* 1차 리뷰 A7 */if(BCMic.denied){/* 뮤즈 2차 D2: 한 줄 띠로 알림 */try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(true);}catch(e){}}ctaReset(key);if(key==='resonance'&&BCMic.denied&&typeof current!=='undefined'&&current==='resonance')ctaBtn.textContent='부르기 시작';/* 3차 리뷰 E14: 큰 단추 글자는 누르기 전 그대로 */exButtons();return;}
    D.micOk=true;var c=actx();D.lastFT=(BCMic.frames&&BCMic.frames.length)?BCMic.frames[BCMic.frames.length-1].t:-1;
    D.tEnd=c?c.currentTime+0.1:0;startRound(D,key==='larynx'?0:1);
    D.iv=setInterval(function(){tick(key);},50);},function(){if(tok!==D.tok)return;D.run=false;st.running=false;guideShow(key,true);ctaReset(key);exButtons();});}
function ctaReset(key){if(typeof current!=='undefined'&&current===key){ctaBtn.textContent=({larynx:'후두 안정 연습 시작하기',resonance:'부르기 시작',vowel:'모음 연습 시작하기'})[key];ctaBtn.classList.remove('weak');}}/* bc-68 마이크 오류 뒤 옛 이름이 남던 것(v13res ctaLabel과 같게) */
/* 조용히 멈춤(소리·마이크·타이머·판정 대기 모두). 결과를 보일지는 부르는 쪽이 정함 */
function halt(key){var D=DS[key],was=D.run;D.tok++;D.run=false;D.engBusy=false;
  for(var i=0;i<D.timers.length;i++)clearTimeout(D.timers[i]);D.timers=[];if(D.iv){clearInterval(D.iv);D.iv=0;}
  if(was&&window.BCSound)BCSound.stop();
  if(was&&window.BCMic&&(BCMic.on||BCMic.pending))BCMic.stop();
  drillState[key].running=false;if(UI[key])guideShow(key,true);return was;}

var _dc=window.drillCta;
window.drillCta=function(key){if(!mine(key))return _dc.apply(this,arguments);
  if(DS[key].run){window.stopDrill(key);return;}
  stopDrills();start(key);};
var _sd=window.stopDrill;
window.stopDrill=function(key){if(!mine(key))return _sd.apply(this,arguments);
  var D=DS[key],was=halt(key);
  if(D.noMic){D.quiet=true;try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(true);}catch(e){}}/* bc-60: 마이크 없이 한 판은 결과 없음, 띠는 다시 8초 */
  var r=_sd.apply(this,arguments);/* 디자인: running·CTA 글 되돌림 */
  if(was&&!D.quiet){if(!showResult(key))idle(key);}else if(!was)idle(key);
  D.quiet=false;exButtons();return r;};
var _dd=window.drillDraw;
window.drillDraw=function(key){if(!mine(key))return _dd.apply(this,arguments);/* 디자인의 가짜 움직임 대신: 시작 전이면 대기 그림 */
  if(!DS[key].run&&key==='vowel'){var md=modeOf('vowel');vowDots(!md||md==='all'?'i':md);}};
var _ds=window.drillSetStatus;
window.drillSetStatus=function(key){if(!mine(key))return _ds.apply(this,arguments);
  var D=DS[key];if(D.run){if(key==='larynx'||modeOf(key)===D.mode)return;/* 허밍/스케일은 다음 판부터 */
    D.quiet=true;window.stopDrill(key);idle(key);render(key,{q:'',t:'모음을 바꿨어요',s:'아래 단추로 다시 시작해요.'});return;}
  UI[key].res.style.display='none';if(UI[key].panel)UI[key].panel.style.display='';idle(key);};
var _sa=window.stopAll;
window.stopAll=function(){var r=_sa.apply(this,arguments);stopMine();return r;};
var _sh=window.show;
window.show=function(v){var cur=typeof current!=='undefined'?current:null;
  if(cur&&mine(cur)&&v!==cur)stopMine();
  var r=_sh.apply(this,arguments);
  if(mine(v)&&!DS[v].run&&UI[v].res.style.display==='none')idle(v);return r;};
function stopMine(){['larynx','resonance','vowel'].forEach(function(k){if(DS[k].run)window.stopDrill(k);});exStop();}
document.addEventListener('visibilitychange',function(){if(document.hidden)stopMine();});
window.addEventListener('pagehide',stopMine);

/* 모음: 처음엔 '전체 순서'(미·메·마·모·무). 고른 모음 단추를 다시 누르면 전체 순서로 돌아감 */
(function(){var row=document.querySelector('#view-vowel .drill-row');if(!row)return;var prev=null;
  row.addEventListener('click',function(){prev=drillState.vowel.mode;},true);
  row.querySelectorAll('.drill-btn').forEach(function(b){b.addEventListener('click',function(){var v=b.getAttribute('data-drill').split(':')[1];
    if(prev===v&&!DS.vowel.run){drillState.vowel.mode='all';row.querySelectorAll('.drill-btn').forEach(function(x){x.classList.remove('sel');x.setAttribute('aria-pressed','false');});idle('vowel');}});});
  drillState.vowel.mode='all';row.querySelectorAll('.drill-btn').forEach(function(x){x.classList.remove('sel');x.setAttribute('aria-pressed','false');});})();

/* ===================================================================================
   예시 소리 — 설계 4절. 올바른/틀린 모두 합성(녹음 아님), 화면에 '합성 흉내' 표시.
   =================================================================================== */
var EX={tok:0,timers:[],on:null,nodes:[]};
function exButtons(){['larynx','resonance','vowel'].forEach(function(k){var u=UI[k];if(!u)return;var run=DS[k].run;
  u.exGood.disabled=run;u.exBad.disabled=run;
  var onG=EX.on&&EX.on.key===k&&!EX.on.wrong,onB=EX.on&&EX.on.key===k&&EX.on.wrong;
  var LB=k==='larynx'&&window.BCLar13&&BCLar13.labels;/* 더함(fb10 12-12): 후두는 '예시 / 틀린 예'만 */
  setT(u.exGood,onG?'■ 멈추기':(LB?LB[0]:'▶ 올바른 예 듣기'));setT(u.exBad,onB?'■ 멈추기':(LB?LB[1]:'▶ 틀린 예 듣기'));
  u.exGood.classList.toggle('dx-on',!!onG);u.exBad.classList.toggle('dx-on',!!onB);});}
function exStop(){EX.tok++;EX.timers.forEach(clearTimeout);EX.timers=[];var was=EX.on;EX.on=null;LH('exStop');
  EX.nodes.forEach(function(n){try{n.disconnect();}catch(e){}});EX.nodes=[];
  if(was){if(window.BCSound)BCSound.stop();if(!DS[was.key].run&&UI[was.key].res.style.display==='none')idle(was.key);}exButtons();}
function exSay(key,t,s,at){var tok=EX.tok,c=actx(),ms=c?Math.max(0,(at-c.currentTime)*1000):0;
  EX.timers.push(setTimeout(function(){if(tok!==EX.tok)return;render(key,{q:'',t:t,s:s});},ms));}
function vex(o){var v=voiceId();try{return BCSound.voice.example(v,o);}catch(e){return o.at+(o.dur||1);}}
function withSpread(fn){/* 합성기에 '입 퍼짐' 손잡이가 없음 → 그 순간만 '아'의 F2를 1.4배로 바꿔 만들고 바로 되돌림(설계 4절, 이 파일 안에서만) */
  if(typeof VOW==='undefined')return fn();var g=fem()?'f':'m',o=VOW[g].a;VOW[g].a=[o[0],o[1]*1.4,o[2]];try{return fn();}finally{VOW[g].a=o;}}
function spreadEx(o){o.pmod=o.pmod||{};o.pmod.spreadF2=1.4;/* 캐시 열쇠가 좋은 '아'와 겹치지 않게(renderVoice는 이 값을 안 씀) */return withSpread(function(){return vex(o);});}
function humDest(c){var lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=0.5;lp.connect(BCSound.out());EX.nodes.push(lp);return lp;}
function exPlay(key,wrong){if(DS[key].run||!window.BCSound||!BCSound.voice)return;
  if(EX.on&&EX.on.key===key&&EX.on.wrong===wrong){exStop();return;}
  exStop();BCSound.stop();var c=actx();if(!c)return;EX.on={key:key,wrong:wrong};exButtons();
  var t=c.currentTime+0.15,v=modeOf(key),end;
  if(key==='larynx'){var R=rootOf(key),TL={wrong:wrong,hum:null,notes:[],press:null};pChord(R,t);exSay(key,wrong?'틀린 예':'올바른 예','',t);t+=1.1;
    vex({kind:'good',vowel:'u',midi:R,dur:1.0,at:t,gain:0.3,dest:humDest(c)});/* 허밍 흉내: '우'를 작게 + 900 Hz 저역 통과(합성기에 콧소리가 없음) */
    exSay(key,'허밍 “음—”','',t);TL.hum={t:t,d:1.0};t+=1.0;
    exSay(key,wrong?'후두가 올라가요':'위로 가도 같은 음색','',t);
    for(var i=0;i<STEPS.length;i++){var d=i===STEPS.length-1?1.2:0.55,up=i<=4?i/4:(8-i)/4;
      var o={kind:'good',vowel:'a',midi:R+STEPS[i],dur:d,at:t};if(wrong)o.pmod={lar:+(1+0.2*up).toFixed(3)};/* 설계 4절: pmod lar 1.2 = 포먼트 전체 20% 올림 */
      vex(o);pNote(R+STEPS[i],t,d*0.9,0.22);TL.notes.push({t:t,d:d,i:i,up:wrong?up:0});t+=d;}
    if(wrong){t+=0.6;exSay(key,'눌러서 먹힌 소리','',t);TL.press={t:t,d:1.6};
      t=vex({kind:'good',vowel:'a',midi:R+4,dur:1.6,at:t,pmod:{lar:0.82,tilt:2600}});}else t+=0.4;
    end=t;TL.end=t;LH('ex',TL);}
  else if(key==='resonance'){var R2=rootOf(key),vw=v||'a';pChord(R2,t);exSay(key,wrong?'틀린 예':'올바른 예','',t);t+=1.1;
    if(!wrong){exSay(key,'세로로 연 “'+VKO[vw]+'”','',t);
      for(var j=0;j<STEPS.length;j++){var d2=j===STEPS.length-1?1.2:0.55;vex({kind:'good',vowel:vw,midi:R2+STEPS[j],dur:d2,at:t});pNote(R2+STEPS[j],t,d2*0.9,0.22);t+=d2;}}
    else if(vw==='a'){exSay(key,'옆으로 찢은 “아”','',t);
      for(var j2=0;j2<5;j2++){var d3=j2===4?1.0:0.55;spreadEx({kind:'good',vowel:'a',midi:R2+STEPS[j2],dur:d3,at:t});pNote(R2+STEPS[j2],t,d3*0.9,0.22);t+=d3;}
      t+=0.5;exSay(key,'울림 없는 “아”','',t);t=vex({kind:'noring',vowel:'a',midi:R2+4,dur:2.0,at:t});}
    else{exSay(key,'울림 없는 “'+VKO[vw]+'”','',t);t=vex({kind:'noring',vowel:vw,midi:R2+2,dur:1.8,at:t})+0.4;
      exSay(key,'목을 조인 “'+VKO[vw]+'”','',t);t=vex({kind:'pressed',vowel:vw,midi:R2+4,dur:1.8,at:t});}
    end=t;}
  else{var R3=rootOf(key),all=!v||v==='all',seq=all?VORDER:[v,v];pChord(R3,t);exSay(key,wrong?'틀린 예':'올바른 예','',t);t+=1.1;
    if(!wrong){seq.forEach(function(x){exSay(key,'“'+VSYL[x]+'—”','',t);pNote(R3,t,1.0,0.22);vex({kind:'good',vowel:x,midi:R3,dur:1.1,at:t});t+=1.35;});}
    else{var w=all?'i':v,MIS={a:'a',i:'e',e:'i',o:'a',u:'o'}[w];
      exSay(key,w==='a'?'옆으로 찢은 “아”':'“'+VKO[w]+'”가 “'+VKO[MIS]+'”처럼','',t);pNote(R3,t,1.5,0.22);
      if(w==='a')t=spreadEx({kind:'good',vowel:'a',midi:R3,dur:1.6,at:t});else t=vex({kind:'good',vowel:MIS,midi:R3,dur:1.6,at:t});
      t+=0.4;exSay(key,'목을 조인 “'+VKO[w]+'”','',t);t=vex({kind:'pressed',vowel:w,midi:R3,dur:1.6,at:t});}
    end=t;}
  var tok=EX.tok;EX.timers.push(setTimeout(function(){if(tok!==EX.tok)return;var k=EX.on&&EX.on.key;EX.on=null;EX.nodes.forEach(function(n){try{n.disconnect();}catch(e){}});EX.nodes=[];if(k&&!DS[k].run)idle(k);exButtons();},Math.max(300,(end-c.currentTime)*1000+400)));}

/* 처음 그림 */
['larynx','resonance','vowel'].forEach(function(k){idle(k);});
if(window.BCPrefs&&BCPrefs.on)BCPrefs.on(function(){['larynx','resonance','vowel'].forEach(function(k){if(!DS[k].run&&UI[k].res.style.display==='none')idle(k);});});
window.BCDrills={DS:DS,TH:TH,judgeLar:judgeLar,judgeRes:judgeRes,judgeVow:judgeVow,engRead:engRead,nearestVowel:nearestVowel,vref:vref,stab:stab,rootOf:rootOf,plan:plan,start:start,stopMine:stopMine,exStop:exStop,guess:function(){return GUESS;},partUnknown:partUnknown,whyNot:whyNot};
})();
