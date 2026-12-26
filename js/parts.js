/* 성부 표 한 곳 — 파사지오(소리가 바뀌는 구간)·세부 성부·판정 손질 (bc-redesign, 12-09)
   값을 고칠 때는 이 파일의 PASSAGGIO / SUBTYPES 표만 고친다. engine.js 앞에서가 아니라 바로 뒤에서 불린다. */
"use strict";
/* 음 이름 → MIDI (예: 'F#5' → 78) */
function nm2m(s){const m=/^([A-G])(#|b)?(-?\d)$/.exec(String(s).trim());if(!m)return null;const B={C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1]];return (+m[3]+1)*12+B+(m[2]==='#'?1:m[2]==='b'?-1:0);}

/* 성부별 파사지오 기본값. 각 칸 [아래 끝, 위 끝]. 한 음짜리는 같은 값 두 번.
   첫째 = 첫 전환(primo), 둘째 = 둘째 전환(secondo). 알토는 한 구간만. */
/* bc-final H15 (적용안 H 5): 표는 이것 하나 — lessons.js 레슨 전환 구간(LV_PASS)도 PartCfg.lessonZone으로 여기서 나온다.
   소프라노 첫째 전환은 E4–F#4 근처(문헌상 1차는 A3–A4 구간 안, 2차가 A4–A5 구간 안 — 10.1371/journal.pone.0175865, 10.1590/2317-1782/20232020266pt).
   예전 '첫째' E5–F#5는 둘째로 옮겼다(B5는 셋째쯤이라 뺌). 표는 기본값이고, 노래로 찾은 '내 전환 음'(analysis2.js)이 켜져 있으면 그것이 먼저다 */
const PASSAGGIO={
  soprano:[['E4','F#4'],['E5','F#5']],
  mezzo:[['E4','F4'],['E5','E5']],
  alto:[['D4','G4']],
  tenor:[['D4','E4'],['F#4','G4']],
  baritone:[['B3','C#4'],['D4','E4']],
  bass:[['A3','C4'],['D4','E4']]
};
/* 세부 성부: 부모 성부(engine.js VOICES의 키), 음역(lo·hi 음 이름), 파사지오(없으면 부모 값) */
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
/* bc-final E5 (P15·P76): 어린이(변성 전)·청소년(변성기) 성부 — 기존 표는 그대로 두고 더하기만 한다.
   음역·전환 음은 대략값(사람마다 크게 다름 → '내 전환 음 찾기'를 권함). 출처: notes/E5.md
   어린이: Cooksey 변성 전(unchanged) A3–F5, Phillips 『Teaching Kids to Sing』 저학년 편한 음역 C4–D5, 말소리→머리소리 바뀜 A4–C5 근처.
   청소년 남: Cooksey 미드보이스 I(G#3–C5)·II(F3–A4)·IIA(C3–F4 근처). 청소년 여: Gackle IIB(A3–G5, 깨짐 G4–B4·D5–F5). */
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
  /* 지금 성부(+세부)의 파사지오를 MIDI 구간 목록으로: [{lo,hi,n:1|2}] */
  pass(voice){voice=voice||this.voice();if(this.useMine(voice)){const M=this.mine(voice);if(M)return M.pass.map((p,i)=>({lo:p.lo,hi:p.hi,n:i+1,mine:true}));}return this.fixedPass(voice);},
  /* 고정표(기본값) — 내 전환 음을 쓰더라도 이것은 그대로 남는다 */
  fixedPass(voice){voice=voice||this.voice();const s=this.sub(voice),P=(s&&s.pass)||PASSAGGIO[voice]||[];return P.map((p,i)=>({lo:nm2m(p[0]),hi:nm2m(p[1]),n:i+1}));},
  /* bc-final W3: 노래로 찾은 '내 전환 음'(analysis2.js가 저장) {ts, pass:[{lo,hi,at}], conf}. useMine이 켜져 있을 때만 pass()가 이것을 쓴다 */
  mine(voice){voice=voice||this.voice();try{const o=JSON.parse(localStorage.getItem('bc_mypass_'+voice)||'null');return o&&Array.isArray(o.pass)&&o.pass.length?o:null;}catch(e){return null;}},
  useMine(voice){voice=voice||this.voice();try{return localStorage.getItem('bc_mypass_use_'+voice)==='1';}catch(e){return false;}},
  setUseMine(voice,on){voice=voice||this.voice();try{if(on)localStorage.setItem('bc_mypass_use_'+voice,'1');else localStorage.removeItem('bc_mypass_use_'+voice);}catch(e){}document.dispatchEvent(new CustomEvent('bc:part'));},
  range(voice){voice=voice||this.voice();const s=this.sub(voice),V=(typeof VOICES!=='undefined'&&VOICES[voice])||{lo:48,hi:72};
    return s?{lo:nm2m(s.lo),hi:nm2m(s.hi)}:{lo:V.lo,hi:V.hi};},
  label(voice){voice=voice||this.voice();const s=this.sub(voice),V=(typeof VOICES!=='undefined'&&VOICES[voice])||{name:''};return s&&s.name!==V.name?`${V.name} · ${s.name}`:V.name;},
  /* 판정에 쓰는 '느낌': 알토·콘트랄토(어두움 정상), 남성 저음 */
  isDarkVoice(voice){voice=voice||this.voice();const s=this.sub(voice);return voice==='alto'||(s&&s.k==='contralto');},
  inPass(midi,voice){return this.pass(voice).some(p=>midi>=p.lo-0.5&&midi<=p.hi+0.5);},
  /* bc-final H15: 레슨(lessons.js lvZone)의 '소리가 바뀌는 구간' [p1,p2] — 예전 LV_PASS 표를 이 표에서 만든다(값은 예전과 같게 나옴).
     남성: 첫 전환 아래 끝 ~ 둘째 위 끝(5반음까지) / 여성: 둘째 전환(너무 좁으면 위 끝에서 4반음 아래까지) / 여성 한 구간(알토): 그 위 2~6반음.
     어린이·청소년은 routine.js가 LV_PASS에 더한 표를 그대로 쓴다(null) */
  lessonZone(voice){voice=voice||this.voice();const V=(typeof VOICES!=='undefined'&&VOICES[voice])||{};if(V.kid)return null;const P=this.pass(voice);if(!P.length)return null;
    const a=P[0],z=P[P.length-1];if(!V.female)return[a.lo,Math.min(z.hi,a.lo+5)];if(P.length>1)return[z.hi-z.lo<3?z.hi-4:z.lo,z.hi];return[a.hi+2,a.hi+6];},
  abovePass(midi,voice){const P=this.pass(voice);return P.length?midi>P[0].lo-0.5:false;}
};
window.PASSAGGIO=PASSAGGIO;window.SUBTYPES=SUBTYPES;window.PartCfg=PartCfg;window.nm2m=nm2m;

/* bc-final H15 (적용안 H 5): 여성 고음 보류 문턱 하나 — f0가 그 모음 F1의 0.75배(4–5반음 아래)를 넘으면 F1 맞추기 구간으로 본다.
   예전에는 engine.js 600 Hz, xray.js 500(판정)·440(울림), parts.js 500으로 제각각이었다.
   모음 F1(여성 성악가가 고음에서 쓰는 값 — 적용안 A3 '아는 약 C5 근처, 이·우는 E4 근처부터'에 맞춤): 아 700·에 500·오 500·이 440·우 440 Hz.
   engine.js VOW.f(아 800·이 320 …)는 말소리 기준 F1이라 그대로 쓰면 아는 D5(600 Hz)·이는 B3가 되어 문헌과 어긋났다(실제 녹음 학습 몫: C5 눌린 소리가 보류 밖에 남음).
   → 아: 525 Hz(C5), 에·오: 375 Hz(F#4), 이·우: 330 Hz(E4). 근거 10.1121/1.3518766, 10.1016/j.jvoice.2008.02.003
   이 구간에서는 성대·울림 판정 대신 F1 맞추기와 고음 눌림 의심(analysis2.js BCHighPress)을 반드시 같이 돌린다 */
const HI_F1={a:700,e:500,o:500,i:440,u:440};
function hiTh(vowel){const v=HI_F1[vowel||'a']||HI_F1.a;return Math.max(330,0.75*v);}
function hiZone(f0,vowel,voice){if(!f0)return false;voice=voice||PartCfg.voice();const V=(typeof VOICES!=='undefined'&&VOICES[voice])||{};if(!V.female)return false;
  if(vowel==null){const e=document.getElementById('vowel');vowel=e&&e.value||'a';}return f0>hiTh(vowel);}
window.hiTh=hiTh;window.hiZone=hiZone;

/* ---------- 판정 손질 (engine.js diagnose 결과를 성부에 맞게 고친다) ----------
   F: diagnose가 만든 지적 목록, s: 요약값, opt: {voice, vowel, ...}. 지적을 지우지 않고 '보류'·'정상'으로 바꾸며, 왜 그런지 한 줄을 붙인다. */
function voiceAdjust(F,s,opt){const voice=opt.voice||PartCfg.voice(),V=(VOICES[voice]||{}),fem=!!V.female;
  const midi=s.f0?hzToMidi(s.f0):null,dark=PartCfg.isDarkVoice(voice),P=PartCfg.pass(voice);
  const lowMale=!fem&&s.f0&&s.f0<midiToHz(nm2m('F3'));          /* 베이스 저음: F3 아래 */
  const highMale=!fem&&midi!=null&&midi>=nm2m('B4')-0.5;          /* 남성 고음: B4 이상 */
  /* bc-final H15 (적용안 H 1): 남성 B4 위 눌림은 더 이상 무조건 '참고'로 낮추지 않는다(커버 없이 밀어 올린 외침 음색이 바로 고칠 눌림 — 10.3109/14015439.2012.679967).
     모음 열림(teacher.js coverOf 'open') + 기준선 대비 H1−H2 하락 + 크기 상승이 함께면 '나쁨' 그대로, 덮인 소리(coverOf 'closed')면 눌림 경고를 내지 않는다, 그 밖은 '참고' */
  let cov=null;if(highMale&&window.BCMeas&&BCMeas.coverOf){try{const fr=(opt.frames||(window.S&&S.frames)||[]).filter(f=>f.voiced&&f.f0&&Math.abs(hzToMidi(f.f0)-midi)<1.5);cov=fr.length>=5?BCMeas.coverOf(fr):null;}catch(e){}}
  const coverZone=(voice==='tenor'||voice==='baritone')&&midi!=null&&P.length&&midi>=P[0].lo-0.5;
  const out=[];
  for(const f of F){let x=f;
    /* 알토·콘트랄토: 어두운 가슴 울림을 결함으로 보지 않는다 */
    if(dark&&(f.key==='dark'))x={...f,level:'good',title:'어두운 가슴 울림 — 이 성부에선 정상입니다',why:'알토·콘트랄토는 둘째 포먼트가 낮게 나오는 것이 본래 소리예요. 억지로 누른 느낌이 없으면 그대로 두세요.'};
    if(dark&&f.key==='ring'&&f.level!=='good'&&s.ring!=null&&s.ring>=ringLimits(voice,opt.vowel).bad-6)x={...f,level:'good',title:'울림은 이 성부 기준 안입니다',why:'알토의 울림대는 소프라노보다 낮게 잡혀요. 기준을 6 dB 낮춰 판정했어요.'};
    /* 테너·바리톤: 전환 구간 위에서 F2가 낮아지는 커버링은 의도한 것 */
    if(coverZone&&f.key==='dark')x={...f,level:'good',title:'전환 구간 위의 커버링 — 결함 아님',why:'소리가 바뀌는 구간 위에서 모음을 조금 닫는(F2가 낮아지는) 것은 테너·바리톤이 일부러 하는 커버링이에요.'};
    /* 베이스 저음(F3 아래): 울림·H1−H2 판정 보류 */
    if(lowMale&&(f.key==='ring'||f.key==='pressed'||f.key==='breathy'||f.key==='phon'))x={...f,level:'good',hold:true,title:f.key==='ring'?'저음 — 울림 판정 보류':'저음 — 성대 판정 보류',why:'F3 아래 낮은 음은 휴대폰 마이크가 약하게 잡아 울림·H1−H2 값이 흔들려요. 그래서 이 음에선 판단하지 않았어요.'};
    /* 남성 고음(B4 이상): 조심스럽게 — 나쁨을 '살펴볼 것'으로 낮춘다 */
    if(highMale&&f.key==='pressed'&&f.level!=='good'&&cov&&cov.st==='closed')x={...f,level:'good',hold:true,title:'덮인 소리 — 눌림 경고는 내지 않아요',why:'B4 위에서 모음을 닫은(덮은) 소리는 H1−H2가 낮아도 눌린 것이 아니에요(모음 닫기 추정: 맞음).'};
    else if(highMale&&f.key==='pressed'&&f.level==='bad'&&cov&&cov.st==='open'&&s._pt&&s._pt.bDrop>3.5&&s._pt.loudUp)x={...f,title:'고음을 열린 모음으로 밀어 올렸어요',why:(f.why||'')+' B4 위에서 모음이 열린 채 크게 밀어 올려 내 평소 소리보다 기본음이 약해졌어요. 모음을 "오" 쪽으로 조금 닫고 크기를 줄여 보세요.'};
    else if(highMale&&f.level==='bad'&&['pressed','ring','breathy','noisy'].includes(f.key))x={...f,level:'warn',title:({pressed:'소리가 눌린 듯해요',ring:'울림이 약해요',breathy:'숨이 섞여요',noisy:'잡음이 섞여요'}[f.key])+' (고음이라 참고만)',why:(f.why||'')+' B4 위 남성 고음은 믹스·커버로 소리 모양이 크게 바뀌어 판정이 틀리기 쉬워요. 참고만 하세요.'};
    out.push(x);}
  /* 여성 500Hz 이상: 침묵 대신 모음 열기 안내 */
  if(fem&&s.f0&&hiZone(s.f0,opt.vowel||'a',voice)&&!out.some(f=>f.key==='ringF'))out.push({key:'ringF',cat:'울림',level:'good',title:'포먼트 맞추기 구간 — 모음을 열어 주세요',ev:`기본음 ${s.f0.toFixed(0)} Hz`,why:'이 높이에선 울림 판정 대신 입을 세로로 조금 더 열어 모음을 "아" 쪽으로 넓히는 것이 맞아요.'});
  else{const r=out.find(f=>f.key==='ringF');if(r)r.title='포먼트 맞추기 구간 — 모음을 열어 주세요';}
  if(!fem&&midi!=null&&P.length&&midi>P[P.length-1].hi+0.5&&!out.some(f=>f.key==='aggiu'))out.push({key:'aggiu',cat:'모음',level:'good',title:'전환 위 — 모음을 조금 닫아요 (아지우스타멘토)',ev:`기본음 ${noteName(midi)}`,why:'둘째 전환 위에서는 "아"를 "어" 쪽으로 살짝 닫아야 소리가 좁아지지 않고 이어져요. 입을 더 벌리기보다 혀뿌리를 편하게 두세요.'});
  /* 피드백 13 (bc-final W3): 목을 조인 눌린 소리(H1−H2 낮음 + 알파비 높음)는 어떤 손질을 거쳐도 '좋음'으로 끝나지 않게 한다.
     engine.js의 눌림 규칙은 울림까지 약해야(−15 dB 아래) 걸려서, 울림이 있는 조인 소리가 '균형 잡힘'으로 빠져나갔다. */
  /* 판정 4차: 코치 영상 474구간 기준(coach4_v1)이 이미 눌림·숨섞임을 판정했으면 이 덧붙임은 쉰다 — 이 규칙(H1−H2<1·알파비>−6)이 건강한 소리 헛경보의 큰 몫이었음 */
  const c4=out.some(f=>f.src==='coach4_v1');
  /* bc-70(12-25): 여성 500 Hz(B4 바로 위)부터는 코치 기준이 쉬어(engine.js phraseJudge) 이 규칙이 다시 켜지는데, 여기서는 두 근거가 좋은 소리에서도 저절로 채워진다 —
     둘째 배음이 1 kHz를 넘어 알파비가 뛰고, 둘째 배음이 F1·F2 사이에 걸려 센데 자유 부르기는 보정을 6 dB까지만 해 H1−H2가 3 dB쯤 낮게 남는다.
     그래서 고음 보류(hiZone) 전까지는 pressSoft처럼 '묶지 않은 보정값'도 0 dB 아래(기본음이 정말 둘째 배음보다 약함)일 때만 눌림 흔적으로 본다(합성: 좋은 소리 +0.6~3.2, 조인 소리 −1.2~−11.6) */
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

/* 실시간(xray liveCore/probs)용: 지금 음에서 판정을 보류할지, 이유 한 줄 */
function liveHold(f0){if(!f0)return null;const voice=PartCfg.voice(),V=VOICES[voice]||{},m=hzToMidi(f0);
  if(!V.female&&f0<midiToHz(nm2m('F3')))return{ring:true,folds:true,why:'낮은 음이라 울림·성대 판정을 쉬어요'};
  if(!V.female&&m>=nm2m('B4')-0.5)return{ring:true,folds:false,soft:true,why:'남성 고음 — 모음을 조금 닫아요(아→어 쪽, 아지우스타멘토)'};
  {const P=PartCfg.pass(voice);if(!V.female&&P.length&&m>P[P.length-1].hi+0.5)return{ring:false,folds:false,why:'전환 위 — 모음을 조금 닫아요(아→어 쪽, 아지우스타멘토)'};}
  if(V.female&&hiZone(f0,null,voice))return{ring:true,folds:true,hi:true,why:'모음을 세로로 열어 주세요(포먼트 맞추기)'};
  if(PartCfg.isDarkVoice(voice))return{ring:false,folds:false,dark:true};
  return null;}
window.liveHold=liveHold;
