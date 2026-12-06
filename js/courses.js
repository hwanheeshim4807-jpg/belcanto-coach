/* 벨칸토 코치 — 목적별 코스와 홈
   흩어진 기능(호흡·발성 레슨·한 음 진단·곡 연습)을 '무엇을 고치려는가'에 맞춰 순서대로 묶음.
   모든 코스: 시작 전 소리 확인 → 몸 풀기 → 본 연습 → 같은 조건으로 다시 재 보기(전/후 비교).
   각 단계는 해당 화면을 알맞은 설정으로 열고, 그 연습이 끝나면(bc:done 이벤트) 자동으로 체크. */
"use strict";
const MIN={breath:1.5,routine:3,take:1,song:3};
const COURSES=[
 {id:'mine',name:'내 녹음 숙제',icon:'i-flag',mine:true,for:'레슨 녹음을 들어 보고 찾은 문제를 차례대로 고쳐요',goal:'자세와 숨, 같은 크기로 부르기, 입 모양 풀기, 위에서 내려오기, E4부터 덮기 순서로',check:{vowel:'a',note:64},
  steps:[{t:'숨 고르기 "스—" (몸통을 넓히고, 끝에서 힘 놓기)',k:'breath',why:'선생님이 늘 짚어 준 바탕이에요. 숨은 몸통을 넓히며 들이쉬고, 한 구절이 끝나면 배 힘을 툭 놓아요.'},
         {t:'5음 음계 "아" — 꼭대기도 같은 크기',k:'routine',ex:'l2a',why:'녹음에서 올라갈수록 소리가 커지는 버릇이 보였어요. "크게 질러 올라감"이 안 뜨면 통과예요.'},
         {t:'연습곡 2 · 마 메 미 모 무 (입 모양 풀기)',k:'song',song:'v-vowels',why:'입 모양을 굳게 잡고 있어서 입을 못 벌린다는 말을 들었어요. 모음에 따라 턱이 움직여도 울림은 같은 자리에 있게 해요.'},
         {t:'내려오는 5음 "우"',k:'routine',ex:'l4d',why:'E4부터 음이 처지고 울림이 빠졌어요. 위에서 시작해 가벼운 소리를 가운데로 끌어내려요.'},
         {t:'5음 음계 "오" — 덮인 모음',k:'routine',ex:'l4b',why:'E4에서 F#4 사이를, 소리를 키우는 대신 모음을 좁혀서 지나가는 연습이에요. 음이 아래로 처지지 않게 해요.'}]},
 {id:'basic',name:'기초 다지기',icon:'i-flag',for:'처음 시작하거나 오랜만에 노래할 때',goal:'숨, 가벼운 소리, 기본 음계, 노래 순서로',check:{vowel:'a',note:'def'},
  steps:[{t:'숨 고르기 "스—"',k:'breath',why:'낮고 넓게 들이쉬고 고르게 내쉬는 것부터 해요.'},
         {t:'허밍 "음—" 5음',k:'routine',ex:'l1a',why:'목에 힘을 주지 않고 소리를 띄워요.'},
         {t:'5음 음계 "아"',k:'routine',ex:'l2a',why:'모든 발성 연습의 바탕이에요.'},
         {t:'연습곡 1 · 계단 잇기',k:'song',song:'v-legato',why:'배운 소리를 한 줄의 가락으로 이어요.'}]},
 {id:'support',name:'숨 받침',icon:'i-wind',for:'음 끝이 처지거나, 숨이 모자라거나, 소리가 흔들릴 때',goal:'숨 오래 내쉬기, 긴 음, 긴 가락 순서로',check:{vowel:'a',note:'def',hold:8},
  steps:[{t:'숨 고르기 "스—"',k:'breath',why:'숨을 고르게 오래 내쉬는 힘을 길러요.'},
         {t:'입술 떨기 "부르르" 5음',k:'routine',ex:'l1b',why:'숨의 흐름이 끊기는지 입술이 알려 줘요.'},
         {t:'한 음 4박 "아"',k:'routine',ex:'l1c',why:'숨의 흐름을 끝까지 같은 크기로 이어요.'},
         {t:'연습곡 4 · 긴 음 키웠다 줄이기',k:'song',song:'v-messa',why:'한 음을 4박씩 길게 내며, 숨 받침을 가락에 옮겨요.'}]},
 {id:'throat',name:'목 힘 빼기',icon:'i-head',for:'"목을 누른다", "조인다", "밀어낸다"는 말을 들을 때',goal:'입술 떨기와 허밍으로 힘 빼기, "이"로 또렷하게, "아"로 옮기기 순서로',check:{vowel:'a',note:'def'},
  steps:[{t:'입술 떨기 "부르르" 5음',k:'routine',ex:'l1b',why:'입술이 멈추지 않으면 목이 조이지 않아요.'},
         {t:'허밍 "음—" 5음',k:'routine',ex:'l1a',why:'힘을 주지 않고 울리는 느낌을 찾아요.'},
         {t:'5음 음계 "이" 다음에 "아"',k:'routine',ex:'l2b',why:'눌리지 않으면서도 또렷한 소리를 만들어요.'}]},
 {id:'ring',name:'울림 찾기',icon:'i-spark',for:'소리가 작고 멀게, 뭉개져 들릴 때',goal:'허밍의 앞쪽 울림, 모음마다 같은 자리, 노래 순서로',check:{vowel:'i',note:'def'},
  steps:[{t:'허밍 "음—" 5음',k:'routine',ex:'l1a',why:'얼굴 앞쪽(코와 광대 둘레)이 울리는 느낌을 찾아요.'},
         {t:'5음 "미-메-마-모-무"',k:'routine',ex:'l3a',why:'모음이 바뀌어도 울림 자리는 그대로예요.'},
         {t:'연습곡 2 · 마 메 미 모 무',k:'song',song:'v-vowels',why:'가락 속에서도 울림을 지켜요.'}]},
 {id:'high',name:'고음 · 소리가 바뀌는 구간',icon:'i-target',for:'고음에서 목으로 지르거나, 소리가 뒤집히거나 벌어질 때',goal:'몸 풀기, 덮인 "오", "아"로 소리가 바뀌는 구간 넘기, 뛰어 오르기 순서로',check:{vowel:'o',note:'p2'},
  steps:[{t:'숨 고르기 "스—"',k:'breath',why:'고음은 목이 아니라 숨으로 내요.'},
         {t:'입술 떨기 "부르르" 5음',k:'routine',ex:'l1b',why:'소리가 바뀌는 구간을 연습하기 전에 목을 풀어요.'},
         {t:'5음 음계 "오" — 덮인 모음',k:'routine',ex:'l4b',why:'소리가 바뀌는 구간을 넘는 느낌을 쉬운 모음으로 먼저 익혀요.'},
         {t:'5음 음계 "아" — 소리가 바뀌는 구간까지',k:'routine',ex:'l4a',why:'같은 느낌을 "아"에 옮겨요.'},
         {t:'연습곡 3 · 도미솔로 뛰어 오르기',k:'song',song:'v-arp',why:'음을 뛰어도 같은 자리에서 소리 내요.'}]},
 {id:'tenor',name:'테너 고음',icon:'i-award',only:'tenor',for:'테너가 G4 위 고음(A4·B♭4)을 덮인 소리로 내고 싶을 때',goal:'목 풀기, 위에서 내려오기, 덮인 "오", 넓게 뛰어 오르기, 테너 연습곡 순서로',check:{vowel:'o',note:'p2'},
  steps:[{t:'입술 떨기 "부르르" 5음',k:'routine',ex:'l1b',why:'고음 전에 목을 풀어요.'},
         {t:'내려오는 5음 "우"',k:'routine',ex:'l4d',why:'높은 음의 가벼운 소리를 가운데로 끌어내려요.'},
         {t:'5음 음계 "오" — 덮인 모음',k:'routine',ex:'l4b',why:'소리가 바뀌는 구간을 덮인 소리로 지나가는 느낌을 익혀요.'},
         {t:'넓게 뛰어 오르기 "아"에서 "오"로',k:'routine',ex:'l7a',why:'덮인 소리를 지킨 채 A4 위로 올라가요.'},
         {t:'테너 연습곡 · 소리가 바뀌는 구간 위로',k:'song',song:'v-tenor',why:'배운 고음을 가락 속에서 불러요.'}]},
 {id:'pitch',name:'음정 · 음 잇기',icon:'i-music',for:'음이 뜨거나 처지고, 음 사이가 끊길 때',goal:'몸 풀기, 짧게 오르내리기, 뛰어 오르기, 노래 순서로',check:{vowel:'a',note:'def'},
  steps:[{t:'허밍 "음—" 5음',k:'routine',ex:'l1a',why:'몸을 풀면서 음의 한가운데를 가볍게 찾아요.'},
         {t:'3음 "아" (도레미레도)',k:'routine',ex:'l2c',why:'음마다 한가운데를 짚는 연습이에요.'},
         {t:'도미솔로 뛰어 오르기',k:'routine',ex:'l5a',why:'음을 뛰어도 정확하게 맞춰요.'},
         {t:'노래 · 환희의 송가 (전체)',k:'song',song:'freude',why:'음정과 음 잇기를 노래로 확인해요.'}]}
];
// 모든 코스 앞뒤에 같은 조건의 한 음 진단을 붙임
COURSES.forEach(c=>{const ck=c.check,nm=typeof ck.note==='number'?noteKo(ck.note):ck.note==='p2'?'소리가 바뀌는 구간 음':'편한 음',hd=ck.hold?` ${ck.hold}초`:'';
  c.steps=[{t:`시작 전 소리 확인 (${nm} "${VOWEL_KO[ck.vowel]}"${hd})`,k:'take',...ck,check:'pre',why:'오늘의 출발점을 재요. 끝나고 같은 조건으로 다시 재서 견줘 봐요.'},...c.steps,
    {t:`다시 재 보기 (${nm} "${VOWEL_KO[ck.vowel]}"${hd})`,k:'take',...ck,check:'post',why:'시작 전과 같은 조건으로 재요. 얼마나 달라졌는지 봐요.'}];
  c.min=Math.round(c.steps.reduce((a,s)=>a+MIN[s.k],0));});
const CRS={act:load('bc_course',null)};if(CRS.act&&CRS.act.id==='mine'){CRS.act=null;store('bc_course',null);}
const crsFind=id=>COURSES.find(c=>c.id===id);
const coursesFor=()=>COURSES.filter(c=>!c.mine&&(!c.only||c.only===$('voice').value));
function crsSave(){store('bc_course',CRS.act);}
// 진단 결과의 문제 → 고치는 코스
const FIX_COURSE={support:'support',camChest:'support',camLow:'support',camShoulderSing:'support',wobble:'support',
  throat:'throat',pressed:'throat',onsetH:'throat',breathy:'throat',onsetB:'throat',noisy:'throat',camChin:'throat',bleat:'throat',
  ring:'ring',larynx:'ring',dark:'ring',camSpread:'ring',camJaw:'ring',pitch:'pitch',straight:'pitch',vibirr:'support'};
function courseForFinding(key){return crsFind(FIX_COURSE[key]);}

/* ---------- 기록을 보고 코스 추천 ---------- */
/* 기록에 남은 "먼저 고칠 것" 글(engine.js·app.js·xray.js·songs.js·mirror.js·lessons.js 가 내놓음)을 보고 묶음 연습을 고른다.
   위에서부터 처음 맞는 규칙 하나만 쓴다. 옛 말과 쉬운 새 말을 둘 다 잡는다.
   1) 숨이 뚜렷한 글(호흡 "스—" 결과의 "목표 8초 중 …초에서 숨이 끝났어요" 등)은 맨 먼저 숨 받침으로 — '목표'의 '목'이 목 힘 빼기에 걸리지 않게.
   2) '목' 규칙은 '목표'·'목소리'에는 걸리지 않는다. */
/* 4차: 칭찬·"안 들림"처럼 고칠 것이 아닌 글은 세지 않는다. */
const CRS_SKIP=/^—|잘했어요|잘 맞아요|자연스러워요|살아 있어요|든든해요|들어가지 않았어요|새지도 않는|잘 시작돼요|따로 재지 않|들리지 않았|안 들렸|너무 짧았/;
const CRS_RULES=[
  ['support',/목표 ?\d|숨이 (끝|모자|짧|부족|달)|일찍 (끝|꺼)|호흡|숨 받침|지지|못 버팀|끝에서 처짐|끝으로 갈수록|"스"|출렁였|크기 변화/],
  ['high',/소리가? 바뀌는|파사지오|밀어 올림|질러|뒤집|꼭대기|도약|뛰어 ?오르|높아질수록/],
  /* 목(후두)이 올라갔거나 입이 옆으로 퍼진 소리는 힘이 아니라 울림 자리 문제 → 울림 묶음(FIX_COURSE 의 larynx·camSpread 와 같게) */
  ['ring',/목이 올라|후두|옆으로 (퍼|당)|입꼬리|입이 덜|어둡/],
  ['throat',/목(?!표|소리)|눌린|누른|눌러|눌림|조이|조여|조임|바람|숨이 (새|섞)|숨소리|잡음|염소|너무 (빠|빨)|잘고 빠|딱딱|턱이 들/],
  ['support',/숨|음량|워블|느리고 (넓|크게)|출렁|불규칙|고르지 않|어깨/],
  ['ring',/울림|입을/],
  ['pitch',/음정|처져|처짐|처지|떠|뜸|끊김|끊겨|박|비브라토|떨림|직선음|곧은 소리|음이 (조금 |많이 )?(높|낮|벗어)|음 \d+개가 (높|낮)/]];
function crsRecommend(except){const h=load('bc_hist',[]).slice(0,15),cnt={},ex={};
  // (내 녹음 숙제 코스는 배포용 앱에서 뺌 — 개인 참고용이었음)
  h.forEach(r=>{const t=r.top||'';if(CRS_SKIP.test(t))return;for(const [id,re] of CRS_RULES)if(re.test(t)){cnt[id]=(cnt[id]||0)+1;ex[id]=ex[id]||t.split(/[.!?]/)[0].trim();break;}});
  const best=Object.keys(cnt).filter(id=>id!==except).sort((a,b)=>cnt[b]-cnt[a])[0];
  if(!best){const fb=except==='basic'?crsFind('pitch'):crsFind('basic');return{c:fb,why:h.length?'요즘 기록에 뚜렷한 문제가 보이지 않아요. 기초를 탄탄하게 다져요.':'처음이라면 여기서 시작하세요. 숨부터 노래까지 한 바퀴 돌아요.'};}
  if(best==='high'&&$('voice').value==='tenor'&&except!=='tenor')return{c:crsFind('tenor'),why:`요즘 기록에 이 말이 ${cnt[best]}번 나왔어요: "${ex[best]}". "테너 고음" 묶음 연습으로 덮인 고음을 연습해요.`};
  return{c:crsFind(best),why:`요즘 기록에 이 말이 ${cnt[best]}번 나왔어요: "${ex[best]}"`};}
function streak(){const D=load('bc_daily',{}),d=new Date();let n=0;if(!D[dayKey()])d.setDate(d.getDate()-1);while(D[dayKey(d)]&&Object.keys(D[dayKey(d)]).length){n++;d.setDate(d.getDate()-1);}return n;}

/* ---------- 홈 ---------- */
function renderHome(){const R=crsRecommend(),A=CRS.act&&!CRS.act.finished&&crsFind(CRS.act.id);
  const c=A||R.c,doneN=A?CRS.act.done.filter(Boolean).length:0,st=streak();
  $('homeHero').innerHTML=`<div class="hero-l"><div class="eyebrow">${A?'하고 있는 묶음 연습':'오늘의 추천'}${st?` · <span style="color:var(--gold)">이어서 ${st}일째</span>`:''}${load('bc_dgoal')?` · 하루 ${load('bc_dgoal')}분 목표`:''}</div><h2>${c.name}</h2><p class="lede" style="margin:4px 0 6px">${c.for}</p>
      <p class="hint" style="margin:0">${A?`${c.steps.length}단계 가운데 ${doneN}단계를 마쳤어요`:R.why}</p></div>
    <ol class="hero-steps">${c.steps.map((s,i)=>`<li class="${A&&CRS.act.done[i]?'ok':''}"><span>${s.t}</span></li>`).join('')}</ol>
    <div class="hero-r"><button class="btn primary" id="heroGo"><svg class="i"><use href="#i-play"/></svg>${A?'이어서 하기':'묶음 연습 시작'}</button><span class="hint">약 ${c.min}분</span></div>`;
  $('heroGo').onclick=()=>A?crsGoStep():crsStart(c.id);
  $('courseGrid').innerHTML=coursesFor().map(x=>{const cur=A&&A===x,rec=!A&&x===R.c;
    return `<button class="course${cur?' cur':''}" data-c="${x.id}"><div class="course-h"><span class="ci"><svg class="i"><use href="#${x.icon}"/></svg></span><b>${x.name}</b>${cur?'<span class="tag warn">하는 중</span>':rec?'<span class="tag good">추천</span>':''}</div>
      <p>${x.for}</p><div class="course-f"><span>${x.steps.length}단계 · 약 ${x.min}분</span><span class="hint">${x.goal}</span></div></button>`;}).join('');
  $('courseGrid').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>crsStart(b.dataset.c));
  const h=load('bc_hist',[]).slice(0,4);
  $('homeRecent').innerHTML=h.length?h.map(r=>`<div class="rec"><b style="color:${r.sc>=85?'var(--green)':r.sc>=60?'var(--gold)':'var(--rose)'}">${r.sc}</b><div><div class="rec-t">${escH(['곡','레슨','호흡'].includes(r.vw)?r.n:`${r.n} · ${r.vw}`)}</div><div class="hint">${r.t} · ${escH(r.top)}</div></div></div>`).join(''):'<p class="muted" style="margin:0">아직 기록이 없어요. 묶음 연습을 시작하거나 "한 음 자세히"를 해 보세요.</p>';
  // 내 목소리: 성부·음역·소리가 바뀌는 구간·보정 상태 — 정확도를 위해 먼저 해야 할 것을 알려 줌
  const V=VOICES[$('voice').value],z=lvZone(),hasRg=RG.low!=null&&RG.high!=null,hasCal=!!(CAL.mic||CAL.noiseDb!=null);
  $('homeMe').innerHTML=`<div class="card-h"><h3>내 목소리</h3><button class="btn sm ghost" data-goto="setup">자세히 보기</button></div>
    <div class="me-grid"><div><span class="k">목소리 종류</span><b>${V.name}</b></div><div><span class="k">음역</span><b>${hasRg?noteKo(RG.low)+'–'+noteKo(RG.high):'아직 안 쟀어요'}</b></div>
    <div><span class="k">소리가 바뀌는 구간</span><b>${noteKo(z.p1)}–${noteKo(z.p2)}</b></div><div><span class="k">마이크 맞추기</span><b style="color:${hasCal?'var(--green)':'var(--amber)'}">${hasCal?'했어요':'아직 안 했어요'}</b></div></div>
    ${!hasCal||!hasRg?`<p class="hint" style="margin:10px 0 6px">${!hasCal?'마이크를 맞춰 두면 울림과 눌림을 더 정확하게 재요 (1분).':'음역을 재면 목소리 종류와 소리가 바뀌는 구간을 내 목소리에 맞춰 드려요 (1분).'}</p><button class="btn sm primary" data-goto="setup">${!hasCal?'마이크 맞추기':'내 음역 재기'}</button>`:''}`;
  $('homeMe').querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));}
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));

/* ---------- 코스 진행 ---------- */
function crsStart(id){const c=crsFind(id);if(CRS.act&&!CRS.act.finished&&CRS.act.id!==id&&CRS.act.done.some(Boolean)&&!confirm(`하고 있던 "${crsFind(CRS.act.id).name}" 묶음 연습을 그만두고 "${c.name}" 묶음 연습을 시작할까요?`))return;
  if(!CRS.act||CRS.act.id!==id||CRS.act.finished)CRS.act={id,done:c.steps.map(()=>false),date:dayKey()};crsSave();crsBar();crsGoStep();}
function crsCur(){if(!CRS.act)return -1;return CRS.act.done.findIndex(d=>!d);}
function crsGoStep(){const c=crsFind(CRS.act.id),i=crsCur();if(i<0)return;const s=c.steps[i];
  if(s.k==='breath')go('breath');
  else if(s.k==='routine'){go('routine');const L=LEVELS.find(L=>L.ex.some(e=>e.id===s.ex));if(L&&!LZ.running)lvPick(L,s.ex);}
  else if(s.k==='song'){go('song');if(!SG.running&&$('sgSel').querySelector(`option[value="${s.song}"]`)){$('sgSel').value=s.song;SG.last=null;pickSong();$('sgPhrase').value='all';sgRefresh();}}
  else if(s.k==='take'){go('studio');if(CRS.prevHold==null)CRS.prevHold=$('hold').value;$('vowel').value=s.vowel;$('hold').value=s.hold||5;
    const V=VOICES[$('voice').value],z=lvZone(),m=typeof s.note==='number'?s.note:s.note==='p2'?z.p2:V.def;
    if($('note').querySelector(`option[value="${m}"]`))$('note').value=m;['vowel','note','hold'].forEach(id=>$(id).dispatchEvent(new Event('change')));}
  crsBar();}
function crsRestoreHold(){if(CRS.prevHold!=null){$('hold').value=CRS.prevHold;CRS.prevHold=null;}}
function crsBar(){const b=$('courseBar');if(!CRS.act){b.hidden=true;return;}const c=crsFind(CRS.act.id);if(!c){CRS.act=null;crsSave();b.hidden=true;return;}
  b.hidden=false;const i=crsCur(),n=c.steps.length,dn=CRS.act.done.filter(Boolean).length;
  if(i<0){const pre=CRS.act.pre,post=CRS.act.post,cmp=pre!=null&&post!=null?`시작할 때 ${pre}점, 끝날 때 ${post}점 (${post-pre>0?`${post-pre}점 올랐어요`:post-pre<0?`${pre-post}점 내렸어요`:'같아요'})`:'';
    const nx=crsRecommend(c.id).c;
    b.innerHTML=`<div class="cb-l"><span class="ci"><svg class="i"><use href="#i-check"/></svg></span><div><b>"${c.name}" 묶음 연습을 마쳤어요!</b><div class="cb-s">${cmp?`<b>${cmp}</b> · `:''}목이 쉴 수 있게, 허밍으로 가볍게 내려오며 마무리하세요.</div></div></div>
      <div class="cb-r"><button class="btn sm primary" id="cbNext">다음 추천: ${nx.name}</button><button class="btn sm" id="cbHist">기록 보기</button><button class="btn sm ghost" id="cbEnd">닫기</button></div>`;
    $('cbNext').onclick=()=>{CRS.act=null;crsStart(nx.id);};$('cbHist').onclick=()=>go('hist');$('cbEnd').onclick=()=>{CRS.act=null;crsSave();crsBar();if(document.querySelector('.app').dataset.v==='home')renderHome();};return;}
  const s=c.steps[i],tv={breath:'breath',routine:'routine',song:'song',take:'studio'}[s.k],here=document.querySelector('.app').dataset.v===tv;
  b.innerHTML=`<div class="cb-l"><span class="ci"><svg class="i"><use href="#${c.icon}"/></svg></span><div><div class="cb-t"><b>${c.name}</b><span class="hint">${n}단계 가운데 ${i+1}단계</span><span class="cb-dots">${c.steps.map((_,j)=>`<i class="${CRS.act.done[j]?'ok':j===i?'cur':''}"></i>`).join('')}</span></div>
      <div class="cb-s"><b>${s.t}</b> — ${s.why}${here?' <span class="tag good">이 화면에서 하면 돼요</span>':''}</div></div></div>
    <div class="cb-r">${here?'':'<button class="btn sm primary" id="cbGo">이 단계 하기</button>'}<button class="btn sm ghost" id="cbSkip">건너뛰기</button><button class="btn sm ghost" id="cbStop" title="묶음 연습 그만두기">그만</button></div>`;
  if($('cbGo'))$('cbGo').onclick=crsGoStep;
  $('cbSkip').onclick=()=>{CRS.act.done[i]=true;(CRS.act.sk=CRS.act.sk||[])[i]=true;if(s.k==='take')crsRestoreHold();crsSave();crsAfter(i,true);};
  $('cbStop').onclick=()=>{if(dn&&!confirm('묶음 연습을 그만둘까요? 지금까지 한 표시가 지워져요.'))return;crsRestoreHold();CRS.act=null;crsSave();crsBar();if(document.querySelector('.app').dataset.v==='home')renderHome();};}
function crsAfter(i,skipped){const c=crsFind(CRS.act.id),nx=crsCur();
  const real=c.steps.filter((_,j)=>CRS.act.done[j]&&!(CRS.act.sk||[])[j]).length;
  if(nx<0&&real<Math.ceil(c.steps.length/2)){CRS.act.finished=true;CRS.act.skippedMost=true;crsSave();toast('건너뛴 단계가 많아서 마친 기록으로는 남기지 않았어요','info',4000);}
  else if(nx<0){CRS.act.finished=true;crsSave();const H=load('bc_course_hist',[]);H.unshift({id:c.id,date:dayKey(),pre:CRS.act.pre??null,post:CRS.act.post??null});store('bc_course_hist',H.slice(0,100));toast(`"${c.name}" 묶음 연습을 모두 마쳤어요!`,'good',4000);}
  else if(!skipped)toast(`${i+1}단계를 마쳤어요. 다음 차례: ${c.steps[nx].t}`,'good',3500);
  crsBar();if(document.querySelector('.app').dataset.v==='home')renderHome();}
document.addEventListener('bc:done',e=>{if(!CRS.act||CRS.act.finished)return;const c=crsFind(CRS.act.id),i=crsCur();if(i<0)return;const s=c.steps[i],d=e.detail;
  if(s.k!==d.k)return;if(s.ex&&d.ex!==s.ex)return;if(s.song&&(d.song!==s.song||d.phrase!=='all'))return;
  if(s.k==='take'){if(s.vowel&&d.vowel!==s.vowel)return;const V=VOICES[$('voice').value],want=typeof s.note==='number'?s.note:s.note==='p2'?lvZone().p2:V.def;
    if(d.midi!=null&&Math.abs(d.midi-want)>1)return;if(s.hold&&(d.dur==null||d.dur<s.hold*0.8))return;if(s.check)CRS.act[s.check]=d.score;crsRestoreHold();}
  CRS.act.done[i]=true;crsSave();setTimeout(()=>crsAfter(i,false),600);});
// 화면이 바뀌면 바의 "여기서 진행" 표시를 갱신
new MutationObserver(()=>crsBar()).observe(document.querySelector('.app'),{attributes:true,attributeFilter:['data-v']});
$('onbAgain').onclick=()=>onboarding(true);$('tutAgain').onclick=()=>onboarding(true);
$('calBadge').style.cursor='pointer';$('calBadge').title='마이크 맞추러 가기';$('calBadge').onclick=()=>go('setup');
$('voice').addEventListener('change',()=>{if(document.querySelector('.app').dataset.v==='home')renderHome();});
function crsInit(){const a=CRS.act;if(a){const c=crsFind(a.id);if(!c||!Array.isArray(a.done))CRS.act=null;else{a.done=c.steps.map((_,i)=>!!a.done[i]);}crsSave();}crsBar();renderHome();}
