/* 발성 연습 (첫 화면) — 해부도는 그대로 두고, 옆에서 연습을 고르고 · 피아노로 시작 음을 정하고 · 예시를 듣고 · 따라 부른다.
   결과는 한 줄 요약만 먼저, '자세히 보기'를 눌러야 음마다 결과가 나온다. (총괄 담당 파일) */
"use strict";
const VZ_EX=[
  {id:'long',name:'한 음 길게',say:'"아—" 한 음을 4초',pat:[0],d:4,how:'편하게 숨 쉬고 "아—" 한 음을 끝까지 같은 크기로 내요.'},
  {id:'scale',name:'도레미파솔파미레도',say:'"아"로 5음 오르내리기',pat:[0,2,4,5,7,5,4,2,0],d:0.6,how:'"아" 하나로 끊지 말고 이어서 올라갔다 내려와요.'},
  {id:'arp',name:'도미솔미도',say:'"아"로 뛰어 오르내리기',pat:[0,4,7,4,0],d:0.75,how:'음이 뛰어도 소리 크기는 그대로, 미끄러지지 말고 바로 짚어요.'},
  {id:'trill',name:'입술 떨기',say:'"부르르"로 5음',pat:[0,2,4,5,7,5,4,2,0],d:0.6,how:'입술을 가볍게 붙이고 "부르르" 떨면서 올라갔다 내려와요. 목 힘이 빠져요.'},
  {id:'hum',name:'허밍',say:'"음—"으로 5음',pat:[0,2,4,2,0],d:0.8,how:'입을 다물고 "음—". 코와 입술이 간질간질 울리면 맞아요.'}];
const VZ={ex:load('bc_vz_ex','scale'),start:null,busy:false,timers:[],stops:[],last:null,tok:0,t0:0};
const KOR=['도','도#','레','레#','미','파','파#','솔','솔#','라','라#','시'];
const korNote=m=>KOR[((m%12)+12)%12];
const vzEx=()=>VZ_EX.find(e=>e.id===VZ.ex)||VZ_EX[1];
function vzRange(){const V=VOICES[$('voice').value]||VOICES.tenor;return{lo:V.lo,hi:V.hi,def:V.def};}
function vzTop(){return Math.max(...vzEx().pat);}
function vzClamp(m){const R=vzRange();return Math.max(R.lo,Math.min(R.hi-vzTop(),m));}
function vzSetStart(m,quiet){VZ.start=vzClamp(m);store('bc_vz_start_'+$('voice').value,VZ.start);
  const n=$('note');if(n&&[...n.options].some(o=>+o.value===VZ.start)){n.value=VZ.start;}
  vzDrawKeys();if(!quiet){vzQuiet();vzPlayNotes([[VZ.start,0,0.7]],++VZ.tok);}}
/* 피아노 건반: 지금 성부의 음역만. 흰 건반을 누르면 시작 음이 됨 */
function vzDrawKeys(){const R=vzRange(),el=$('vzKeys');if(!el)return;const whites=[];for(let m=R.lo;m<=R.hi;m++)if(![1,3,6,8,10].includes(m%12))whites.push(m);
  const ex=vzEx(),sel=new Set(ex.pat.map(p=>VZ.start+p)),w=100/whites.length;let h='';
  whites.forEach((m,i)=>{h+=`<button class="vk w${m===VZ.start?' on':sel.has(m)?' in':''}" style="left:${i*w}%;width:${w}%" data-m="${m}" aria-label="${korNote(m)} ${noteName(m)}">${m%12===0?'<i>도</i>':''}</button>`;});
  whites.forEach((m,i)=>{const b=m+1;if([1,3,6,8,10].includes(b%12)&&b<=R.hi)h+=`<button class="vk b${b===VZ.start?' on':sel.has(b)?' in':''}" style="left:${(i+0.68)*w}%;width:${w*0.64}%" data-m="${b}" aria-label="${korNote(b)} ${noteName(b)}"></button>`;});
  el.innerHTML=h;el.querySelectorAll('.vk').forEach(k=>k.onclick=()=>{if(!VZ.busy)vzSetStart(+k.dataset.m);});
  $('vzStartL').innerHTML=`지금 <b>${korNote(VZ.start)}</b> <small>${noteName(VZ.start)}</small>`;}
function vzDrawEx(){$('vzEx').innerHTML=VZ_EX.map(e=>`<button class="vz-ex${e.id===VZ.ex?' on':''}" data-e="${e.id}"><b>${e.name}</b><small>${e.say}</small></button>`).join('');
  $('vzEx').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>{if(VZ.busy)return;VZ.ex=b.dataset.e;store('bc_vz_ex',VZ.ex);VZ.start=vzClamp(VZ.start);vzDrawEx();vzDrawKeys();vzIdle();});
  $('vzHow').textContent=vzEx().how;}
/* 피아노 소리: 녹음 피아노가 준비됐으면 그것, 아니면 합성 피아노 */
/* tk(차례표)를 주면, 기다리는 사이 다른 누름이 끼어들었을 때 소리를 내지 않고 null을 돌려준다 */
async function vzPlayNotes(list,tk){const c=await ctxReady();if(tk!=null&&tk!==VZ.tok)return null;const z=c.currentTime+0.08;
  if(window.CS&&!CS.loading)CS.ready(c).catch(()=>{});
  list.forEach(([m,t,d])=>{const real=window.CS&&CS.ok&&CS.ctx===c?CS.note(c,S.master,m,z+t,d,0.85):null;if(!real)pianoNote(c,m,z+t,d,0.34);});return z;}
function vzSeq(){const e=vzEx();return e.pat.map((p,i)=>[VZ.start+p,i*e.d,e.d*0.95]);}
function vzLater(f,ms){const id=setTimeout(f,ms);VZ.timers.push(id);return id;}
function vzStop(){VZ.tok++;VZ.timers.forEach(clearTimeout);VZ.timers=[];if(VZ.busy){VZ.busy=false;vzIdle();}}
function vzIdle(){$('vzGo').disabled=false;$('vzHear').disabled=false;$('vzGo').innerHTML='<svg class="i"><use href="#i-play"/></svg>시작';$('vzNow').hidden=true;document.querySelectorAll('#vzKeys .vk.hit').forEach(k=>k.classList.remove('hit'));}
function vzLight(seq,ms0){seq.forEach(([m,t,d])=>{vzLater(()=>{document.querySelectorAll('#vzKeys .vk.hit').forEach(k=>k.classList.remove('hit'));const k=document.querySelector(`#vzKeys .vk[data-m="${m}"]`);if(k)k.classList.add('hit');},ms0+t*1000);});}
/* 앞서 나던 예시 소리를 끊고 새로 시작(겹침 막기) */
const vzQuiet=()=>{VZ.timers.forEach(clearTimeout);VZ.timers=[];document.querySelectorAll('#vzKeys .vk.hit').forEach(k=>k.classList.remove('hit'));if(window.SoundGuard)SoundGuard.stopAll('vz');};
async function vzHear(){if(VZ.busy)return;vzQuiet();const tk=++VZ.tok,seq=vzSeq();if(await vzPlayNotes(seq,tk)==null)return;vzLight(seq,80);const e=vzEx();vzLater(()=>document.querySelectorAll('#vzKeys .vk.hit').forEach(k=>k.classList.remove('hit')),80+e.pat.length*e.d*1000+300);}
/* 한 번 하기: 예시(피아노) → "따라 부르세요" → 같은 길이만큼 듣고 → 결과 */
async function vzRun(){if(VZ.busy){if(performance.now()-VZ.t0<400)return; /* 빠르게 두 번 누른 것은 무시 */vzStop();if(window.SoundGuard)SoundGuard.stopAll('vz');return;}
  if(!S.stream){$('micBtn').click();toast('마이크를 켠 뒤 다시 시작을 눌러 주세요','info',3500);return;}
  vzQuiet();const tk=++VZ.tok;VZ.t0=performance.now();
  const e=vzEx(),seq=vzSeq(),len=e.pat.length*e.d;VZ.busy=true;$('vzRes').hidden=true;$('vzHear').disabled=true;
  $('vzGo').innerHTML='<svg class="i"><use href="#i-stop"/></svg>멈춤';const now=$('vzNow');now.hidden=false;now.className='vz-now hear';now.innerHTML='<b>먼저 들어 보세요</b><small>피아노가 예시를 쳐 줘요</small>';
  if(await vzPlayNotes(seq,tk)==null)return;vzLight(seq,80);
  const gap=900,t1=80+len*1000+gap;
  vzLater(async()=>{now.className='vz-now sing';now.innerHTML=`<b>이제 따라 부르세요</b><small>${e.say}</small>`;
    const guide=$('vzGuide').checked;if(await vzPlayNotes(guide?seq.map(([m,t,d])=>[m,t,d]):[[VZ.start,0,0.35]],tk)==null)return;
    const lead=guide?80:520,p0=performance.now()/1000+lead/1000;vzLight(seq,lead);const tally={},samp=[];
    const iv=setInterval(()=>{const r=liveCore();if(r){samp.push(1);probs(r).forEach(x=>{if(x[0]!=='good'&&!/음이 조금/.test(x[1]))tally[x[1]]=[(tally[x[1]]||[0])[0]+1,x[2]];});}},120);VZ.timers.push(iv);
    vzLater(()=>{clearInterval(iv);vzResult(e,seq,p0,tally,samp.length);VZ.busy=false;vzIdle();},lead+len*1000+350);},t1);}
function vzResult(e,seq,p0,tally,nSamp){
  const DEG={0:'도',2:'레',4:'미',5:'파',7:'솔'};
  const notes=seq.map(([m,t,d],i)=>{const nm=e.pat.length>1?DEG[e.pat[i]]:korNote(m);const a=p0+t+d*0.22,b=p0+t+d*0.92,fr=S.live.filter(f=>f.voiced&&f.t>=a&&f.t<=b&&f.f0);
    if(fr.length<2)return{m,nm,miss:true};const c=(hzToMidi(median(fr.map(f=>f.f0)))-m)*100;return{m,nm,c};});
  const heard=notes.filter(n=>!n.miss),off=heard.filter(n=>Math.abs(n.c)>30),missN=notes.length-heard.length;
  const top=Object.entries(tally).filter(([k,v])=>nSamp&&v[0]/nSamp>=0.3).sort((a,b)=>b[1][0]-a[1][0]);
  const inRun=document.getElementById('app').dataset.flow==='run'; /* 12주 레슨 안에서는 '반음 올려서' 단추가 없으니 레슨에 맞는 말로 */
  let lv='good',one='잘했어요. 이 느낌 그대로',fix=inRun?(window.F3last&&F3last()?'오늘 레슨을 마쳐요':'다음으로 넘어가요'):'아래 "자세히 보기"에서 반음 올려서 해 볼 수 있어요';
  if(heard.length<Math.max(1,notes.length*0.5)){lv='warn';one='소리가 잘 안 들렸어요';fix='마이크 가까이에서 조금 더 또렷하게 내 보세요';}
  else if(top.length){lv='bad';one=top[0][0];fix=top[0][1][1];}
  else if(off.length){const low=off.filter(n=>n.c<0).length>=off.length/2;lv='warn';
    one=notes.length===1?(low?'음이 낮았어요':'음이 높았어요'):`${off.length===1?'한 음이':off.length===2?'두 음이':off.length===3?'세 음이':'음 '+off.length+'개가'} ${low?'낮았어요':'높았어요'}`;fix=low?'예시를 한 번 더 듣고, 음을 위에서 내려 짚듯이':'예시를 한 번 더 듣고, 힘을 빼고 가볍게';}
  const chips=notes.map(n=>{const cls=n.miss?'miss':Math.abs(n.c)<=20?'good':Math.abs(n.c)<=30?'ok':'bad';
    return `<span class="vz-n ${cls}"><b>${n.nm}</b><small>${n.miss?'안 들림':Math.abs(n.c)<=20?'맞음':(n.c>0?'높음':'낮음')}</small></span>`;}).join('');
  const others=top.slice(lv==='bad'?1:0).map(([k,v])=>`<li><b>${k}</b> — ${v[1]}</li>`).join('')+(lv==='bad'&&off.length?`<li><b>음정</b> — ${off.length===1?'한 음이':'음 '+off.length+'개가'} 많이 벗어났어요</li>`:'');
  VZ.last={lv,one};
  /* 내 기록에도 한 줄 남긴다(예전에는 오늘 횟수에만 쌓여 "기록이 없어요"가 거짓이 됐다) */
  if(heard.length>=Math.max(1,notes.length*0.5)){try{const h=load('bc_hist',[]),gN=heard.filter(n=>Math.abs(n.c)<=20).length,V=VOICES[$('voice').value]||{};
    h.unshift({t:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),v:V.name||'',vw:'발성',n:e.name,sc:Math.min(Math.round(gN/notes.length*100),lv==='good'?100:lv==='warn'?84:69),dur:+(e.pat.length*e.d).toFixed(1),c:null,vr:null,ring:null,h:null,top:lv==='good'?'잘했어요':one});
    store('bc_hist',h.slice(0,200));if(typeof renderHist==='function')renderHist();}catch(err){}}
  if(heard.length>=Math.max(1,notes.length*0.5)&&typeof markLesson==='function')markLesson('vz',{ex:e.id,lv,good:heard.filter(n=>Math.abs(n.c)<=20).length,n:notes.length});const r=$('vzRes');r.hidden=false;r.className='vz-res '+lv;
  r.innerHTML=`<div class="vz-one"><b>${one}</b><small>${fix}</small></div>
    <details><summary>자세히 보기</summary><div class="vz-notes">${chips}</div>${others?`<ul class="vz-more">${others}</ul>`:''}<p class="hint">초록은 맞은 음, 노랑은 조금 벗어난 음, 빨강은 많이 벗어난 음이에요.${missN?` 안 들린 음 ${missN}개.`:''}</p>
    <div class="vz-after"><button class="btn" id="vzDown">반음 내려서 한 번 더</button><button class="btn" id="vzUp">반음 올려서 한 번 더</button></div></details>`;
  $('vzUp').onclick=()=>{vzSetStart(VZ.start+1,true);vzRun();};$('vzDown').onclick=()=>{vzSetStart(VZ.start-1,true);vzRun();};
  r.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});}
/* 밖에서(12주 과정 등) 연습을 골라 열기 */
function vzOpen(ex,start){if(VZ.busy)vzStop();if(VZ_EX.some(e=>e.id===ex)){VZ.ex=ex;store('bc_vz_ex',ex);}if(VZ.start==null)VZ.start=vzRange().def-4;VZ.start=vzClamp(start!=null?start:VZ.start);vzDrawEx();vzDrawKeys();vzIdle();$('vzRes').hidden=true;}
function vzInit(){if(!$('vzEx'))return;const R=vzRange();VZ.start=vzClamp(load('bc_vz_start_'+$('voice').value,R.def-4));vzDrawEx();vzDrawKeys();
  $('vzHear').onclick=vzHear;$('vzGo').onclick=vzRun;$('vzLo').onclick=()=>{if(!VZ.busy)vzSetStart(VZ.start-1);};$('vzHi').onclick=()=>{if(!VZ.busy)vzSetStart(VZ.start+1);};
  $('vzGuide').checked=!!load('bc_vz_guide',false);$('vzGuide').onchange=()=>store('bc_vz_guide',$('vzGuide').checked);
  $('voice').addEventListener('change',()=>{const R2=vzRange();VZ.start=vzClamp(load('bc_vz_start_'+$('voice').value,R2.def-4));vzDrawKeys();});
  $('vzLevel').onclick=()=>go('routine');
  if(window.SoundGuard)SoundGuard.register(vzStop);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',vzInit);else setTimeout(vzInit,0);
