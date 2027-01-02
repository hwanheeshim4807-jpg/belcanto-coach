

"use strict";
 
function nm2m(s){const m=/^([A-G])(#|b)?(-?\d)$/.exec(String(s).trim());if(!m)return null;const B={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]];return (+m[3]+1)*12+B+(m[2]==='#'?1:m[2]==='b'?-1:0);}





const PASSAGGIO={
  soprano:[['E4','F#4'],['E5','F#5']],
  mezzo:[['E4','F4'],['E5','E5']],
  alto:[['D4','G4']],
  tenor:[['D4','E4'],['F#4','G4']],
  baritone:[['B3','C#4'],['D4','E4']],
  bass:[['G3','A3'],['C4','D4']] 
};
 
const SUBTYPES={
  soprano:[
    {k:'coloratura',name:'콜로라투라',lo:'C4',hi:'F6',pass:[['F4','G4'],['F5','G5']]},
    {k:'lyric',name:'리릭',lo:'C4',hi:'C6'},
    {k:'spinto',name:'스핀토',lo:'B3',hi:'C6',pass:[['D4','F4'],['D5','F5']]}],
  mezzo:[
    {k:'mezzo',name:'메조소프라노',lo:'A3',hi:'A5'},
    {k:'contralto',name:'콘트랄토',lo:'E3',hi:'F5',pass:[['C4','F4'],['D5','D5']],to:'alto'}],
  alto:[
    {k:'alto',name:'알토(합창)',lo:'F3',hi:'E5'},
    {k:'contralto',name:'콘트랄토',lo:'E3',hi:'F5',pass:[['C4','F4'],['D5','D5']]}],
  tenor:[
    {k:'lyric',name:'리릭',lo:'C3',hi:'C5'},
    {k:'spinto',name:'스핀토',lo:'B2',hi:'B4',pass:[['C#4','D#4'],['F4','F#4']]}],
  baritone:[
    {k:'baritone',name:'바리톤',lo:'G2',hi:'G4'},
    {k:'bassbar',name:'베이스바리톤',lo:'F2',hi:'F4',pass:[['A3','B3'],['C#4','D#4']],to:'bass'}],
  bass:[
    {k:'bass',name:'베이스',lo:'E2',hi:'E4'},
    {k:'bassbar',name:'베이스바리톤',lo:'F2',hi:'F4',pass:[['A3','B3'],['C#4','D#4']]}]
};


if(typeof VOICES!=='undefined'){
  if(!VOICES.child)VOICES.child={name:'어린이(변성 전)',lo:57,hi:77,def:64,female:true,sf:3300,fs:1.15,kid:'child',desc:'아이 · 변성 전'};
  if(!VOICES.teen)VOICES.teen={name:'청소년(변성기)',lo:52,hi:72,def:62,sf:3000,fs:1.08,kid:'teen',desc:'중고등학생 · 변성기',
    get female(){try{return localStorage.getItem('bc_sub_teen')==='girl';}catch(e){return false;}}};}
PASSAGGIO.child=[['A4','C5']];
PASSAGGIO.teen=[['D4','F4']];
SUBTYPES.child=[
  {k:'young',name:'저학년(6~8세)',lo:'C4',hi:'D5'},
  {k:'older',name:'고학년(9~12세)',lo:'A3',hi:'F5'}];
SUBTYPES.teen=[
  {k:'m1',name:'남 · 변성 시작(미드보이스 I)',lo:'G#3',hi:'C5',pass:[['G4','A4']]},
  {k:'m2',name:'남 · 변성 한창(미드보이스 II)',lo:'F3',hi:'A4',pass:[['C4','E4']]},
  {k:'m3',name:'남 · 변성 끝 무렵(새 바리톤)',lo:'C3',hi:'F4',pass:[['A3','C4']]},
  {k:'girl',name:'여학생(변성기)',lo:'A3',hi:'G5',pass:[['G4','B4'],['D5','F5']]}];
const PartCfg={
  voice(){const v=document.getElementById('voice');return v&&v.value||'tenor';},
  sub(voice){voice=voice||this.voice();let k=null;try{k=localStorage.getItem('bc_sub_'+voice);}catch(e){}const L=SUBTYPES[voice]||[];return L.find(x=>x.k===k)||null;},
  setSub(voice,k){try{if(k)localStorage.setItem('bc_sub_'+voice,k);else localStorage.removeItem('bc_sub_'+voice);}catch(e){}document.dispatchEvent(new CustomEvent('bc:part'));},
   
  pass(voice){voice=voice||this.voice();if(this.useMine(voice)){const M=this.mine(voice);if(M)return M.pass.map((p,i)=>({lo:p.lo,hi:p.hi,n:i+1,mine:true}));}return this.fixedPass(voice);},
   
  fixedPass(voice){voice=voice||this.voice();const s=this.sub(voice),P=(s&&s.pass)||PASSAGGIO[voice]||[];return P.map((p,i)=>({lo:nm2m(p[0]),hi:nm2m(p[1]),n:i+1}));},
   
  mine(voice){voice=voice||this.voice();try{const o=JSON.parse(localStorage.getItem('bc_mypass_'+voice)||'null');return o&&Array.isArray(o.pass)&&o.pass.length?o:null;}catch(e){return null;}},
  useMine(voice){voice=voice||this.voice();try{return localStorage.getItem('bc_mypass_use_'+voice)==='1';}catch(e){return false;}},
  setUseMine(voice,on){voice=voice||this.voice();try{if(on)localStorage.setItem('bc_mypass_use_'+voice,'1');else localStorage.removeItem('bc_mypass_use_'+voice);}catch(e){}document.dispatchEvent(new CustomEvent('bc:part'));},
  range(voice){voice=voice||this.voice();const s=this.sub(voice),V=(typeof VOICES!=='undefined'&&VOICES[voice])||{lo:48,hi:72};
    return s?{lo:nm2m(s.lo),hi:nm2m(s.hi)}:{lo:V.lo,hi:V.hi};},
  label(voice){voice=voice||this.voice();const s=this.sub(voice),V=(typeof VOICES!=='undefined'&&VOICES[voice])||{name:''};return s&&s.name!==V.name?`${V.name} · ${s.name}`:V.name;},
   
  isDarkVoice(voice){voice=voice||this.voice();const s=this.sub(voice);return voice==='alto'||(s&&s.k==='contralto');},
  inPass(midi,voice){return this.pass(voice).some(p=>midi>=p.lo-0.5&&midi<=p.hi+0.5);},
  

  lessonZone(voice){voice=voice||this.voice();const V=(typeof VOICES!=='undefined'&&VOICES[voice])||{};if(V.kid)return null;const P=this.pass(voice);if(!P.length)return null;
    const a=P[0],z=P[P.length-1];if(!V.female)return[a.lo,Math.min(z.hi,a.lo+5)];if(P.length>1)return[z.hi-z.lo<3?z.hi-4:z.lo,z.hi];return[a.hi+2,a.hi+6];},
  abovePass(midi,voice){const P=this.pass(voice);return P.length?midi>P[0].lo-0.5:false;}
};
window.PASSAGGIO=PASSAGGIO;window.SUBTYPES=SUBTYPES;window.PartCfg=PartCfg;window.nm2m=nm2m;



const HI_F1={a:700,e:500,o:500,i:440,u:440};
function hiTh(vowel){const v=HI_F1[vowel||'a']||HI_F1.a;return Math.max(330,0.75*v);}
function hiZone(f0,vowel,voice){if(!f0)return false;voice=voice||PartCfg.voice();const V=(typeof VOICES!=='undefined'&&VOICES[voice])||{};if(!V.female)return false;
  if(vowel==null){const e=document.getElementById('vowel');vowel=e&&e.value||'a';}return f0>hiTh(vowel);}
window.hiTh=hiTh;window.hiZone=hiZone;



function voiceAdjust(F,s,opt){const voice=opt.voice||PartCfg.voice(),V=(VOICES[voice]||{}),fem=!!V.female;
  const midi=s.f0?hzToMidi(s.f0):null,dark=PartCfg.isDarkVoice(voice),P=PartCfg.pass(voice);
  const lowMale=!fem&&s.f0&&s.f0<midiToHz(nm2m('F3'));           
  const highMale=!fem&&midi!=null&&midi>=nm2m('B4')-0.5;           
  

  let cov=null;if(highMale&&window.BCMeas&&BCMeas.coverOf){try{const fr=(opt.frames||(window.S&&S.frames)||[]).filter(f=>f.voiced&&f.f0&&Math.abs(hzToMidi(f.f0)-midi)<1.5);cov=fr.length>=5?BCMeas.coverOf(fr):null;}catch(e){}}
  const coverZone=(voice==='tenor'||voice==='baritone')&&midi!=null&&P.length&&midi>=P[0].lo-0.5;
  const out=[];
  for(const f of F){let x=f;
     
    if(dark&&(f.key==='dark'))x={...f,level:'good',title:'어두운 가슴 울림 — 이 성부에선 정상입니다',why:'알토·콘트랄토는 둘째 포먼트가 낮게 나오는 것이 본래 소리예요. 억지로 누른 느낌이 없으면 그대로 두세요.'};
    if(dark&&f.key==='ring'&&f.level!=='good'&&s.ring!=null&&s.ring>=ringLimits(voice,opt.vowel).bad-6)x={...f,level:'good',title:'울림은 이 성부 기준 안입니다',why:'알토의 울림대는 소프라노보다 낮게 잡혀요. 기준을 6 dB 낮춰 판정했어요.'};
     
    if(coverZone&&f.key==='dark')x={...f,level:'good',title:'전환 구간 위의 커버링 — 결함 아님',why:'소리가 바뀌는 구간 위에서 모음을 조금 닫는(F2가 낮아지는) 것은 테너·바리톤이 일부러 하는 커버링이에요.'};
     
    if(lowMale&&(f.key==='ring'||f.key==='pressed'||f.key==='breathy'||f.key==='phon'))x={...f,level:'good',hold:true,title:f.key==='ring'?'저음 — 울림 판정 보류':'저음 — 성대 판정 보류',why:'F3 아래 낮은 음은 휴대폰 마이크가 약하게 잡아 울림·H1−H2 값이 흔들려요. 그래서 이 음에선 판단하지 않았어요.'};
     
    if(highMale&&f.key==='pressed'&&f.level!=='good'&&cov&&cov.st==='closed')x={...f,level:'good',hold:true,title:'덮인 소리 — 눌림 경고는 내지 않아요',why:'B4 위에서 모음을 닫은(덮은) 소리는 H1−H2가 낮아도 눌린 것이 아니에요(모음 닫기 추정: 맞음).'};
    else if(highMale&&f.key==='pressed'&&f.level==='bad'&&cov&&cov.st==='open'&&s._pt&&s._pt.bDrop>3.5&&s._pt.loudUp)x={...f,title:'고음을 열린 모음으로 밀어 올렸어요',why:(f.why||'')+' B4 위에서 모음이 열린 채 크게 밀어 올려 내 평소 소리보다 기본음이 약해졌어요. 모음을 "오" 쪽으로 조금 닫고 크기를 줄여 보세요.'};
    else if(highMale&&f.level==='bad'&&['pressed','ring','breathy','noisy'].includes(f.key))x={...f,level:'warn',title:({pressed:'소리가 눌린 듯해요',ring:'울림이 약해요',breathy:'숨이 섞여요',noisy:'잡음이 섞여요'}[f.key])+' (고음이라 참고만)',why:(f.why||'')+' B4 위 남성 고음은 믹스·커버로 소리 모양이 크게 바뀌어 판정이 틀리기 쉬워요. 참고만 하세요.'};
    out.push(x);}
   
  if(fem&&s.f0&&hiZone(s.f0,opt.vowel||'a',voice)&&!out.some(f=>f.key==='ringF'))out.push({key:'ringF',cat:'울림',level:'good',title:'포먼트 맞추기 구간 — 모음을 열어 주세요',ev:`기본음 ${s.f0.toFixed(0)} Hz`,why:'이 높이에선 울림 판정 대신 입을 세로로 조금 더 열어 모음을 "아" 쪽으로 넓히는 것이 맞아요.'});
  else{const r=out.find(f=>f.key==='ringF');if(r)r.title='포먼트 맞추기 구간 — 모음을 열어 주세요';}
  if(!fem&&midi!=null&&P.length&&midi>P[P.length-1].hi+0.5&&!out.some(f=>f.key==='aggiu'))out.push({key:'aggiu',cat:'모음',level:'good',title:'전환 위 — 모음을 조금 닫아요 (아지우스타멘토)',ev:`기본음 ${noteName(midi)}`,why:'둘째 전환 위에서는 "아"를 "어" 쪽으로 살짝 닫아야 소리가 좁아지지 않고 이어져요. 입을 더 벌리기보다 혀뿌리를 편하게 두세요.'});
  

   
  const c4=out.some(f=>f.src==='coach4_v1');
  

  const hOk=fem&&s.f0>=500&&s.h1h2Full!=null&&!hiZone(s.f0,opt.vowel||'a',voice)&&s.h1h2Full>=0;
  if(!c4&&s.h1h2!=null&&s.alpha!=null&&s.h1h2<1&&!hOk&&!(window.h1NotWeak&&h1NotWeak(s))&&s.alpha>-6){const ev=`H1−H2 ${s.h1h2.toFixed(1)} dB · 알파비 ${s.alpha.toFixed(1)} dB`;
    for(let i=0;i<out.length;i++){const f=out[i];
      if(lowMale&&f.hold&&(f.key==='pressed'||f.key==='phon'))out[i]={...f,level:'warn',title:'저음 — 눌린 흔적이 보여요 (참고만)',ev,why:'낮은 음은 마이크 탓에 값이 흔들리지만, 기본음이 약하고 높은 배음이 거칠게 퍼진 모양은 목을 조일 때와 같아요. 힘을 빼고 다시 해 보세요.'};
      else if(f.key==='phon'&&f.level==='good')out[i]={key:'pressGuard',cat:'발성',level:'warn',title:'목이 조금 조인 소리예요',ev,why:'기본음이 둘째 배음보다 세지 않고, 높은 배음만 거칠게 퍼졌어요. 목으로 조이기 시작한 흔적이에요. 소리를 반으로 줄이고 "하" 하듯 가볍게 시작해 보세요.',fix:typeof EX!=='undefined'?EX.sovt:'',demo:'pressed'};
      else if(f.key==='throat'&&f.level==='good')out[i]={...f,level:'warn',title:'목에 긴장 흔적이 있어요',ev,why:'눌린 소리의 흔적(기본음 약함·높은 배음 거칢)이 보여요. 턱·목울대·혀가 굳는지 거울로 함께 보세요.'};}
    if(!out.some(f=>(f.key==='pressed'||f.key==='pressGuard')&&f.level!=='good')&&!lowMale&&!(highMale&&cov&&cov.st==='closed'))out.push({key:'pressGuard',cat:'발성',level:'warn',title:fem&&hiZone(s.f0,opt.vowel||'a',voice)?'고음에서 소리가 조여 보여요 (참고)':'목이 조금 조인 소리예요',ev,why:fem&&hiZone(s.f0,opt.vowel||'a',voice)?'높은 음에서 기본음이 약하면 첫 포먼트(F1)가 음보다 낮거나 목을 조인 거예요. 입을 세로로 더 열고 힘을 빼요.':'기본음이 약하고 높은 배음이 거칠게 퍼졌어요. 목으로 조이는 흔적이에요.',fix:typeof EX!=='undefined'?EX.sovt:'',demo:'pressed'});}
  if(highMale&&!out.some(f=>f.key==='holdHi'))out.push({key:'holdHi',cat:'울림',level:'good',hold:true,title:'남성 고음 — 판정을 조심스럽게 했어요',ev:midi!=null?`기본음 ${noteName(midi)}${cov&&cov.st?` · 모음 닫기 ${({open:'열림',near:'거의',closed:'맞음'})[cov.st]}(추정)`:''}`:'',why:'B4 위에서는 커버·믹스로 소리 모양이 달라져서 울림·숨·잡음의 나쁨은 참고로 낮췄어요. 눌림은 모음이 열린 채 크게 밀어 올렸을 때 그대로 두고, 덮인 소리면 내지 않아요.'});
  return out;}
window.voiceAdjust=voiceAdjust;

 
function liveHold(f0){if(!f0)return null;const voice=PartCfg.voice(),V=VOICES[voice]||{},m=hzToMidi(f0);
  if(!V.female&&f0<midiToHz(nm2m('F3')))return{ring:true,folds:true,why:'낮은 음이라 울림·성대 판정을 쉬어요'};
  if(!V.female&&m>=nm2m('B4')-0.5)return{ring:true,folds:false,soft:true,why:'남성 고음 — 모음을 조금 닫아요(아→어 쪽, 아지우스타멘토)'};
  {const P=PartCfg.pass(voice);if(!V.female&&P.length&&m>P[P.length-1].hi+0.5)return{ring:false,folds:false,why:'전환 위 — 모음을 조금 닫아요(아→어 쪽, 아지우스타멘토)'};}
  if(V.female&&hiZone(f0,null,voice))return{ring:true,folds:true,hi:true,why:'모음을 세로로 열어 주세요(포먼트 맞추기)'};
  if(PartCfg.isDarkVoice(voice))return{ring:false,folds:false,dark:true};
  return null;}
window.liveHold=liveHold;
