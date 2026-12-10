/* bc-final: analysis2.js — 새로 더한 코드 (W3 분석·판정, 12-09)
   1) 성구 추정: 가슴·믹스·가성(팔세토) — H1−H2, 배음 기울기, HNR. 믿기 어려우면 '판정 쉼'
   2) 내 전환 음 자동 감지 — 음계·사이렌에서 배음 모양이 갑자기 바뀌는 음 (고정표 parts.js PASSAGGIO는 기본값으로 남김)
   3) 소프라노 F1 맞추기 안내 (500 Hz 이상)
   4) 알토 전환 지도 (가슴 · 섞는 구간 · 중성구 · 두성)
   5) 베이스 E2 아래 낮은 음 분석 (저음 이득 보정 + 긴 창 + 배음 간격 음높이)
   6) 긴 프레이즈 크기 곡선과 pp~ff 단계
   초보자(bc_mode 'easy')에게는 비유 한 줄, 전문가('pro')에게는 수치. 기존 기능은 건드리지 않고 덧붙인다. */
"use strict";
(function(){
const app=$('app');if(!app||typeof S==='undefined')return;
/* bc-final H15 (적용안 H 5): 여성 고음 문턱은 parts.js hiTh(모음 F1×0.75, E4 아래로는 안 내림) 하나로 — 예전 500 Hz 고정 */
const HI0=vw=>window.hiTh?hiTh(vw||($('vowel')&&$('vowel').value)||'a'):500;
const ls={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
const esc=t=>String(t==null?'':t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
const nk=m=>(typeof noteKo==='function'?noteKo(Math.round(m)):noteName(m));
const isPro=()=>ls.get('bc_mode',null)==='pro';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const med=a=>a.length?median(a):null;
const voice=()=>PartCfg.voice();
const isFem=v=>!!(VOICES[v||voice()]||{}).female;
const A2=window.A2={};
const set=(id,html,show)=>{const e=$(id);if(!e)return;if(show===false){if(!e.hidden)e.hidden=true;return;}if(e.hidden)e.hidden=false;if(e.__h!==html){e.__h=html;e.innerHTML=html;}};

/* =========================================================
   공통: 휴대폰 마이크 저음 이득 보정 (2차 고역 통과, 꺾이는 점 90 Hz로 가정) — 낮은 배음을 깎인 만큼 되돌린다
   ========================================================= */
const LOWFC=90;
function lowCorr(f){if(!f||f>=400)return 0;const r=Math.pow(f/LOWFC,4);return Math.min(12,-10*Math.log10(r/(1+r)));}
A2.lowCorr=lowCorr;
function hxCorr(f){return f.hx.map((v,i)=>v+lowCorr((i+1)*f.f0));}

/* =========================================================
   1) 성구 추정 (가슴 / 믹스 / 가성)
   ========================================================= */
/* 배음 기울기: 아래 네 배음(3 kHz 아래)의 세기(dB)를 옥타브(log2 h)에 맞춘 직선의 기울기 — dB/옥타브.
   네 개로 묶어야 음높이에 따라 배음 개수가 달라져도 같은 소리가 같은 값으로 나온다 */
function tiltOf(hx,f0){const K=[];for(let h=1;h<=Math.min(4,hx.length);h++){if(h*f0>3000)break;K.push(h);}if(K.length<3)return null;
  const mx=Math.max(...K.map(h=>hx[h-1]));return slope(K.map(h=>Math.log2(h)),K.map(h=>Math.max(hx[h-1],mx-50)));}
/* 한 프레임 → 점수(음수: 가슴 쪽, 양수: 가성 쪽) */
function regFrame(f){if(!f||!f.voiced||!f.f0||!f.hx||f.hx.length<3)return null;const hx=hxCorr(f);
  const h12=clamp(hx[0]-hx[1],-10,30),tilt=tiltOf(hx,f.f0);if(tilt==null)return null;const tl=clamp(tilt,-40,0);
  const a=clamp((h12-7)/5,-2,2),b=clamp((-tl-11)/4,-2,2),c=f.hnr!=null&&f.hnr<12?clamp((12-f.hnr)/8,0,1.5):0;
  return{sc:0.35*a+0.55*b+0.1*c,h12,tilt:tl,hnr:f.hnr};}
A2.regFrame=regFrame;
const REG={chest:{name:'가슴 소리',easy:'말하듯 묵직하게 울리는 소리'},mix:{name:'믹스(섞은 소리)',easy:'가슴과 머리를 반씩 섞은 소리'},fals:{name:'가성(팔세토)',easy:'피리처럼 가볍게 뜬 소리'}};
function regKind(sc){return sc<-0.35?'chest':sc>0.55?'fals':'mix';}
/* 최근 frames에서 성구 추정. 돌려줌 {k|null, why(쉼 이유), sc, h12, tilt, hnr, f0} */
function regOf(fr,opt){opt=opt||{};const v=fr.filter(f=>f.voiced&&f.f0);if(v.length<(opt.min||5))return{k:null,why:'소리가 짧아요'};
  const f0=med(v.map(f=>f.f0));
  /* bc-final E6: 내 목소리 맞춤(trust.js)에서 성구 판정을 숨겼으면 */
  const tr=window.BCTrust&&BCTrust.adj?BCTrust.adj('reg'):{d:0,hide:false};if(tr.hide)return{k:null,f0,why:'내 목소리 맞춤으로 성구 판정을 숨겼어요',hidden:true};
  /* bc-final E6 (P09·P12·P20): 여성 고음(500 Hz↑)은 '판정 쉼' 대신 두성 구역 + F1 맞추기(추정). 가슴 소리 끌어올림(배음이 아래로 덜 꺾임)은 참고로 짚는다.
     성구 칸(k)은 비워 두어 다른 화면(반주 연습실 타일)은 예전처럼 둔다 */
  if(isFem()&&f0>HI0()){const f1=f1Of(fr),R=v.map(regFrame).filter(Boolean),sc=R.length>=3?med(R.map(r=>r.sc)):null;
    return{k:null,zone:'head',f0,f1,push:sc!=null&&sc<-0.6&&(!f1||f1.st==='below')&&med(R.map(r=>r.h12))<0,why:'두성 구역 — F1 맞추기로 봐요'};}
  if(f0>1000)return{k:null,f0,why:'너무 높아 배음이 모자라요'};
  /* bc-final E6 (P60·P64·P66): G2 아래 저음은 저음 이득 보정(hxCorr)으로 '참고' 판정 — 기본음이 아예 안 잡히면(보정해도 둘째 배음보다 25 dB↓) 쉼 */
  if(f0<55)return{k:null,f0,why:'아주 낮은 음은 마이크가 기본음을 약하게 받아 성구를 가르지 않아요'};
  const lowRef=f0<100;
  const R=v.map(regFrame).filter(Boolean);if(R.length<(opt.min||5))return{k:null,f0,why:'배음이 잘 안 잡혀요'};
  /* 기본음이 거의 안 잡혀도(보정 뒤 H1−H2 −10 dB↓) G2 아래에서 가성은 소리 나기 어렵다 → 배음 기울기로 본 '참고' 판정은 낸다(weak 표시) */
  const weakH1=lowRef&&med(R.map(r=>r.h12))<=-10;
  const sc=med(R.map(r=>r.sc)),sd=std(R.map(r=>r.sc));
  if(!opt.noRel&&window.BC&&BC.reliab){const rl=BC.reliab(fr,{minDur:opt.minDur||0.3});if(rl.lv==='낮음')return{k:null,f0,why:rl.why};if(rl.tone===false)return{k:null,f0,why:'주변 소음이 있어 성구 판정을 쉬어요 — 조용한 곳, 한 뼘'};}
  if(sd>0.8)return{k:null,f0,why:'소리 모양이 흔들려요'};
  return{k:regKind(sc-0.25*tr.d),sc,h12:med(R.map(r=>r.h12)),tilt:med(R.map(r=>r.tilt)),hnr:med(R.map(r=>r.hnr).filter(x=>x!=null)),f0,ref:lowRef,weakH1,corr:lowRef?lowCorr(f0):0};}
A2.regOf=regOf;
/* bc-final E6: 판정을 쉴 때 '왜'에 붙이는 '어떻게 하면 판정되는지' 한 줄 */
const HOWS=[[/짧/,'한 음을 2초 넘게 이어 불러요'],[/소음/,'조용한 곳에서, 휴대폰을 입에서 한 뼘(20 cm)'],[/찌그러/,'휴대폰을 입에서 30 cm(두 뼘) 떨어뜨려요'],[/작/,'조금 더 크게 — 휴대폰을 입에서 한 뼘'],
  [/흔들/,'한 모음("아")으로 고르게 이어요'],[/끊/,'숨을 이어 한 덩어리로 불러요'],[/기본음|저음|낮은 음/,'휴대폰 아래쪽 마이크 구멍을 입 높이에, 한 뼘 거리로 · 외부 마이크면 더 정확'],
  [/배음/,'"아"로 또렷하게, 마이크 구멍을 입 쪽으로'],[/높아|모자라/,'이 높이는 F1 맞추기·음정만 봐요'],[/숨겼/,'나 › 판정 믿음도 점검에서 되돌릴 수 있어요']];
function restHow(why){const h=HOWS.find(([re])=>re.test(why||''));return h?h[1]:'';}
A2.restHow=restHow;
/* 성구 한 줄: 쉬운 말 / 수치. 테너·남성 고음에서는 하이 B·C 안내를 붙인다 */
function regLine(r,ctx){if(!r)return'';const pro=isPro();
  if(r.zone==='head'){const f=(r.live&&f1Stable())||r.f1,T=f?(f.stable?f1Say(f,window.BCHighPress?BCHighPress.live():null):null):null,T0=f&&!f.stable?F1T[f.st]:null; /* bc-final F2: 실시간이면 F1 칸·실시간 판정과 같은 안정된 추정을 쓴다 */
    return`<b>${r.push?'가슴 소리를 끌어올린 듯해요 (참고)':'두성 구역 (추정)'}</b><small>${r.push?'고음에선 무겁게 끌지 말고 입을 세로로 — ':''}${T?esc(T[1])+(pro?` · F1 약 ${hzR(f)} Hz · H1−H2 ${f.h12.toFixed(1)} dB`:''):T0?esc(T0[0])+(pro?` · F1 약 ${Math.round(f.F1)} Hz · H1−H2 ${f.h12.toFixed(1)} dB`:''):'F1 맞추기로 봐요'}</small>`;}
  if(!r.k){const how=restHow(r.why);return`<b>성구 판정 쉼</b><small>${esc(r.why)}${how?` → <b>${esc(how)}</b>`:''}</small>`;}
  const N=REG[r.k],m=hzToMidi(r.f0),male=!isFem(),hi=male&&m>=nm2m('A4')-0.5;
  let tip='';
  if(hi&&r.k==='fals')tip='가성이에요. 무대 고음은 믹스로 — 소리를 조금 더 모아요';
  else if(hi&&r.k==='chest')tip='가슴 소리로 끌어올리는 중 — 힘이 들면 멈춰요';
  else if(hi&&r.k==='mix')tip='믹스예요. 이 느낌을 기억해요';
  if(ctx==='alto'){const z=altoZone(m);if(z&&z.k==='head'&&r.k==='chest')tip='두성 구역인데 가슴 소리예요 — 무겁게 끌어올리지 않아요';}
  const num=`H1−H2 ${r.h12.toFixed(1)} dB · 기울기 ${r.tilt.toFixed(0)} dB/옥타브${r.hnr!=null?` · HNR ${r.hnr.toFixed(0)} dB`:''}`;
  const ref=r.ref?` (참고 · 저음 보정 +${r.corr.toFixed(0)} dB${r.weakH1?' · 기본음 약함':''})`:'';
  const EVK={chest:'배음이 고르게 이어져요',mix:'배음이 중간쯤 줄어요',fals:'기본음만 크고 배음이 빨리 줄어요'}; /* bc-final E6: 초보자에게도 근거 한 줄 */
  return`<b>${N.name}${pro?' 추정':''}${ref}</b><small>${pro?num+(tip?' · '+esc(tip):''):esc(tip||N.easy)+' · 근거: '+EVK[r.k]}</small>`;}

/* =========================================================
   3) 소프라노 F1 맞추기 (여성, 기본음 500 Hz 이상)
   ========================================================= */
function f1Of(fr){if(!isFem())return null;const v=fr.filter(f=>f.voiced&&f.f0&&f.hx&&f.hx.length>=2);if(v.length<4)return null;
  const f0=med(v.map(f=>f.f0));if(f0<HI0())return null;const h12=med(v.map(f=>clamp(f.hx[0]-f.hx[1],-20,40)));
  const vw=($('vowel')&&$('vowel').value)||'a',nat=(VOW.f[vw]||VOW.f.a)[0];
  /* bc-final E6: H1 세기 — 기본음이 다른 배음 가운데 가장 센 것보다 얼마나 센지(dB). F1이 기본음에 맞으면 H1이 홀로 커진다 */
  const h1d=med(v.map(f=>f.hx[0]-Math.max(...f.hx.slice(1))));
  let st,F1;
  if(h12>=12||(h12>=9&&h1d>=10)){st='tuned';F1=f0*1.03;}
  else if(h12<-3){st='below';F1=f0*0.8;} /* bc-final E6: 기본음이 둘째 배음보다 3 dB 넘게 약하면 '아직 위'로 두지 않는다(조였거나 F1이 낮음) */
  else if(f0<nat*0.92){st='above';F1=Math.max(nat,f0*1.15);}
  else if(h12>=8){st='near';F1=f0*0.93;}
  else{st='below';F1=f0*(0.75+0.15*clamp(h12/8,0,1));}
  return{st,F1,f0,h12,h1d,vw,nat,est:true};}
A2.f1Of=f1Of;
/* F1 칸에 쓸 짧은 값·풀이(추정): 맞춤이면 '≈f0', 떨어짐이면 'f0 아래', 위면 '모음 F1' */
A2.f1Tile=r=>r?{txt:r.st==='tuned'?`≈${Math.round(r.f0)}`:r.st==='near'?`≈${Math.round(r.F1)}`:r.st==='below'?`<${Math.round(r.f0)}`:`>${Math.round(r.f0)}`,
  note:{tuned:'F1이 음에 맞음 · 추정',near:'F1 거의 맞음 · 추정',below:'F1이 음 아래 · 추정',above:'F1이 음 위 · 추정'}[r.st]}:null;
const F1T={tuned:['입 모양이 음에 딱 맞았어요','소리가 가장 잘 울리는 자리예요'],near:['거의 맞았어요','입을 세로로 조금만 더 열어요'],
  below:['F1이 음 아래로 떨어졌어요 → 입을 더 열어요','입 안 공간이 음보다 작아요. 턱을 세로로 내리고 모음을 "아" 쪽으로'],above:['F1이 아직 음보다 위예요','지금 모음 그대로 괜찮아요. 더 높아지면 입을 열어요']};
function f1Line(r){if(!r)return'';if(r.stable)return f1Line2(r);const T=F1T[r.st];
  return`<b>${T[0]}</b><small>${isPro()?`F1 약 ${Math.round(r.F1)} Hz · 음(f0) ${Math.round(r.f0)} Hz · H1−H2 ${r.h12.toFixed(1)} dB (추정)`:T[1]}</small>`;}

/* =========================================================
   bc-final F2: 판정 모순 없애기 — 한 화면이 같은 근거를 쓰게 한다
   ① A2.gate(): 찌그러짐·작은 소리·소음이면 음색 판정(성대·울림·성구·F1)을 모두 쉰다(우선순위 1~3)
   ② A2.f1Stable(): 여성 고음 F1 추정을 1.2초 평균 + 히스테리시스로 안정시키고, 값이 오가면 범위(755–906 Hz)로, 믿음(0~1)을 함께
   ③ window.BCHighPress: 여성 고음(500 Hz↑, E5 근처부터) 눌림 의심(참고) — 배음 기울기·H1 대비 위 배음 에너지(알파비 대용)·2–4 kHz·H1 세기 + 같은 사람 기준선
   ========================================================= */
const GATE_T={clip:['소리가 찌그러져 판정을 쉬어요','휴대폰을 입에서 30 cm(두 뼘) 떨어뜨려요','찌그러져 판정 쉼'],
  weak:['소리가 작아 판정을 쉬어요','조금 더 크게 — 휴대폰을 입에서 한 뼘','작은 소리 — 판정 쉼'],
  noise:['주변 소음이 커서 판정을 쉬어요','조용한 곳에서, 휴대폰을 입에서 한 뼘 — 음정은 계속 봐요','소음 — 판정 쉼'],
  odd:['배음 값이 이상해 판정을 쉬어요','모음 "아"로 또렷하게, 휴대폰을 입에서 한 뼘','이상한 값 — 판정 쉼']};
function gate(fr){fr=fr||S.live.filter(f=>performance.now()/1000-f.t<1.5);const v=fr.filter(f=>f.voiced);
  const mk=k=>({hold:true,k,title:GATE_T[k][0],how:GATE_T[k][1],short:GATE_T[k][2],lv:'낮음'});
  if(window.BC&&BC.clipped&&BC.clipped(2))return mk('clip');
  if(!v.length)return{hold:false,lv:'보통'};
  /* 작은 소리(engine weak)는 쉼. H1−H2가 범위 밖(odd)인 프레임은 '이상한 값' — 여성 고음은 F1 판정에 배음 목록(hx)을 쓰므로 odd로 쉬지 않는다 */
  const weak=v.filter(f=>f.weak).length,femHi=isFem()&&med(v.map(f=>f.f0||0))>HI0(),odd=femHi?0:v.filter(f=>!f.weak&&f.odd&&f.odd.includes('h1h2')).length;
  if(weak>=v.length*0.6)return mk('weak');if(weak+odd>=v.length*0.6)return mk('odd');
  const rl=window.BC&&BC.reliab?BC.reliab(fr,{minDur:0.3}):null;
  if(rl&&rl.lv==='낮음'&&/소음/.test(rl.why))return{...mk('noise'),snr:rl.snr};
  /* bc-final H15 (적용안 H 3): 소리 − 방 소음 30 dB 아래면 음색 판정(성대·울림·성구·F1)을 쉬고 음정만 — '조용한 곳, 한 뼘' 안내 */
  if(rl&&rl.snr!=null&&rl.tone===false)return{...mk('noise'),snr:rl.snr,soft:true};
  return{hold:false,lv:rl?(rl.lv==='낮음'?'보통':rl.lv):'보통',why:rl?rl.why:'',snr:rl?rl.snr:null};}
A2.gate=gate;
/* F1 규칙(한 프레임·중앙값 공용) — f1Of와 같은 문턱. hy: 지금 상태를 지키는 여유(히스테리시스) */
function f1Rule(h12,h1d,f0,nat,cur){const hy=k=>cur===k?2:0;
  if(h12>=12-hy('tuned')||(h12>=9-hy('tuned')&&h1d>=10-hy('tuned')))return['tuned',f0*1.03];
  if(h12<-3)return['below',f0*0.8];
  if(f0<nat*0.92)return['above',Math.max(nat,f0*1.15)];
  if(h12>=8-hy('near'))return['near',f0*0.93];
  return['below',f0*(0.75+0.15*clamp(h12/8,0,1))];}
const F1S={st:null,m:null,cand:null,candT:0,t:0,c:null,ct:0};
function f1Stable(){const nowP=performance.now(),now=nowP/1000;if(F1S.c!==undefined&&nowP-F1S.ct<100)return F1S.c;F1S.ct=nowP;
  const out=(x)=>(F1S.c=x);if(!isFem())return out(null);
  const v=S.live.filter(f=>now-f.t<1.2&&f.voiced&&f.f0&&f.hx&&f.hx.length>=2);if(v.length<6)return out(null);
  const f0=med(v.map(f=>f.f0));if(f0<HI0())return out(null);const m=hzToMidi(f0);
  if(F1S.m==null||Math.abs(m-F1S.m)>0.8||now-F1S.t>1.5){F1S.st=null;F1S.cand=null;}F1S.m=m;F1S.t=now;
  const vw=($('vowel')&&$('vowel').value)||'a',nat=(VOW.f[vw]||VOW.f.a)[0];
  const h12=med(v.map(f=>clamp(f.hx[0]-f.hx[1],-20,40))),h1d=med(v.map(f=>f.hx[0]-Math.max(...f.hx.slice(1))));
  let [st]=f1Rule(h12,h1d,f0,nat,F1S.st);
  /* 히스테리시스: 새 상태가 0.6초 넘게 이어질 때만 바꾼다(비브라토로 H1이 F1 봉우리를 오가며 뒤집히던 것) */
  if(F1S.st&&st!==F1S.st){if(F1S.cand!==st){F1S.cand=st;F1S.candT=now;}if(now-F1S.candT<0.6)st=F1S.st;else{F1S.st=st;F1S.cand=null;}}else{F1S.st=st;F1S.cand=null;}
  /* 프레임마다 짐작한 F1 → 범위(10~90%) */
  const per=v.map(f=>f1Rule(clamp(f.hx[0]-f.hx[1],-20,40),f.hx[0]-Math.max(...f.hx.slice(1)),f.f0,nat,null)),Fs=per.map(p=>p[1]).sort((a,b)=>a-b);
  const lo=Fs[Math.floor(Fs.length*0.1)],hi=Fs[Math.min(Fs.length-1,Math.floor(Fs.length*0.9))],F1=f1Rule(h12,h1d,f0,nat,st)[1];
  const agree=per.filter(p=>p[0]===st).length/per.length;
  const edge=st==='tuned'?h12-12:st==='near'?Math.min(h12-8,12-h12):st==='below'?8-h12:6,margin=clamp(Math.abs(edge)/6,0,1);
  const G=gate(),rel=G.hold?0:G.lv==='높음'?1:0.7,conf=+(rel*(0.6*agree+0.4*margin)).toFixed(2);
  return out({st,F1,lo,hi,range:(hi-lo)/F1>0.08,f0,h12,h1d,vw,nat,est:true,stable:true,conf,strong:conf>=0.65,agree,gate:G});}
A2.f1Stable=f1Stable;
/* 믿음 막대(0~1) — 화면 글 옆 작은 막대 */
const confBar=c=>c==null?'':`<span class="f2-cbw">믿음<span class="f2-cb" role="img" aria-label="믿음 ${Math.round(c*100)}%" title="믿음 ${Math.round(c*100)}%"><i style="width:${Math.round(clamp(c,0,1)*100)}%"></i></span></span>`;
A2.confBar=confBar;
const r10=v=>Math.round(v/10)*10,hzR=r=>r.range?`${r10(r.lo)}–${r10(r.hi)}`:`${r10(r.F1)}`; /* 10 Hz 단위 — 화면 여러 곳이 0.1초 차이로 905·910처럼 달라 보이지 않게 */
A2.f1Hz=hzR;
/* F1 판정 글 — 근거가 강할 때만 단정, 약하면 '아마 …(추정)'. 눌림 의심이 있으면 '맞았어요'를 내지 않는다 */
function f1Say(r,hp){if(!r)return null;const S2=r.strong&&(!hp||hp.st==='clear'),P=hp&&hp.st==='suspect';
  const T={tuned:S2?['good','공명이 맞았어요 (추정)','입 모양이 음에 맞았어요 — 이대로']:['good','아마 공명이 맞은 듯해요 (추정)',hp&&hp.st!=='clear'?'눌림은 고음에서 다 못 가려요 — 목이 편한지 확인':'근거가 약해요 — 막대가 길수록 믿을 만해요'],
    near:r.strong?['warn','거의 맞았어요 (추정)','입을 세로로 조금만 더 열어요']:['warn','아마 거의 맞은 듯해요 (추정)','입을 세로로 조금 더 열어 볼까요'],
    below:r.strong?['warn','입을 더 열어요 (추정)','F1이 음보다 낮아 소리가 얇아져요 — 턱을 세로로']:['warn','아마 F1이 음 아래예요 (추정)','입을 세로로 조금 더 열어 볼까요'],
    above:S2?['good','좋아요 — F1이 아직 위 (추정)','더 높아지면 입을 열어요']:['good','아마 F1이 아직 위예요 (추정)','더 높아지면 입을 열어요']}[r.st];
  if(!T)return null;if(P&&T[0]==='good')return['warn','공명 판정 보류 — 눌림 의심 (참고)','눌린 소리는 공명이 맞아도 좋다고 하지 않아요'];
  /* bc-final H15 (적용안 H 5·A5): 고음 보류 구간에서 눌림이 '흔적 없음(clear)'으로 확인되지 않았으면 '좋음' 등급으로 칭찬하지 않는다 —
     눌리거나 숨이 섞여도 H1이 커져 '공명 맞음'처럼 보인다(10.1121/1.3518766). 실제 녹음 학습 몫에서 눌린 고음이 '아마 공명이 맞은 듯해요'(좋음)로 나왔다 */
  if(T[0]==='good'&&!(hp&&hp.st==='clear'))return['warn',T[1].replace(' (추정)',' (추정 · 단정 안 함)'),hp&&hp.st==='unsure'?'고음 눌림은 다 못 가려요 — 목이 편한지 스스로 확인':T[2]];
  return T;}
A2.f1Say=f1Say;
function f1Line2(r){const hp=window.BCHighPress?BCHighPress.live():null,T=f1Say(r,hp);if(!T)return'';
  return`<b>${esc(T[1])}</b> ${confBar(r.conf)}<small>${isPro()?`F1 약 ${hzR(r)} Hz${r.range?'(오가요)':''} · 음(f0) ${Math.round(r.f0)} Hz · H1−H2 ${r.h12.toFixed(1)} dB · 믿음 ${Math.round(r.conf*100)}% (추정)`:esc(T[2])}</small>`;}

/* ---------- 여성 고음 눌림 의심(참고) — window.BCHighPress ---------- */
/* 특징: h1d = H1 − 가장 센 다른 배음, up = H1 대비 위 배음(2배음~4.5 kHz) 에너지 합(알파비 대용 — 1 kHz 아래에 H1뿐이라 engine 알파비가 범위 밖으로 빠지기 쉬움),
   ring = 2–4 kHz − 0–2 kHz, tilt = 배음 기울기(dB/옥타브), h12 = H1−H2. 모음 i·e는 둘째·셋째 배음이 F2에 걸려 원래 밝으므로 문턱을 옮긴다 */
const HP_T={open:{h1d:0,up:-6,ring:-8,tilt:-4,wH12:22,wUp:-20,wTilt:-20},front:{h1d:-12,up:4,ring:0,tilt:-2,wH12:10,wUp:-2,wTilt:-8},rel:{h1d:8,up:6},need:3,minBase:3};
function hpFeat(fr){const v=fr.filter(f=>f.voiced&&f.f0&&f.hx&&f.hx.length>=2);if(v.length<5)return null;const f0=med(v.map(f=>f.f0));
  const up=med(v.map(f=>10*Math.log10(f.hx.slice(1).reduce((a,x)=>a+Math.pow(10,(x-f.hx[0])/10),0)+1e-9))),R=v.map(regFrame).filter(Boolean);
  return{f0,n:v.length,h12:med(v.map(f=>f.hx[0]-f.hx[1])),h1d:med(v.map(f=>f.hx[0]-Math.max(...f.hx.slice(1)))),up,ring:med(v.map(f=>f.ring).filter(x=>x!=null)),tilt:R.length>=3?med(R.map(r=>r.tilt)):null};}
const vcls=vw=>/^[ie]/.test(vw||'a')?'front':'open';
const HPK='bc_hipress_base_v1';
/* bc-final H15: 여성 고음 기준선도 개인 기준선 한 곳(engine.js BCBase, 기기별)에 둔다. 예전 bc_hipress_base_v1에 있던 값은 처음 한 번 읽어 온다 */
const hpSt=()=>{const K=window.BCBase?BCBase.kv('hp'):null;return{get:()=>{let B=K?K.get('v',null):null;if(!B){B=ls.get(HPK,{});}return B||{};},set:B=>{if(K)K.set('v',B);else ls.set(HPK,B);}};};
function hpBase(vc){const B=hpSt().get(),b=(B[voice()]||{})[vc];return b&&b.n>=HP_T.minBase?b:null;}
function hpLearn(x,vc){const B=hpSt().get(),bv=B[voice()]||(B[voice()]={}),o=bv[vc]||{n:0,h1d:x.h1d,up:x.up},w=Math.min(o.n,8);
  bv[vc]={n:o.n+1,h1d:+((o.h1d*w+x.h1d)/(w+1)).toFixed(1),up:+((o.up*w+x.up)/(w+1)).toFixed(1)};hpSt().set(B);}
function hpJudge(fr,opt){opt=opt||{};const x=hpFeat(fr);if(!x)return null;const vw=opt.vowel||($('vowel')&&$('vowel').value)||'a',vc=vcls(vw),T=HP_T[vc];
  if(!(opt.fem!=null?opt.fem:isFem())||x.f0<HI0(vw))return{st:null,why:'여성 고음(모음 F1×0.75 위)만 봐요',x};
  const sg=[],wk=[],rl=[],sh=[];
  if(x.h1d<T.h1d){sg.push(`H1이 다른 배음보다 약함(${x.h1d.toFixed(1)} dB)`);sh.push(`H1 ${x.h1d.toFixed(0)}`);}
  if(x.up>T.up){sg.push(`위 배음 에너지 큼(${x.up.toFixed(1)} dB)`);sh.push(`위 배음 +${x.up.toFixed(0)}`.replace('+-','−'));}
  if(x.ring!=null&&x.ring>T.ring){sg.push(`2–4 kHz 강함(${x.ring.toFixed(1)} dB)`);sh.push(`2–4k ${x.ring.toFixed(0)}`);}
  if(x.tilt!=null&&x.tilt>T.tilt){sg.push(`배음 기울기 평평(${x.tilt.toFixed(0)} dB/옥타브)`);sh.push(`기울기 ${x.tilt.toFixed(0)}`);}
  if(x.h12<T.wH12)wk.push('H1−H2 작음');if(x.up>T.wUp)wk.push('위 배음 조금 큼');if(x.tilt!=null&&x.tilt>T.wTilt)wk.push('기울기 조금 평평');
  const b=opt.base!==undefined?opt.base:hpBase(vc);
  if(b){if(x.h1d<b.h1d-HP_T.rel.h1d){rl.push(`내 기준보다 H1 ${(b.h1d-x.h1d).toFixed(0)} dB 약함`);sh.push(`기준선 H1 −${(b.h1d-x.h1d).toFixed(0)}`);}if(x.up>b.up+HP_T.rel.up){rl.push(`내 기준보다 위 배음 ${(x.up-b.up).toFixed(0)} dB 큼`);sh.push(`기준선 위 배음 +${(x.up-b.up).toFixed(0)}`);}}
  /* 의심: 절대 흔적 3개, 또는 절대 2 + 내 기준선 1, 또는 절대 1 + 기준선 2. 기준선만으로는 의심하지 않는다(F1이 음 아래로 떨어져도 H1이 약해져 기준선 흔적이 생김 → '보류') */
  /* D6(1200 Hz) 위는 배음이 2~3개뿐이고 음높이가 한 옥타브 잘못 잡히기도 해(앱 합성 E5 눌린 소리가 1327 Hz로 잡힘) '흔적 없음'을 내지 않는다 */
  const s=sg.length,r=rl.length,st=s>=HP_T.need||(s>=2&&r>=1)||(s>=1&&r>=2)?'suspect':s===0&&r===0&&wk.length===0&&x.f0<=1200?'clear':'unsure';
  return{st,signs:sg,weak:wk,rel:rl,short:sh,x,vc,base:b,score:s+r};}
const HPS={st:null,cand:null,candT:0,t:0,c:null,ct:0,learnT:0};
function hpLive(){const nowP=performance.now(),now=nowP/1000;if(HPS.c!==undefined&&nowP-HPS.ct<100)return HPS.c;HPS.ct=nowP;
  const fr=S.live.filter(f=>now-f.t<1.2),j=hpJudge(fr);if(!j||!j.st){HPS.st=null;return HPS.c=j;}
  if(now-HPS.t>1.5)HPS.st=null;HPS.t=now;let st=j.st;
  /* 히스테리시스: 의심으로 가거나 의심에서 빠질 때 0.6초 넘게 이어져야 */
  if(HPS.st&&st!==HPS.st){if(HPS.cand!==st){HPS.cand=st;HPS.candT=now;}if(now-HPS.candT<0.6)st=HPS.st;else{HPS.st=st;HPS.cand=null;}}else{HPS.st=st;HPS.cand=null;}
  /* 같은 사람 기준선: 의심 아닌 1초 묶음을 천천히 모은다(찌그러짐·소음 때는 안 모음) */
  if(st!=='suspect'&&now-HPS.learnT>1&&!gate().hold){HPS.learnT=now;hpLearn(j.x,j.vc);}
  return HPS.c={...j,st};}
window.BCHighPress={T:HP_T,feat:hpFeat,judge:hpJudge,live:hpLive,base:vc=>hpBase(vc||'open'),
  setBase(fr,vw){const x=hpFeat(fr);if(!x)return null;const B=hpSt().get(),bv=B[voice()]||(B[voice()]={});bv[vcls(vw)]={n:HP_T.minBase,h1d:+x.h1d.toFixed(1),up:+x.up.toFixed(1)};hpSt().set(B);return bv[vcls(vw)];},
  clearBase(){const B=hpSt().get();delete B[voice()];hpSt().set(B);}};
function hpLine(j){if(!j||!j.st)return'';const pro=isPro();
  if(j.st==='suspect')return`<b>눌림 의심 (참고)</b><small>${pro?esc([...j.signs,...j.rel].join(' · ')):'높은 배음이 거칠고 기본음이 약해요 — 목으로 밀지 말고 힘을 빼요'}</small>`;
  if(j.st==='unsure')return`<b>눌림 판정 보류 (참고)</b><small>${pro?esc([...j.signs,...j.weak,...j.rel].join(' · ')||'근거가 엇갈려요'):'고음 눌림은 아직 확실히 못 가려요 — 목이 편한지 스스로 확인'}</small>`;
  return`<b>눌림 흔적 없음 (참고)</b><small>${pro?`H1 세기 ${j.x.h1d.toFixed(1)} dB · 위 배음 ${j.x.up.toFixed(1)} dB${j.base?' · 내 기준선과 비슷':''}`:'기본음이 또렷하고 높은 배음이 거칠지 않아요'}</small>`;}
A2.hpLine=hpLine;

/* =========================================================
   4) 알토 전환 지도: 가슴 · 섞는 구간 · 중성구 · 두성 (세부 성부·내 전환 음 반영)
   ========================================================= */
function altoOn(){const v=voice(),s=PartCfg.sub(v);return v==='alto'||v==='mezzo'||(s&&s.k==='contralto');}
function altoZones(){const P=PartCfg.pass(),R=PartCfg.range();if(!P.length)return[];const p1=P[0],head=P[1]?P[1].lo:p1.hi+6;
  return[{k:'chest',name:'가슴',lo:R.lo,hi:p1.lo-1},{k:'blend',name:'섞는 구간',lo:p1.lo,hi:p1.hi},{k:'mid',name:'중성구',lo:p1.hi+1,hi:head-1},{k:'head',name:'두성',lo:head,hi:R.hi}].filter(z=>z.hi>=z.lo);}
function altoZone(m){const r=Math.round(m),Z=altoZones();return Z.find(z=>r>=z.lo&&r<=z.hi)||(Z.length?(r<Z[0].lo?Z[0]:Z[Z.length-1]):null);}
A2.altoZones=altoZones;A2.altoZone=altoZone;
const ZT={chest:'편하게 말하듯 — 가슴이 울려요',blend:'다리를 건너는 곳 — 가슴 소리를 가볍게 덜어 내요',mid:'입 안을 둥글게, 소리를 앞으로',head:'머리 쪽으로 가볍게 — 가슴 소리를 끌고 오지 않아요'};
function altoMap(m){const Z=altoZones();if(!Z.length)return'';const lo=Z[0].lo,hi=Z[Z.length-1].hi+1,W=x=>((x-lo)/(hi-lo)*100).toFixed(1);
  const z=m!=null?altoZone(m):null,pro=isPro();
  const seg=Z.map(q=>`<span class="a2-z a2-${q.k}${z&&z.k===q.k?' on':''}" style="width:${W(q.hi+1)-W(q.lo)}%"><b>${q.name}</b>${pro?`<small>${noteName(q.lo)}–${noteName(q.hi)}</small>`:''}</span>`).join('');
  const mk=m!=null?`<i class="a2-mk" style="left:${clamp(+W(m+0.5),0,100)}%" aria-hidden="true"></i>`:'';
  const say=z?`지금 ${nk(m)} — <b>${z.name}</b> · ${ZT[z.k]}`:'소리를 내면 지금 어느 구간인지 짚어 줘요';
  return`<p class="a2-h">전환 지도 <small>(가슴 · 섞는 구간 · 중성구 · 두성)</small></p><div class="a2-zbar" role="img" aria-label="음역 구간 지도">${seg}${mk}</div><p class="a2-say">${say}</p>`;}

/* =========================================================
   5) 낮은 음(E2 아래) 분석: 긴 창(16384점 ≈ 0.34초) + 저음 이득 보정 + 배음 간격(배음 합) 음높이
   ========================================================= */
const LB={stream:null,an:null,src:null,N:16384,res:[],last:0};
function lbEnsure(){if(!S.stream)return false;if(LB.stream===S.stream&&LB.an)return true;
  try{if(LB.src)LB.src.disconnect();}catch(e){}
  try{const c=ensureCtx();LB.src=c.createMediaStreamSource(S.stream);LB.an=c.createAnalyser();LB.an.fftSize=LB.N;LB.an.smoothingTimeConstant=0;LB.src.connect(LB.an);
    LB.stream=S.stream;LB.sr=c.sampleRate;LB.buf=new Float32Array(LB.N);LB.re=new Float64Array(LB.N);LB.im=new Float64Array(LB.N);LB.mag=new Float32Array(LB.N/2);
    LB.win=new Float64Array(LB.N);for(let i=0;i<LB.N;i++)LB.win[i]=0.5-0.5*Math.cos(2*Math.PI*i/(LB.N-1));LB.res=[];return true;}catch(e){LB.an=null;return false;}}
function lbFrame(){const N=LB.N,x=LB.buf;LB.an.getFloatTimeDomainData(x);let e=0;for(let i=0;i<N;i++)e+=x[i]*x[i];const db=10*Math.log10(e/N+1e-18);
  const floor=S.A&&S.A.floorNow?S.A.floorNow():-58;if(db<floor)return{db,quiet:true};
  const re=LB.re,im=LB.im;for(let i=0;i<N;i++){re[i]=x[i]*LB.win[i];im[i]=0;}fft(re,im);
  const bh=LB.sr/N,H=N/2,mag=LB.mag;for(let k=0;k<H;k++)mag[k]=20*Math.log10(Math.hypot(re[k],im[k])+1e-12);
  const pkv=(f,c)=>{const b=Math.round(f/bh),w=Math.max(1,Math.round(f*0.03/bh));let v=-300,at=b;for(let k=Math.max(1,b-w);k<=Math.min(H-2,b+w);k++)if(mag[k]>v){v=mag[k];at=k;}return c?{v:v+lowCorr(at*bh),at}:{v,at};};
  /* 잡음 바닥: 50~2000 Hz 스펙트럼의 중앙값 */
  const tmp=[];for(let k=Math.ceil(50/bh);k<2000/bh;k+=3)tmp.push(mag[k]);const nf=median(tmp);
  let best=-1,bf=0;for(let s=0;s<=36*16;s++){const f=40*Math.pow(2,s/(12*16));if(f>300)break;let sc=0;
    for(let h=1;h<=10;h++){const fh=h*f;if(fh>2000)break;sc+=Math.pow(0.88,h-1)*Math.max(0,pkv(fh,true).v-nf-6);}
    if(sc>best){best=sc;bf=f;}}
  if(best<=0)return{db,quiet:true};
  /* 정밀하게: 가장 센 배음의 봉우리 자리(포물선 보간)를 배음 번호로 나눈다 */
  let hb=1,hv=-300;for(let h=1;h<=8;h++){if(h*bf>2000)break;const p=pkv(h*bf,false);if(p.v>hv){hv=p.v;hb=h;}}
  const p=pkv(hb*bf,false),a=mag[p.at-1],b=mag[p.at],c=mag[p.at+1],d=(a-2*b+c)?0.5*(a-c)/(a-2*b+c):0,f0=(p.at+d)*bh/hb;
  const h1=pkv(f0,false).v;return{db,f0,h1weak:hv-h1,snr:hv-nf,hb};}
A2.lbTick=()=>lbTick();
function lbTick(){if(!lbEnsure())return null;const now=performance.now()/1000;const r=lbFrame();r.t=now;LB.res.push(r);while(LB.res.length&&now-LB.res[0].t>2.2)LB.res.shift();return r;}
/* 최근 2초 요약: 음·cent·안정도·신뢰도와 이유 */
function lbSummary(){const now=performance.now()/1000,R=LB.res.filter(r=>r.f0&&now-r.t<2);if(R.length<3)return null;
  const f0=med(R.map(r=>r.f0)),ok=R.filter(r=>Math.abs(1200*Math.log2(r.f0/f0))<300);
  const c=ok.map(r=>1200*Math.log2(r.f0/f0)),sd=c.length>2?std(c):null,mid=hzToMidi(f0),cents=(mid-Math.round(mid))*100;
  const why=[];let lv=2,plv=null;
  /* bc-final E6 (P66·P71): 기본음이 약해도 배음 간격으로 잰 음높이는 정확하다(가짜 마이크 C2·D2 ±4 cent). 배음이 또렷하고(잡음보다 25 dB↑) 안정되면 음높이 신뢰도는 깎지 않고 알림만 */
  const weak=med(ok.map(r=>r.h1weak)),snr0=med(ok.map(r=>r.snr)),clear=snr0!=null&&snr0>=25&&ok.length>=R.length*0.85&&(sd==null||sd<=15);
  if(weak!=null&&weak>8){why.push(`기본음이 배음보다 ${weak.toFixed(0)} dB 약하게 잡혀요(휴대폰 마이크의 저음 한계) — 배음 간격으로 음높이를 계산했어요`);lv=Math.min(lv,1);if(clear)plv=2;}
  const eng=S.live.filter(f=>now-(f.t+(S.tOff||0))<2);const ev=eng.filter(f=>f.voiced&&f.f0);
  if(eng.length&&ev.length/eng.length<0.5){why.push('앱 기본 측정은 이 음을 자주 놓쳐요 — 긴 창(0.34초)으로 다시 쟀어요');lv=Math.min(lv,1);}
  else if(ev.length){const ef=med(ev.map(f=>f.f0));if(Math.abs(1200*Math.log2(ef/f0)-1200)<150)why.push('기본 측정이 한 옥타브 위로 잡았어요 — 이 칸이 맞아요');}
  const snr=med(ok.map(r=>r.snr));if(snr!=null&&snr<15){why.push('주변 소음에 비해 소리가 작아요');lv=0;}
  if(ok.length<R.length*0.7){why.push('음높이가 자주 튀어요');lv=Math.min(lv,1);}
  if(sd!=null&&sd>40){why.push('소리가 흔들려 안정도가 낮게 나와요');}
  /* lv·cls: 저음 참고 판정(teacher.js lowRef)이 쓰는 값이라 그대로(기본음 약하면 보통). plv: 음높이만의 신뢰도(배음 간격 음높이는 기본음이 약해도 정확) */
  const pl=plv!=null&&lv===1?2:lv;
  return{f0,mid,cents,sd,lv:['낮음','보통','높음'][lv],cls:['low','mid','high'][lv],plv:['낮음','보통','높음'][pl],pcls:['low','mid','high'][pl],why,n:R.length};}
A2.lbSummary=lbSummary;
function lowLine(L){if(!L)return'';const pro=isPro(),st=L.sd==null?'–':L.sd<=12?'안정':L.sd<=25?'조금 흔들림':'흔들림';
  const easy=L.sd!=null&&L.sd<=12?'바닥에 닻을 내린 듯 고르게 버텨요':'음이 출렁여요 — 숨을 고르게 받쳐요';
  return`<p class="a2-h">낮은 음 분석 <small>(긴 창 · 저음 보정)</small></p>
    <p class="a2-big"><b>${nk(L.mid)}</b> <small>${L.cents>0?'+':''}${L.cents.toFixed(0)} cent${pro?` · ${L.f0.toFixed(1)} Hz`:''}</small></p>
    <p class="a2-say">${pro?`안정도 ±${L.sd!=null?L.sd.toFixed(0):'–'} cent (${st})`:esc(easy)}</p>
    <p class="bc-rel ${L.pcls}">음높이 신뢰도 ${L.plv}${L.why.length?' · '+esc(L.why[0]):' · 또렷하게 잡혔어요'}</p>${L.why.length>1?`<ul class="a2-why">${L.why.slice(1).map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}
    ${L.lv!=='높음'?`<p class="bc-small e6-how">${L.plv==='높음'?'성구·울림은 참고 판정이에요. ':''}더 정확하게: ${esc(restHow(L.why.join(' '))||'한 음을 2초 넘게 고르게')}</p>`:''}`;}

/* =========================================================
   6) 긴 프레이즈: 크기(dB) 곡선 + pp~ff 단계
   ========================================================= */
const DYN=['pp','p','mp','mf','f','ff'],DYNK={pp:'아주 여리게',p:'여리게',mp:'조금 여리게',mf:'조금 세게',f:'세게',ff:'아주 세게'};
const PH={cur:null,lastT:0,last:null,best:null};
function phFeed(){const L=S.live;for(let i=0;i<L.length;i++){const f=L[i];if(f.t<=PH.lastT)continue;PH.lastT=f.t;
    if(f.voiced&&f.f0){if(!PH.cur)PH.cur={t0:f.t,fr:[],lastV:f.t};const r=regFrame(f);PH.cur.fr.push({t:f.t,db:f.db,m:hzToMidi(f.f0),sc:r?r.sc:null,h:f.h1h2,rg:f.ring});PH.cur.lastV=f.t;
      if(f.t-PH.cur.t0>40)phEnd();}
    else if(PH.cur&&f.t-PH.cur.lastV>0.6)phEnd();}}
function phEnd(){const c=PH.cur;PH.cur=null;if(!c||c.lastV-c.t0<3||c.fr.length<60)return;const r=phAnalyze(c);if(!r)return;PH.last=r;if(!PH.best||r.dur>=PH.best.dur*0.8)PH.best=r;phRender();}
function phAnalyze(c){const fr=c.fr,db=fr.map(f=>f.db),sm=db.map((_,i)=>{const a=db.slice(Math.max(0,i-5),i+6);return a.reduce((p,q)=>p+q,0)/a.length;});
  const srt=[...sm].sort((a,b)=>a-b),p5=srt[Math.floor(srt.length*0.05)],p95=srt[Math.floor(srt.length*0.95)];
  /* 내 소리 범위(같은 거리에서 부른 기록)를 기준으로 6단계로 나눈다. 범위가 좁으면 18 dB로 넓혀 본다 */
  const ref=ls.get('bc_dynref',null);let lo=p5,hi=p95;
  if(ref){lo=Math.min(p5,ref.lo+(p5-ref.lo)*0.3);hi=Math.max(p95,ref.hi+(p95-ref.hi)*0.3);}
  if(hi-lo<18){const m=(hi+lo)/2;lo=m-9;hi=m+9;}ls.set('bc_dynref',{lo:+lo.toFixed(1),hi:+hi.toFixed(1)});
  const lvOf=v=>clamp(Math.floor((v-lo)/(hi-lo)*6),0,5),lv=sm.map(lvOf),share=DYN.map((_,k)=>lv.filter(x=>x===k).length/lv.length);
  const t0=fr[0].t,dur=fr[fr.length-1].t-t0,n=sm.length,third=k=>mean(sm.slice(Math.floor(n*k/3),Math.floor(n*(k+1)/3)));
  const a=third(0),b=third(1),e=third(2),span=p95-p5;
  /* 커지기·작아지기 횟수(4 dB 넘게, 0.8초 넘게) */
  let ups=0,downs=0,ext=sm[0],dir=0,et=fr[0].t;for(let i=1;i<n;i++){const v=sm[i];
    if(dir>=0){if(v>ext){ext=v;et=fr[i].t;}else if(ext-v>=4){if(dir>0)ups++;dir=-1;ext=v;et=fr[i].t;}}
    else{if(v<ext){ext=v;et=fr[i].t;}else if(v-ext>=4){downs++;dir=1;ext=v;et=fr[i].t;}}
    if(dir===0&&v-sm[0]>=4){dir=1;}}
  if(dir>0)ups++;else if(dir<0)downs++;
  const last1=fr.filter(f=>f.t>fr[fr.length-1].t-1).length,endDrop=last1>10&&n>last1*2?mean(sm.slice(n-last1))-mean(sm.slice(n-2*last1,n-last1)):0;
  let shape='flat';if(span>=5){if(b-Math.max(a,e)>=3)shape='hill';else if(e-a>=4)shape='cresc';else if(a-e>=4)shape='decresc';else if(Math.min(a,e)-b>=3)shape='valley';else shape='wave';}
  const sc=fr.map(f=>f.sc).filter(x=>x!=null),regS=sc.length>20?{chest:sc.filter(x=>x<-0.35).length/sc.length,mix:sc.filter(x=>x>=-0.35&&x<=0.55).length/sc.length,fals:sc.filter(x=>x>0.55).length/sc.length}:null;
  const mn=DYN[Math.min(...lv)],mx=DYN[Math.max(...lv)];
  /* bc-final H15 (적용안 H 4·F-2): 프레이즈 끝 1/3에서 H1−H2가 앞 2/3보다 3 dB 넘게 떨어지고 크기·2–4 kHz도 함께 떨어지면 '숨이 모자라 누르는 중' 흔적.
     끝맺음 디크레셴도와 헷갈리지 않게 H1−H2 하락이 함께일 때만 (10.1016/s0892-1997(98)80051-9) */
  let endPress=null;{const k=Math.floor(n*2/3),md=a=>{const b=a.filter(x=>x!=null).sort((x,y)=>x-y);return b.length>=8?b[b.length>>1]:null;},d=key=>{const a=md(fr.slice(0,k).map(f=>f[key])),z=md(fr.slice(k).map(f=>f[key]));return a!=null&&z!=null?z-a:null;};
    const dh=d('h'),dg=d('rg'),dd=mean(sm.slice(k))-mean(sm.slice(0,k));if(dh!=null)endPress={dh,dg,dd,on:dh<-3&&dd<-1&&dg!=null&&dg<-1};}
  return{t0,dur,sm,ts:fr.map(f=>f.t-t0),lo,hi,lv,share,span,shape,ups,downs,endDrop,mn,mx,regS,endPress,at:Date.now(),m:[Math.min(...fr.map(f=>f.m)),Math.max(...fr.map(f=>f.m))]};}
A2.phAnalyze=phAnalyze;
const SHAPE={flat:'평평한 길처럼 고른 크기',hill:'언덕처럼 커졌다 작아졌어요 (메사 디 보체 모양)',cresc:'계단 오르듯 점점 커졌어요 (크레셴도)',decresc:'점점 작아졌어요 (디크레셴도)',valley:'가운데가 꺼졌어요 — 숨을 고르게',wave:'물결처럼 오르내렸어요'};
function phHTML(r,id){if(!r)return'';const pro=isPro();
  const lines=[`<b>${r.mn===r.mx?r.mn:`${r.mn} → ${r.mx}`}</b> <small>${esc(DYNK[r.mn])}${r.mn===r.mx?'':` ~ ${esc(DYNK[r.mx])}`}</small>`];
  let tip=SHAPE[r.shape];if(r.endDrop<=-5)tip+=' · 끝 1초가 처졌어요 — 끝까지 숨을 받쳐요';
  if(r.endPress&&r.endPress.on)tip+=` · 끝에서 숨이 모자라 누르는 듯해요(참고)${pro?` — 끝 1/3 H1−H2 ${r.endPress.dh.toFixed(1)} dB · 크기 ${r.endPress.dd.toFixed(1)} dB · 울림 ${r.endPress.dg.toFixed(1)} dB`:' — 숨을 미리 나눠 쓰고 끝은 가볍게'}`;
  const num=`${r.dur.toFixed(1)}초 · 크기 폭 ${r.span.toFixed(0)} dB · 커짐 ${r.ups}번 · 작아짐 ${r.downs}번${r.endDrop<=-3?` · 끝 ${r.endDrop.toFixed(0)} dB`:''}`;
  const share=DYN.map((d,k)=>r.share[k]>=0.02?`<span><b>${d}</b> ${Math.round(r.share[k]*100)}%</span>`:'').join('');
  const reg=r.regS?`<p class="bc-small">성구: 가슴 ${Math.round(r.regS.chest*100)}% · 믹스 ${Math.round(r.regS.mix*100)}% · 가성 ${Math.round(r.regS.fals*100)}% (추정)</p>`:'';
  return`<h3 class="a2-ch">긴 프레이즈 — 크기 곡선 <small>pp~ff</small></h3><p class="a2-one">${lines[0]}</p><p class="a2-say">${esc(tip)}</p>
    <canvas id="${id}" class="a2-cv" aria-label="프레이즈 크기 곡선. 가로선은 pp부터 ff까지 단계"></canvas>
    ${pro?`<p class="bc-small">${num} · ${nk(r.m[0])}–${nk(r.m[1])}</p><p class="a2-share">${share}</p>${reg}`:`<p class="bc-small">${r.dur.toFixed(0)}초 동안 부른 한 덩어리예요. 내 소리 범위를 6칸으로 나눠 봤어요.</p>`}`;}
function phDraw(id,r){const cv=$(id);if(!cv||!r)return;const w=cv.clientWidth||300,h=cv.clientHeight||140,dpr=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,w,h);const cs=getComputedStyle(app),col=k=>cs.getPropertyValue(k).trim()||cs.color;
  const L=30,lo=r.lo,hi=r.hi,Y=v=>h-8-clamp((v-lo)/(hi-lo),0,1)*(h-16),X=t=>L+t/Math.max(1,r.dur)*(w-L-4);
  g.font='11px '+(cs.getPropertyValue('--font-body').trim()||'sans-serif');
  for(let k=0;k<=6;k++){const y=Y(lo+(hi-lo)*k/6);g.strokeStyle=col('--line2');g.globalAlpha=0.7;g.lineWidth=1;g.beginPath();g.moveTo(L,y);g.lineTo(w,y);g.stroke();g.globalAlpha=1;
    if(k<6){g.fillStyle=col('--text2');g.fillText(DYN[k],2,Y(lo+(hi-lo)*(k+0.5)/6)+4);}}
  g.strokeStyle=col('--accent-data');g.lineWidth=2.5;g.beginPath();r.sm.forEach((v,i)=>{const x=X(r.ts[i]),y=Y(v);if(!i)g.moveTo(x,y);else g.lineTo(x,y);});g.stroke();}
function phRender(){const r=PH.best||PH.last;if(!r)return;
  const quiet=app.dataset.quiet==='1'&&S.stream;
  [['a2PhHub','a2PhHubC'],['a2PhSing','a2PhSingC']].forEach(([box,cv])=>{const b=$(box);if(!b)return;if(box==='a2PhSing'&&quiet){b.hidden=true;return;}
    b.hidden=false;b.innerHTML=phHTML(r,cv);requestAnimationFrame(()=>phDraw(cv,r));});}
A2.phRender=phRender;A2.PH=PH;

/* =========================================================
   2) 내 전환 음 자동 감지
   ========================================================= */
/* bins: [{m(정수 MIDI), sc, h12, tilt, ring, n, crack}] → 전환 후보 [{lo,hi,at,D}] */
function detect(bins){const B=bins.filter(b=>b.n>=3).sort((a,b)=>a.m-b.m);if(B.length<5||B[B.length-1].m-B[0].m<5)return null;
  const D=[];for(let i=1;i<B.length;i++){const p=B[i-1],q=B[i];if(q.m-p.m>2){D.push(0);continue;}
    const d=1.5*Math.abs(q.sc-p.sc)+Math.abs(q.h12-p.h12)/6+Math.abs(q.tilt-p.tilt)/6+(q.ring!=null&&p.ring!=null?Math.abs(q.ring-p.ring)/8:0)+(q.crack||0)*1.0;D.push(d);}
  const md=median(D.filter(x=>x>0))||0.3,cand=[];
  for(let i=0;i<D.length;i++){const d=D[i];if(d<1.2||d<2*md)continue;if((D[i-1]||0)>d||(D[i+1]||0)>d)continue;cand.push({lo:B[i].m,hi:B[i+1].m,at:B[i+1].m,D:d});}
  cand.sort((a,b)=>b.D-a.D);const out=[];for(const c of cand){if(out.length>=2)break;if(out.every(o=>Math.abs(o.at-c.at)>=3))out.push(c);}
  out.sort((a,b)=>a.at-b.at);return out.length?out:null;}
A2.detect=detect;
function binsOf(fr){const G={};let prev=null;
  for(const f of fr){if(!f.voiced||!f.f0){prev=null;continue;}const m=hzToMidi(f.f0),k=Math.round(m),r=regFrame(f);
    const g=G[k]||(G[k]={m:k,a:[],crack:0});if(r)g.a.push({sc:r.sc,h12:r.h12,tilt:r.tilt,ring:f.ring});
    /* 음 깨짐: 20~60 ms 사이에 0.7반음 넘게 튐 */
    if(prev&&f.t-prev.t<0.07&&Math.abs(m-prev.m)>0.7){const kk=Math.round(Math.max(m,prev.m));(G[kk]||(G[kk]={m:kk,a:[],crack:0})).crack++;}
    prev={t:f.t,m};}
  return Object.values(G).map(g=>({m:g.m,n:g.a.length,crack:Math.min(2,g.crack),sc:med(g.a.map(x=>x.sc)),h12:med(g.a.map(x=>x.h12)),tilt:med(g.a.map(x=>x.tilt)),ring:med(g.a.map(x=>x.ring).filter(x=>x!=null))})).filter(b=>b.n>0);}
A2.binsOf=binsOf;
function confOf(L){const d=Math.max(...L.map(x=>x.D));return d>=2.5?'높음':d>=1.6?'보통':'낮음';}
function saveMine(L,src){const v=voice(),o={ts:Date.now(),pass:L.map(x=>({lo:x.lo,hi:x.hi,at:x.at})),conf:confOf(L),src};ls.set('bc_mypass_'+v,o);document.dispatchEvent(new CustomEvent('bc:part'));return o;}
A2.mine=()=>PartCfg.mine(voice());
A2.isMine=m=>{const M=A2.mine();return!!(M&&M.pass.some(p=>m>=p.lo&&m<=p.hi));};
/* 분석 그래프에 내 전환 음 띠(고정표 띠 위에 다른 색 줄무늬) */
A2.bands=(g,Y,w)=>{const M=A2.mine();if(!M)return;const cs=getComputedStyle(app),c=cs.getPropertyValue('--accent-2').trim()||cs.color;
  g.save();g.fillStyle=c;g.strokeStyle=c;M.pass.forEach(p=>{const y1=Y(p.hi+0.5),y2=Y(p.lo-0.5);g.globalAlpha=0.18;g.fillRect(0,y1,w,y2-y1);g.globalAlpha=0.9;g.setLineDash([5,4]);g.lineWidth=1.5;
    g.beginPath();g.moveTo(0,y1);g.lineTo(w,y1);g.moveTo(0,y2);g.lineTo(w,y2);g.stroke();g.setLineDash([]);g.font='11px sans-serif';g.fillText('내 전환',w-48,y1-3);});g.restore();};
const passTxt=L=>L.map(p=>p.lo===p.hi?nk(p.lo):`${nk(p.lo)}–${nk(p.hi)}`).join(' · ');
/* 사이렌 찾기 */
const PS={on:false,t0:0,fr:[],lastT:0,iv:0};
const SCAN_SEC=12;
async function scanStart(){if(PS.on){scanEnd(true);return;}
  if(!S.stream){$('micBtn').click();toast('마이크를 켠 뒤 다시 눌러 주세요','info',3000);return;}
  Object.assign(PS,{on:true,t0:performance.now()/1000,fr:[],lastT:S.live.length?S.live[S.live.length-1].t:0});
  PS.iv=setInterval(()=>{for(const f of S.live){if(f.t<=PS.lastT)continue;PS.lastT=f.t;PS.fr.push(f);}
    const left=SCAN_SEC-(performance.now()/1000-PS.t0);passUI(left);if(left<=0||!S.stream)scanEnd();},150);passUI(SCAN_SEC);}
function scanEnd(cancel){clearInterval(PS.iv);PS.on=false;if(cancel){passUI();return;}
  const B=binsOf(PS.fr),L=detect(B);A2.lastScan={bins:B,res:L};
  if(!L){PS.msg=B.length<5?'음이 충분히 넓게 안 잡혔어요. 낮은 음에서 높은 음까지 천천히 미끄러져 올라가요':'뚜렷하게 바뀌는 음을 못 찾았어요. 고르게 이어졌다는 뜻이기도 해요';passUI();return;}
  const o=saveMine(L,'사이렌');PS.msg=`찾았어요: ${passTxt(o.pass)} (확실도 ${o.conf})`;passUI();
  try{if(typeof vzDrawKeys==='function')vzDrawKeys();}catch(e){}}
A2.scanStart=scanStart;
/* 발성 연습 결과에서 음마다 모아 두었다가(여러 번 쌓임) 바뀌는 음을 찾는다 */
function accNotes(e,seq,p0){const v=voice(),acc=ls.get('bc_pacc_'+v,{});let add=0;
  seq.forEach(([m,t,d])=>{const a=p0+t+d*0.2,b=p0+t+d*0.92,fr=S.live.filter(f=>f.voiced&&f.f0&&f.t>=a&&f.t<=b&&Math.abs(hzToMidi(f.f0)-m)<0.6);
    const R=fr.map(regFrame).filter(Boolean);if(R.length<4)return;const o=acc[m]||{n:0,sc:0,h12:0,tilt:0,ring:0},w=Math.min(o.n,6),rg=med(fr.map(f=>f.ring).filter(x=>x!=null));
    const mix=(k,val)=>val==null?o[k]:(o[k]*w+val)/(w+1);acc[m]={n:o.n+1,sc:mix('sc',med(R.map(r=>r.sc))),h12:mix('h12',med(R.map(r=>r.h12))),tilt:mix('tilt',med(R.map(r=>r.tilt))),ring:mix('ring',rg)};add++;});
  if(!add)return;ls.set('bc_pacc_'+v,acc);
  const B=Object.entries(acc).map(([m,o])=>({m:+m,n:o.n>=1?3:0,sc:o.sc,h12:o.h12,tilt:o.tilt,ring:o.ring,crack:0}));const L=detect(B);if(!L)return;
  const old=PartCfg.mine(v),same=old&&old.pass.length===L.length&&old.pass.every((p,i)=>p.at===L[i].at);
  if(!same&&(!old||old.src!=='사이렌'||Date.now()-old.ts>7*864e5)){const o=saveMine(L,'연습');toast(`내 전환 음을 찾았어요: ${passTxt(o.pass)} — 분석 화면에서 볼 수 있어요`,'info',4200);}}
A2.accNotes=accNotes;
function passUI(left){const box=$('a2Pass');if(!box)return;const v=voice(),M=PartCfg.mine(v),use=PartCfg.useMine(v),pro=isPro(),fx=passTxt(PartCfg.fixedPass(v));
  const btn=PS.on?`<button type="button" class="bc-tl" id="a2Scan">그만 (${Math.max(0,Math.ceil(left||0))}초)</button>`:`<button type="button" class="bc-tl" id="a2Scan">내 전환 음 찾기 (${SCAN_SEC}초)</button>`;
  box.innerHTML=`<h3 class="a2-ch">내 전환 음 <small>(소리가 바뀌는 음)</small></h3>
    ${PS.on?`<p class="a2-say"><b>"아—"로 가장 낮은 음에서 높은 음까지 천천히 미끄러져 올라가요</b></p>`:''}
    <p class="a2-say">${M?`<b>${passTxt(M.pass)}</b> · ${M.src==='사이렌'?'사이렌으로':'발성 연습에서'} 찾음${pro?` · 확실도 ${M.conf} · ${new Date(M.ts).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})}`:''}`:'아직 없어요 — 사이렌을 하거나 발성 연습을 몇 번 하면 찾아 줘요'}</p>
    <p class="bc-small">기본표(${esc(PartCfg.label(v))}): ${fx||'–'}${M?' · 그래프의 점선 띠가 내 전환 음이에요':''}</p>
    ${PS.msg&&!PS.on?`<p class="bc-small a2-msg">${esc(PS.msg)}</p>`:''}
    <div class="a2-row">${btn}${M?`<label class="bc-chk a2-use"><input type="checkbox" id="a2Use"${use?' checked':''}><span>판정·띠에 내 전환 음 쓰기<small>끄면 기본표로 돌아가요</small></span></label>`:''}</div>`;
  $('a2Scan').onclick=scanStart;const u=$('a2Use');if(u)u.onchange=()=>{PartCfg.setUseMine(v,u.checked);const L=$('bcPassL');if(L)L.textContent=passTxt(PartCfg.pass());try{vzDrawKeys();}catch(e){}passUI();};}
A2.passUI=passUI;

/* =========================================================
   화면 붙이기: 분석 허브 · 발성 연습 · 그냥 부르기
   ========================================================= */
function mount(){
  const tiles=$('bcTiles');if(tiles&&!$('a2Live')){const d=el('div','a2-live');d.id='a2Live';d.setAttribute('aria-live','polite');
    d.innerHTML=`<p class="a2-line" id="a2Reg"></p><p class="a2-line" id="a2F1" hidden></p><p class="a2-line f2-hp" id="a2HP" hidden></p><div class="a2-map" id="a2Map" hidden></div><div class="a2-card" id="a2Low" hidden></div>`;tiles.after(d);}
  const links=document.querySelector('#bc-pro .bc-links');if(links&&!$('a2More')){const d=el('div','a2-more');d.id='a2More';
    d.innerHTML=`<div class="a2-card" id="a2Pass"></div><div class="a2-card a2-ph" id="a2PhHub" hidden></div>`;links.after(d);passUI();}
  const vzNow=$('vzNow');if(vzNow&&!$('a2Vz')){const p=el('p','a2-line a2-vz');p.id='a2Vz';p.hidden=true;p.setAttribute('aria-live','polite');vzNow.after(p);}
  const sp=$('f3SingProb');if(sp&&!$('a2PhSing')){const d=el('div','a2-card a2-ph');d.id='a2PhSing';d.hidden=true;sp.after(d);}}
mount();

let lastV='';
function liveWin(sec){const now=performance.now()/1000-(S.tOff||0);return S.live.filter(f=>now-f.t<sec);}
function hubLive(){const win=liveWin(0.7),on=!!S.stream,vc=win.filter(f=>f.voiced);
  /* bc-final F2: 찌그러짐·작은 소리·소음이면 성구·F1도 쉰다(실시간 판정·수치 칸과 같은 이유) */
  const G=on&&vc.length?gate():null;
  if(G&&G.hold){set('a2Reg',`<b>성구 판정 쉼</b><small>${esc(G.title)} → <b>${esc(G.how)}</b></small>`);
    if(isFem()&&med(vc.map(f=>f.f0))>HI0())set('a2F1',`<b>F1·눌림 판정 쉼</b><small>${esc(G.short)} — 값은 참고로만 보여요</small>`);else set('a2F1','',false);}
  else{const r=on&&vc.length?regOf(win):null;if(r)r.live=1;
  set('a2Reg',on?(r?regLine(r,altoOn()?'alto':''):`<b>성구(가슴·믹스·가성)</b><small>소리를 내면 짐작해 줘요</small>`):`<b>성구(가슴·믹스·가성)</b><small>마이크를 켜면 짐작해 줘요</small>`);
  const f1=on?f1Stable():null,hp=f1&&window.BCHighPress?BCHighPress.live():null;set('a2F1',f1?f1Line(f1):'',!!f1);set('a2HP',hp&&hp.st?hpLine(hp):'',!!(hp&&hp.st));}
  if(G&&G.hold)set('a2HP','',false);if(!on)set('a2HP','',false);
  if(altoOn()){const m=vc.length?hzToMidi(med(vc.map(f=>f.f0))):null;set('a2Map',altoMap(m));}else set('a2Map','',false);
  lowCard();}
function lowCard(){const male=!isFem();if(!male||!S.stream){set('a2Low','',false);return;}
  const now=performance.now()/1000,eng=S.live.filter(f=>now-(f.t+(S.tOff||0))<0.8),ev=eng.filter(f=>f.voiced&&f.f0),ef=ev.length?med(ev.map(f=>f.f0)):null;
  const loud=eng.some(f=>f.db>(S.A&&S.A.floorNow?S.A.floorNow():-58)+6);
  if((ef!=null&&ef<130)||(ef==null&&loud)||(ef!=null&&ef<260&&LB.res.some(r=>r.f0&&r.f0<100)))lbTick();
  const L=lbSummary();if(L&&L.f0<midiToHz(nm2m('G2'))+1)set('a2Low',lowLine(L));else set('a2Low','',false);}
function vzLive(){const p=$('a2Vz');if(!p)return;const ex=typeof VZ!=='undefined'?VZ.ex:'';const want=S.stream&&(ex==='hiC'||isPro()||(altoOn()&&/^alto/.test(ex)));
  if(!want){set('a2Vz','',false);return;}const win=liveWin(0.7),vc=win.filter(f=>f.voiced);if(!vc.length){set('a2Vz','',false);return;}
  const G=gate();if(G.hold){set('a2Vz',`<b>판정 쉼</b><small>${esc(G.title)} → ${esc(G.how)}</small>`);return;} /* bc-final F2 */
  const r=regOf(win),m=hzToMidi(med(vc.map(f=>f.f0)));r.live=1;let h=regLine(r,altoOn()?'alto':'');
  if(altoOn()){const z=altoZone(m);if(z)h=`<b>${esc(z.name)} · ${r.k?REG[r.k].name:'성구 쉼'}</b><small>${esc(ZT[z.k])}</small>`;}
  const f1=f1Stable();if(f1)h=f1Line(f1);set('a2Vz',h);}
/* =========================================================
   bc-final E6: '판정 쉼' 줄이기 — 쉬는 조건을 좁히고(틀린 판정은 안 내게) 쉬면 '왜 + 어떻게'
   - 남성 F3 아래: G2(98 Hz)~F3은 저음 보정으로 판정(눌림은 흔적 3개 이상일 때만 · 참고), G2 아래만 성대·울림을 쉬고 저음 참고 판정을 보인다
   - 여성 500 Hz 위: 성대·울림은 쉬되 F1 맞추기(추정)로 판정을 낸다(xray.js probs)
   - 남성 F3 아래 '바람 새는 소리': 마이크는 기본음을 깎기만 하므로 깎였는데도 H1−H2가 크고 CPP가 낮으면 숨 섞임이 맞다 → 보류를 풀고 '참고'로
   ========================================================= */
{const LH0=window.liveHold;if(typeof LH0==='function'&&!LH0.__e6){const nl=function(f0){const r=LH0(f0);if(!f0)return r;const V=VOICES[voice()]||{};
    if(!V.female&&f0<midiToHz(nm2m('F3'))){if(f0>=midiToHz(nm2m('G2'))-1)return{ring:false,folds:false,soft:true,dark:true,low:true,why:'저음 — 마이크 저음 보정으로 판정했어요(참고)'};
      return{ring:true,folds:true,low:true,why:'G2 아래 아주 낮은 음이라 성대·울림 판정을 쉬어요',how:'휴대폰 아래쪽 마이크 구멍을 입 높이에, 한 뼘 거리로'};}
    if(V.female&&f0>HI0())return{...(r||{}),ring:true,folds:true,hi:true,why:'고음 — 성대·울림 대신 F1 맞추기로 봐요',how:'모음을 세로로 열어 주세요'};
    return r;};nl.__e6=1;window.liveHold=nl;}}
{const VA0=window.voiceAdjust;if(typeof VA0==='function'&&!VA0.__e6){const va=function(F,s,opt){const G=VA0.apply(this,arguments);
    try{const fem=!!(VOICES[(opt&&opt.voice)||voice()]||{}).female;
      if(!fem&&s&&s.f0&&s.f0<midiToHz(nm2m('F3'))&&s.h1h2!=null&&s.cpp!=null&&s.h1h2>10&&s.cpp<(s.f0<140?0.65:0.75)){const i=G.findIndex(f=>f.key==='breathy'&&f.hold);
        if(i>=0)G[i]={...G[i],level:'warn',hold:false,title:'숨이 섞여요 (저음 — 참고)',why:'낮은 음은 휴대폰 마이크가 기본음을 깎아 H1−H2가 오히려 작게 나와요. 그런데도 H1−H2가 크고 배음 선명도(CPP)가 낮아 숨이 섞였을 가능성이 커요. "응" 하듯 성대를 살짝 모아요.'};}}catch(e){}
    return G;};va.__e6=1;window.voiceAdjust=va;}}
let wasOn=false;
setInterval(()=>{const v=app.dataset.v;mount();
  if(v!==lastV){lastV=v;if(v==='pro'){passUI();phRender();}if(v==='sing')phRender();}
  if(!S.stream){if(PH.cur)phEnd();if(wasOn){wasOn=false;phRender();}if(v==='pro')hubLive();set('a2Vz','',false);return;}
  wasOn=true;
  try{if(v==='sing'||v==='pro')phFeed();if(v==='pro')hubLive();if(v==='stage'){vzLive();if(!isFem())lowTickOnly();}}catch(e){console.warn('a2',e);}},200);
/* bc-final E6: 발성 연습('내 몸') 화면에서도 G2 아래 저음이면 긴 창을 돌려 저음 참고 판정(xray probs)을 쓸 수 있게 */
function lowTickOnly(){const now=performance.now()/1000,ev=S.live.filter(f=>now-(f.t+(S.tOff||0))<0.8&&f.voiced&&f.f0),ef=ev.length?med(ev.map(f=>f.f0)):null;
  if((ef!=null&&ef<130)||(ef!=null&&ef<260&&LB.res.some(r=>r.f0&&r.f0<100)))lbTick();}
/* 마이크를 끄면(위 wasOn) 조용 모드(노래 중 표시 끄기)에서도 프레이즈 카드를 보여 준다 */
document.addEventListener('bc:part',()=>{if(app.dataset.v==='pro'){passUI();const L=$('bcPassL');if(L)L.textContent=passTxt(PartCfg.pass());}});

/* 발성 연습 결과: 꼭대기 음 성구(테너 하이 B·C 등) + 내 전환 음 모으기 */
if(typeof vzResult==='function'){const vr0=vzResult;vzResult=function(e,seq,p0){vr0.apply(this,arguments);
  try{const top=seq.reduce((a,b)=>b[0]>a[0]?b:a,seq[0]),[m,t,d]=top,fr=S.live.filter(f=>f.t>=p0+t+d*0.2&&f.t<=p0+t+d*0.92);
    if(e&&(e.id==='hiC'||isPro())&&fr.some(f=>f.voiced)){const r=regOf(fr,{min:3,noRel:true}),res=$('vzRes');
      if(res){const old=res.querySelector('.a2-top');if(old)old.remove();const p=el('p','a2-line a2-top',`<span class="a2-tn">꼭대기 ${esc(nk(m))}${r.f0&&Math.abs(hzToMidi(r.f0)-m)>0.6?` (부른 음 ${esc(nk(hzToMidi(r.f0)))})`:''}</span> `+regLine(r));res.prepend(p);}}
    accNotes(e,seq,p0);}catch(err){console.warn('a2',err);}};}
})();
