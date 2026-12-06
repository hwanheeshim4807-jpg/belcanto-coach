/* 벨칸토 코치 — 목적별 코스와 홈
   흩어진 기능(호흡·발성 레슨·한 음 진단·곡 연습)을 '무엇을 고치려는가'에 맞춰 순서대로 묶음.
   모든 코스: 시작 전 소리 확인 → 몸 풀기 → 본 연습 → 같은 조건으로 다시 재 보기(전/후 비교).
   각 단계는 해당 화면을 알맞은 설정으로 열고, 그 연습이 끝나면(bc:done 이벤트) 자동으로 체크. */
"use strict";
const MIN={breath:1.5,routine:3,take:1,song:3};
const COURSES=[
 {id:'mine',name:'내 녹음 숙제',icon:'i-flag',mine:true,for:'레슨 녹음 1~3회차 분석에서 나온 문제를 순서대로 — 지금 가장 먼저 할 코스',goal:'선생님의 틀(자세·호흡·입냄새) → 크기 고정 → 입 모양 풀기 → 위에서 내려오기 → E4 덮기',check:{vowel:'a',note:64},
  steps:[{t:'호흡 훈련 "스—" (몸통 넓히고, 끝에 털썩)',k:'breath',why:'선생님이 매번 강조한 틀의 시작. 들숨은 몸통을 넓혀서, 구절 끝엔 털썩 풀기.'},
         {t:'5음 음계 "아" — 꼭대기도 같은 크기',k:'routine',ex:'l2a',why:'녹음에서 올라갈수록 커지는 습관(반음당 +1.2 dB)이 보였습니다. "크게 질러 올라감"이 안 뜨면 통과.'},
         {t:'연습곡 2 · 마 메 미 모 무 (입 모양 풀기)',k:'song',song:'v-vowels',why:'"구조를 잡고 있다, 입을 못 벌린다"는 지적. 모음 따라 턱이 움직여도 울림이 같은 자리에 있게.'},
         {t:'내려오는 5음 "우"',k:'routine',ex:'l4d',why:'E4부터 음이 처지고 울림이 빠졌습니다. 위에서 시작해 가벼운 소리를 가운데로 끌어내립니다.'},
         {t:'5음 음계 "오" — 덮인 모음',k:'routine',ex:'l4b',why:'E4–F#4를 크기 대신 모음을 좁혀 지나가는 연습. 음정 바늘이 −로 처지지 않게.'}]},
 {id:'basic',name:'기초 다지기',icon:'i-flag',for:'처음 시작하거나 오랜만에 노래할 때',goal:'숨 → 가벼운 소리 → 기본 음계 → 노래',check:{vowel:'a',note:'def'},
  steps:[{t:'호흡 훈련 "스—"',k:'breath',why:'낮고 넓은 들숨과 고른 날숨부터.'},
         {t:'"음—" 허밍 5음',k:'routine',ex:'l1a',why:'목에 힘 없이 소리를 띄웁니다.'},
         {t:'5음 음계 "아"',k:'routine',ex:'l2a',why:'모든 발성의 기본 틀.'},
         {t:'연습곡 1 · 계단 레가토',k:'song',song:'v-legato',why:'배운 소리를 한 줄의 선율로.'}]},
 {id:'support',name:'호흡 지지',icon:'i-wind',for:'음 끝이 처지거나, 숨이 모자라거나, 소리가 흔들릴 때',goal:'날숨 지속력 → 긴 음 → 긴 선',check:{vowel:'a',note:'def',hold:8},
  steps:[{t:'호흡 훈련 "스—"',k:'breath',why:'날숨을 일정하게 오래 유지하는 힘.'},
         {t:'립트릴 5음',k:'routine',ex:'l1b',why:'숨의 흐름이 끊기지 않는지 입술이 알려 줍니다.'},
         {t:'한 음 4박 "아"',k:'routine',ex:'l1c',why:'숨의 흐름을 끝까지 같은 크기로.'},
         {t:'연습곡 4 · 긴 선',k:'song',song:'v-messa',why:'한 음 4박씩, 지지를 선율에 옮깁니다.'}]},
 {id:'throat',name:'목 힘 빼기',icon:'i-head',for:'"목을 누른다", "조인다", "밀어낸다"는 말을 들을 때',goal:'립트릴·허밍으로 힘 빼기 → "이"로 접촉 → "아"로 옮기기',check:{vowel:'a',note:'def'},
  steps:[{t:'립트릴 5음',k:'routine',ex:'l1b',why:'입술이 멈추지 않으면 목이 조이지 않습니다.'},
         {t:'"음—" 허밍 5음',k:'routine',ex:'l1a',why:'힘 없이 울리는 감각.'},
         {t:'5음 음계 "이" → "아"',k:'routine',ex:'l2b',why:'눌리지 않으면서 또렷한 접촉.'}]},
 {id:'ring',name:'울림 찾기',icon:'i-spark',for:'소리가 작고 멀게, 뭉개지게 들릴 때',goal:'허밍의 앞 울림 → 모음마다 같은 자리 → 노래',check:{vowel:'i',note:'def'},
  steps:[{t:'"음—" 허밍 5음',k:'routine',ex:'l1a',why:'앞쪽(마스크) 울림의 감각.'},
         {t:'5음 "미-메-마-모-무"',k:'routine',ex:'l3a',why:'모음이 바뀌어도 울림 자리는 그대로.'},
         {t:'연습곡 2 · 마 메 미 모 무',k:'song',song:'v-vowels',why:'울림을 선율 속에서 유지.'}]},
 {id:'high',name:'고음 · 파사지오',icon:'i-target',for:'고음에서 목으로 지르거나, 소리가 뒤집히거나 벌어질 때',goal:'몸 풀기 → 덮인 "오" → "아"로 파사지오 넘기 → 도약',check:{vowel:'o',note:'p2'},
  steps:[{t:'호흡 훈련 "스—"',k:'breath',why:'고음은 목이 아니라 숨으로.'},
         {t:'립트릴 5음',k:'routine',ex:'l1b',why:'파사지오 연습 전 목을 풉니다.'},
         {t:'5음 음계 "오" — 덮인 모음',k:'routine',ex:'l4b',why:'파사지오를 넘는 느낌을 쉬운 모음으로 먼저.'},
         {t:'5음 음계 "아" — 파사지오까지',k:'routine',ex:'l4a',why:'같은 느낌을 "아"에 옮깁니다.'},
         {t:'연습곡 3 · 아르페지오 도약',k:'song',song:'v-arp',why:'뛰어도 같은 자리에서.'}]},
 {id:'tenor',name:'테너 고음',icon:'i-award',only:'tenor',for:'테너가 G4 위 고음(A4·B♭4)을 덮인 소리로 내고 싶을 때',goal:'목 풀기 → 위에서 내려오기 → 덮인 "오" → 확장 아르페지오 → 테너 연습곡',check:{vowel:'o',note:'p2'},
  steps:[{t:'립트릴 5음',k:'routine',ex:'l1b',why:'고음 전에 목을 풉니다.'},
         {t:'내려오는 5음 "우"',k:'routine',ex:'l4d',why:'높은 음의 가벼운 소리를 가운데로 끌어내립니다.'},
         {t:'5음 음계 "오" — 덮인 모음',k:'routine',ex:'l4b',why:'파사지오를 덮인 소리로 지나가는 감각.'},
         {t:'확장 아르페지오 "아→오"',k:'routine',ex:'l7a',why:'덮인 소리를 유지한 채 A4 위로.'},
         {t:'테너 연습곡 · 파사지오 위로',k:'song',song:'v-tenor',why:'배운 고음을 선율 속에서.'}]},
 {id:'pitch',name:'음정 · 레가토',icon:'i-music',for:'음이 뜨거나 처지고, 음 사이가 끊길 때',goal:'몸 풀기 → 짧은 패턴 → 음계 → 도약 → 곡',check:{vowel:'a',note:'def'},
  steps:[{t:'"음—" 허밍 5음',k:'routine',ex:'l1a',why:'몸 풀기. 음의 중심을 가볍게 찾습니다.'},
         {t:'3음 "아" (도레미레도)',k:'routine',ex:'l2c',why:'각 음의 한가운데를 짚는 연습.'},
         {t:'아르페지오 도-미-솔-도',k:'routine',ex:'l5a',why:'도약에서도 정확하게.'},
         {t:'곡 연습 · 환희의 송가 (전체)',k:'song',song:'freude',why:'음정과 레가토를 노래로 확인.'}]}
];
// 모든 코스 앞뒤에 같은 조건의 한 음 진단을 붙임
COURSES.forEach(c=>{const ck=c.check,nm=typeof ck.note==='number'?noteName(ck.note):ck.note==='p2'?'파사지오 음':'편한 음',hd=ck.hold?` ${ck.hold}초`:'';
  c.steps=[{t:`시작 전 소리 확인 (${nm} "${VOWEL_KO[ck.vowel]}"${hd})`,k:'take',...ck,check:'pre',why:'오늘 출발점을 잽니다. 끝나고 같은 조건으로 다시 재서 비교합니다.'},...c.steps,
    {t:`다시 재 보기 (${nm} "${VOWEL_KO[ck.vowel]}"${hd})`,k:'take',...ck,check:'post',why:'시작 전과 같은 조건으로. 얼마나 달라졌는지 봅니다.'}];
  c.min=Math.round(c.steps.reduce((a,s)=>a+MIN[s.k],0));});
const CRS={act:load('bc_course',null)};
const crsFind=id=>COURSES.find(c=>c.id===id);
const coursesFor=()=>COURSES.filter(c=>!c.only||c.only===$('voice').value);
function crsSave(){store('bc_course',CRS.act);}
// 진단 결과의 문제 → 고치는 코스
const FIX_COURSE={support:'support',camChest:'support',camLow:'support',camShoulderSing:'support',wobble:'support',
  throat:'throat',pressed:'throat',onsetH:'throat',breathy:'throat',onsetB:'throat',noisy:'throat',camChin:'throat',bleat:'throat',
  ring:'ring',larynx:'ring',dark:'ring',camSpread:'ring',camJaw:'ring',pitch:'pitch',straight:'pitch',vibirr:'support'};
function courseForFinding(key){return crsFind(FIX_COURSE[key]);}

/* ---------- 기록을 보고 코스 추천 ---------- */
const CRS_RULES=[['high',/파사지오|밀어 올림|질러|뒤집|꼭대기|도약/],['throat',/목|눌|바람/],['support',/호흡|지지|못 버팀|끝에서 처짐|음량|워블/],['ring',/울림|후두|어둡/],['pitch',/음정|처져|떠|음이 뜸|음이 처짐|끊김|박|비브라토/]];
function crsRecommend(except){const h=load('bc_hist',[]).slice(0,15),cnt={},ex={};
  // 녹음 숙제는 한 번 끝낼 때까지 맨 앞에
  if(except!=='mine'&&!load('bc_course_hist',[]).some(x=>x.id==='mine'))return{c:crsFind('mine'),why:'레슨 녹음 분석에서 나온 숙제예요. 올라갈수록 커지고, E4부터 음이 처지는 것부터 잡습니다. 한 번 끝내면 그다음부터는 최근 기록에 맞춰 추천합니다.'};
  h.forEach(r=>{const t=r.top||'';for(const [id,re] of CRS_RULES)if(re.test(t)){cnt[id]=(cnt[id]||0)+1;ex[id]=ex[id]||t;break;}});
  const best=Object.keys(cnt).filter(id=>id!==except).sort((a,b)=>cnt[b]-cnt[a])[0];
  if(!best){if(except!=='mine')return{c:crsFind('mine'),why:'레슨 녹음 분석에서 나온 숙제예요. 올라갈수록 커지고, E4부터 음이 처지는 것부터 잡습니다.'};const fb=except==='basic'?crsFind('pitch'):crsFind('basic');return{c:fb,why:h.length?'최근 기록에서 뚜렷한 문제가 보이지 않아요. 기초를 탄탄하게.':'처음이라면 여기서 시작하세요. 숨부터 노래까지 한 바퀴 돕니다.'};}
  if(best==='high'&&$('voice').value==='tenor'&&except!=='tenor')return{c:crsFind('tenor'),why:`최근 기록에서 "${ex[best]}"이(가) ${cnt[best]}번 나왔어요. 테너 고음 코스로 덮인 고음을 연습해요.`};
  return{c:crsFind(best),why:`최근 기록에서 "${ex[best]}"이(가) ${cnt[best]}번 나왔어요.`};}
function streak(){const D=load('bc_daily',{}),d=new Date();let n=0;if(!D[dayKey()])d.setDate(d.getDate()-1);while(D[dayKey(d)]&&Object.keys(D[dayKey(d)]).length){n++;d.setDate(d.getDate()-1);}return n;}

/* ---------- 홈 ---------- */
function renderHome(){const R=crsRecommend(),A=CRS.act&&!CRS.act.finished&&crsFind(CRS.act.id);
  const c=A||R.c,doneN=A?CRS.act.done.filter(Boolean).length:0,st=streak();
  $('homeHero').innerHTML=`<div class="hero-l"><div class="eyebrow">${A?'진행 중인 코스':'오늘의 추천'}${st?` · <span style="color:var(--gold)">연속 ${st}일째</span>`:''}${load('bc_dgoal')?` · 하루 ${load('bc_dgoal')}분 목표`:''}</div><h2>${c.name}</h2><p class="lede" style="margin:4px 0 6px">${c.for}</p>
      <p class="hint" style="margin:0">${A?`${doneN}/${c.steps.length}단계 완료`:R.why}</p></div>
    <ol class="hero-steps">${c.steps.map((s,i)=>`<li class="${A&&CRS.act.done[i]?'ok':''}"><span>${s.t}</span></li>`).join('')}</ol>
    <div class="hero-r"><button class="btn primary" id="heroGo"><svg class="i"><use href="#i-play"/></svg>${A?'이어서 하기':'코스 시작'}</button><span class="hint">약 ${c.min}분</span></div>`;
  $('heroGo').onclick=()=>A?crsGoStep():crsStart(c.id);
  $('courseGrid').innerHTML=coursesFor().map(x=>{const cur=A&&A===x,rec=!A&&x===R.c;
    return `<button class="course${cur?' cur':''}" data-c="${x.id}"><div class="course-h"><span class="ci"><svg class="i"><use href="#${x.icon}"/></svg></span><b>${x.name}</b>${cur?'<span class="tag warn">진행 중</span>':rec?'<span class="tag good">추천</span>':''}</div>
      <p>${x.for}</p><div class="course-f"><span>${x.steps.length}단계 · 약 ${x.min}분</span><span class="hint">${x.goal}</span></div></button>`;}).join('');
  $('courseGrid').querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>crsStart(b.dataset.c));
  const h=load('bc_hist',[]).slice(0,4);
  $('homeRecent').innerHTML=h.length?h.map(r=>`<div class="rec"><b style="color:${r.sc>=85?'var(--green)':r.sc>=60?'var(--gold)':'var(--rose)'}">${r.sc}</b><div><div class="rec-t">${escH(['곡','레슨','호흡'].includes(r.vw)?r.n:`${r.n} · ${r.vw}`)}</div><div class="hint">${r.t} · ${escH(r.top)}</div></div></div>`).join(''):'<p class="muted" style="margin:0">아직 기록이 없어요. 코스를 시작하거나 한 음 진단을 해 보세요.</p>';
  // 내 목소리: 성부·음역·파사지오·보정 상태 — 정확도를 위해 먼저 해야 할 것을 알려 줌
  const V=VOICES[$('voice').value],z=lvZone(),hasRg=RG.low!=null&&RG.high!=null,hasCal=!!(CAL.mic||CAL.noiseDb!=null);
  $('homeMe').innerHTML=`<div class="card-h"><h3>내 목소리</h3><button class="btn sm ghost" data-goto="setup">자세히</button></div>
    <div class="me-grid"><div><span class="k">성부</span><b>${V.name}</b></div><div><span class="k">음역</span><b>${hasRg?noteName(RG.low)+'–'+noteName(RG.high):'아직 안 잼'}</b></div>
    <div><span class="k">파사지오</span><b>${noteName(z.p1)}–${noteName(z.p2)}</b></div><div><span class="k">마이크 보정</span><b style="color:${hasCal?'var(--green)':'var(--amber)'}">${hasCal?'됨':'안 됨'}</b></div></div>
    ${!hasCal||!hasRg?`<p class="hint" style="margin:10px 0 6px">${!hasCal?'마이크 보정을 하면 울림·눌림 측정이 정확해져요 (1분).':'음역을 재면 성부와 파사지오를 내 목소리에 맞춰요 (1분).'}</p><button class="btn sm primary" data-goto="setup">${!hasCal?'마이크 보정하기':'내 음역 재기'}</button>`:''}`;
  $('homeMe').querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));}
document.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));

/* ---------- 코스 진행 ---------- */
function crsStart(id){const c=crsFind(id);if(CRS.act&&!CRS.act.finished&&CRS.act.id!==id&&CRS.act.done.some(Boolean)&&!confirm(`진행 중인 "${crsFind(CRS.act.id).name}" 코스를 그만두고 "${c.name}"을(를) 시작할까요?`))return;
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
  if(i<0){const pre=CRS.act.pre,post=CRS.act.post,cmp=pre!=null&&post!=null?` 시작 ${pre}점 → 끝 ${post}점 (${post-pre>=0?'+':''}${post-pre})`:'';
    const nx=crsRecommend(c.id).c;
    b.innerHTML=`<div class="cb-l"><span class="ci"><svg class="i"><use href="#i-check"/></svg></span><div><b>${c.name} 코스 완료!</b><div class="cb-s">${cmp?`<b>${cmp}</b> · `:''}목을 쉬게 가볍게 허밍으로 내려오며 마무리하세요.</div></div></div>
      <div class="cb-r"><button class="btn sm primary" id="cbNext">다음 추천: ${nx.name}</button><button class="btn sm" id="cbHist">기록 보기</button><button class="btn sm ghost" id="cbEnd">닫기</button></div>`;
    $('cbNext').onclick=()=>{CRS.act=null;crsStart(nx.id);};$('cbHist').onclick=()=>go('hist');$('cbEnd').onclick=()=>{CRS.act=null;crsSave();crsBar();if(document.querySelector('.app').dataset.v==='home')renderHome();};return;}
  const s=c.steps[i],tv={breath:'breath',routine:'routine',song:'song',take:'studio'}[s.k],here=document.querySelector('.app').dataset.v===tv;
  b.innerHTML=`<div class="cb-l"><span class="ci"><svg class="i"><use href="#${c.icon}"/></svg></span><div><div class="cb-t"><b>${c.name}</b><span class="hint">${i+1}/${n}단계</span><span class="cb-dots">${c.steps.map((_,j)=>`<i class="${CRS.act.done[j]?'ok':j===i?'cur':''}"></i>`).join('')}</span></div>
      <div class="cb-s"><b>${s.t}</b> — ${s.why}${here?' <span class="tag good">이 화면에서 진행하세요</span>':''}</div></div></div>
    <div class="cb-r">${here?'':'<button class="btn sm primary" id="cbGo">이 단계 하기</button>'}<button class="btn sm ghost" id="cbSkip">건너뛰기</button><button class="btn sm ghost" id="cbStop" title="코스 그만두기">그만</button></div>`;
  if($('cbGo'))$('cbGo').onclick=crsGoStep;
  $('cbSkip').onclick=()=>{CRS.act.done[i]=true;(CRS.act.sk=CRS.act.sk||[])[i]=true;if(s.k==='take')crsRestoreHold();crsSave();crsAfter(i,true);};
  $('cbStop').onclick=()=>{if(dn&&!confirm('코스를 그만둘까요? 진행 상황이 지워집니다.'))return;crsRestoreHold();CRS.act=null;crsSave();crsBar();if(document.querySelector('.app').dataset.v==='home')renderHome();};}
function crsAfter(i,skipped){const c=crsFind(CRS.act.id),nx=crsCur();
  const real=c.steps.filter((_,j)=>CRS.act.done[j]&&!(CRS.act.sk||[])[j]).length;
  if(nx<0&&real<Math.ceil(c.steps.length/2)){CRS.act.finished=true;CRS.act.skippedMost=true;crsSave();toast('건너뛴 단계가 많아서 완료 기록에는 남기지 않았어요','info',4000);}
  else if(nx<0){CRS.act.finished=true;crsSave();const H=load('bc_course_hist',[]);H.unshift({id:c.id,date:dayKey(),pre:CRS.act.pre??null,post:CRS.act.post??null});store('bc_course_hist',H.slice(0,100));toast(`${c.name} 코스를 모두 마쳤어요!`,'good',4000);}
  else if(!skipped)toast(`${i+1}단계 완료 → 다음: ${c.steps[nx].t}`,'good',3500);
  crsBar();if(document.querySelector('.app').dataset.v==='home')renderHome();}
document.addEventListener('bc:done',e=>{if(!CRS.act||CRS.act.finished)return;const c=crsFind(CRS.act.id),i=crsCur();if(i<0)return;const s=c.steps[i],d=e.detail;
  if(s.k!==d.k)return;if(s.ex&&d.ex!==s.ex)return;if(s.song&&(d.song!==s.song||d.phrase!=='all'))return;
  if(s.k==='take'){if(s.vowel&&d.vowel!==s.vowel)return;const V=VOICES[$('voice').value],want=typeof s.note==='number'?s.note:s.note==='p2'?lvZone().p2:V.def;
    if(d.midi!=null&&Math.abs(d.midi-want)>1)return;if(s.hold&&(d.dur==null||d.dur<s.hold*0.8))return;if(s.check)CRS.act[s.check]=d.score;crsRestoreHold();}
  CRS.act.done[i]=true;crsSave();setTimeout(()=>crsAfter(i,false),600);});
// 화면이 바뀌면 바의 "여기서 진행" 표시를 갱신
new MutationObserver(()=>crsBar()).observe(document.querySelector('.app'),{attributes:true,attributeFilter:['data-v']});
$('onbAgain').onclick=()=>onboarding(true);$('tutAgain').onclick=()=>onboarding(true);
$('calBadge').style.cursor='pointer';$('calBadge').title='마이크 보정하러 가기';$('calBadge').onclick=()=>go('setup');
$('voice').addEventListener('change',()=>{if(document.querySelector('.app').dataset.v==='home')renderHome();});
function crsInit(){const a=CRS.act;if(a){const c=crsFind(a.id);if(!c||!Array.isArray(a.done))CRS.act=null;else{a.done=c.steps.map((_,i)=>!!a.done[i]);}crsSave();}crsBar();renderHome();}
