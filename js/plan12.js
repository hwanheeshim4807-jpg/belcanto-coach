/* 12주 과정 (3개월) — 성악을 처음 하는 사람이 석 달 동안 발성의 틀을 잡도록 짠 순서.
   화면(UI)은 없음: 자료 + 진행 저장 + 각 단계를 알맞은 화면으로 여는 일만 한다. 바뀔 때마다 'plan:change' 이벤트를 낸다.
   한 주 = 하루 10분 안팎의 같은 연습을 여러 날 반복. 4일을 채우면 다음 주로 넘어가라고 권한다(언제든 다른 주로 옮길 수 있음).
   단계 종류 k: breath(호흡) · vz(발성 연습 화면의 연습) · routine(단계별 레슨의 연습) · song(연습곡) · take(한 음 재 보기) */
"use strict";
const PLAN_PHASES=[
  {n:1,name:'숨과 첫 소리',weeks:[1,4],say:'소리보다 숨이 먼저예요. 낮게 들이쉬고, 고르게 내쉬고, 힘 없이 소리를 시작해요.'},
  {n:2,name:'울림과 이음',weeks:[5,8],say:'소리가 앞에서 울리게 하고, 음과 음 사이를 끊지 않고 이어요.'},
  {n:3,name:'음역과 노래',weeks:[9,12],say:'높은 음을 지르지 않고 넘어가는 법을 익히고, 배운 것을 노래에 옮겨요.'}];
const PLAN12=[
 {w:1,title:'낮은 숨',body:'횡격막',goal:'어깨를 들지 않고 배와 옆구리로 숨 쉬기',
  feel:'숨을 들이쉴 때 허리띠 둘레가 사방으로 넓어지는 느낌',
  why:'좋은 소리는 고른 숨에서 나와요. 숨이 가슴 위쪽에만 차면 목이 대신 힘을 써요.',
  pass:'"스—"를 15초 넘게 고르게 내쉴 수 있어요',
  steps:[{k:'breath',t:'숨 고르기 "스—"',m:2},{k:'vz',ex:'trill',t:'입술 떨기 "부르르"',m:3},{k:'vz',ex:'hum',t:'허밍 "음—"',m:3}]},
 {w:2,title:'한 음 곧게',body:'횡격막 · 갈비뼈',goal:'한 음을 4초 동안 흔들림 없이 같은 크기로',
  feel:'소리 내는 동안 옆구리가 바로 꺼지지 않고 천천히 돌아오는 느낌',
  why:'음 하나를 고르게 내는 힘이 모든 노래의 바닥이에요.',
  pass:'"한 음 길게"에서 "숨이 출렁여요"가 뜨지 않아요',
  steps:[{k:'breath',t:'숨 고르기 "스—"',m:2},{k:'vz',ex:'hum',t:'허밍 "음—"',m:3},{k:'vz',ex:'long',t:'한 음 길게 "아—"',m:3}]},
 {w:3,title:'부드러운 시작',body:'성대',goal:'소리의 첫머리를 툭 치지도, 바람이 새지도 않게',
  feel:'"아" 하기 직전에 숨이 멈추지 않고, 숨과 소리가 같이 출발하는 느낌',
  why:'첫 소리를 세게 치면 성대가 부딪혀 금방 지쳐요. 바람이 먼저 새면 소리가 흐려져요.',
  pass:'"한 음 4박 아"를 통과해요',
  steps:[{k:'vz',ex:'trill',t:'입술 떨기 "부르르"',m:3},{k:'routine',ex:'l1c',t:'한 음 4박 "아"',m:3},{k:'vz',ex:'long',t:'한 음 길게 "아—"',m:3}]},
 {w:4,title:'다섯 음 오르내리기',body:'성대 · 숨',goal:'도레미파솔파미레도를 "아" 하나로 끊지 않고',
  feel:'올라갈수록 세게 미는 게 아니라, 같은 크기로 걸어 올라가는 느낌',
  why:'발성 연습의 기본 틀이에요. 여기서 잡힌 습관이 노래 전체로 가요.',
  pass:'"도레미파솔파미레도"에서 초록 음이 7개 넘어요',
  steps:[{k:'vz',ex:'hum',t:'허밍 "음—"',m:2},{k:'vz',ex:'scale',t:'도레미파솔파미레도 "아"',m:4},{k:'routine',ex:'l2a',t:'5음 음계 "아" 조 올리기',m:3},{k:'take',t:'내 소리 재 보기',m:1,vowel:'a',note:'def'}]},
 {w:5,title:'앞에서 울리기',body:'입안 · 코 뒤',goal:'소리가 목 안이 아니라 얼굴 앞쪽에서 울리게',
  feel:'허밍할 때 입술과 코 옆이 간질간질한 그 자리',
  why:'앞에서 울리는 소리는 작게 내도 멀리 가요. 성악 소리가 마이크 없이 들리는 까닭이에요.',
  pass:'"이→아" 연습에서 "울림이 약해요"가 줄어요',
  steps:[{k:'vz',ex:'hum',t:'허밍 "음—"',m:3},{k:'routine',ex:'l2b',t:'5음 음계 "이" → "아"',m:3},{k:'vz',ex:'scale',t:'도레미파솔파미레도 "아"',m:3}]},
 {w:6,title:'모음 다섯 개',body:'혀 · 턱 · 입술',goal:'이·에·아·오·우가 바뀌어도 울림 자리는 그대로',
  feel:'턱과 입술만 살짝 움직이고, 목 안의 넓이는 그대로인 느낌',
  why:'한국어는 받침에서 입을 빨리 닫는 버릇이 있어요. 노래에서는 모음을 길게 끌고 받침은 맨 끝에 붙여요.',
  pass:'연습곡 2를 70점 넘게 불러요',
  steps:[{k:'routine',ex:'l3b',t:'한 음에서 "이-에-아-오-우"',m:3},{k:'routine',ex:'l3a',t:'5음 "미-메-마-모-무"',m:3},{k:'song',song:'v-vowels',t:'연습곡 2 · 마 메 미 모 무',m:3}]},
 {w:7,title:'끊지 않고 잇기',body:'숨 · 성대',goal:'음과 음 사이에 틈이 없는 한 줄(레가토)',
  feel:'음을 하나씩 누르는 게 아니라, 숨 한 줄 위에 구슬을 꿰는 느낌',
  why:'벨칸토의 첫째 덕목이 레가토예요. 음이 바뀌어도 숨은 멈추지 않아요.',
  pass:'연습곡 1을 70점 넘게 불러요',
  steps:[{k:'vz',ex:'trill',t:'입술 떨기 "부르르"',m:2},{k:'vz',ex:'scale',t:'도레미파솔파미레도 "아"',m:3},{k:'song',song:'v-legato',t:'연습곡 1 · 계단 레가토',m:4}]},
 {w:8,title:'뛰는 음',body:'성대 · 후두',goal:'도미솔처럼 음이 뛰어도 미끄러지지 않고 바로 짚기',
  feel:'높은 음을 아래에서 밀어 올리지 않고, 위에서 살짝 내려 짚는 느낌',
  why:'음이 뛸 때 목이 따라 올라가면 소리가 조여요. 목은 그대로, 숨만 조금 더.',
  pass:'"도미솔미도"에서 모든 음이 초록·노랑이에요',
  steps:[{k:'vz',ex:'arp',t:'도미솔미도 "아"',m:3},{k:'routine',ex:'l2c',t:'3음 "아" 도레미레도',m:2},{k:'song',song:'v-arp',t:'연습곡 3 · 아르페지오 도약',m:4},{k:'take',t:'내 소리 재 보기',m:1,vowel:'a',note:'def'}]},
 {w:9,title:'위에서 내려오기',body:'후두',goal:'높은 음의 가벼운 소리를 가운데 음역으로 끌어내리기',
  feel:'하품하기 직전처럼 목 안이 열리고 후두가 편히 내려앉은 느낌',
  why:'높은 음은 아래 소리를 밀어 올려 만드는 게 아니에요. 가벼운 위 소리를 아래로 이어요.',
  pass:'"내려오는 5음 우"를 통과해요',
  steps:[{k:'vz',ex:'trill',t:'입술 떨기 "부르르"',m:2},{k:'routine',ex:'l4d',t:'내려오는 5음 "우"',m:4},{k:'routine',ex:'l4b',t:'5음 음계 "오" 덮인 모음',m:3}]},
 {w:10,title:'넘어가는 자리',body:'후두 · 목 안 공간',goal:'소리가 바뀌는 음(파사지오)을 지르지 않고 넘기',
  feel:'올라갈수록 "아"가 조금 "오" 쪽으로 둥글어지는 느낌',
  why:'누구에게나 소리가 뒤집히려는 자리가 있어요. 크기 대신 모음을 살짝 덮어서 지나가요.',
  pass:'"아로 올라가 꼭대기에서 오"를 통과해요',
  steps:[{k:'routine',ex:'l4b',t:'5음 음계 "오" 덮인 모음',m:3},{k:'routine',ex:'l4a',t:'5음 음계 "아" 파사지오까지',m:3},{k:'routine',ex:'l4c',t:'"아"로 올라가 꼭대기에서 "오"',m:3}]},
 {w:11,title:'긴 숨, 긴 선',body:'횡격막 · 성대',goal:'한 음을 여리게 시작해 키웠다가 다시 줄이기',
  feel:'소리를 키울 때 목이 아니라 옆구리가 일하는 느낌',
  why:'메사 디 보체는 옛 이탈리아 선생들이 숨과 성대의 균형을 보는 시험이었어요.',
  pass:'연습곡 4를 70점 넘게 불러요',
  steps:[{k:'breath',t:'숨 고르기 "스—"',m:2},{k:'routine',ex:'l1c',t:'한 음 4박 "아"',m:3},{k:'song',song:'v-messa',t:'연습곡 4 · 긴 선',m:4}]},
 {w:12,title:'노래로 옮기기',body:'온몸',goal:'석 달 동안 익힌 숨·울림·이음을 한 곡에',
  feel:'연습할 때의 그 소리 그대로, 가사만 얹는 느낌',
  why:'발성 연습의 끝은 노래예요. 가사가 붙어도 모음을 길게, 받침은 끝에 붙여요.',
  pass:'환희의 송가를 끝까지 불러요',
  steps:[{k:'vz',ex:'hum',t:'허밍 "음—"',m:2},{k:'vz',ex:'arp',t:'도미솔미도 "아"',m:2},{k:'song',song:'freude',t:'환희의 송가',m:5},{k:'take',t:'내 소리 재 보기',m:1,vowel:'a',note:'def'}]}
];
PLAN12.forEach(W=>{W.min=W.steps.reduce((a,s)=>a+s.m,0);W.phase=W.w<=4?1:W.w<=8?2:3;});
const PLAN_NEED=4; // 한 주를 '익혔다'고 보는 날 수
const PL=(function(){const d=load('bc_plan',null)||{};return{week:Math.min(12,Math.max(1,d.week||1)),log:d.log||{},started:d.started||null,cur:-1};})();
function planSave(){store('bc_plan',{week:PL.week,log:PL.log,started:PL.started});}
function planEmit(why){document.dispatchEvent(new CustomEvent('plan:change',{detail:{why:why||''}}));}
const planWeek=w=>PLAN12[(w||PL.week)-1];
const planPhase=w=>PLAN_PHASES[planWeek(w).phase-1];
/* 하루 기록은 '날짜#주' 열쇠로 둔다 — 같은 날 다음 주로 넘어가 연습해도 앞 주의 그날 기록이 지워지지 않게. (옛 판은 '날짜'만 썼음: 읽을 때는 둘 다 봄) */
const planKey=()=>dayKey()+'#'+PL.week;
function planDay(){const W=planWeek();let d=PL.log[planKey()]||PL.log[dayKey()];
  if(!d||d.w!==PL.week||!Array.isArray(d.done)||d.done.length!==W.steps.length)d={w:PL.week,done:W.steps.map(()=>false)};return d;}
/* 오늘 할 일: {week, steps:[{...step,done,i}], doneN, all, next(다음에 할 단계 번호, 없으면 -1)} */
function planToday(){const W=planWeek(),d=planDay();const steps=W.steps.map((s,i)=>({...s,i,done:!!d.done[i]}));
  const doneN=steps.filter(s=>s.done).length;return{week:W,steps,doneN,all:doneN===steps.length,next:steps.findIndex(s=>!s.done)};}
/* 그 주를 끝까지 한 날 수 */
function planDays(w){w=w||PL.week;return Object.values(PL.log).filter(d=>d&&d.w===w&&Array.isArray(d.done)&&d.done.length&&d.done.every(Boolean)).length;}
const planCanAdvance=()=>PL.week<12&&planDays()>=PLAN_NEED;
/* 12주차를 4일 했고, 앞의 모든 주를 이틀 넘게 했을 때만 '다 마쳤다'고 본다(12주차로 건너뛰기만 한 경우는 아님) */
const planFinished=()=>{if(PL.week!==12||planDays(12)<PLAN_NEED)return false;for(let w=1;w<12;w++)if(planDays(w)<2)return false;return true;};
/* 전체 진행률 0~1 (주마다 4일을 다 채운 것을 1로) */
function planProgress(){if(planFinished())return 1;let s=0;for(let w=1;w<=12;w++)s+=Math.min(PLAN_NEED,planDays(w))/PLAN_NEED;return s/12;}
function planSetWeek(w){w=Math.min(12,Math.max(1,w|0));if(w===PL.week)return;PL.week=w;PL.cur=-1;planSave();planEmit('week');}
function planNextWeek(){if(PL.week<12)planSetWeek(PL.week+1);}
function planMark(i,val){const k=planKey(),d=planDay();d.done[i]=val!==false;PL.log[k]=d;if(PL.log[dayKey()]&&PL.log[dayKey()].w===PL.week)delete PL.log[dayKey()];if(!PL.started)PL.started=dayKey();
  const ks=Object.keys(PL.log).sort();if(ks.length>200)ks.slice(0,ks.length-200).forEach(x=>delete PL.log[x]);planSave();planEmit('step');}
/* i번째 단계를 알맞은 화면·설정으로 연다. i를 안 주면 다음에 할 단계 */
function planGo(i){const T=planToday();if(i==null)i=T.next<0?0:T.next;const s=T.steps[i];if(!s)return;PL.cur=i;
  try{
    if(s.k==='breath')go('breath');
    else if(s.k==='vz'){go('stage');if(typeof vzOpen==='function')vzOpen(s.ex);}
    else if(s.k==='routine'){go('routine');const L=LEVELS.find(L=>L.ex.some(e=>e.id===s.ex));if(L&&!LZ.running)lvPick(L,s.ex);}
    else if(s.k==='song'){go('song');if(!SG.running&&$('sgSel').querySelector(`option[value="${s.song}"]`)){$('sgSel').value=s.song;SG.last=null;pickSong();$('sgPhrase').value='all';sgRefresh();}}
    else if(s.k==='take'){go('studio');const V=VOICES[$('voice').value]||VOICES.tenor,m=typeof s.note==='number'?s.note:V.def;$('vowel').value=s.vowel||'a';
      if($('note').querySelector(`option[value="${m}"]`))$('note').value=m;['vowel','note'].forEach(id=>$(id).dispatchEvent(new Event('change')));}
  }catch(e){console.warn('planGo',e);}
  planEmit('go');}
/* 연습이 끝나면(bc:done) 오늘 과정의 맞는 단계에 체크. 지금 연 단계(PL.cur)를 먼저 보고, 아니면 아직 안 한 것 중 맞는 첫 단계 */
function planMatch(s,d){if(s.k!==d.k)return false;if(s.k==='vz'||s.k==='routine')return s.ex===d.ex;if(s.k==='song')return s.song===d.song;return true;}
document.addEventListener('bc:done',e=>{const d=e.detail||{},T=planToday();let i=-1;
  if(PL.cur>=0&&T.steps[PL.cur]&&!T.steps[PL.cur].done&&planMatch(T.steps[PL.cur],d))i=PL.cur;
  else i=T.steps.findIndex(s=>!s.done&&planMatch(s,d));
  if(i<0)return;planMark(i);const T2=planToday();
  if(T2.all){const n=planDays();toast(n>=PLAN_NEED&&PL.week<12?`${PL.week}주차를 ${n}일 했어요. 다음 주로 넘어가도 좋아요`:`오늘 연습 끝! ${PL.week}주차를 ${n}일 했어요`,'good',4500);}
  else toast(`‘${T.steps[i].t.replace(/"/g,'')}’ 끝 · 다음은 ‘${T2.steps[T2.next].t.replace(/"/g,'')}’`,'good',3500);});
window.Plan={weeks:PLAN12,phases:PLAN_PHASES,need:PLAN_NEED,state:PL,week:planWeek,phase:planPhase,today:planToday,days:planDays,canAdvance:planCanAdvance,finished:planFinished,progress:planProgress,setWeek:planSetWeek,nextWeek:planNextWeek,mark:planMark,go:planGo};
