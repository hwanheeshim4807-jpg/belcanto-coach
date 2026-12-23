/* 벨칸토 코치 v3 — 기능 구현 목록 2차(2026-12-11) 미리 준비. 화면과 떨어진 창구만. 새 디자인이 오면 단추에 잇는다.
   필요: engine.js · soundkit.js · v3wire.js(BCMic·judge) · v3more.js(BCPrefs·BCDrill)
   - BCTheory6  이론 6칸(숨과 지지 / 성구와 파사지오 / 올바른 발성 / 공명과 포먼트 / 후두 위치 / 모음과 딕션) × 3단계 글 + 근거 + 연습 연결
                (bw 가지 m2-bc-v3cite be41872 이론6_최종.md를 앱 글로 옮김. 80명은 가상 인물 — 화면에 쓰지 않음)
   - BCVib      비브라토 연습: 한 음 길게 → 실측 빠르기(Hz)·폭(¢)·고르기, 목표 5–6 Hz, 곧은 소리와 견주어 듣기, 파장 그림 경로
   - BCCards    준비 카드 3장(갈비뼈 "스—" / 빨대 사이렌 / 허밍 "음—") 단계별 가이드 소리 — 마이크 확인이 아니라 단계에 맞춘 가이드 음 방식으로 정함
                (이유: 빨대·허밍은 소리가 작고 막혀서 휴대폰 마이크 판정이 흔들림. 가이드 음은 늘 같은 기준을 줌)
   - BCPass     파트별 파사지오 띠(앱 lessons.js 표와 같음)와 사이렌 범위
   - BCChecks   할 것 3 · 말 것 3 체크 저장(날짜별) + 카운터
   - BCOnboard  스플래시 시간 · 맞춤 구성 로딩(실제 일에 묶은 단계 문구, 1.5–3초) · 코치마크 5단계 상태 · 맥락 팁 7개 1회성 · 움직임 줄이기 */
(function(){
'use strict';
var LS={get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function ctx(){return ensureCtx();}
function voice(){return window.BCPrefs?BCPrefs.voice():'tenor';}

/* ---------------- 이론 6칸 ---------------- */
var TH6=[
 {t:'숨과 지지',go:'breath',goLabel:'숨쉬기 · 갈비뼈 "스—"',steps:[
  ['핵심','노래의 숨은 많이 들이쉬는 것보다, 내쉬는 동안 숨의 압력을 고르게 다루는 일이 핵심이에요. 아포지오는 들숨 때 갈비뼈 옆과 배를 함께 넓히고, 그 넓이를 지키며 천천히 내쉬는 방법이에요.','Watson & Hixon(1985) · Miller, The Structure of Singing(1986)'],
  ['몸에서','오페라 가수를 재 보면 노래하는 동안 갈비뼈는 넓게 유지되고, 배 쪽 근육이 받침을 맡아요. 횡격막은 들숨 근육이라 "횡격막으로 민다"는 말은 맞지 않아요. 다만 전문 가수도 같은 구절을 되풀이할 때 배 움직임이 일정한 사람은 5명 중 2명뿐이었어요. 정답 호흡법이 하나는 아니에요.','Thorpe 외(2001) J Voice 15:86 · Thomasson & Sundberg(1999) J Voice 13:529'],
  ['연습에서','숨쉬기 레슨과 준비 카드 "갈비뼈 넓히고 스—"에서 날숨 동안 갈비뼈가 열린 채로 있는지 손으로 느껴 보세요. 지지한 소리와 안 한 소리를 귀로 구별하기 어렵다는 연구도 있어서, 소리보다 몸의 느낌을 먼저 봐요.','Sonninen 외(2005) J Voice 19:223']]},
 {t:'성구와 파사지오',go:'siren',goLabel:'빨대 사이렌 · 파사지오 띠',steps:[
  ['핵심','성구는 무엇보다 성대가 떨리는 방식의 차이예요. 가슴 소리 쪽은 성대가 두껍게 오래 닿고, 머리 소리 쪽은 얇게 가장자리만 닿아요. 음을 올리다 가슴 소리에서 머리 소리로 바뀌는 근처가 파사지오예요.','Roubeau, Henrich & Castellengo(2009) J Voice 23:425'],
  ['몸에서','훈련은 이 경계에서 소리가 뚝 뒤집히지 않고 고르게 이어지게 하는 거예요. 전환 위치는 성부마다 달라요. "성구"의 이름과 수는 교수법마다 달라서, 이 앱은 떨림 방식(가슴 소리·머리 소리)으로 설명해요.','Henrich(2006) Logoped Phoniatr Vocol 31:3 · Miller, Training Tenor/Soprano Voices(1993·2000)'],
  ['연습에서','빨대 사이렌으로 내 파트의 파사지오 띠를 천천히 지나가 보세요. 띠 안에서 소리가 끊기거나 갑자기 커지지 않는지만 들어요. 띠 위치는 교수법 일반값이라 사람마다 조금 달라요.','앱 파사지오 표(교수법 일반값)']]},
 {t:'올바른 발성',go:'voice',goLabel:'부르면서 확인하기',steps:[
  ['핵심','좋은 발성은 성대가 한 번 떨릴 때마다 부드럽게 끝까지 닫히고, 숨이 고르게 흐르는 소리예요(흐르는 발성). 눌린 소리와 숨 섞인 소리의 가운데예요.','Gauffin & Sundberg(1989) J Speech Hear Res 32:556 · Sundberg(1987)'],
  ['몸에서','세게 누르면 닫혀 있는 시간이 길어지고 기본음이 약해져요(앱에서는 H1−H2가 낮아짐). 덜 닫히면 기본음만 크고 숨소리가 섞여요. 성대를 지나는 공기 흐름의 크기가 기본음 세기와 함께 움직인다는 측정이 이 판정의 바탕이에요.','Gauffin & Sundberg(1989) · Titze, Principles of Voice Production(1994)'],
  ['연습에서','"부르면서 확인하기"에서 초록이 오래 이어지면 흐르는 발성이에요. 빨강이 뜨면 소리를 반으로 줄이고 "하" 하듯 가볍게 시작해 보세요. 앱 판정은 코치 영상으로 맞춘 참고값이라 틀릴 수 있어요.','앱 판정 기준: 코치 영상 117개·474구간']]},
 {t:'공명과 포먼트',go:'vertical',goLabel:'세로로 내는 소리',steps:[
  ['핵심','목 안과 입 안은 울림통이에요. 울림이 큰 자리를 포먼트라고 해요. 남성과 낮은 성부의 훈련된 가수는 3 kHz 근처에 소리를 크게 모아(싱어즈 포먼트) 오케스트라를 뚫고 나가요.','Sundberg(1974) JASA 55:838 · Sundberg(1995) 다시 짚음'],
  ['몸에서','소프라노는 고음에서 첫 울림을 부르는 음 높이에 맞추려고 입과 턱을 더 열어요. 소프라노·알토는 첫 울림을 음 높이에, 테너·바리톤은 2배·3배 배음에 맞추는 경우가 많아요. 턱을 세로로 열면 첫 울림이 올라가요. "이"·"우"는 더 낮은 음(미4 근처)부터, "아"는 더 높은 음(도5 근처)부터 턱을 열어요.','Joliveau, Smith & Wolfe(2004) JASA 116:2434 · Henrich, Smith & Wolfe(2011) JASA 129:1024 · Sundberg & Skoog(1997) J Voice 11:301'],
  ['연습에서','"세로로 내는 소리"에서 "아"를 부를 때 처음엔 손가락 하나, 음이 오를수록 둘까지 턱을 내려 보세요. 싱어즈 포먼트는 "3 kHz 근처 봉우리"가 아니라 "크게 모인 봉우리"예요. 그 봉우리는 거의 모든 모음에 조금씩 있어서, 앱은 크기로 봐요.','Sundberg(1995) STL-QPSR 36']]},
 {t:'후두 위치',go:'larynx',goLabel:'후두 안정 연습',steps:[
  ['핵심','후두(목울대)를 낮추면 성도가 길어져 포먼트가 모두 내려가고, 소리가 어둡고 깊어져요. 훈련된 가수는 음이 올라가도 후두가 덜 따라 올라가고, 비교적 낮고 안정된 자리를 지켜요.','Sundberg & Nordström(1976) STL-QPSR 17 · Shipp & Izdebski(1975) JASA 58:1104'],
  ['몸에서','후두를 억지로 누르면 혀뿌리에 힘이 들어가 소리가 무겁고 먹혀요. 그래서 안내는 "낮게 누르기"가 아니라 "따라 올라가지 않게, 편안하게"예요. 후두가 낮은 정도는 가수마다 크게 달라요.','Sundberg & Askenfelt(1983) · Lasarcyk(2007) 다시 확인'],
  ['연습에서','손가락을 목울대에 가볍게 대고 "도–솔–도"를 불러 보세요. 올라갈 때 목울대가 크게 따라 오르지 않으면 좋아요. 앱은 소리(포먼트)로만 짐작해서 후두 높이를 직접 재지는 못해요.','앱의 후두 판정: 참고(직접 측정 아님)']]},
 {t:'모음과 딕션',go:'vowel',goLabel:'모음 연습 · 딕션',steps:[
  ['핵심','모음은 첫째·둘째 울림 자리로 정해져요. 고음에서는 첫 울림이 음 높이를 따라 올라가야 소리가 커져서, 모음이 말할 때와 같을 수 없어요. 고음일수록 모음이 열리고 서로 비슷해지는 것, 이것이 모음 수정이에요.','Joliveau 외(2004) · Henrich 외(2011)'],
  ['몸에서','소프라노 고음에서 모음끼리 구별이 잘 안 되는 건 이 때문이고, 결함이 아니에요. 성악 딕션은 이 범위 안에서 모음을 최대한 순수하게 지키고, 자음은 짧고 또렷하게 하는 거예요.','Coffin, Overtones of Bel Canto(1980) · Miller(1986) aggiustamento'],
  ['연습에서','모음 연습에서 같은 음으로 "이–에–아–오–우"를 이어 불러 보세요. 높은 음으로 갈수록 여성 파트는 입을 조금씩 더 열고, 남성 파트는 모음을 조금 덮어(둥글게) 이어요. 가사를 부를 땐 자음은 짧게, 모음은 길게요.','—']]}
];
/* 연습으로 가기: 화면 이름(go) → 실제 연습. 새 디자인의 화면 id가 오면 OPEN 표만 맞춘다 */
var OPEN={breath:function(){if(window.startLesson)startLesson();},voice:function(){stopAll();show('voice');},siren:function(){stopAll();show('neck');},vertical:function(){stopAll();show('sound');},larynx:function(){stopAll();show('sound');},vowel:function(){stopAll();show('sound');},vib:function(){stopAll();show('sound');}};
var BCTheory6={list:TH6,go:function(i){var g=TH6[i]&&TH6[i].go;var f=(window.BCOPEN&&BCOPEN[g])||OPEN[g];if(f)f();return g;},OPEN:OPEN};

/* ---------------- 비브라토 연습 ---------------- */
/* 기준: 목표 5–6 Hz(목록), '좋음' 폭 4.8–6.8 Hz · ±30–110¢는 앱 엔진 VIB_CRIT.take.good과 같음(Prame 1994·1997, 문헌값) */
var VB={on:false};
var BCVib={
  TARGET:[5,6],
  /* 실시간: onUpdate({rate,ext,cv,level,text,path,f0}) 0.5초마다 */
  _on:function(){return VB.on||VB.want;},start:async function(onUpdate){if(VB.on)return true;VB.want=true;var ok=await BCMic.start();if(!ok||!VB.want){VB.want=false;return false;}VB.want=false;VB.on=true;VB.cb=onUpdate;VB.busy=false;
    VB.iv=setInterval(async function(){if(!VB.on||VB.busy)return;var d=BCMic.raw(2.4);if(!d)return;VB.busy=true;
      try{var a=await BCSound.analyze(d,BCMic.sr,{voice:voice(),mode:'take'});}catch(e){a=null;}VB.busy=false;if(!VB.on)return;
      var r=BCVib.read(a);r.path=BCVib.path(BCMic.recent(2.4));if(VB.cb)VB.cb(r);},500);return true;},
  stop:function(){var was=VB.on||VB.want;VB.on=false;VB.want=false;clearInterval(VB.iv);if(was&&(BCMic.on||BCMic.pending))BCMic.stop();},
  read:function(a){if(!a||!a.ok)return{level:'none',text:'한 음을 길게 내 주세요'};var s=a.s,r=s.vibRate,x=s.vibExt,cv=s.vibCV;
    if(x==null||x<20)return{rate:null,ext:x,level:'straight',text:'곧은 소리예요(비브라토 거의 없음)',f0:s.f0};
    var lv=r<4.8?'slow':r>6.8?'fast':x>110?'wide':(cv!=null&&cv>0.35)?'uneven':'good';
    var T={good:'고른 비브라토예요',slow:'조금 느리고 출렁여요. 숨을 고르게',fast:'너무 빠르게 떨려요. 목·턱 힘을 빼요',wide:'폭이 너무 넓어요. 소리를 조금 줄여요',uneven:'빠르기가 고르지 않아요'};
    return{rate:Math.round(r*10)/10,ext:Math.round(x),cv:cv,level:lv,inTarget:r>=5&&r<=6,text:T[lv]+' · 1초에 '+r.toFixed(1)+'번',f0:s.f0};/* 더함(디자인 11차 D2): Hz·¢ 대신 쉬운 말 */},
  /* 파장 그림: 최근 음높이 변화를 0~300 × 0~34 경로로(가운데 = 평균 음, 위아래 ±100¢) */
  path:function(fr){var v=fr.filter(function(f){return f.voiced&&f.f0;});if(v.length<4)return 'M0 17 L300 17';var m=v.reduce(function(a,f){return a+Math.log2(f.f0);},0)/v.length;
    return v.map(function(f,i){var c=1200*(Math.log2(f.f0)-m),y=17-Math.max(-16,Math.min(16,c/100*16));return (i?'L':'M')+(i/(v.length-1)*300).toFixed(1)+' '+y.toFixed(1);}).join(' ');},
  /* 견주어 듣기: 같은 음으로 곧은 소리 → 1초 쉼 → 고른 비브라토 */
  compare:function(midi){var v=voice(),V=VOICES[v],m=midi||V.def;BCSound.stop();BCSound.voice.example(v,{kind:'straight',midi:m,dur:2.2});
    var t=setTimeout(function(){BCSound.voice.example(v,{kind:'good',midi:m,dur:2.2});},3300);return function(){clearTimeout(t);BCSound.stop();};}
};

/* ---------------- 파사지오 띠 ---------------- */
var PASS={tenor:[62,67],baritone:[59,64],bass:[57,62],mezzo:[72,76],alto:[69,73],soprano:[74,78]};/* 옛 표(여성 값은 둘째 전환) — parts.js가 없을 때만 씀 */
/* F18(리뷰 12-11): 이론 글은 '가슴 소리→머리 소리 전환 = 파사지오'. 여성의 첫 전환은 미4~솔4 근처, 레5~파#5는 머리 소리 안의 둘째 전환. (고침 재리뷰 D2: 쉬운 말)
   그래서 띠는 parts.js PASSAGGIO(표 하나)에서 읽는다: 남성 = 첫 전환 아래 끝~둘째 위 끝, 여성 = 첫 전환(band), 둘째 전환은 band2 */
function passOf(v){try{if(window.PartCfg&&PartCfg.pass){var P=PartCfg.pass(v);if(P&&P.length)return P;}}catch(e){}var b=PASS[v]||PASS.tenor;return[{lo:b[0],hi:b[1],n:1}];}
function isFem(v){return !!(typeof VOICES!=='undefined'&&VOICES[v]&&VOICES[v].female);}
var BCPass={band:function(v){v=v||voice();var P=passOf(v),a=P[0],z=P[P.length-1],lo=a.lo,hi=isFem(v)?a.hi:z.hi;return{lo:lo,hi:hi,name:BCDrill.name(lo)+'–'+BCDrill.name(hi)};},
  band2:function(v){v=v||voice();var P=passOf(v);if(!isFem(v)||P.length<2)return null;var b=P[1];return{lo:b.lo,hi:b.hi,name:BCDrill.name(b.lo)+'–'+BCDrill.name(b.hi)};},
  /* 사이렌 범위: 띠 아래 5도에서 띠 위 2도까지 — 띠를 한가운데로 지나가게. 여성은 첫 전환을 지나 둘째 전환 아래까지.
     파트 모름(음역 재기 전) = 남녀 함께 낼 수 있는 파3~솔4, 목이 뻐근한 날 = 위를 4반음 낮춤 */
  siren:function(v){var r;if(BCDay.unknown()){var M=BCDay.range();r=M?{lo:M.lo,hi:M.hi}:{lo:53,hi:67};}
    else{var b=this.band(v),b2=this.band2(v);r={lo:b.lo-7,hi:b2?b2.lo:b.hi+2};
      /* 고침 최종리뷰 12-13(소프라노 교수 2): 전문가 여성은 둘째 전환(소프라노 미5~파#5)을 지나 위 2도까지. 초보는 그대로 둘째 전환 아래. 파트 꼭대기·잰 내 음역을 넘지 않음 */
      try{var ex=typeof level!=='undefined'&&level==='expert',PR=typeof partRangeFor==='function'?partRangeFor(v||voice(),'expert'):null;/* 잰 꼭대기(파트 한계 안) */
        if(ex&&b2)r.hi=b2.hi+2;if(PR&&PR.mine)r.hi=Math.min(r.hi,Math.max(PR.hi,r.lo+7));}catch(e){}}
    if(BCDay.light())r.hi=Math.max(r.lo+7,r.hi-4);return r;}};

/* ---------------- 오늘 상태(F8 목 상태 · F9 파트 모름) ---------------- */
var BCDay={
  /* F8: '뻐근해요'(이 앱에서 가장 나쁜 상태)면 오늘은 가볍게 */
  light:function(){return typeof neckVal!=='undefined'&&neckVal==='뻐근해요';},
  /* F9: 첫 설정에서 파트를 '모르겠어요'로 고른 상태 */
  unknown:function(){return typeof profilePart!=='undefined'&&(profilePart==='모르겠어요'||profilePart==='');},
  /* 음역 재기 결과 {lo,hi,t}(MIDI) */
  range:function(){var r=LS.get('bc3_range',null);return r&&r.lo!=null&&r.hi!=null&&r.hi>r.lo?r:null;},
  setRange:function(lo,hi){LS.set('bc3_range',{lo:lo,hi:hi,t:Date.now()});},
  /* 편한 낮은 음·높은 음 → 파트 제안. 낮은 음이 남녀를 가장 잘 가름(남성 편한 낮은 음 ≤ 레3, 여성 ≥ 파3 근처) */
  suggest:function(lo,hi){return this.classify(lo,hi)[0];},
  /* bc-67 2차: 첫 화면의 파트 테스트(v13onboard.js)와 오늘의 '내 파트 찾기'(v3final.js)가 같이 쓰는 하나뿐인 계산. 첫째가 1순위, 점수가 가까우면 둘을 돌려줌.
     성별: 넘겨받은 것 → 앱에서 이미 고른 것(bc3_prefs.sex) → 둘 다 없을 때만 음으로 짐작.
     TYP = 사이렌으로 그 파트 사람이 흔히 닿는 양 끝(연습 음역이 아니라 '잰 값'의 기준). 소프라노도 라3·솔3까지는 내려가고 라5 위로 오름 / 알토는 미3 근처까지 내려가고 파5쯤
     · 높은 끝이 기준에 못 미치면 반음마다 1(여성)/0.6(남성). 넘으면: 맨 위 파트(소프라노·테너)는 벌점 없음, 다른 파트는 여성 1·남성 0.6
     · 낮은 끝은 반음마다 1. 단 맨 위 파트가 덜 내려간 것, 맨 아래 파트가 더 내려간 것은 0.3만
     · 잰 꼭대기가 TYP.hi보다 5반음 넘게 낮은 파트는 1순위로 두지 않음(초보는 낮은 소리도 덜 나서, 고음이 안 나는 사람이 높은 파트로 가던 것). 세 파트 모두 그러면 가장 덜 모자란(낮은) 파트부터 */
  TYP:{'소프라노':{lo:57,hi:81},'메조소프라노':{lo:55,hi:79},'알토':{lo:52,hi:77},'테너':{lo:48,hi:69},'바리톤':{lo:43,hi:65},'베이스':{lo:40,hi:62}},
  classify:function(lo,hi,sex){
    if(sex!=='f'&&sex!=='m'){try{sex=(BCPrefs.get()||{}).sex;}catch(e){sex='';}}
    var fem=sex==='f'?true:sex==='m'?false:(lo>=55?true:lo<=50?false:hi>=69),L=fem?['소프라노','메조소프라노','알토']:['테너','바리톤','베이스'],sc=[],wh=fem?1:0.6;
    /* bc-67 2차 리뷰: 가장 낮은 음부터 높은데(여 도4·남 도3 이상) 꼭대기도 덜 올라간 사람은 어느 쪽인지 알 수 없음 → 맨 아래 파트로 보내지 않고 위 두 파트 '사이예요'. 위 규칙대로 맨 위 파트는 둘째에 둠 */
    if(lo>=(fem?60:48)&&this.TYP[L[0]].hi-hi>5)return [L[1],L[0]];
    for(var i=0;i<3;i++){var P=this.TYP[L[i]],top=i===0,bot=i===2;
      var dh=hi>=P.hi?(top?0:(hi-P.hi)*wh):(P.hi-hi)*wh,dl=lo>=P.lo?(lo-P.lo)*(top?0.3:1):(P.lo-lo)*(bot?0.3:1);
      sc.push({p:L[i],s:dl+dh,d:P.hi-hi});}
    sc.sort(function(a,b){var x=a.d>5,y=b.d>5;if(x!==y)return x?1:-1;return (x?a.d-b.d:0)||a.s-b.s;});
    return Math.abs(sc[1].s-sc[0].s)<2?[sc[0].p,sc[1].p]:[sc[0].p];}
};

/* ---------------- 준비 카드 가이드 소리 ---------------- */
function noise(c,dur){var b=c.createBuffer(1,Math.ceil(c.sampleRate*dur),c.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b;}
var CD={tm:[],nodes:[]};
function later(f,ms){CD.tm.push(setTimeout(f,ms));}
var CARDS={
  rib:{name:'갈비뼈 넓히고 "스—"',sec:30,reps:3,phases:[['in','숨을 들이쉬어 갈비뼈 옆과 배를 함께 넓혀요',3],['s','넓이를 지키며 "스—" 고르게',6],['rest','쉬어요',1]]},
  siren:{name:'빨대 사이렌',sec:30,reps:4,phases:[['up','빨대로 "우—" 낮은 음에서 위로',2.5],['down','다시 아래로',2.5],['rest','쉬어요',2]]},
  hum:{name:'허밍 "음—"',sec:30,reps:4,phases:[['in','코로 편히 들이쉬어요',2],['hum','입 다물고 작게 "음—"',4.5],['rest','쉬어요',1]]}
};
var STOP_LINE='목이 따끔하거나 힘들면 바로 멈춰요.';
var BCCards={
  CARDS:CARDS,STOP_LINE:STOP_LINE,
  /* 카드 한 번 따라 하기: onPhase({card,rep,phase,text,sec}) · 속도 0.5×(느리게)/1× */
  run:function(id,o){o=o||{};this.stop();var C=CARDS[id],sp=o.speed===0.5?2:1,c=ctx(),v=voice(),rep=0,self=this;
    function one(){if(rep>=C.reps){if(o.onDone)o.onDone();return;}rep++;var t=0;
      C.phases.forEach(function(p){var at=t;later(function(){if(o.onPhase)o.onPhase({card:id,rep:rep,reps:C.reps,phase:p[0],text:p[1],sec:p[2]*sp});self._sound(id,p[0],p[2]*sp,v,c);},at*1000);t+=p[2]*sp;});
      later(one,t*1000);}
    one();return{stop:function(){self.stop();}};},
  stop:function(){CD.tm.forEach(clearTimeout);CD.tm=[];CD.nodes.forEach(function(n){try{n.stop();}catch(e){}});CD.nodes=[];if(window.BCSound)BCSound.stop();},
  _sound:function(id,ph,dur,v,c){var out=S.master||c.destination,t=c.currentTime+0.02;
    if(id==='rib'&&ph==='s'){/* "스—": 고음 쪽 잡음, 고른 크기 */var s=c.createBufferSource();s.buffer=noise(c,dur);var f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=6500;f.Q.value=1.2;var g=c.createGain();
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.18,t+0.25);g.gain.setValueAtTime(0.18,t+dur-0.4);g.gain.linearRampToValueAtTime(0,t+dur);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+dur+0.05);CD.nodes.push(s);}
    else if(id==='siren'&&(ph==='up'||ph==='down')){/* 사이렌: 파사지오 띠를 지나는 부드러운 "우" 미끄러짐(사인파+약한 배음) */var R=BCPass.siren(v),a=ph==='up'?R.lo:R.hi,b=ph==='up'?R.hi:R.lo,hz=BCDrill.hz;
      var o1=c.createOscillator(),o2=c.createOscillator(),g2=c.createGain(),g=c.createGain();o1.type='sine';o2.type='sine';o1.frequency.setValueAtTime(hz(a),t);o1.frequency.exponentialRampToValueAtTime(hz(b),t+dur);o2.frequency.setValueAtTime(hz(a)*2,t);o2.frequency.exponentialRampToValueAtTime(hz(b)*2,t+dur);g2.gain.value=0.15;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.16,t+0.2);g.gain.setValueAtTime(0.16,t+dur-0.25);g.gain.linearRampToValueAtTime(0,t+dur);o1.connect(g);o2.connect(g2);g2.connect(g);g.connect(out);o1.start(t);o2.start(t);o1.stop(t+dur+0.05);o2.stop(t+dur+0.05);CD.nodes.push(o1,o2);}
    else if(id==='hum'&&ph==='hum'){/* 허밍: 편한 음(성부 기본음)을 앱 예시 목소리 "우"로 작게 — 입 다문 "음"에 가장 가까운 모음 */var V=VOICES[v];if(window.BCSound)BCSound.voice.example(v,{midi:V.def-3,dur:dur,vowel:'u',gain:0.25});}
    else if(ph==='in'&&id==='rib'&&window.BCSound){BCSound.piano.note(BCPass.band(v).lo-12,{dur:0.6,vel:0.2});}}
};

/* ---------------- 할 것 3 · 말 것 3 ---------------- */
var CHECKS={do:[{k:'warm',t:'노래 전 5–10분 빨대·입술 떨기·허밍으로 풀기',src:'Mendes 외 체계적 고찰(J Voice)'},{k:'water',t:'물 자주 마시고, 건조하면 가습기',src:'Sivasankar & Leydon(2010)'},{k:'rest',t:'목 쉰 날은 소리를 줄이고, 4주 넘게 안 나으면 이비인후과',src:'Stachler 외(2018) 진료 지침'}],
  dont:[{k:'push',t:'아프거나 쉰 목으로 고음 밀어붙이기',alt:'그날은 편한 음역의 허밍·빨대만'},{k:'clear',t:'세게 헛기침하기',alt:'물 한 모금, 침 삼키기'},{k:'whisper',t:'목 아플 때 속삭이기',alt:'작고 부드러운 보통 목소리로 짧게',src:'Rubin 외(2006): 100명 중 69%가 더 조임'}]};
function dk(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
var BCChecks={LIST:CHECKS,
  get:function(){return LS.get('bc3_checks_'+dk(),{});},
  toggle:function(k){var m=this.get();m[k]=!m[k];LS.set('bc3_checks_'+dk(),m);return this.count();},
  count:function(){var m=this.get(),n=0,all=CHECKS.do.concat(CHECKS.dont);all.forEach(function(x){if(m[x.k])n++;});return{done:n,total:all.length,text:'습관 '+n+' / '+all.length+' 지켰어요'};}};

/* ---------------- 스플래시 · 맞춤 구성 로딩 · 튜토리얼 · 맥락 팁 ---------------- */
var TIPS=['voice','sound','song','vib','neck','theory','review'];
var BCOnboard={
  reduced:function(){return !!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);},
  /* 스플래시: 첫 실행 1.3초, 다음부터 0.7초. ready(약속)가 먼저 끝나면 최소 시간과 상관없이… 목록대로 '로딩이 끝나면 바로' */
  splash:function(ready){var first=!LS.get('bc3_seen',false),ms=this.reduced()?200:(first?1300:700);LS.set('bc3_seen',true);
    var timer=new Promise(function(r){setTimeout(r,ms);});return ready?Promise.race([Promise.all([ready,new Promise(function(r){setTimeout(r,200);})]),timer]):timer;},
  /* 맞춤 구성: 실제 일(파트 반영 → 오늘 세션 고르기 → 피아노 음원 불러오기)에 문구를 묶음. 최소 1.5초, 최대 3초 */
  build:async function(onStep){var t0=performance.now(),steps=[
      ['파트를 반영하고 있어요',function(){var p=BCPrefs.get()||{};if(p.part)LS.set('bc3_part',p.part);if(p.level&&window.setLevel)setLevel(p.level);}],
      ['오늘 세션을 고르고 있어요',function(){var p=BCPrefs.get()||{},w=p.worry||'';LS.set('bc3_today',{lesson:'breath',focus:/고음|높은/.test(w)?'siren':/숨|호흡/.test(w)?'rib':'hum',t:dk()});}],
      ['맞춤 레슨 3개를 준비하고 있어요',function(){return Promise.race([window.BCSound?BCSound.piano.ready():null,new Promise(function(r){setTimeout(r,1200);})]);}]];
    for(var i=0;i<steps.length;i++){if(onStep)onStep(i,steps[i][0]);try{await steps[i][1]();}catch(e){}await new Promise(function(r){setTimeout(r,250);});}
    var el=performance.now()-t0;if(el<1500)await new Promise(function(r){setTimeout(r,1500-el);});
    var p=BCPrefs.get()||{};return{part:p.part||'모름',level:p.level==='expert'?'전문가':'초보자',place:p.place||'—',worry:p.worry||'—'};},
  TOUR:['오늘 탭','오늘 큰 단추','부르면서 확인하기 · 피치 게이지','해부도','나 탭'],
  tour:function(){return LS.get('bc3_tour',null);},/* null = 아직, 'done' | 'skip' */
  tourEnd:function(how){LS.set('bc3_tour',how||'done');},
  tourReset:function(){localStorage.removeItem('bc3_tour');},
  TIPS:TIPS,
  tip:function(id){var s=LS.get('bc3_tips',{});return !s[id];},/* true면 보여 줄 차례 */
  tipSeen:function(id){var s=LS.get('bc3_tips',{});s[id]=1;LS.set('bc3_tips',s);}
};
/* 움직임 줄이기: 켜져 있으면 body에 표시 — 새 디자인 CSS에서 [data-reduced] 일 때 200ms 페이드로 */
if(BCOnboard.reduced())document.documentElement.setAttribute('data-reduced','1');

window.BCTheory6=BCTheory6;window.BCVib=BCVib;window.BCPass=BCPass;window.BCDay=BCDay;window.BCCards=BCCards;window.BCChecks=BCChecks;window.BCOnboard=BCOnboard;
})();
