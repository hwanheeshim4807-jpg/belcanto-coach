/* bc-final E5: routine.js — 3회차 (P40·P57·P80 워밍업 루틴, P50 아침 목 점검, P35 하루 발성 부담, P15·P76 어린이·청소년)
   1) 내 워밍업 루틴(go('myrt')): 앱에 있는 연습(호흡·허밍·입술 떨기·사이렌·저음 풀기·파사지오 아르페지오·한 음 길게·딕션 모음 연습·고음 시도 …)을
      순서대로 묶어 이름 붙여 저장(여럿). 한 단추로 이어서 실행 — 아래 띠(#e5Bar)에 단계 이름·남은 시간·다음 단계·건너뛰기.
      성부별 기본 루틴 3개(공연 전 아침 15분, 짧은 5분, 고음 준비 또는 저음 깨우기). 끝나면 '오늘 컨디션 한 줄' + 지난 같은 루틴과 견주기.
   2) 아침 목 점검(go('vchk')): 같은 음·같은 모음 "아" 4초 ×2 + 사이렌 한 번 → H1−H2·HNR·CPP·숨 섞임·흔들림(지터 근사)·음역 꼭대기를
      지난 7일 중앙값(내 기준선)과 견줘 '평소와 같음 / 조금 달라요 / 평소보다 쉰 소리·피로'. 의학 진단 아님, 며칠 이어지면 전문의 안내.
   3) 하루 발성 부담: 마이크가 켜진 동안 실제로 소리 낸 시간(유성 프레임)과 고음 시도(전환 구간 위 0.3초 넘게)를 날마다 쌓고,
      한도(아마추어 60분·전문가 120분·재활 30분·어린이 30분·청소년 45분, 직접 정하기)를 넘으면 "오늘은 여기까지, 쉬세요"(막지는 않음). '나'에 오늘 막대.
   4) 어린이·청소년: 성부 표는 parts.js에 더했다(child·teen). 여기서는 레슨 전환 구간(LV_PASS)·쉬운 말·고음 짧게·안내 표.
   기록: localStorage bc_e5_rt(내 루틴) · bc_e5_rlog(루틴 한 기록) · bc_e5_vc(목 점검) · bc_e5_load(날마다 소리 낸 초·고음 수) · bc_e5_lim(한도) · bc_e5_vcnote(점검 음) */
"use strict";
(function(){
const app=document.getElementById('app');if(!app||typeof S==='undefined'||typeof VIEWS==='undefined')return;
const $=id=>document.getElementById(id);
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const esc=t=>String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const dk=d=>{d=d||new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const nk=m=>m==null?'–':(typeof noteKo==='function'?noteKo(Math.round(m)):noteName(Math.round(m)));
const voice=()=>(window.PartCfg?PartCfg.voice():($('voice')||{}).value||'tenor');
const VI=()=>(typeof VOICES!=='undefined'&&VOICES[voice()])||{};
const kid=()=>VI().kid||null;
const isPro=()=>ls.get('bc_mode',null)==='pro';
const K=(adult,child)=>kid()?child:adult; /* 어린이·청소년이면 쉬운 말 */
const say=(m,t,ms)=>{try{toast(m,t||'info',ms||3200);}catch(e){}};
const med=a=>{const b=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y),n=b.length;return n?(n%2?b[n>>1]:(b[n/2-1]+b[n/2])/2):null;};
const mmss=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
const minTxt=s=>{s=Math.round(s);return s>=60?(s%60?`${Math.floor(s/60)}분 ${s%60}초`:`${s/60}분`):`${s}초`;};
const goV=v=>{try{go(v);}catch(e){}};

/* ---------- 0. 어린이·청소년: 레슨 전환 구간(lessons.js LV_PASS)에 더하기 ---------- */
try{if(typeof LV_PASS!=='undefined'){LV_PASS.child=[69,72];
  Object.defineProperty(LV_PASS,'teen',{configurable:true,enumerable:true,get(){const s=window.PartCfg&&PartCfg.sub('teen');return({m1:[67,69],m2:[60,64],m3:[57,60],girl:[67,71]})[s&&s.k]||[62,65];}});}}catch(e){}

/* ---------- 화면 둘 등록 ---------- */
VIEWS.myrt=['내 워밍업 루틴',''];VIEWS.vchk=['아침 목 점검',''];
if(typeof GROUPS!=='undefined')GROUPS.e5={name:'루틴',views:['myrt','vchk'],hide:['myrt','vchk'],labels:{}};
const viewsBox=document.querySelector('#app .views');
const mkSec=(id,v,root)=>{const s=el('section','view');s.id=id;s.dataset.view=v;s.innerHTML=`<div class="f3-page e5" id="${root}"></div>`;viewsBox.appendChild(s);return s;};
if(viewsBox){mkSec('e5-myrt','myrt','e5Rt');mkSec('e5-vchk','vchk','e5Vc');}

/* =========================================================
   1. 연습 목록 (앱에 이미 있는 연습만)
   ========================================================= */
const vzName=id=>{try{const e=VZ_EX.find(x=>x.id===id);return e?e.name:'';}catch(e){return '';}};
const CAT={
  vchk:{n:'아침 목 점검',kn:'목 상태 보기',how:'편한 음 "아" 4초 두 번, 사이렌 한 번',kh:'"아—" 두 번, 미끄럼틀 소리 한 번',sec:45,wait:1,run(){VC.res=null;goV('vchk');VC.ui();}},
  breath:{n:'호흡 "스—"',kn:'숨 길게 "스—"',how:'코로 들이쉬고 "스—" 가늘고 길게 (시작을 눌러요)',kh:'풍선 바람 빼듯 "스—" 천천히',sec:120,run(){goV('breath');}},
  hum:{n:'허밍',kn:'허밍 "음—"',vz:'hum',how:'입을 다물고 "음—". 코와 입술이 간질간질',sec:90},
  trill:{n:'입술 떨기 (립 트릴)',kn:'입술 "부르르"',vz:'trill',how:'"부르르" 떨면서 올라갔다 내려와요',sec:90},
  siren:{n:'사이렌 "우—"',kn:'미끄럼틀 "우—"',how:'"우—"로 낮은 음→높은 음→낮은 음, 3번 미끄러지기',kh:'"우—" 미끄럼틀 타듯 올라갔다 내려와요',sec:60,run(){goV('sing');}},
  low:{n:'저음 풀기 (허밍 하행)',kn:'낮은 소리 "음—"',vz:'altoLow',how:'"음—"으로 위에서 아래로, 낮을수록 여리게',sec:90},
  lowpp:{n:'저음 여리게',kn:'낮게 작게',vz:'lowpp',how:'편한 가장 낮은 음을 아주 여리게 6초',sec:60},
  slide:{n:'내려오는 "우"',kn:'내려오는 "우"',vz:'altoSlide',how:'"우"로 위 음에서 아래로 미끄러지듯',sec:60},
  scale:{n:'5음 음계 (도레미파솔)',kn:'도레미파솔',vz:'scale',how:'"아" 하나로 이어서 오르내려요',sec:90},
  pass:{n:'파사지오 아르페지오',kn:'도미솔 뛰기',vz:'arp',start:'pass',how:'도미솔미도로 바뀌는 구간을 지나가요. 꼭대기에서 모음을 조금 닫아요',kh:'도-미-솔 계단을 가볍게',sec:120},
  long:{n:'한 음 길게',kn:'한 음 길게',vz:'long',how:'"아—" 한 음을 끝까지 같은 크기로',sec:60},
  pitch:{n:'음정 — 한 음 자세히',kn:'음 맞추기',how:'한 음을 길게 내고 음정·소리를 재요',sec:60,run(){goV('studio');}},
  vowel:{n:'딕션 모음 연습',kn:'모음 연습',how:'모음 하나를 골라 불러 입 모양을 맞춰요',sec:120,run(){try{if(window.BCDiction&&BCDiction.open)BCDiction.open();else goV('diction');setTimeout(()=>{const b=document.querySelector('#dicRoot [data-tab="vowel"]');if(b)b.click();},120);}catch(e){}}},
  hiC:{n:'고음 시도',kn:'높은 소리 (짧게)',vz:'hiC',hi:1,how:'도미솔도 — 꼭대기에서 모음을 닫고, 밀면 바로 멈춰요',kh:'높은 소리는 두세 번만. 아프면 바로 멈춰요',sec:90},
  song:{n:'곡 한 번 (반주 연습실)',kn:'노래 한 곡',how:'반주 위에서 오늘 곡을 한 번 불러요',sec:180,run(){try{if(window.BCAccomp&&BCAccomp.open)BCAccomp.open();else goV('accomp');}catch(e){}}}
};
const ORDER=['vchk','breath','hum','trill','siren','low','lowpp','slide','scale','pass','long','pitch','vowel','hiC','song'];
const cName=k=>{const c=CAT[k];return c?(kid()?c.kn:c.n):k;};
const cHow=k=>{const c=CAT[k];return c?(kid()&&c.kh?c.kh:c.how):'';};
/* 어린이·청소년: 높은 소리·큰 소리 연습은 짧게 */
const secOf=(k,s)=>{if(!kid())return s;if(k==='hiC')return Math.min(30,Math.round(s*0.5));if(k==='pass'||k==='long')return Math.round(s*0.7);return s;};

/* 성부별 기본 루틴 (지우지 못하고, '복사해서 고치기'로 내 것을 만든다) */
function defaults(){const v=voice(),k=kid();
  if(k)return[
    {id:'d-k5',name:'어린이 5분 놀이',def:1,steps:[['breath',60],['hum',60],['trill',60],['siren',45],['scale',75]]},
    {id:'d-k10',name:'합창 연습 전 10분',def:1,steps:[['vchk',45],['breath',60],['hum',60],['trill',60],['siren',45],['scale',90],['pass',60],['vowel',90],['long',45]]}];
  const low=['alto','mezzo'].includes(v)?'low':['bass','baritone'].includes(v)?'lowpp':'scale';
  const L=[{id:'d-15',name:'공연 전 아침 15분',def:1,steps:[['vchk',45],['breath',120],['hum',90],['trill',90],['siren',60],[low,90],['pass',120],['long',60],['vowel',120],['hiC',90]]},
    {id:'d-5',name:'짧은 5분',def:1,steps:[['hum',60],['trill',60],['siren',45],['scale',60],['pass',75]]}];
  if(['tenor','soprano'].includes(v))L.push({id:'d-hi',name:'고음 준비 10분',def:1,steps:[['trill',60],['siren',60],['scale',90],['pass',120],['long',60],['hiC',120],['slide',60],['vowel',60]]});
  else L.push({id:'d-low',name:'저음 깨우기 8분',def:1,steps:[['breath',60],['hum',60],['low',90],['lowpp',60],['slide',60],['siren',60],['pass',90]]});
  return L;}
const mine=()=>(ls.get('bc_e5_rt',[])||[]).filter(r=>r&&Array.isArray(r.steps));
const allRt=()=>mine().concat(defaults());
const rtSec=r=>r.steps.reduce((a,[k,s])=>a+secOf(k,s),0);

/* =========================================================
   2. 루틴 실행 띠
   ========================================================= */
const RN={on:false,rt:null,i:0,left:0,paused:false,iv:0,res:[],t0:0,waitNext:false};
let bar=null;
function ensureBar(){if(bar)return bar;const main=document.querySelector('#app .f3-main')||app,dock=$('f3Dock');
  bar=el('div','e5-bar');bar.id='e5Bar';bar.hidden=true;bar.setAttribute('role','region');bar.setAttribute('aria-label','워밍업 루틴 진행');
  bar.innerHTML=`<div class="e5-bar-top"><span class="e5-bar-n" id="e5BarN"></span><b class="e5-bar-t" id="e5BarT"></b><span class="e5-bar-time" id="e5BarTime" aria-live="off"></span></div>
    <p class="e5-bar-how" id="e5BarHow"></p><div class="e5-bar-prog" aria-hidden="true"><i id="e5BarProg"></i></div>
    <div class="e5-bar-row"><p class="e5-bar-next" id="e5BarNext"></p><button type="button" class="e5-bb" id="e5BarPause">잠깐 멈춤</button><button type="button" class="e5-bb e5-bb-main" id="e5BarSkip">건너뛰기</button><button type="button" class="e5-bb" id="e5BarStop">그만</button></div>`;
  if(dock&&dock.parentElement)dock.parentElement.insertBefore(bar,dock);else main.appendChild(bar);
  $('e5BarSkip').onclick=()=>next(RN.waitNext?'done':'skip');$('e5BarStop').onclick=()=>finish(true);
  $('e5BarPause').onclick=()=>{RN.paused=!RN.paused;barUI();};return bar;}
function barUI(){if(!bar)return;if(!RN.on){bar.hidden=true;app.dataset.e5run='';return;}bar.hidden=false;app.dataset.e5run='1';
  const st=RN.rt.steps,[k,s]=st[RN.i],tot=secOf(k,s),c=CAT[k]||{};
  $('e5BarN').textContent=`${RN.i+1}/${st.length}`;$('e5BarT').textContent=cName(k);
  $('e5BarTime').textContent=RN.waitNext?'끝':c.wait&&RN.left>=tot?'점검 중':mmss(RN.left);
  $('e5BarHow').textContent=RN.waitNext?K('결과를 보고 "다음"을 눌러요','다 했으면 "다음"을 눌러요'):cHow(k);
  $('e5BarProg').style.width=Math.round(100*(1-RN.left/Math.max(1,tot)))+'%';
  const nx=st[RN.i+1];$('e5BarNext').textContent=nx?`다음: ${cName(nx[0])} · ${minTxt(secOf(nx[0],nx[1]))}`:'다음: 끝 — 오늘 컨디션 보기';
  $('e5BarPause').textContent=RN.paused?'계속':'잠깐 멈춤';$('e5BarPause').setAttribute('aria-pressed',String(RN.paused));
  $('e5BarSkip').textContent=RN.waitNext?'다음':'건너뛰기';$('e5BarSkip').classList.toggle('solid',RN.waitNext);}
async function start(rt){if(!rt||!rt.steps.length)return;ensureBar();
  try{if(typeof ensureMic==='function')await ensureMic();}catch(e){}
  Object.assign(RN,{on:true,rt:JSON.parse(JSON.stringify(rt)),i:0,paused:false,res:[],t0:Date.now(),waitNext:false,v0:loadToday().v});
  clearInterval(RN.iv);RN.iv=setInterval(tick,1000);stepGo(0);
  say(K(`"${rt.name}" 시작 — ${rt.steps.length}단계, 약 ${Math.round(rtSec(rt)/60)}분`,`"${rt.name}" 시작해요!`),'good',3000);}
function stepGo(i){RN.i=i;RN.waitNext=false;const st=RN.rt.steps;if(i>=st.length)return finish(false);
  const [k,s]=st[i],c=CAT[k];RN.left=secOf(k,s);RN.stepT0=Date.now();
  try{if(c&&c.vz){goV('stage');const P=window.PartCfg?PartCfg.pass():[];let start;
      if(c.start==='pass'&&P.length){const e=VZ_EX.find(x=>x.id===c.vz),top=e?Math.max(...e.pat):7;start=P[0].hi+1-top;}
      if(typeof vzOpen==='function')vzOpen(c.vz,start);
      /* 첫 번은 저절로 시작(피아노 예시 → 따라 부르기). 다시 하려면 아래 단추 */
      const tk=RN.i;setTimeout(()=>{try{if(RN.on&&RN.i===tk&&app.dataset.v==='stage'&&typeof VZ!=='undefined'&&!VZ.busy&&typeof vzRun==='function')vzRun();}catch(e){}},900);}
    else if(c&&c.run)c.run();}catch(e){}
  barUI();}
function tick(){if(!RN.on||RN.paused||RN.waitNext)return;const [k]=RN.rt.steps[RN.i],c=CAT[k]||{};
  if(c.wait&&!VC.doneInRun)return barUI(); /* 목 점검은 끝날 때까지 기다린다 */
  RN.left--;if(RN.left<=0){next('done');return;}
  if(RN.left===5)say(`5초 뒤 다음: ${RN.rt.steps[RN.i+1]?cName(RN.rt.steps[RN.i+1][0]):'끝'}`,'info',2200);
  barUI();}
function next(how){if(!RN.on)return;const [k,s]=RN.rt.steps[RN.i];
  RN.res[RN.i]={k,how:how==='skip'?'skip':'done',sec:Math.round((Date.now()-RN.stepT0)/1000)};
  try{if(typeof vzStop==='function'&&typeof VZ!=='undefined'&&VZ.busy)vzStop();}catch(e){}
  VC.doneInRun=false;const nx=RN.rt.steps[RN.i+1];if(nx)say(`다음: ${cName(nx[0])}`,'info',2200);stepGo(RN.i+1);}
function finish(stopped){if(!RN.on)return;clearInterval(RN.iv);
  try{if(typeof vzStop==='function'&&typeof VZ!=='undefined'&&VZ.busy)vzStop();}catch(e){}
  const st=RN.rt.steps;if(stopped&&RN.i<st.length&&!RN.res[RN.i])RN.res[RN.i]={k:st[RN.i][0],how:'stop',sec:Math.round((Date.now()-RN.stepT0)/1000)};
  RN.on=false;barUI();
  const vc=todayCheck(),ld=loadToday();
  const rec={ts:Date.now(),d:dk(),id:RN.rt.id,name:RN.rt.name,n:st.length,done:RN.res.filter(x=>x&&x.how==='done').length,skip:RN.res.filter(x=>x&&x.how==='skip').length,
    stopped:!!stopped,sec:Math.round((Date.now()-RN.t0)/1000),voiced:Math.round(Math.max(0,ld.v-(RN.v0||0))),vc:vc?{st:vc.st,top:vc.top,hnr:vc.hnr}:null,steps:st.map(([k],i)=>[k,(RN.res[i]||{}).how||'none'])};
  const L=ls.get('bc_e5_rlog',[])||[];L.push(rec);ls.set('bc_e5_rlog',L.slice(-120));
  RT.pane='done';RT.last=rec;goV('myrt');RT.ui();}

/* =========================================================
   3. 루틴 화면 (목록 · 만들기/고치기 · 끝난 뒤)
   ========================================================= */
const RT={pane:'list',edit:null,last:null};
RT.ui=function(){const R=$('e5Rt');if(!R)return;
  if(RT.pane==='edit'&&RT.edit)return editUI(R);if(RT.pane==='done'&&RT.last)return doneUI(R);listUI(R);};
function listUI(R){const M=mine(),D=defaults(),log=ls.get('bc_e5_rlog',[])||[],last=log[log.length-1];
  const item=(r,own)=>`<li class="e5-rt"><div class="e5-rt-h"><b>${esc(r.name)}</b><small>${r.steps.length}단계 · 약 ${Math.max(1,Math.round(rtSec(r)/60))}분${own?'':' · 기본'}</small></div>
    <p class="e5-rt-steps">${r.steps.map(([k])=>esc(cName(k))).join(' → ')}</p>
    <div class="e5-rt-acts"><button type="button" class="f3-btn solid e5-go" data-go="${esc(r.id)}">시작</button><button type="button" class="e5-tb" data-ed="${esc(r.id)}">${own?'고치기':'복사해서 고치기'}</button>${own?`<button type="button" class="e5-tb" data-del="${esc(r.id)}">지우기</button>`:''}</div></li>`;
  R.innerHTML=`<h2 class="f3-big sm">${K('내 워밍업 루틴','목 풀기 순서')}</h2>
    <p class="f3-say">${K('매일 같은 순서를 한 번 짜 두고, 한 단추로 이어서 해요.','정해진 순서대로 하나씩 따라 해요. 시간이 되면 다음으로 넘어가요.')}</p>
    ${last?`<p class="e5-last">지난번: ${esc(last.name)} · ${new Date(last.ts).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})} · ${last.done}/${last.n}단계${last.vc?` · 목 ${stName(last.vc.st)}`:''}</p>`:''}
    ${M.length?`<h3 class="e5-h3">내가 만든 루틴</h3><ul class="e5-rts">${M.map(r=>item(r,true)).join('')}</ul>`:''}
    <h3 class="e5-h3">${esc(VI().name||'')} 기본 루틴</h3><ul class="e5-rts">${D.map(r=>item(r,false)).join('')}</ul>
    <button type="button" class="f3-btn weak e5-new" id="e5New">+ 새 루틴 만들기</button>
    <p class="e5-note">${K('각 단계는 앱의 연습 화면을 그대로 열어요. 아래 띠에 남은 시간과 다음 단계가 보여요. 마이크는 처음 한 번만 켜요.','아래 띠에 남은 시간이 보여요. 목이 아프면 바로 "그만"을 눌러요.')}</p>`;
  R.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(allRt().find(r=>r.id===b.dataset.go)));
  R.querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>{const r=allRt().find(x=>x.id===b.dataset.ed);if(!r)return;
    RT.edit=r.def?{id:'u'+Date.now(),name:r.name+' (내 것)',steps:r.steps.map(s=>s.slice())}:JSON.parse(JSON.stringify(r));RT.pane='edit';RT.ui();});
  R.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const r=mine().find(x=>x.id===b.dataset.del);if(!r)return;if(!confirm(`"${r.name}" 루틴을 지울까요?`))return;ls.set('bc_e5_rt',mine().filter(x=>x.id!==r.id));RT.ui();});
  $('e5New').onclick=()=>{RT.edit={id:'u'+Date.now(),name:'내 루틴 '+(M.length+1),steps:[['hum',60],['trill',60],['siren',60]]};RT.pane='edit';RT.ui();};}
function editUI(R){const E=RT.edit;
  R.innerHTML=`<h2 class="f3-big sm">루틴 만들기</h2>
    <label class="bc-field e5-name"><span>이름</span><input id="e5Name" type="text" maxlength="24" value="${esc(E.name)}"></label>
    <ol class="e5-steps" id="e5Steps">${E.steps.map(([k,s],i)=>`<li><span class="e5-si">${i+1}</span><b class="e5-sn">${esc(cName(k))}</b>
      <span class="e5-sec"><button type="button" class="e5-tb e5-sq" data-m="${i}" aria-label="${esc(cName(k))} 15초 줄이기">−</button><output>${mmss(s)}</output><button type="button" class="e5-tb e5-sq" data-p="${i}" aria-label="${esc(cName(k))} 15초 늘리기">+</button></span>
      <span class="e5-mv"><button type="button" class="e5-tb e5-sq" data-u="${i}" aria-label="위로"${i?'':' disabled'}>↑</button><button type="button" class="e5-tb e5-sq" data-d="${i}" aria-label="아래로"${i<E.steps.length-1?'':' disabled'}>↓</button><button type="button" class="e5-tb e5-sq" data-x="${i}" aria-label="${esc(cName(k))} 빼기">×</button></span></li>`).join('')}</ol>
    <p class="e5-tot">모두 ${E.steps.length}단계 · ${minTxt(rtSec(E))}</p>
    <h3 class="e5-h3">연습 더하기 <small>누르면 맨 끝에 붙어요</small></h3>
    <div class="e5-cat">${ORDER.map(k=>`<button type="button" class="e5-chip" data-add="${k}">${esc(cName(k))}</button>`).join('')}</div>
    <div class="e5-rt-acts e5-save"><button type="button" class="f3-btn solid" id="e5Save">저장</button><button type="button" class="f3-btn weak" id="e5Cancel">취소</button></div>`;
  const re=()=>{E.name=$('e5Name').value;editUI(R);};
  R.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{if(E.steps.length>=20){say('20단계까지 넣을 수 있어요','warn');return;}E.steps.push([b.dataset.add,CAT[b.dataset.add].sec]);re();});
  R.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{const s=E.steps[+b.dataset.m];s[1]=Math.max(15,s[1]-15);re();});
  R.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>{const s=E.steps[+b.dataset.p];s[1]=Math.min(900,s[1]+15);re();});
  R.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{const i=+b.dataset.u;if(i<1)return;[E.steps[i-1],E.steps[i]]=[E.steps[i],E.steps[i-1]];re();});
  R.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const i=+b.dataset.d;if(i>=E.steps.length-1)return;[E.steps[i+1],E.steps[i]]=[E.steps[i],E.steps[i+1]];re();});
  R.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{E.steps.splice(+b.dataset.x,1);re();});
  $('e5Save').onclick=()=>{E.name=($('e5Name').value||'').trim()||'내 루틴';if(!E.steps.length){say('연습을 하나 넣어 주세요','warn');return;}
    const L=mine(),i=L.findIndex(x=>x.id===E.id);if(i>=0)L[i]=E;else L.unshift(E);ls.set('bc_e5_rt',L);say(`"${E.name}" 저장했어요`,'good');RT.pane='list';RT.edit=null;RT.ui();};
  $('e5Cancel').onclick=()=>{RT.pane='list';RT.edit=null;RT.ui();};}
function doneUI(R){const r=RT.last,vc=todayCheck(),B=vc?baseline(vc.v,vc.d):null,log=(ls.get('bc_e5_rlog',[])||[]).filter(x=>x.name===r.name&&x.ts!==r.ts).slice(-5).reverse();
  const cond=vc?condLine(vc,B):K('오늘 목 점검을 아직 안 했어요 — 하면 평소와 견줘 드려요','목 상태 보기를 하면 오늘 목이 어떤지 알려 줘요');
  R.innerHTML=`<p class="f3-kick e5-kick">${r.stopped?'중간에 멈췄어요':'끝까지 했어요'}</p><h2 class="f3-big sm">${esc(r.name)}</h2>
    <p class="e5-cond ${vc?'st-'+vc.st:''}"><b>오늘 컨디션</b> ${esc(cond)}</p>
    <p class="e5-meta">${r.done}/${r.n}단계 · ${minTxt(r.sec)}${r.skip?` · 건너뜀 ${r.skip}`:''} · 소리 낸 시간 ${minTxt(r.voiced)}</p>
    <ol class="e5-res">${r.steps.map(([k,h])=>`<li class="${h}"><span>${esc(cName(k))}</span><small>${h==='done'?'했어요':h==='skip'?'건너뜀':h==='stop'?'멈춤':'안 함'}</small></li>`).join('')}</ol>
    ${log.length?`<h3 class="e5-h3">지난 "${esc(r.name)}"와 견주기</h3><div class="e5-tw"><table class="e5-tbl"><thead><tr><th>날</th><th>한 단계</th><th>목 점검</th><th>꼭대기 음</th><th>소리 낸 시간</th></tr></thead><tbody>
      <tr class="now"><td>오늘</td><td>${r.done}/${r.n}</td><td>${vc?stName(vc.st):'–'}</td><td>${vc?nk(vc.top):'–'}</td><td>${minTxt(r.voiced)}</td></tr>
      ${log.map(x=>`<tr><td>${new Date(x.ts).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})}</td><td>${x.done}/${x.n}</td><td>${x.vc?stName(x.vc.st):'–'}</td><td>${x.vc?nk(x.vc.top):'–'}</td><td>${minTxt(x.voiced||0)}</td></tr>`).join('')}</tbody></table></div>`:''}
    <div class="e5-rt-acts"><button type="button" class="f3-btn solid" id="e5Again">루틴 목록</button>${vc?'':'<button type="button" class="f3-btn weak" id="e5DoChk">목 점검 하기</button>'}</div>`;
  $('e5Again').onclick=()=>{RT.pane='list';RT.ui();};if($('e5DoChk'))$('e5DoChk').onclick=()=>{goV('vchk');VC.ui();};}

/* =========================================================
   4. 아침 목 점검
   ========================================================= */
const VC={ph:'idle',busy:false,res:null,doneInRun:false};
const vcNote=()=>{const v=voice(),N=ls.get('bc_e5_vcnote',{})||{},V=VI();let m=N[v];if(m==null||m<V.lo||m>V.hi)m=V.def!=null?V.def:60;return m;};
const setVcNote=m=>{const N=ls.get('bc_e5_vcnote',{})||{};N[voice()]=m;ls.set('bc_e5_vcnote',N);};
const allChecks=()=>(ls.get('bc_e5_vc',[])||[]).filter(x=>x&&x.d);
function todayCheck(){const v=voice(),L=allChecks().filter(x=>x.v===v&&x.d===dk());return L[L.length-1]||null;}
/* 기준선: 오늘을 뺀 지난 7일, 하루 한 값(그날 마지막), 항목마다 중앙값 */
function baseline(v,today){const t0=new Date(today+'T00:00:00').getTime(),by={};
  allChecks().filter(x=>x.v===v&&x.d<today&&t0-new Date(x.d+'T00:00:00').getTime()<=7*864e5).forEach(x=>by[x.d]=x);
  const D=Object.values(by);if(!D.length)return{n:0};const B={n:D.length};['h1h2','hnr','cpp','br','jit','top'].forEach(k=>B[k]=med(D.map(x=>x[k])));return B;}
const MET=[ /* key, 이름, 쉬운 이름, 단위, 나빠지는 방향, 문턱 */
  ['hnr','맑음 (HNR)','소리 맑기','dB',-1,(b)=>3],
  ['cpp','배음 또렷함 (CPP)','소리 또렷함','dB',-1,(b)=>Math.max(1.5,Math.abs(b)*0.15)],
  ['h1h2','숨 섞임 기울기 (H1−H2)','바람 소리','dB',1,(b)=>4],
  ['br','숨 섞임 지수','바람 섞임','',1,(b)=>12],
  ['jit','흔들림 (지터 근사)','흔들림','cent',1,(b)=>Math.max(3,Math.abs(b)*0.5)],
  ['top','음역 꼭대기','가장 높은 음','',-1,(b)=>2]];
function judge(c,B){if(!B||B.n<3)return{st:'base',flags:[]};const flags=[];
  MET.forEach(([k,,,,dir,th])=>{const a=c[k],b=B[k];if(a==null||b==null)return;const d=a-b;if(dir*d>=th(b))flags.push(k);});
  return{st:flags.length>=2?'tired':flags.length===1?'bit':'same',flags};}
const stName=st=>({same:'평소와 같음',bit:'조금 달라요',tired:'쉰 소리·피로',base:'기준선 쌓는 중'})[st]||'–';
function condLine(c,B){const t=c.top!=null&&B&&B.top!=null?` · 꼭대기 ${nk(c.top)}(평소 ${nk(B.top)})`:'';
  if(c.st==='same')return K('평소와 같아요'+t,'오늘 목 상태 좋아요');
  if(c.st==='bit')return K('평소와 조금 달라요 — 가볍게'+t,'오늘은 살살 불러요');
  if(c.st==='tired')return K('평소보다 쉰 소리·피로 — 짧게 하고 쉬세요'+t,'오늘 목이 피곤해 보여요. 조금만 불러요');
  return `기준선을 만드는 중 (${B?B.n:0}/3일)${t}`;}
function tiredStreak(v){const by={};allChecks().filter(x=>x.v===v).forEach(x=>by[x.d]=x);const days=Object.keys(by).sort().reverse();let n=0;
  for(let i=0;i<days.length;i++){const d=new Date(days[i]+'T00:00:00');const exp=new Date();exp.setHours(0,0,0,0);exp.setDate(exp.getDate()-i);if(d.getTime()!==exp.getTime())break;if(by[days[i]].st==='tired')n++;else break;}return n;}
/* 소리 모으기: S.live(20 ms 프레임)에서 새 프레임만. 유성 sec초가 모이거나 maxSec이 지나면 끝 */
function collect(sec,maxSec,onT){return new Promise(res=>{const fr=[];let lastT=S.live&&S.live.length?S.live[S.live.length-1].t:0,v=0;const t0=performance.now();
  const iv=setInterval(()=>{if(!VC.busy){clearInterval(iv);res(null);return;}
    for(const f of (S.live||[])){if(f.t<=lastT)continue;lastT=f.t;if(f.voiced&&f.f0){fr.push(f);v+=0.02;}}
    const w=(performance.now()-t0)/1000;if(onT)onT(v,w);if(v>=sec||w>=maxSec||!S.stream){clearInterval(iv);res(fr);}},100);});}
function jitOf(fr){const m=med(fr.map(f=>f.f0));if(!m||fr.length<10)return null;const c=fr.map(f=>1200*Math.log2(f.f0/m)),d=[];
  for(let i=1;i<c.length-1;i++){if(fr[i+1].t-fr[i-1].t>0.07)continue;d.push(Math.abs(c[i]-(c[i-1]+c[i+1])/2));}return d.length?med(d):null;}
function topOf(fr){const M=fr.map(f=>hzToMidi(f.f0)).sort((a,b)=>b-a);if(M.length<10)return null;return Math.round(M[Math.min(M.length-1,7)]);} /* 0.16초 넘게 닿은 가장 높은 음 */
function measure(takes,siren){const keep=takes.filter(t=>t&&t.length>=40).map(t=>t.slice(15));const fr=keep.flat();if(fr.length<60)return null;
  const c={h1h2:med(fr.map(f=>f.h1h2)),hnr:med(fr.map(f=>f.hnr)),cpp:med(fr.map(f=>f.cpp)),f0:med(fr.map(f=>f.f0))};
  c.jit=med(keep.map(jitOf));c.top=siren&&siren.length?topOf(siren):null;
  /* 숨 섞임 지수(앱 자체, 0~100): HNR이 낮을수록·H1−H2가 클수록 커진다 */
  c.br=c.hnr==null?null:Math.max(0,Math.min(100,Math.round((25-c.hnr)*4+Math.max(0,(c.h1h2||0)-2)*3)));
  const r=k=>c[k]==null?null:+c[k].toFixed(1);['h1h2','hnr','cpp','jit'].forEach(k=>c[k]=r(k));return c;}
VC.ui=function(){const R=$('e5Vc');if(!R||VC.busy)return;const m=vcNote(),tc=todayCheck();
  if(VC.res&&tc)return resUI(R,tc);
  R.innerHTML=`<h2 class="f3-big sm">${K('아침 목 점검','오늘 목 상태 보기')}</h2>
    <p class="f3-say">${K('같은 음·같은 모음으로 짧게 불러, 지난 7일 내 목과 견줘요. 약 20초.','같은 소리를 짧게 내면 오늘 목이 어떤지 알려 줘요. 20초면 끝나요.')}</p>
    <ol class="e5-chk-steps"><li><b>"아—" 4초</b><small>편한 음 ${esc(nk(m))}에서</small></li><li><b>"아—" 4초 한 번 더</b><small>같은 음, 같은 크기</small></li><li><b>사이렌 "우—"</b><small>낮은 음에서 가장 높은 음까지 한 번</small></li></ol>
    <div class="e5-note-pick"><span>점검 음</span><button type="button" class="e5-tb e5-sq" id="e5NDn" aria-label="반음 내리기">−</button><b id="e5NoteL">${esc(nk(m))}</b><button type="button" class="e5-tb e5-sq" id="e5NUp" aria-label="반음 올리기">+</button><button type="button" class="e5-tb" id="e5NHear">음 듣기</button></div>
    <p class="e5-small">매일 같은 음으로 해야 견줄 수 있어요. 음을 바꾸면 기준선이 흐려져요.</p>
    <div class="e5-live" id="e5Live" hidden><p class="e5-ph" id="e5Ph"></p><p class="e5-cnt" id="e5Cnt"></p><div class="e5-bar-prog"><i id="e5Prog"></i></div></div>
    <button type="button" class="f3-btn solid e5-start" id="e5ChkGo">점검 시작</button>
    ${tc?`<p class="e5-last">오늘 이미 했어요: <b>${stName(tc.st)}</b> <button type="button" class="e5-tb" id="e5ShowRes">결과 보기</button></p>`:''}
    ${histUI()}
    <p class="e5-warn">의학 진단이 아니에요. 휴대폰 마이크로 잰 참고값이에요. 목이 아프거나 쉰 소리가 2주 넘게 가면 이비인후과(음성 클리닉) 진료를 받아 보세요.</p>`;
  $('e5NDn').onclick=()=>{setVcNote(m-1);VC.ui();};$('e5NUp').onclick=()=>{setVcNote(m+1);VC.ui();};
  $('e5NHear').onclick=()=>{try{if(typeof vzPlayNotes==='function'&&typeof VZ!=='undefined')vzPlayNotes([[vcNote(),0,1.2]],++VZ.tok);}catch(e){}};
  $('e5ChkGo').onclick=run;if($('e5ShowRes'))$('e5ShowRes').onclick=()=>resUI(R,tc);};
function histUI(){const v=voice(),by={};allChecks().filter(x=>x.v===v).forEach(x=>by[x.d]=x);const D=Object.values(by).sort((a,b)=>a.d<b.d?1:-1).slice(0,7);
  if(!D.length)return '';return `<h3 class="e5-h3">지난 점검</h3><ul class="e5-hist">${D.map(x=>`<li class="st-${x.st}"><span>${x.d.slice(5).replace('-','/')}</span><b>${stName(x.st)}</b><small>꼭대기 ${nk(x.top)}</small></li>`).join('')}</ul>`;}
async function run(){if(VC.busy)return;if(typeof ensureMic==='function'&&!(await ensureMic()))return;VC.busy=true;const m=vcNote();
  const L=$('e5Live'),ph=$('e5Ph'),cn=$('e5Cnt'),pr=$('e5Prog'),go1=$('e5ChkGo');L.hidden=false;go1.textContent='그만';go1.onclick=()=>{VC.busy=false;};
  const hear=()=>{try{if(typeof vzPlayNotes==='function'&&typeof VZ!=='undefined')vzPlayNotes([[m,0,1]],++VZ.tok);}catch(e){}};
  const takes=[];let siren=null;
  for(let k=0;k<2&&VC.busy;k++){ph.textContent=`${k+1}/3 · ${nk(m)} 음을 들어요`;cn.textContent='';hear();await new Promise(r=>setTimeout(r,1500));if(!VC.busy)break;
    ph.textContent=`${k+1}/3 · "아—" ${K('편하게 4초','4초 동안')}`;
    const fr=await collect(4,9,(v,w)=>{cn.textContent=v<0.1?'소리를 내면 세요':`${Math.max(0,4-v).toFixed(1)}초`;pr.style.width=Math.min(100,v/4*100)+'%';});if(fr)takes.push(fr);
    ph.textContent='숨 쉬어요';cn.textContent='';await new Promise(r=>setTimeout(r,1200));}
  if(VC.busy){ph.textContent=`3/3 · 사이렌 "우—" ${K('낮은 음 → 가장 높은 음','아래에서 위로 쭉')}`;
    siren=await collect(5,7,(v,w)=>{cn.textContent=`${Math.max(0,7-w).toFixed(0)}초`;pr.style.width=Math.min(100,w/7*100)+'%';});}
  const ok=VC.busy;VC.busy=false;if(!ok){VC.ui();return;}
  const c=measure(takes,siren);if(!c){say('소리가 충분히 안 잡혔어요. 조금 더 크게, 4초 끝까지 내 주세요','warn',4500);VC.ui();return;}
  const today=dk(),v=voice(),B=baseline(v,today),J=judge(c,B);
  const rec=Object.assign({ts:Date.now(),d:today,v,m},c,{st:J.st,flags:J.flags});const A=allChecks();A.push(rec);ls.set('bc_e5_vc',A.slice(-200));
  VC.res=rec;if(RN.on&&RN.rt.steps[RN.i]&&RN.rt.steps[RN.i][0]==='vchk'){VC.doneInRun=true;RN.waitNext=true;barUI();}
  resUI($('e5Vc'),rec);}
function resUI(R,c){const B=baseline(c.v,c.d),streak=tiredStreak(c.v);
  const big=c.st==='same'?K('평소와 같음','오늘 목 상태 좋아요'):c.st==='bit'?K('평소와 조금 달라요','오늘은 살살 불러요'):c.st==='tired'?K('평소보다 쉰 소리·피로','오늘 목이 피곤해 보여요'):'기준선을 만드는 중';
  const sub=c.st==='same'?K('어제·지난주와 같은 목이에요. 계획대로 연습해요.','계획대로 즐겁게 불러요.'):c.st==='bit'?K('한 가지가 평소와 달라요. 가볍게 풀고 고음은 줄여요.','높은 소리는 조금만 해요.')
    :c.st==='tired'?K('두 가지 넘게 평소보다 나빠요. 오늘은 짧게, 큰 소리·고음은 쉬세요.','오늘은 짧게 하고 물을 마시고 쉬어요.'):`3일 하면 내 평소 목과 견줄 수 있어요 (지금 ${B.n}일).`;
  const row=([k,n,kn,u,dir])=>{const a=c[k],b=B[k];const f=(c.flags||[]).includes(k);const v=x=>x==null?'–':k==='top'?nk(x):(Math.round(x*10)/10)+(u?' '+u:'');
    const d=a!=null&&b!=null?a-b:null,arrow=d==null?'':Math.abs(d)<0.05?'=':(d>0?'▲':'▼');
    return `<tr class="${f?'bad':''}"><th>${esc(kid()?kn:n)}</th><td>${v(a)}</td><td>${v(b)}</td><td>${arrow}${f?' <b>달라짐</b>':''}</td></tr>`;};
  R.innerHTML=`<p class="f3-kick e5-kick">${c.d.slice(5).replace('-','월 ')}일 · ${esc(nk(c.m))} "아"</p>
    <div class="e5-verdict st-${c.st}"><h2 class="f3-big sm">${big}</h2><p>${sub}</p></div>
    ${streak>=3?`<p class="e5-doc"><b>${streak}일째 피로가 이어져요.</b> ${K('며칠 쉬어도 그대로이거나 목이 아프면 이비인후과(음성 전문의) 진료를 받아 보세요.','어른께 말하고 목 쉬는 날을 정해요. 계속되면 병원에 가 봐요.')}</p>`:streak===2?`<p class="e5-doc">이틀째 피로예요. 내일도 같으면 하루 쉬어요.</p>`:''}
    <div class="e5-tw"><table class="e5-tbl"><thead><tr><th>항목</th><th>오늘</th><th>평소<small>(7일 중앙값)</small></th><th>변화</th></tr></thead><tbody>${MET.map(row).join('')}</tbody></table></div>
    <p class="e5-small">평소 = 지난 7일 점검(하루 한 번)의 중앙값 · ${B.n}일. 숨 섞임 지수는 HNR·H1−H2로 만든 앱 자체 값, 흔들림은 20 ms 음높이로 잰 지터 근사예요.</p>
    <div class="e5-rt-acts"><button type="button" class="f3-btn solid" id="e5ChkAgain">${RN.on?'다시 재기':'다시 재기'}</button><button type="button" class="f3-btn weak" id="e5ToRt">워밍업 루틴</button></div>
    ${histUI()}
    <p class="e5-warn">의학 진단이 아니에요. 휴대폰 마이크·방 소음에 따라 값이 흔들려요. 큰 변화가 며칠 이어지거나 아프면 전문의와 상담하세요.</p>`;
  $('e5ChkAgain').onclick=()=>{VC.res=null;VC.ui();};$('e5ToRt').onclick=()=>{RT.pane='list';goV('myrt');RT.ui();};}

/* =========================================================
   5. 하루 발성 부담 (소리 낸 시간 · 고음 시도)
   ========================================================= */
const LIM={amateur:{n:'아마추어',min:60,hi:30},pro:{n:'전문가',min:120,hi:60},rehab:{n:'재활 중',min:30,hi:10},child:{n:'어린이',min:30,hi:10},teen:{n:'청소년',min:45,hi:15}};
function limits(){const s=ls.get('bc_e5_lim',null);if(s&&s.type==='custom')return{type:'custom',n:'직접',min:s.min||60,hi:s.hi||30};
  const t=s&&LIM[s.type]?s.type:(kid()||(isPro()?'pro':'amateur'));return Object.assign({type:t},LIM[t]);}
function loadToday(){const T=ls.get('bc_e5_load',{})||{};return Object.assign({v:0,hi:0,w:0},T[dk()]||{});}
const LD={lastT:0,run:0,gap:0,on:false};
function hiThr(){const P=window.PartCfg?PartCfg.pass():[];if(!P.length){const V=VI();return(V.hi||72)-4;}return Math.max(...P.map(p=>p.hi))+0.5;}
function loadTick(){if(!S.stream||document.visibilityState==='hidden'){LD.lastT=0;return;}
  let add=0,hiAdd=0,prev=LD.lastT;const th=hiThr();
  for(const f of (S.live||[])){if(f.t<=LD.lastT)continue;const dt=prev?Math.min(0.05,Math.max(0,f.t-prev)):0.02;prev=f.t;
    const hi=f.voiced&&f.f0&&hzToMidi(f.f0)>=th;if(f.voiced&&f.f0)add+=dt;
    if(hi){LD.run+=dt;LD.gap=0;if(!LD.on&&LD.run>=0.3){LD.on=true;hiAdd++;}}else{LD.gap+=dt;if(LD.gap>0.5){LD.on=false;LD.run=0;}}}
  if(prev)LD.lastT=prev;if(!add&&!hiAdd)return;
  const T=ls.get('bc_e5_load',{})||{},k=dk(),d=Object.assign({v:0,hi:0,w:0},T[k]||{});d.v=+(d.v+add).toFixed(2);d.hi+=hiAdd;
  const L=limits(),lim=L.min*60;
  if(d.v>=lim*0.8&&!(d.w&4)&&d.v<lim){d.w|=4;say(K(`오늘 소리 낸 시간 ${Math.round(d.v/60)}분 — 한도 ${L.min}분에 가까워요`,`오늘 많이 불렀어요 (${Math.round(d.v/60)}분). 조금 뒤에 쉬어요`),'warn',5000);}
  if(d.v>=lim&&!(d.w&1)){d.w|=1;restBanner(`오늘 소리 낸 시간 ${Math.round(d.v/60)}분 — 한도 ${L.min}분을 넘었어요.`);}
  if(d.hi>=L.hi&&!(d.w&2)){d.w|=2;restBanner(`오늘 고음 시도 ${d.hi}번 — 한도 ${L.hi}번을 넘었어요.`);}
  T[k]=d;const ks=Object.keys(T).sort();if(ks.length>60)ks.slice(0,ks.length-60).forEach(x=>delete T[x]);ls.set('bc_e5_load',T);
  if(app.dataset.v==='me')meCard();}
setInterval(()=>{try{loadTick();}catch(e){}},1000);
let rest=null;
function restBanner(msg){
  if(!rest){rest=el('div','e5-rest');rest.id='e5Rest';rest.setAttribute('role','alert');const dock=$('f3Dock');if(dock&&dock.parentElement)dock.parentElement.insertBefore(rest,dock);else app.appendChild(rest);}
  rest.hidden=false;rest.innerHTML=`<p><b>${K('오늘은 여기까지, 쉬세요','오늘은 여기까지! 쉬어요')}</b><span>${esc(msg)} ${K('목을 쉬게 하면 내일 더 잘 나와요. 계속해도 막지는 않아요.','물 마시고 쉬면 내일 더 잘 나와요.')}</span></p><button type="button" class="e5-bb" id="e5RestOk">알겠어요</button>`;
  $('e5RestOk').onclick=()=>{rest.hidden=true;};}

/* ---------- '나'에 오늘 사용량 막대 + 목 점검·루틴 + 어린이 안내 ---------- */
function meCard(){const page=document.querySelector('#f3-me .f3-page');if(!page)return;let box=$('e5Me');
  if(!box){box=el('section','e5-me');box.id='e5Me';box.setAttribute('aria-label','오늘 목 사용량');const f=$('meFacts');if(f&&f.parentElement===page)f.after(box);else page.prepend(box);}
  const L=limits(),d=loadToday(),T=ls.get('bc_e5_load',{})||{},pv=Math.min(1,d.v/(L.min*60)),ph=Math.min(1,d.hi/L.hi),over=d.v>=L.min*60||d.hi>=L.hi;
  const days=[];for(let i=6;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);const k=dk(x),o=T[k]||{v:0};days.push({k,v:o.v||0,lab:i?['일','월','화','수','목','금','토'][x.getDay()]:'오늘'});}
  const mx=Math.max(L.min*60,...days.map(x=>x.v));const tc=todayCheck(),s=ls.get('bc_e5_lim',null),custom=s&&s.type==='custom';
  box.innerHTML=`<h3 class="e5-h3">${K('오늘 목 사용량','오늘 노래한 양')}</h3>
    <div class="e5-use${over?' over':''}"><div class="e5-use-l"><span>소리 낸 시간</span><b>${Math.round(d.v/60)}분</b><small>/ ${L.min}분</small></div>
      <div class="e5-meter" role="meter" aria-valuemin="0" aria-valuemax="${L.min}" aria-valuenow="${Math.round(d.v/60)}" aria-label="오늘 소리 낸 시간"><i style="width:${Math.round(pv*100)}%"></i></div>
      <div class="e5-use-l"><span>고음 시도</span><b>${d.hi}번</b><small>/ ${L.hi}번</small></div>
      <div class="e5-meter" role="meter" aria-valuemin="0" aria-valuemax="${L.hi}" aria-valuenow="${d.hi}" aria-label="오늘 고음 시도"><i style="width:${Math.round(ph*100)}%"></i></div>
      ${over?`<p class="e5-over">${K('한도를 넘었어요 — 오늘은 여기까지, 쉬세요','오늘은 여기까지! 쉬어요')}</p>`:''}</div>
    <div class="e5-week" aria-label="지난 7일 소리 낸 시간">${days.map(x=>`<span class="${x.v>=L.min*60?'over':''}"><i style="height:${Math.max(2,Math.round(x.v/mx*100))}%"></i><small>${x.lab}</small></span>`).join('')}</div>
    <label class="bc-field e5-lim"><span>한도</span><select id="e5LimSel">${Object.entries(LIM).map(([k,o])=>`<option value="${k}"${L.type===k?' selected':''}>${o.n} · ${o.min}분 · 고음 ${o.hi}번</option>`).join('')}<option value="custom"${custom?' selected':''}>직접 정하기</option></select></label>
    ${custom?`<div class="e5-cust"><label>분 <input type="number" id="e5LimMin" min="5" max="300" step="5" value="${L.min}"></label><label>고음 <input type="number" id="e5LimHi" min="1" max="200" value="${L.hi}"></label></div>`:''}
    <p class="e5-small">마이크가 켜진 동안 실제로 소리 낸 시간만 세요. 고음 시도 = 소리가 바뀌는 구간 위로 0.3초 넘게 낸 번수.</p>
    <ul class="f3-list e5-melinks"><li><button type="button" data-k="vchk"><b>${K('아침 목 점검','오늘 목 상태 보기')}</b><small>${tc?'오늘: '+stName(tc.st):'짧게 불러 평소와 견줘요'}</small></button></li>
      <li><button type="button" data-k="myrt"><b>${K('내 워밍업 루틴','목 풀기 순서')}</b><small>한 단추로 이어서 해요</small></button></li></ul>
    ${kid()?kidCard():''}`;
  $('e5LimSel').onchange=e=>{const t=e.target.value;ls.set('bc_e5_lim',t==='custom'?{type:'custom',min:L.min,hi:L.hi}:{type:t});const T2=ls.get('bc_e5_load',{})||{};if(T2[dk()]){T2[dk()].w=0;ls.set('bc_e5_load',T2);}meCard();};
  const cu=()=>{ls.set('bc_e5_lim',{type:'custom',min:Math.max(5,+$('e5LimMin').value||60),hi:Math.max(1,+$('e5LimHi').value||30)});};
  if($('e5LimMin')){$('e5LimMin').onchange=cu;$('e5LimHi').onchange=cu;}
  box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;goV(k);if(k==='vchk')VC.ui();else{RT.pane='list';RT.ui();}});}
function kidCard(){const cur=kid(),s=window.PartCfg&&PartCfg.sub(voice());
  const rows=[['어린이 저학년(6~8세)','C4–D5','D4–A4','A4–C5','child'],['어린이 고학년(9~12세)','A3–F5','D4–C5','A4–C5','child'],['남 · 변성 시작','G#3–C5','C4–A4','G4–A4','teen'],
    ['남 · 변성 한창','F3–A4','A3–F4','C4–E4','teen'],['남 · 변성 끝 무렵','C3–F4','E3–D4','A3–C4','teen'],['여학생 변성기','A3–G5','D4–D5','G4–B4 · D5–F5','teen']];
  return `<div class="e5-kid"><h3 class="e5-h3">${cur==='child'?'어린이 목소리 안내':'변성기 목소리 안내'}</h3>
    <ul class="e5-kid-tips">${cur==='child'?'<li>말하는 소리로 너무 높이 올리지 않아요. 솔·라 위는 가볍게 "머리 소리"로.</li><li>큰 소리·높은 소리는 짧게. 목이 아프면 바로 멈춰요.</li><li>하루 30분이 넘으면 쉬어요.</li>'
      :'<li>소리가 갈라지거나 뒤집혀도 괜찮아요. 크는 중이라 그래요(변성기).</li><li>편한 음만 불러요. 억지로 높이 올리지 않아요.</li><li>세부 성부에서 지금 단계를 골라요. 잘 모르면 사이렌으로 내 전환 음을 찾아요.</li>'}</ul>
    <div class="e5-tw"><table class="e5-tbl"><thead><tr><th>나이·단계</th><th>음역(대략)</th><th>편한 높이</th><th>소리 바뀌는 곳</th></tr></thead><tbody>
    ${rows.map(r=>`<tr class="${r[4]===cur?'now':''}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('')}</tbody></table></div>
    <p class="e5-small">대략값 — Cooksey(남학생 변성 단계), Gackle(여학생 변성 단계), Phillips(어린이 노래)를 바탕으로 했어요. 사람마다 크게 달라요.${s?` 지금: ${esc(s.name)}`:''}</p></div>`;}

/* ---------- 어린이·청소년 고르면: 한 번 안내 + 고음 시도는 3번까지 ---------- */
const vs=$('voice');
if(vs)vs.addEventListener('change',()=>{const k=kid();if(k){const seen=ls.get('bc_e5_kidseen',{})||{};if(!seen[k]){seen[k]=1;ls.set('bc_e5_kidseen',seen);
    say(k==='child'?'어린이 목소리로 바꿨어요. 높은 소리·큰 소리 연습은 짧게 할게요':'변성기 목소리로 바꿨어요. "나 › 세부 성부"에서 지금 단계를 골라요','good',5000);}}
  if(app.dataset.v==='me')meCard();if(app.dataset.v==='myrt'&&!RN.on)RT.ui();});
try{if(typeof vzResult==='function'){const r0=vzResult;vzResult=function(){r0.apply(this,arguments);
  try{if(kid()&&VZ.ex==='hiC'){const n=(ls.get('bc_hiC',[])||[]).filter(t=>Date.now()-t<15*60e3).length;if(n>=3)say('높은 소리는 오늘 여기까지! 목을 쉬게 해 줘요 (어린이·청소년은 15분에 3번)','warn',5000);}}catch(e){}};}}catch(e){}

/* ---------- 들어가는 곳: '오늘'·분석 화면 아래 단추 둘, 화면 이동 때 그리기 ---------- */
function entries(){const mk=(host,cls)=>{if(!host||host.querySelector('.e5-entry'))return;const d=el('div','e5-entry '+(cls||''));
    d.innerHTML=`<button type="button" class="bc-tl" data-e5="myrt">${K('워밍업 루틴','목 풀기 순서')}</button><button type="button" class="bc-tl" data-e5="vchk">${K('아침 목 점검','목 상태 보기')}</button>`;
    d.querySelectorAll('[data-e5]').forEach(b=>b.onclick=()=>{const k=b.dataset.e5;goV(k);if(k==='vchk')VC.ui();else{RT.pane='list';RT.ui();}});host.appendChild(d);};
  mk(document.querySelector('#f3-today .f3-page'));mk(document.querySelector('#bc-pro .bc-links'),'e5-in');}
const g0=window.go;
if(typeof g0==='function')window.go=go=function(v){g0.apply(this,arguments);try{
  if(v==='myrt'&&!RN.on&&RT.pane!=='done'&&RT.pane!=='edit'){RT.pane='list';RT.ui();}else if(v==='myrt')RT.ui();
  if(v==='vchk'&&!VC.busy)VC.ui();if(v==='me')meCard();}catch(e){}
  if(v!=='myrt'&&RT.pane==='done'&&!RN.on)RT.pane='list';};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{entries();ensureBar();});else setTimeout(()=>{entries();ensureBar();},0);

window.BCRoutine={open(){RT.pane='list';goV('myrt');RT.ui();},check(){goV('vchk');VC.ui();},start(id){const r=allRt().find(x=>x.id===id);if(r)start(r);},
  stop(){finish(true);},state:RN,load:loadToday,limits,baseline,judge,routines:allRt,CAT};
})();
