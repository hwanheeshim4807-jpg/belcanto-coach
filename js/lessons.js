/* 벨칸토 코치 — 레벨 레슨
   실제 성악 레슨처럼: 5음 음계를 "아"로 반음씩 올라가며, 파사지오(소리 바뀌는 구간)에서
   "아래 음과 같은 소리로" 지나가는지 듣고, 문제가 들리면 그 키를 다시 시키고, 두 번 연속 무너지면 거기서 멈춤.
   판단은 같은 레슨 안의 '편한 아래 음들'을 기준으로 한 변화량(울림·눌림·음량 밀기·바람)으로 함. */
"use strict";
// 레슨에서 다루는 파사지오 구간(대략값, Miller 『The Structure of Singing』 기준). 남성은 음역 측정의 전환점이 있으면 그것을 씀.
const LV_PASS={tenor:[62,67],baritone:[59,64],bass:[57,62],mezzo:[72,76],alto:[69,73],soprano:[74,78]};
const TENOR_FACH={
  leggero:{name:'레제로 (가볍고 높은 테너)',p:[64,69],top:72,ex:'로시니·도니체티의 가벼운 역'},
  lirico:{name:'리리코 (서정적 테너)',p:[62,67],top:71,ex:'로돌포·네모리노·알프레도'},
  spinto:{name:'스핀토 (힘 있는 서정 테너)',p:[61,66],top:70,ex:'카바라도시·돈 호세'},
  drammatico:{name:'드라마티코 (무거운 테너)',p:[60,65],top:69,ex:'오텔로·칼라프'}};
const isTenor=()=>$('voice').value==='tenor';
function tenorFach(){return TENOR_FACH[load('bc_fach','lirico')]||TENOR_FACH.lirico;}
function lvZone(){const v=$('voice').value;let [p1,p2]=v==='tenor'?tenorFach().p:LV_PASS[v];
  if(!VOICES[v].female&&RG.siren&&RG.siren.trans!=null&&Math.abs(RG.siren.trans-p1)<=(v==='tenor'?2:3)){p1=RG.siren.trans;p2=p1+5;}
  const top=v==='tenor'?tenorFach().top:p2+4;return{p1,p2,top};}
const FIVE=[0,2,4,5,7,5,4,2,0];
// 파사지오에서의 모음 바꾸기(아주스타멘토): 소리를 크게 하지 않고 모음을 조금씩 좁혀 덮는 방향
const AGG={a:'"아" → "어·오" 사이로',e:'"에" → "애·외" 쪽으로',i:'"이" → "위" 쪽으로 둥글게',o:'"오" → "우" 쪽으로',u:'"우" 그대로, 입술만 앞으로'};
/* 레벨: 무엇을 배우는지, 선생님이 무엇을 듣는지, 어디까지 올라가는지 */
const LEVELS=[
 {n:1,name:'첫 소리 — 허밍과 립트릴',learn:'목에 힘 없이 숨으로 소리를 띄우는 감각. 성대가 가볍게 닿고 숨이 고르게 흐르는 상태를 몸에 익힙니다.',listen:'음정이 흔들리지 않는지, 소리가 끊기지 않는지',
  ex:[{id:'l1a',name:'"음—" 허밍 5음',notes:FIVE,beat:0.55,vowel:'m',from:'low',top:'p1-2',tip:'입을 다물고 이를 살짝 떼고, 코와 입술 주변이 간지럽게 울리게. 크게 낼 필요 없습니다.'},
      {id:'l1b',name:'립트릴 5음 ("브르르")',notes:FIVE,beat:0.55,vowel:'r',from:'low',top:'p1-1',tip:'입술을 털면서 음을 바꿉니다. 입술이 멈추면 숨이 멈춘 것입니다. 볼을 손가락으로 살짝 받쳐도 됩니다.'},
      {id:'l1c',name:'한 음 4박 "아"',notes:[0],beat:3.2,vowel:'a',from:'low',top:'p1-4',step:2,tip:'허밍의 느낌 그대로 입만 열어 "아". 시작을 부드럽게, 끝까지 같은 크기로.'}]},
 {n:2,name:'기본 음계 — 도레미파솔파미레도',learn:'하농 1번처럼 모든 발성의 기본 틀. 편한 음역에서 다섯 음을 한 줄로 잇는 레가토와 균일한 소리.',listen:'다섯 음이 같은 소리인지(꼭대기 음만 커지거나 밀리지 않는지), 음정, 레가토',
  ex:[{id:'l2a',name:'5음 음계 "아"',notes:FIVE,beat:0.6,vowel:'a',from:'low',top:'p1',tip:'아래 "도"에서 만든 입 모양과 공간을 "솔"까지 그대로. 올라간다고 생각하지 말고 옆으로 잇는다고 생각하세요.'},
      {id:'l2b',name:'5음 음계 "이" → "아"',notes:FIVE,beat:0.6,vowel:'i',from:'low',top:'p1',tip:'"이"는 성대가 잘 붙고 울림이 앞으로 모입니다. "이"로 한 번 부르고 그 자리 그대로 "아"를 생각하세요.'},
      {id:'l2c',name:'3음 "아" (도레미레도)',notes:[0,2,4,2,0],beat:0.5,vowel:'a',from:'low',top:'p1+1',tip:'짧은 패턴으로 음정을 정확히. 각 음의 한가운데를 짚으세요.'}]},
 {n:3,name:'모음 고르게 — 미 메 마 모 무',learn:'모음이 바뀌어도 울림의 자리와 목의 공간이 그대로인 것. 이탈리아어 5모음을 한 줄의 소리로.',listen:'모음마다 울림(2–4 kHz)이 빠지지 않는지, "아·오"에서 소리가 벌어지거나 눌리지 않는지',
  ex:[{id:'l3a',name:'5음 "미-메-마-모-무"',notes:FIVE,beat:0.62,vowel:'a',vow:['i','e','a','o','u','o','a','e','i'],from:'low',top:'p1+1',tip:'"미"의 앞쪽 울림을 끝까지 들고 가세요. 입술만 모양을 바꾸고 혀와 목은 그대로.'},
      {id:'l3b',name:'한 음에서 "이-에-아-오-우"',notes:[0,0,0,0,0],beat:0.9,vowel:'a',vow:['i','e','a','o','u'],from:'low',top:'p1-1',tip:'음은 그대로, 모음만 바뀝니다. 소리의 밝기와 크기가 같게 들리면 성공입니다.'}]},
 {n:4,name:'파사지오 넘기 — 덮기(아주스타멘토)',learn:'소리가 바뀌는 구간(파사지오)을 소리를 크게 밀지 않고, 모음을 살짝 좁혀(덮어) 아래 음과 같은 소리로 지나가는 것.',listen:'파사지오에서 목으로 밀어 올리는지, 소리가 벌어지거나(울림이 빠짐) 가성처럼 뒤집히는지, 꼭대기 음이 모자라는지',
  ex:[{id:'l4a',name:'5음 음계 "아" — 파사지오까지',notes:FIVE,beat:0.62,vowel:'a',from:'mid',top:'p2+1',tip:'파사지오 근처에서는 "아"를 "어/오" 쪽으로 아주 조금 좁히세요. 더 크게가 아니라 더 둥글게. 아래 음과 같은 숨, 같은 공간.'},
      {id:'l4b',name:'5음 음계 "오" — 덮인 모음으로',notes:FIVE,beat:0.62,vowel:'o',from:'mid',top:'p2+2',tip:'"오"는 자연히 덮인 모음이라 파사지오를 넘기 쉽습니다. 이 느낌을 기억했다가 "아"에 옮깁니다.'},
      {id:'l4d',name:'내려오는 5음 "우" (솔파미레도, 위에서 아래로)',notes:[7,5,4,2,0],beat:0.62,vowel:'u',from:'p1-4',top:'p2+2',desc:true,tip:'위에서 시작해 반음씩 내려옵니다. 높은 음의 가볍고 둥근 소리를 그대로 가운데로 끌고 내려오세요. 아래로 갈수록 무거워지지 않게.'},
      {id:'l4c',name:'"아"로 올라가 꼭대기에서 "오"',notes:FIVE,beat:0.62,vowel:'a',vow:['a','a','a','o','o','o','a','a','a'],from:'mid',top:'p2+2',tip:'"파·솔"에서 모음이 저절로 "오"로 좁혀지게. 입을 옆으로 벌리지 말고 세로로.'}]},
 {n:5,name:'아르페지오와 도약',learn:'음을 건너뛰어도 소리의 자리가 그대로인 것. 높은 음을 아래에서 밀어 올리지 않고 위에서 잡는 감각.',listen:'도약한 꼭대기 음의 음정과 눌림, 울림 유지, 내려올 때 소리가 무너지지 않는지',
  ex:[{id:'l5a',name:'아르페지오 도-미-솔-도-솔-미-도',notes:[0,4,7,12,7,4,0],beat:0.6,vowel:'a',from:'mid',top:'p2+3',tip:'꼭대기 "도"는 크게 지르지 말고, 미리 높이를 생각해 위에서 내려 앉히세요.'},
      {id:'l5b',name:'옥타브 내려오기 (도-높은도-시-라-솔-파-미-레-도)',notes:[0,12,11,9,7,5,4,2,0],beat:0.5,vowel:'a',from:'mid',top:'p2+3',tip:'높은 "도"의 둥근 소리를 그대로 들고 내려옵니다. 내려올 때 소리가 무거워지지 않게.'}]},
 {n:6,name:'고음과 민첩성',learn:'헤드 보이스로 이어지는 고음, 빠른 패시지(9음 음계), 한 음을 여리게→세게→여리게(메사 디 보체)로 다루는 조절력.',listen:'빠른 음에서도 음정이 정확한지, 고음에서 눌림·바람, 메사 디 보체에서 음정이 흔들리지 않는지',
  ex:[{id:'l6a',name:'9음 음계 (도→높은레→도) 빠르게',notes:[0,2,4,5,7,9,11,12,14,12,11,9,7,5,4,2,0],beat:0.24,vowel:'a',from:'mid',top:'p2+4',tip:'빠를수록 가볍게. 음마다 힘을 주지 말고 숨의 흐름 위에 음을 굴리세요.'},
      {id:'l6b',name:'메사 디 보체 (한 음 6초)',notes:[0],beat:6,vowel:'a',from:'p1-2',top:'p2',step:1,messa:true,tip:'여리게 시작해 가운데서 가장 크게, 다시 여리게. 크기가 바뀌어도 음정과 모음은 그대로.'}]}
,
 {n:7,name:'테너 고음 — 파사지오 위로 (A4·B♭4·C5)',only:'tenor',learn:'덮인 소리를 유지한 채 파사지오 위의 고음(A4~C5)으로 올라가는 것. 소리를 크게 지르는 대신 모음을 좁히고 숨의 흐름으로 고음을 띄웁니다.',listen:'고음에서 목으로 밀거나 크게 지르는지, 울림이 빠지는지, 가성처럼 뒤집히는지, 옥타브 이동에서 소리가 끊기는지',
  ex:[{id:'l7a',name:'확장 아르페지오 1-3-5-8-10 "아→오"',notes:[0,4,7,12,16,12,7,4,0],beat:0.55,vowel:'a',vow:['a','a','a','o','o','o','a','a','a'],from:'mid',top:'fach',tip:'꼭대기 두 음은 "오"로 좁혀 둥글게. 올라갈수록 입은 세로로, 소리는 크게가 아니라 앞으로 가볍게.'},
      {id:'l7b',name:'옥타브 오르내리기 "우" (끊지 말고 이어서)',notes:[0,12,0],beat:1.1,vowel:'u',from:'mid',top:'fach',tip:'아래 음에서 위 음으로 미끄러지듯 잇고 다시 내려옵니다. 가운데서 소리가 끊기거나 뒤집히지 않게, 숨을 멈추지 마세요.'},
      {id:'l7c',name:'고음 3초 지속 "아" (G4부터)',notes:[0],beat:3,vowel:'a',from:'p2',top:'fach',tip:'고음을 3초 동안 같은 크기로. 크게 지르지 말고 "어/오" 쪽으로 덮은 "아". 턱을 들지 말고 숨은 끝까지.'}]}
];
const levelsFor=()=>LEVELS.filter(L=>!L.only||L.only===$('voice').value);
const LZ={running:false,cur:null,ex:null,keys:[],res:[],feed:[]};
function lvProg(){return load('bc_lv',{});}
function lvExPassed(id){const p=lvProg()[id];return !!(p&&p.passed);}
function lvLevelDone(L){return L.ex.every(e=>lvExPassed(e.id));}
function lvRecommended(){const Ls=levelsFor();return Ls.find(L=>!lvLevelDone(L))||Ls[Ls.length-1];}
function lvTopOf(spec,z){if(spec==='fach')return z.top;const m=spec.match(/^(p1|p2)([+-]\d+)?$/);return z[m[1]]+(+(m[2]||0));}
// 이 연습에서 부를 키(시작음) 목록
function lvKeys(ex){const V=VOICES[$('voice').value],z=lvZone(),span=Math.max(...ex.notes);
  let top=lvTopOf(ex.top,z);if(RG.high!=null&&RG.high-1>=V.lo+span+3)top=Math.min(top,RG.high-1);top=Math.min(top,V.hi);
  const end=top-span;let start=ex.from==='low'?V.lo+2:ex.from==='mid'?z.p1-span-4:lvTopOf(ex.from,z); // mid: 파사지오 아래 4키로 '편한 소리' 기준을 먼저 잡음
  start=Math.max(V.lo,Math.min(start,end-3));const ks=[];for(let m=start;m<=end;m+=ex.step||1)ks.push(m);if(!ks.length)ks.push(Math.max(V.lo,top-span));return ex.desc?ks.reverse():ks;}
function lvZoneOf(top,z){return top<z.p1?'below':top<=z.p2?'pass':'above';}

/* ---------- 한 키 채점 ---------- */
function lvEvalKey(fr,root,ex,t0,beat){const hasQ=!'mr'.includes(ex.vowel),vc=$('voice').value,mx=Math.max(...ex.notes);
  const notes=ex.notes.map((iv,i)=>{const a=t0+i*beat+Math.min(0.12,beat*0.25),b=t0+(i+1)*beat-Math.min(0.05,beat*0.1);
    const all=fr.filter(f=>f.t>=a&&f.t<=b),fs=all.filter(f=>f.voiced),vw=ex.vow?ex.vow[i]:ex.vowel;const vf=all.length?fs.length/all.length:0;
    if(fs.length<2)return{iv,c:null,vf,vw,fs:[]};let c=median(fs.map(f=>1200*Math.log2(f.f0/midiToHz(root+iv))));while(c>600)c-=1200;while(c<-600)c+=1200;
    return{iv,c,vf,vw,fs,db:median(fs.map(f=>f.db))};});
  const got=notes.filter(n=>n.c!=null),hit=got.filter(n=>Math.abs(n.c)<=25).length,near=got.filter(n=>Math.abs(n.c)>25&&Math.abs(n.c)<=50).length;
  const pitchSc=Math.round(100*(hit+0.5*near)/notes.length);
  const K={root,top:root+mx,notes,pitchSc,breaks:notes.filter(n=>n.vf<0.4).length};
  const topN=notes.filter(n=>n.iv===mx&&n.c!=null),botN=notes.filter(n=>n.iv===0&&n.c!=null);
  if(topN.length)K.topC=median(topN.map(n=>n.c));
  if(topN.length&&botN.length&&mx>0)K.rise=mean(topN.map(n=>n.db))-mean(botN.map(n=>n.db));
  if(hasQ){const corr=n=>n.fs.filter(f=>f.h1h2!=null).map(f=>h1h2Corr(f.h1h2,f.f0,vc,n.vw)),allF=got.flatMap(n=>n.fs),topF=topN.flatMap(n=>n.fs);
    const hc=got.flatMap(corr),th=topN.flatMap(corr);
    const st={h1h2:hc.length?median(hc):null,ring:medOf(allF,'ring'),hnr:medOf(allF,'hnr'),cpp:medOf(allF,'cpp')};calApply(st);K.st=st;
    const tq={h1h2:th.length?median(th):null,ring:medOf(topF,'ring')};calApply(tq);K.topH=tq.h1h2;K.topRing=tq.ring;{const rw=medOf(topF,'h1h2');K.topHraw=rw!=null&&CAL.mic?rw-CAL.mic.h1h2:rw;}K.topCpp=medOf(topF,'cpp');
    if(ex.messa){const fs=got[0]?got[0].fs:[];if(fs.length>40){const dbs=fs.map(f=>f.db),cs=fs.map(f=>1200*Math.log2(f.f0/midiToHz(root)));K.dyn=Math.max(...dbs)-Math.min(...dbs);K.pd=Math.abs(slope(dbs,cs));}}}
  return K;}
// 같은 레슨 안의 편한 아래 키들과 비교해 무엇이 변했는지
function lvIssues(K,B,ex){const I=[];const hasQ=!!K.st;
  if(K.breaks>=Math.max(1,Math.ceil(K.notes.length*0.25)))I.push('break');
  if(K.topC!=null&&K.topC<-30)I.push('flat');else if(K.topC!=null&&K.topC>35)I.push('sharp');
  if(hasQ){if(K.topH!=null&&K.topH<-3)I.push('push');if(K.topCpp!=null&&K.topCpp<0.55)I.push('thin');
    if(B){// 모음 보정은 음높이에 따라 출렁일 수 있어, 보정값과 원래 값의 변화가 같은 방향일 때만 판정
      const dC=B.topH!=null&&K.topH!=null?K.topH-B.topH:null,dR=B.topHraw!=null&&K.topHraw!=null?K.topHraw-B.topHraw:null;
      if(dC!=null&&dC<=-4&&K.topH<3&&(dR==null||dR<=-3))I.push('push');
      if(B.rise!=null&&K.rise!=null&&K.rise-B.rise>=3)I.push('loud');
      if(dC!=null&&dC>=6&&(dR==null||dR>=4))I.push('thin');
      if(B.topRing!=null&&K.topRing!=null&&K.topRing-B.topRing<=-3.5)I.push('ring');}
    if(K.rise!=null&&K.rise>=4)I.push('loud');
    if(ex.messa&&K.dyn!=null){if(K.dyn<6)I.push('flatDyn');if(K.pd!=null&&K.pd>4)I.push('pitchDyn');}}
  return [...new Set(I)];}
const LV_SEV={break:15,push:15,thin:12,loud:10,ring:10,flat:8,sharp:6,flatDyn:5,pitchDyn:6};
// 파사지오는 레슨의 핵심이라 같은 문제도 더 무겁게
function lvScore(K,I,zone){const w=zone==='pass'?1.5:1;return Math.max(0,Math.min(100,Math.round(K.pitchSc-w*I.reduce((s,k)=>s+(LV_SEV[k]||5),0))));}
function lvBaseline(res,z){const ok=res.filter(r=>r.zone==='below'&&r.score>=60).slice(0,3);if(!ok.length)return null;
  const m=k=>{const v=ok.map(r=>r.K[k]).filter(v=>v!=null);return v.length?median(v):null;};return{topH:m('topH'),topHraw:m('topHraw'),topRing:m('topRing'),rise:m('rise')};}

/* ---------- 선생님 말 ---------- */
const LV_LABEL={break:'소리 끊김',push:'목으로 밀어 올림',loud:'크게 질러 올라감',thin:'얇아짐·뒤집힘',ring:'울림 자리 잃음',flat:'꼭대기 음 모자람',sharp:'꼭대기 음 뜸',flatDyn:'크기 변화 부족',pitchDyn:'크기 따라 음정 흔들림'};
const LV_SAY={
 push:{below:'소리를 밀고 있어요. 힘을 빼고 아래 음과 같은 크기로 다시 해 볼게요.',pass:'여기가 파사지오예요. 소리를 크게 밀어 올리고 있어요. 이 구간은 더 크게가 아니라 덮어서 지나갑니다. "아"를 "어·오" 쪽으로 조금만 좁히고, 아래 음들과 같은 숨, 같은 공간으로 다시.',above:'고음을 목으로 지르고 있어요. 입 안 뒤쪽을 하품하듯 올리고, 소리는 더 둥글게, 숨은 끊지 말고 다시.'},
 loud:{below:'꼭대기 음만 커져요. 다섯 음을 같은 크기로, 옆으로 잇는다고 생각하세요.',pass:'올라가면서 소리가 점점 커져요. 파사지오에서는 크기를 키우지 말고 모음을 좁혀 덮으세요. 아래 음과 같은 크기로 다시.',above:'고음을 크게 질러서 잡고 있어요. 작게 해도 괜찮아요. 둥글게, 위에서 내려 앉히듯 다시.'},
 thin:{below:'소리가 얇아지고 바람이 섞여요. 성대를 끝까지 붙여 또렷하게.',pass:'파사지오에서 소리가 가성처럼 뒤집혔어요. 힘을 빼는 건 좋지만 소리의 심지는 유지해야 해요. "이"처럼 또렷한 모음을 생각하며 같은 소리로 다시.',above:'고음에서 소리의 심지가 빠졌어요. 숨을 더 쓰는 게 아니라, 성대가 붙은 채로 가볍게.'},
 ring:{below:'울림이 빠졌어요. 입을 옆으로 벌리지 말고 세로로, 아래 음에서 느낀 앞쪽 울림 그대로.',pass:'파사지오에서 울림 자리를 잃었어요. 소리가 벌어진 거예요. 아래 음에서 만든 그 자리에 그대로 두고, 입 안 공간을 높게 유지하며 다시.',above:'고음에서 울림이 빠졌어요. 소리를 위로 던지지 말고, 아래 음의 앞쪽 울림을 그대로 들고 올라가세요.'},
 flat:{below:'꼭대기 음이 조금 모자라요. 뛰기 전에 위 음을 먼저 생각하세요.',pass:'파사지오에서 꼭대기 음이 모자라요. 아래에서 밀어 올리지 말고, 위에서 내려 앉히듯.',above:'고음이 모자라요. 턱을 들지 말고, 숨의 흐름을 끝까지 유지하세요.'},
 sharp:{below:'꼭대기 음이 떠요. 밀지 말고 음의 중심에.',pass:'파사지오에서 음이 떠요. 힘으로 잡고 있다는 뜻이에요. 힘을 빼고 중심에.',above:'고음이 떠요. 밀어 올리지 말고 가볍게.'},
 break:{below:'소리가 끊겼어요. 숨을 끝까지 흐르게, 다섯 음을 한 줄로.',pass:'파사지오에서 소리가 끊기거나 걸렸어요. 소리 바뀌는 곳이에요. 숨의 흐름을 멈추지 말고, 모음을 좁혀서 같은 소리로 넘어가세요.',above:'고음에서 소리가 끊겼어요. 무리하지 말고 가볍게.'},
 flatDyn:{below:'크기 변화가 거의 없어요. 여리게 시작해서 가운데서 키우고, 다시 줄이세요.',pass:'크기 변화가 거의 없어요. 파사지오에서도 여리게 시작할 수 있어야 해요.',above:'크기 변화가 거의 없어요.'},
 pitchDyn:{below:'소리가 커지면서 음정이 따라 움직여요. 크기가 바뀌어도 음은 그대로.',pass:'소리가 커질 때 음정이 흔들려요. 크기는 숨으로, 음정은 그대로.',above:'크기 따라 음정이 흔들려요.'}};
const LV_GOOD={below:['좋아요. 반음 올릴게요.','좋습니다. 같은 소리로 하나 더.','좋아요, 그 느낌 그대로.'],pass:['좋아요! 파사지오를 같은 소리로 지나갔어요.','아주 좋아요. 덮인 소리가 자연스러워요.','좋습니다. 밀지 않고 넘어갔어요.'],above:['좋아요, 고음이 둥글어요.','좋습니다. 가볍게 잘 올라갔어요.']};
const LV_PRIO=['push','break','thin','loud','ring','flat','sharp','pitchDyn','flatDyn'];
function lvComment(I,zone,score,k){if(!I.length)return LV_GOOD[zone][k%LV_GOOD[zone].length];const top=LV_PRIO.find(x=>I.includes(x));return LV_SAY[top][zone];}

/* ---------- 선생님 음성 (기기 내장 음성) ---------- */
function lvSay(text,force){if(!$('lvVoice').checked||!window.speechSynthesis||(!LZ.running&&!force))return Promise.resolve();return new Promise(res=>{try{speechSynthesis.cancel();
  const u=new SpeechSynthesisUtterance(text.replace(/["“”]/g,''));u.lang='ko-KR';u.rate=1.0;u.pitch=1.0;const ko=ttsVoice();if(ko)u.voice=ko;LZ.utt=u;
  let done=false,started=false;const fin=()=>{if(!done){done=true;res();}};u.onstart=()=>{started=true;};u.onend=fin;u.onerror=fin;
  setTimeout(()=>speechSynthesis.speak(u),60);setTimeout(()=>{if(!started)fin();},2500);setTimeout(fin,Math.min(12000,1200+text.length*80));}catch(e){res();}});}
/* 안내 목소리: 말은 자연스러운 보통 목소리로 (노래 시범만 성악 톤) */
function ttsVoices(){try{return speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang));}catch(e){return[];}}
function ttsRank(v){const n=v.name;return (/Natural|Neural|Online/i.test(n)?0:/Google/i.test(n)?1:2)*10+(/SunHi|Yuna|Heami|Google|여성|female/i.test(n)?0:/InJoon|Hyunsu|남성|male/i.test(n)?2:1);}
function ttsVoice(){const L=ttsVoices();if(!L.length)return null;const want=load('bc_tts_voice',null),w=want&&L.find(v=>v.name===want);return w||L.slice().sort((a,b)=>ttsRank(a)-ttsRank(b))[0];}
function fillTts(){const sel=$('lvTts');if(!sel)return;const L=ttsVoices().sort((a,b)=>ttsRank(a)-ttsRank(b)),cur=ttsVoice();
  sel.innerHTML=L.length?L.map(v=>`<option value="${escH(v.name)}">${escH(v.name.replace(/^Microsoft\s*/,'').replace(/\s*-\s*Korean.*$/,''))}${ttsRank(v)<10?' · 자연스러움':''}</option>`).join(''):'<option value="">이 브라우저에 한국어 목소리가 없어요</option>';if(cur)sel.value=cur.name;}
function ttsPreview(){try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance('좋아요. 같은 크기로, 숨을 흘려보내면서 다시 해 볼게요.');u.lang='ko-KR';u.rate=1.0;u.pitch=1.0;const v=ttsVoice();if(v)u.voice=v;speechSynthesis.speak(u);}catch(e){}}
if(window.speechSynthesis){fillTts();speechSynthesis.onvoiceschanged=fillTts;}
function lvUnlockSpeech(){try{if($('lvVoice').checked&&window.speechSynthesis){const u=new SpeechSynthesisUtterance(' ');u.volume=0;speechSynthesis.speak(u);}}catch(e){}}

/* ---------- 화면 ---------- */
function lvRenderMap(){const rec=lvRecommended(),P=lvProg(),z=lvZone();$('fachRow').hidden=!isTenor();if(isTenor())$('lvFach').value=load('bc_fach','lirico');
  $('lvList').innerHTML=levelsFor().map(L=>{const done=lvLevelDone(L),n=L.ex.filter(e=>lvExPassed(e.id)).length;
    return `<button class="lv-item${LZ.cur===L?' on':''}${done?' done':''}" data-lv="${L.n}"><span class="lv-n">${done?'<svg class="i"><use href="#i-check"/></svg>':L.n}</span><span class="lv-t"><b>${L.name}</b><span class="lv-dots">${L.ex.map(e=>`<i class="${lvExPassed(e.id)?'ok':''}"></i>`).join('')}<em>${n}/${L.ex.length}</em>${L===rec&&!done?'<span class="tag good">추천</span>':''}</span></span></button>`;}).join('');
  $('lvList').querySelectorAll('[data-lv]').forEach(b=>b.onclick=()=>{if(LZ.running)return;lvPick(LEVELS[+b.dataset.lv-1]);});
  $('lvPass').innerHTML=`${VOICES[$('voice').value].name}의 파사지오(소리 바뀌는 구간): <b>${noteName(z.p1)} – ${noteName(z.p2)}</b> 부근${!VOICES[$('voice').value].female&&RG.siren&&RG.siren.trans!=null?' (음역 측정 결과로 맞춤)':' (보통값 · 진단 → 내 음역에서 사이렌으로 내 값을 잴 수 있어요)'}`;}
function lvPick(L,exId,keep){LZ.cur=L;const ex=L.ex.find(e=>e.id===exId)||L.ex.find(e=>!lvExPassed(e.id))||L.ex[0];
  $('lvTitle').textContent=`레벨 ${L.n} · ${L.name}`;
  $('lvDesc').innerHTML=`<div><span class="k">배우는 것</span>${L.learn}</div><div><span class="k">선생님이 듣는 것</span>${L.listen}</div><div><span class="k">통과 기준</span>평균 75점 이상, 파사지오 구간도 75점 이상이고 문제가 들린 키가 1/3 이하</div>`;
  $('lvExTabs').innerHTML=L.ex.map(e=>{const p=lvProg()[e.id];return `<button class="lv-tab${e===ex?' on':''}" data-ex="${e.id}">${lvExPassed(e.id)?'<svg class="i"><use href="#i-check"/></svg>':''}${e.name}${p&&p.best!=null?`<small>${p.best}점</small>`:''}</button>`;}).join('');
  $('lvExTabs').querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{if(!LZ.running)lvPick(L,b.dataset.ex);});
  if(!keep)lvSetEx(ex);lvRenderMap();store('bc_lv_cur',ex.id);}
function lvSetEx(ex){LZ.ex=ex;LZ.keys=lvKeys(ex);LZ.res=[];const z=lvZone();
  $('lvTip').innerHTML=`<b>방법</b> ${ex.tip}`;$('lvSum').hidden=true;$('lvFeed').innerHTML='';
  $('lvNow').innerHTML=`<span class="hint">${noteName(LZ.keys[0])}에서 시작해 ${noteName(LZ.keys[LZ.keys.length-1]+Math.max(...ex.notes))}까지 반음씩 · ${LZ.keys.length}키</span>`;lvLadder();}
function lvLadder(curRoot){const z=lvZone(),mx=Math.max(...LZ.ex.notes);
  $('lvLadder').innerHTML=LZ.keys.map(k=>{const r=[...LZ.res].reverse().find(x=>x.root===k),zone=lvZoneOf(k+mx,z);
    const cls=r?(r.score>=80?'good':r.score>=60?'warn':'bad'):'';return `<div class="lv-key ${cls}${zone==='pass'?' zp':''}${k===curRoot?' cur':''}" title="꼭대기 ${noteName(k+mx)}"><b>${noteName(k)}</b><small>${r?r.score:zone==='pass'?'파사지오':''}</small></div>`;}).join('');
  const c=$('lvLadder').querySelector('.cur');if(c)c.scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});}
function lvAddFeed(r,text,retry){const el=document.createElement('div');el.className='lv-msg '+(r?(r.score>=80?'good':r.score>=60?'warn':'bad'):'');
  el.innerHTML=`<div class="lv-mh"><b>${r?noteName(r.root):''}</b>${r?`<span class="hint">꼭대기 ${noteName(r.top)} · ${r.zone==='pass'?'파사지오':r.zone==='above'?'고음':'편한 음역'}</span><span class="lv-ms">${r.score}</span>`:''}</div>
    <div>${text}</div>${r&&r.I.length?`<div style="margin-top:4px">${r.I.map(k=>`<span class="tag ${['push','break','thin'].includes(k)?'bad':'warn'}">${LV_LABEL[k]}</span>`).join('')}${retry?'<span class="tag">다시 한 번</span>':''}</div>`:''}`;
  $('lvFeed').prepend(el);}

/* ---------- 레슨 진행 ---------- */
async function lvRun(){if(LZ.running||!runLock('발성 레슨'))return;try{await lvRunInner();}finally{runFree('발성 레슨');cancelAnimationFrame(LZ.raf);LZ.running=false;$('lvStart').disabled=false;$('lvStop').disabled=true;$('lvLive').textContent='';}}
async function lvRunInner(){if(!await ensureMic())return;await ctxReady();const ex=LZ.ex,z=lvZone(),mx=Math.max(...ex.notes),tempo=+$('lvTempo').value;
  LZ.running=true;LZ.res=[];$('lvStart').disabled=true;$('lvStop').disabled=false;$('lvSum').hidden=true;$('lvFeed').innerHTML='';
  let fails=0,i=0,stopAt=null;const tries={};
  await lvSay(`${ex.name}. ${ex.tip}`);
  const live=()=>{if(!LZ.running)return;const f=S.live[S.live.length-1];if(f&&f.voiced&&LZ.curNote!=null){let c=1200*Math.log2(f.f0/midiToHz(LZ.curNote));while(c>600)c-=1200;while(c<-600)c+=1200;
      $('lvLive').textContent=`${noteName(LZ.curNote)} ${c>=0?'+':''}${c.toFixed(0)}c`;$('lvLive').className='lv-live '+(Math.abs(c)<=25?'good':Math.abs(c)<=50?'warn':'bad');}else{$('lvLive').textContent='';}
    LZ.raf=requestAnimationFrame(live);};live();
  while(i<LZ.keys.length&&LZ.running){const root=LZ.keys[i],zone=lvZoneOf(root+mx,z);lvLadder(root);
    const c=ensureCtx(),beat=ex.beat*tempo,n=ex.notes.length,cnt=Math.min(Math.max(beat,0.45),0.7),t=c.currentTime+0.15;
    ex.notes.forEach((iv,j)=>pianoNote(c,root+iv,t+j*beat,Math.min(beat*0.95,1.5)));
    const cin=t+n*beat+0.35;clickSound(c,cin,true);clickSound(c,cin+cnt,false);const sing=cin+2*cnt;
    const off=ctxOffset(c),singP=sing+off,endP=singP+n*beat+0.35;
    const vw=ex.vow?ex.vow.map(v=>VOWEL_KO[v]).join('-'):ex.vowel==='m'?'음—':ex.vowel==='r'?'브르르':VOWEL_KO[ex.vowel];
    $('lvNow').innerHTML=`<b>${noteName(root)}</b> <span class="hint">피아노를 들으세요${zone==='pass'?' · <span class="tag warn">파사지오</span>':''}</span>`;
    const tm=setTimeout(()=>{if(LZ.running)$('lvNow').innerHTML=`<b>${noteName(root)}</b> 지금 부르세요 — "${vw}"${zone==='pass'?' <span class="tag warn">덮어서, 같은 소리로</span>'+(AGG[ex.vowel]?` <span class="hint">${AGG[ex.vowel]}</span>`:''):''}`;},Math.max(0,(sing-c.currentTime)*1000));
    const noteT=ex.notes.map((iv,j)=>[singP+j*beat,root+iv]);const nt=setInterval(()=>{const now=performance.now()/1000;const q=noteT.filter(x=>x[0]<=now).pop();LZ.curNote=q?q[1]:null;},40);
    const fr=await captureUntil(endP);clearTimeout(tm);clearInterval(nt);LZ.curNote=null;if(!LZ.running)break;
    const K=lvEvalKey(fr,root,ex,singP,beat),B=lvBaseline(LZ.res,z),I=lvIssues(K,B,ex),score=lvScore(K,I,zone);
    const r={root,top:root+mx,zone,K,I,score,retry:!!tries[root]};
    if(typeof vmAdd==='function')vmAdd(root+mx,score,K.topRing!=null?K.topRing:null,I,'lesson');
    // 선생님처럼: 문제가 들리면 같은 키를 한 번 더
    const serious=I.some(k=>['push','break','thin','loud','ring','flat'].includes(k));
    const retry=serious&&!tries[root]&&(zone!=='below'||score<65);
    if(retry){tries[root]=1;LZ.res.push(r);lvAddFeed(r,lvComment(I,zone,score,i),true);lvLadder(root);await lvSay(lvComment(I,zone,score,i));await sleep(250);continue;}
    LZ.res.push(r);const msg=lvComment(I,zone,score,i);lvAddFeed(r,msg,false);lvLadder(root);
    if(score<55){fails++;}else fails=0;
    if(fails>=2){stopAt=root;break;}
    i++;if(i<LZ.keys.length)await lvSay(msg);}
  const stopped=!LZ.running&&stopAt==null&&i<LZ.keys.length;cancelAnimationFrame(LZ.raf);$('lvLive').textContent='';LZ.running=false;$('lvStart').disabled=false;$('lvStop').disabled=true;
  if(LZ.res.length)lvSummary(stopAt,stopped);else $('lvNow').innerHTML='<span class="hint">멈췄습니다.</span>';}
function lvSummary(stopAt,stopped){const ex=LZ.ex,z=lvZone();
  // 다시 부른 키는 나중 결과로
  const last={};LZ.res.forEach(r=>last[r.root]=r);const R=Object.values(last).sort((a,b)=>a.root-b.root);
  const avg=Math.round(mean(R.map(r=>r.score))),zr=R.filter(r=>r.zone==='pass'),zavg=zr.length?Math.round(mean(zr.map(r=>r.score))):null;
  const clean=R.filter(r=>r.score>=75&&!r.I.length),best=clean.length?Math.max(...clean.map(r=>r.top)):null;
  const zbad=zr.filter(r=>r.I.length).length;
  // 통과: 평균 75 이상 + 파사지오 구간도 75 이상이고 문제 들린 키가 1/3 이하 ("같은 소리로 지나갔다")
  const passed=avg>=75&&(zavg==null||(zavg>=75&&zbad<=zr.length/3))&&!stopAt&&!stopped&&R.length>=LZ.keys.length;
  const cnt={};R.forEach(r=>r.I.forEach(k=>cnt[k]=(cnt[k]||0)+1));const top=LV_PRIO.filter(k=>cnt[k]).sort((a,b)=>cnt[b]-cnt[a])[0];
  const whereZ=top?(()=>{const zs=R.filter(r=>r.I.includes(top)).map(r=>r.zone);return zs.filter(x=>x==='pass').length>=zs.length/2?'pass':zs.includes('above')?'above':'below';})():null;
  if(stopped){}else{const P=lvProg(),p=P[ex.id]||{};P[ex.id]={best:Math.max(p.best||0,avg),passed:p.passed||passed,top:best!=null?Math.max(p.top||0,best):p.top,date:dayKey()};store('bc_lv',P);}
  let h=`<div class="lv-sumh"><div><div class="sg-big"><b style="color:${avg>=80?'var(--green)':avg>=60?'var(--gold)':'var(--rose)'}">${avg}</b><span>점</span></div>${passed?'<span class="tag good">통과</span>':'<span class="tag warn">한 번 더</span>'}</div>
    <div class="lv-sst"><div><span class="k">파사지오 구간</span><b>${zavg!=null?zavg+'점':'–'}</b></div><div><span class="k">같은 소리로 낸 가장 높은 음</span><b>${best!=null?noteName(best):'–'}</b></div></div></div>`;
  if(stopped)h+=`<p><b>중간에 멈췄어요.</b> 끝까지 하지 않아 통과·기록·코스 체크는 하지 않았어요.</p>`;
  if(stopAt!=null)h+=`<p><b>${noteName(stopAt)}에서 멈췄어요.</b> 두 키 연속으로 소리가 무너져서, 선생님이라면 여기서 더 올리지 않습니다. 오늘은 이 아래에서 같은 소리를 만드는 데 집중하세요.</p>`;
  if(top)h+=`<p><b>가장 먼저 고칠 것 — ${LV_LABEL[top]}</b> (${R.filter(r=>r.I.includes(top)).map(r=>noteName(r.root)).join('·')})<br>${LV_SAY[top][whereZ]}</p>`;
  else h+=`<p><b>전 구간을 같은 소리로 불렀어요.</b> ${passed?'다음 연습으로 넘어가세요.':'점수를 조금만 더 올리면 통과입니다.'}</p>`;
  const L=LZ.cur,nextEx=L.ex.find(e=>!lvExPassed(e.id));
  h+=`<p class="hint" style="margin:8px 0 0">${passed?(nextEx?`다음: ${nextEx.name}`:lvLevelDone(L)&&L.n<levelsFor().length?`레벨 ${L.n} 완료! 레벨 ${L.n+1}로 넘어갈 수 있어요.`:'모든 연습을 통과했어요.'):'같은 연습을 한 번 더 하거나, 빠르기를 "느리게"로 바꿔 보세요.'}</p>`;
  $('lvSum').innerHTML=h;$('lvSum').hidden=false;
  S.lastRoutine={레슨:`레벨 ${L.n} · ${ex.name}`,성부:VOICES[$('voice').value].name,파사지오:`${noteName(z.p1)}–${noteName(z.p2)}`,평균:avg,파사지오점수:zavg,같은소리최고음:best!=null?noteName(best):null,멈춘키:stopAt!=null?noteName(stopAt):null,
    키별:R.map(r=>({시작음:noteName(r.root),꼭대기:noteName(r.top),구간:r.zone,점수:r.score,문제:r.I.map(k=>LV_LABEL[k]),'꼭대기H1-H2':r.K.topH!=null?+r.K.topH.toFixed(1):null,꼭대기울림:r.K.topRing!=null?+r.K.topRing.toFixed(1):null,음량상승:r.K.rise!=null?+r.K.rise.toFixed(1):null}))};
  store('bc_routine_last',S.lastRoutine);
  if(!stopped){const hist=load('bc_hist',[]);hist.unshift({t:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),v:VOICES[$('voice').value].name,vw:'레슨',n:`Lv${L.n} ${ex.name}`.slice(0,18),sc:avg,dur:R.length,c:null,vr:null,ring:null,h:null,top:top?LV_LABEL[top]:'—'});store('bc_hist',hist.slice(0,200));
  window.markLesson&&markLesson('routine',{ex:ex.id,passed,score:avg});}
  if(!stopped)lvSay(`${avg}점. ${top?LV_LABEL[top]+'부터 고쳐 봐요.':passed?'통과입니다.':''}`,true);
  lvPick(L,ex.id,true);LZ.res=R;lvLadder();}
function ttsRowSync(){const r=$('lvTtsRow');if(!r)return;r.hidden=!$('lvVoice').checked;$('lvTtsLbl').hidden=ttsVoices().length<2;}
$('lvVoice').addEventListener('change',ttsRowSync);ttsRowSync();if(window.speechSynthesis)speechSynthesis.addEventListener('voiceschanged',ttsRowSync);
$('lvTts').onchange=()=>{store('bc_tts_voice',$('lvTts').value);ttsPreview();};$('lvTtsTry').onclick=ttsPreview;
$('lvStart').onclick=()=>{lvUnlockSpeech();lvRun();};$('lvStop').onclick=()=>{LZ.running=false;S.abort=true;try{speechSynthesis.cancel();}catch(e){}};
$('lvVoice').checked=load('bc_lv_voice',true);$('lvVoice').onchange=()=>store('bc_lv_voice',$('lvVoice').checked);
// 파사지오에서 좋은 소리와 미는 소리 비교 (합성)
$('lvDemoGood').onclick=()=>{const c=ensureCtx(),o=curOpt(),z=lvZone();buildTone(c,{midi:z.p2,vowel:'o',voice:o.voice,kind:'good',dur:2.6},c.currentTime+0.05,S.master);toast(`${noteName(z.p2)} · 덮인 좋은 소리 (합성)`,'good');};
$('lvDemoBad').onclick=()=>{const c=ensureCtx(),o=curOpt(),z=lvZone();buildTone(c,{midi:z.p2,vowel:'a',voice:o.voice,kind:'pressed',dur:2.6},c.currentTime+0.05,S.master);toast(`${noteName(z.p2)} · 목으로 밀어 올린 소리 (합성)`,'warn');};
$('voice').addEventListener('change',()=>{if(LZ.running||!LZ.ex)return;if(LZ.cur&&LZ.cur.only&&LZ.cur.only!==$('voice').value){lvPick(lvRecommended());return;}lvSetEx(LZ.ex);lvRenderMap();});
$('lvFach').innerHTML=Object.entries(TENOR_FACH).map(([k,f])=>`<option value="${k}">${f.name}</option>`).join('');
$('lvFach').onchange=()=>{store('bc_fach',$('lvFach').value);const f=tenorFach();toast(`${f.name}: 파사지오 ${noteName(f.p[0])}–${noteName(f.p[1])}, 연습 고음 ${noteName(f.top)}까지`,'good',4000);if(!LZ.running&&LZ.ex){lvSetEx(LZ.ex);lvRenderMap();}};
function lvInit(){const id=load('bc_lv_cur');const L=LEVELS.find(L=>L.ex.some(e=>e.id===id))||lvRecommended();lvPick(L,id);}
