/* 벨칸토 코치 — 몸 속 보기(X-ray)와 호흡 훈련 */
"use strict";
/* =========================================================
   X-ray 몸 속 보기
   ========================================================= */
const GOOD_ST={breath:'low',support:'steady',folds:'balanced',larynx:'neutral',pharynx:'open',tension:false};
const XPRESETS={
  last:{name:'내 마지막 레슨 진단'},
  chest:{name:'가슴·어깨로 얕게 숨쉬기',st:{...GOOD_ST,breath:'chest',support:'weak'}},
  pressed:{name:'목 조임 (눌린 소리)',st:{...GOOD_ST,breath:'chest',folds:'pressed',larynx:'high',tension:true}},
  breathy:{name:'바람 새는 소리',st:{...GOOD_ST,folds:'breathy',support:'weak'}},
  collapse:{name:'호흡 지지 무너짐',st:{...GOOD_ST,support:'collapse'}},
  noring:{name:'울림 없는 소리 (좁은 인두·높은 후두)',st:{...GOOD_ST,pharynx:'narrow',larynx:'high'}}
};
function stateFromDiag(d){const k=new Set(d.F.filter(f=>f.level!=='good').map(f=>f.key)),bad=new Set(d.F.filter(f=>f.level==='bad').map(f=>f.key));
  const cam=d.cam&&d.cam.ok?d.cam:null;
  return{breath:cam&&cam.inhaleRise!=null?(cam.inhaleRise>=1.5?'chest':'low'):(k.has('support')?'chest':'low'),support:bad.has('support')?'collapse':k.has('support')?'weak':'steady',
    folds:k.has('breathy')||k.has('onsetB')?'breathy':(k.has('pressed')||k.has('onsetH')||bad.has('throat'))?'pressed':'balanced',
    larynx:k.has('larynx')||bad.has('throat')||(cam&&cam.chinUp>=10)?'high':k.has('dark')?'low':'neutral',pharynx:k.has('ring')?'narrow':'open',
    tension:k.has('throat')||k.has('pressed')||k.has('bleat')||k.has('onsetH')||!!(cam&&(cam.chinUp>=6||cam.singRise>=1.5))};}
function kindFor(st){return st.folds==='pressed'?'pressed':st.folds==='breathy'?'breathy':st.support==='collapse'?'collapse':st.pharynx==='narrow'?'noring':'good';}
const PH=[['inhale',3],['set',0.8],['phon',4.2],['rest',1]],CYC=PH.reduce((a,p)=>a+p[1],0);
function phaseAt(t){let x=t%CYC;for(const [n,d] of PH){if(x<d)return[n,x/d];x-=d;}return['rest',1];}
const ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u);
// 몸 상태(st)와 단계(ph, 0~1의 u)로 그림 매개변수 계산
function bodyParams(st,ph,u){const chest=st.breath==='chest';
  const P={dd:0,r:0,b:0,sh:0,lo:4,pw:16,ten:0,gap:14,amp:0,th:0,leak:0,air:0,wave:0,ring:0};
  if(ph==='inhale'){const e=ease(u);if(chest){P.dd=0.22*e;P.r=0.35*e;P.sh=e;P.b=-0.25*e;}else{P.dd=e;P.r=e;P.b=e;}P.air=-1;}
  else if(ph==='set'){if(chest){P.dd=0.22;P.r=0.35;P.sh=1;P.b=-0.25;}else{P.dd=1;P.r=1;P.b=1;}P.gap=st.folds==='pressed'?0:6;P.ten=st.tension?0.6:0;P.lo=st.larynx==='high'?-6:4;}
  else if(ph==='phon'){const base=chest?0.22:1,rb=chest?0.35:1;let dd,r;
    if(st.support==='collapse'){dd=base*(1-0.88*Math.min(1,u/0.4))-(u>0.4?0.12*base*(u-0.4)/0.6:0);r=rb*Math.max(0,1-1.4*u);}
    else if(st.support==='weak'){dd=base*(1-0.8*u);r=rb*(1-0.6*u);}
    else{dd=base*(1-0.55*u);r=rb*(1-0.2*u);}
    P.dd=Math.max(0,dd);P.r=Math.max(0,r);P.sh=chest?1-0.6*u:0;P.b=chest?-0.25:P.dd*0.9;
    P.lo=st.larynx==='high'?-12:st.larynx==='low'?13:4;P.pw=st.pharynx==='narrow'?8:19;P.ten=st.tension?1:0;
    if(st.folds==='pressed'){P.gap=0;P.amp=0.8;P.th=4;}else if(st.folds==='breathy'){P.gap=5;P.amp=3;P.leak=1;}else{P.gap=0;P.amp=2.6;}
    P.air=st.support==='collapse'?(u<0.4?2.2:0.4):st.folds==='breathy'?1.8:1;
    P.wave=st.support==='collapse'?Math.max(0.25,1-u):st.folds==='breathy'?0.55:1;
    P.ring=st.pharynx==='open'&&st.folds!=='breathy'?1:0.12;}
  else{const E=bodyParams(st,'phon',1),k=ease(u);['dd','r','b','sh'].forEach(key=>P[key]=E[key]*(1-k));P.lo=E.lo*(1-k)+4*k;P.gap=14*k;}
  return P;}
let XR_ID=0;
class XRay{
  constructor(host){const id='x'+(++XR_ID);this.id=id;
    host.innerHTML=`<svg viewBox="0 0 340 540" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="발성 기관 투시도">
    <defs>
      <radialGradient id="${id}bg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#0d2a44"/><stop offset="1" stop-color="#040b14"/></radialGradient>
      <radialGradient id="${id}ring"><stop offset="0" stop-color="#ffd36b" stop-opacity=".9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
      <filter id="${id}glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <rect width="340" height="540" fill="url(#${id}bg)"/>
    <path class="body" fill="rgba(120,190,255,.07)" stroke="rgba(150,210,255,.45)" stroke-width="1.5"/>
    <g class="spine" fill="none" stroke="rgba(210,235,255,.5)" stroke-width="1.5"></g>
    <path class="organs" fill="rgba(160,140,255,.10)" stroke="rgba(170,150,255,.35)" stroke-width="1"/>
    <path class="lung" fill="rgba(80,170,255,.20)" stroke="rgba(120,200,255,.75)" stroke-width="1.5" filter="url(#${id}glow)"/>
    <g class="ribs" fill="none" stroke="rgba(215,238,255,.6)" stroke-width="2.2" stroke-linecap="round"></g>
    <path class="clav" fill="none" stroke="rgba(215,238,255,.75)" stroke-width="3" stroke-linecap="round"/>
    <path class="diaph" fill="none" stroke="#ffae4f" stroke-width="4" stroke-linecap="round" filter="url(#${id}glow)"/>
    <path class="trach" fill="none" stroke="rgba(150,220,255,.7)" stroke-width="5" stroke-linecap="round"/>
    <circle class="ringglow" cx="180" r="10" fill="url(#${id}ring)"/>
    <rect class="phar" fill="rgba(255,210,140,.10)" stroke="rgba(255,210,140,.6)" stroke-width="1.2"/>
    <path class="oral" fill="rgba(255,210,140,.10)" stroke="rgba(255,210,140,.6)" stroke-width="1.2"/>
    <path class="tongue" fill="rgba(255,140,170,.25)" stroke="rgba(255,150,180,.6)" stroke-width="1"/>
    <path class="scm" fill="none" stroke-width="4" stroke-linecap="round"/>
    <g class="lar"><rect x="176" width="26" height="18" rx="5" fill="rgba(140,220,255,.15)" stroke="rgba(150,225,255,.85)" stroke-width="1.5"/><line class="vf" x1="179" x2="199" stroke-width="3" stroke-linecap="round"/></g>
    <g class="air"></g><g class="waves" fill="none" stroke-linecap="round"></g>
    <g font-size="11" fill="rgba(225,242,255,.9)" font-family="sans-serif">
      <text class="l-dia" x="240">횡격막</text><text x="150" y="300">폐</text><text class="l-lar" x="206">성대·후두</text>
      <text x="118" y="168">인두(울림통)</text><text x="258" y="152">입</text><text x="205" y="440">복부</text><text class="l-tense" x="205" fill="#ff7a6e"></text>
    </g>
    <g class="inset" transform="translate(-16,2)"><circle cx="300" cy="48" r="33" fill="rgba(0,0,0,.55)" stroke="rgba(150,210,255,.5)"/>
      <path class="lf"/><path class="rf"/><text x="300" y="96" font-size="9.5" text-anchor="middle" fill="rgba(225,242,255,.85)" font-family="sans-serif">성대 (위에서 본 모습)</text>
      <text x="300" y="19" font-size="8" text-anchor="middle" fill="rgba(225,242,255,.6)" font-family="sans-serif">앞</text>
      <text class="fstate" x="300" y="108" font-size="9.5" text-anchor="middle" fill="#ffd36b" font-family="sans-serif"></text></g>
    </svg>`;
    const s=host.querySelector('svg');this.q=sel=>s.querySelector(sel);
    const sp=this.q('.spine');for(let i=0;i<17;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',108+(i<3?14-i*5:0));c.setAttribute('cy',200+i*17);c.setAttribute('r',5.5);sp.appendChild(c);}
    this.ribs=[];const rg=this.q('.ribs');for(let i=0;i<7;i++){const p=document.createElementNS('http://www.w3.org/2000/svg','path');rg.appendChild(p);this.ribs.push(p);}
    this.parts=[];const ag=this.q('.air');for(let i=0;i<26;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('r',i<18?2.2:1.6);ag.appendChild(c);this.parts.push(c);}
    this.wv=[];const wg=this.q('.waves');for(let i=0;i<3;i++){const p=document.createElementNS('http://www.w3.org/2000/svg','path');wg.appendChild(p);this.wv.push(p);}
    this.el={};['body','organs','lung','clav','diaph','trach','ringglow','phar','oral','tongue','scm','lar','vf','l-dia','l-lar','l-tense','lf','rf','fstate'].forEach(k=>this.el[k]=this.q('.'+k));
  }
  update(P,t){const E=this.el,A=(e,o)=>{for(const k in o)e.setAttribute(k,o[k]);};
    const Ly=212+P.lo,shy=P.sh*10,ex=P.r*7,bf=250+P.b*22,cf=250+ex*0.6+P.sh*4;
    A(E.body,{d:`M150,192 C140,170 118,150 118,100 C118,48 155,22 196,24 C238,26 258,58 255,92 L266,114 L256,120 L258,134 L250,140 L252,152 C250,164 240,168 228,170 L214,176 C212,186 214,196 220,206 C${cf-8},${226-shy} ${cf},${250-shy} ${cf+2},300 C${cf+2},330 ${bf-6},350 ${bf},400 C${bf+2},440 245,462 238,505 L108,505 C100,450 92,400 94,340 C95,290 90,250 97,224 C108,204 140,202 150,192 Z`});
    this.ribs.forEach((p,i)=>{const y0=246+i*20-shy*(1-i/7),fx=226+ex-i*2.5+P.sh*3*(1-i/7),fy=y0+28-P.r*6*(i/6+0.3);p.setAttribute('d',`M110,${y0} C150,${y0-8} ${fx-22},${fy-18} ${fx},${fy}`);});
    A(E.clav,{d:`M140,${236-shy} Q185,${228-shy} 228,${236-shy}`});
    const Fx=226+ex*0.7,Fy=352+P.dd*8,Bx=112,By=372+P.dd*10,top=298+P.dd*52,cy=2*top-(Fy+By)/2;
    A(E.diaph,{d:`M${Fx},${Fy} Q170,${cy} ${Bx},${By}`});A(E['l-dia'],{y:Fy+4,x:Fx+6});
    A(E.lung,{d:`M172,236 C212,236 ${232+ex},262 ${234+ex},300 L${Fx-3},${Fy-3} Q170,${cy-5} ${Bx+3},${By-3} L112,300 C112,262 136,236 172,236 Z`});
    A(E.organs,{d:`M${Fx-4},${Fy+6} Q170,${cy+14} ${Bx+4},${By+6} L112,470 Q180,480 ${bf-14},460 Q${bf-8},420 ${Fx-4},${Fy+6} Z`});
    A(E.trach,{d:`M188,${Ly+18} L188,262 M188,262 L172,284 M188,262 L206,284`});
    A(E.phar,{x:182-P.pw/2,y:118,width:P.pw,height:Math.max(10,Ly-118-2),rx:P.pw/2});
    A(E.ringglow,{cy:Ly-12,r:6+P.ring*26,opacity:P.ring>0?0.25+0.55*P.ring*(0.85+0.15*Math.sin(t*12)):0});
    A(E.oral,{d:`M190,132 Q222,${123} 250,131 Q222,${141+P.amp*1.5} 190,132`});A(E.tongue,{d:`M196,137 Q218,${129+(P.lo<0?-3:0)} 243,137 Q220,147 196,137`});
    A(E.lar,{transform:`translate(0,${Ly-8-212+8})`});E.lar.querySelector('rect').setAttribute('y',212-8);
    const fc=P.th?'#ff5a4f':'#ff9fbf';A(E.vf,{y1:212+1,y2:212+1,stroke:P.amp>0?fc:'rgba(255,170,200,.5)'});A(E['l-lar'],{y:Ly+4});
    A(E.scm,{d:'M150,142 Q192,192 224,242',stroke:P.ten?`rgba(255,90,79,${0.35+0.55*P.ten})`:'rgba(200,230,255,.18)',filter:P.ten?`url(#${this.id}glow)`:''});
    A(E['l-tense'],{y:Ly+18});E['l-tense'].textContent=P.ten>0.5?'목 근육 긴장!':'';
    // 숨의 흐름
    const ptsOut=[[176,330],[188,262],[188,Ly+8],[188,Ly-4],[182,122],[205,128],[252,130],[300,127]];
    const pts=P.air<0?[[300,127],[252,130],[205,128],[182,122],[188,Ly-4],[188,262],[176,330]]:ptsOut;
    const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const tot=L[L.length-1];
    const at=s=>{const d=s*tot;let i=1;while(i<L.length-1&&L[i]<d)i++;const k=(d-L[i-1])/(L[i]-L[i-1]||1);return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*k,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*k];};
    const spd=Math.abs(P.air)*0.35;
    this.parts.forEach((c,i)=>{if(i>=18){ // 새는 숨
        if(!P.leak){c.setAttribute('opacity',0);return;}const s=((t*1.6+i*0.13)%1);const x=188+s*80+Math.sin(i*7+t*9)*s*14,y=Ly-6-s*40+Math.cos(i*5+t*8)*s*16;
        A(c,{cx:x,cy:y,fill:'#8fb8ff',opacity:(1-s)*0.9});return;}
      if(!P.air){c.setAttribute('opacity',0);return;}
      const s=((t*spd+i/18)%1),[x,y]=at(s),j=Math.sin(i*12.9)*4;A(c,{cx:x+j*(1-Math.abs(s-0.5)),cy:y,fill:P.air<0?'#9fe3ff':'#cfeaff',opacity:Math.sin(Math.PI*s)*0.9});});
    // 소리 물결
    const col=P.th?'#ff6b5e':P.leak?'#8fb8ff':'#ffd36b';
    this.wv.forEach((p,i)=>{if(!P.wave){p.setAttribute('opacity',0);return;}const s=((t*0.9+i/3)%1),x=262+s*62,h=12+s*22,jit=P.th?Math.sin(t*40+i)*4:0;
      A(p,{d:`M${x},${130-h} Q${x+10+s*6+jit},${130-jit} ${x},${130+h}`,stroke:col,'stroke-width':1+P.ring*2.2+(P.th?1:0),opacity:(1-s)*P.wave,'stroke-dasharray':P.leak?'3 3':'none',filter:P.ring>0.5?`url(#${this.id}glow)`:''});});
    // 성대 (위에서 본 모습)
    const a=P.gap+(P.amp>0?P.amp*Math.abs(Math.sin(t*2*Math.PI*7)):0),th=P.th||0,ff=P.th?'#ff5a4f':'rgba(255,165,190,.9)';
    A(E.lf,{d:`M300,22 Q${299-a*0.6},48 ${300-a},72 L${276-th},72 Q${272-th},48 284,22 Z`,fill:ff});
    A(E.rf,{d:`M300,22 Q${301+a*0.6},48 ${300+a},72 L${324+th},72 Q${328+th},48 316,22 Z`,fill:ff});
    E.fstate.textContent=P.air<0||P.gap>=12?'활짝 열림 (숨 들어감)':P.amp===0?'살짝 열림':P.th?'세게 눌려 닫힘':P.leak?'뒤쪽에 틈이 남음 (숨 샘)':'부드럽게 닫히며 진동';
  }
}
function captionFor(st,ph){const chest=st.breath==='chest';
  if(ph==='inhale')return chest?'들숨이 가슴과 어깨로 얕게 들어갑니다. 횡격막(주황선)이 거의 내려가지 않고 아랫배는 오히려 들어갑니다.':'코와 입으로 조용히 들이쉬면 횡격막(주황선)이 아래로 내려가 폐가 아래로 길어집니다. 아랫배·옆구리·등이 넓어지고 어깨는 그대로입니다.';
  if(ph==='set')return st.tension||st.folds==='pressed'?'소리 내기 직전 숨을 목에서 꽉 막습니다. 성대가 미리 세게 닫혀 있습니다.':chest?'숨이 위쪽에만 차 있어 버틸 힘이 적습니다.':'넓어진 갈비뼈를 그대로 둔 채(아포죠) 숨을 멈추지 않고 소리를 준비합니다. 목 안은 하품 직전처럼 열려 있습니다.';
  if(ph==='phon'){const p=[];
    p.push(st.folds==='pressed'?'성대를 세게 눌러 붙이고(빨간 성대) 목 근육으로 소리를 밀어냅니다. 후두가 올라가 소리가 거칠고 좁아집니다.':st.folds==='breathy'?'성대 사이에 틈이 남아 숨이 새어 나갑니다(흩어지는 파란 점). 소리가 흐리고 숨이 빨리 바닥납니다.':'성대가 부드럽게, 끝까지 닫히며 진동합니다.');
    p.push(st.support==='collapse'?'갈비뼈와 배가 한꺼번에 꺼져 숨이 쏟아집니다. 음 끝이 작아지고 처집니다.':st.support==='weak'?'횡격막이 너무 빨리 올라와 숨이 일찍 줄어듭니다.':'횡격막은 천천히 올라오지만 옆구리는 넓게 버팁니다. 이것이 "호흡 지지"입니다.');
    p.push(st.pharynx==='narrow'?'목 안(인두)이 좁아 2.5–3.5 kHz 울림이 생기지 않습니다.':st.folds!=='breathy'?'넓은 인두에서 금빛 울림(싱어즈 포먼트)이 생겨 소리가 앞으로 뻗습니다.':'');
    return p.filter(Boolean).join(' ');}
  return '숨을 편안히 내려놓고 다음 들숨을 준비합니다.';}
const XR={L:null,R:null,T:null,stL:XPRESETS.chest.st,stR:GOOD_ST,lastPh:'',lastCycle:-1,t0:performance.now(),liveTxt:0};
function xrBuildPresets(){$('xrPreset').innerHTML=Object.entries(XPRESETS).map(([k,p])=>`<option value="${k}">${p.name}</option>`).join('');$('xrPreset').value=S.lastDiag?'last':'chest';xrRefresh();}
function xrRefresh(){if(!$('xrPreset').options.length)return;const k=$('xrPreset').value;
  if(k==='last'&&!S.lastDiag){$('xrEvL').textContent='아직 레슨 녹음이 없습니다. 레슨 탭에서 한 음을 녹음하면 그 진단이 여기에 그려집니다.';XR.stL=XPRESETS.chest.st;}
  else if(k==='last'){XR.stL=stateFromDiag(S.lastDiag);const iss=S.lastDiag.F.filter(f=>f.level!=='good');
    $('xrEvL').innerHTML=iss.length?'녹음에서 찾은 근거: '+iss.map(f=>`${f.title} (${f.ev})`).join(' · '):'녹음에서 큰 문제를 찾지 못했습니다. 오른쪽과 거의 같은 상태입니다.';}
  else{XR.stL=XPRESETS[k].st;$('xrEvL').textContent='예시 상태입니다. "내 마지막 레슨 진단"을 고르면 내 녹음 결과가 반영됩니다.';}
  const st=XR.stL,fx=[];if(st.breath==='chest'||st.support!=='steady')fx.push(EX.breath);if(st.folds==='pressed'||st.tension)fx.push(EX.sovt);
  if(st.folds==='breathy')fx.push(EX.onset);if(st.larynx==='high')fx.push(EX.larynx);if(st.pharynx==='narrow')fx.push(EX.ring);
  $('xrFixR').innerHTML=(fx.length?fx:[EX.messa]).join('<br><br>');XR.lastPh='';}
$('xrPreset').onchange=xrRefresh;
$('xrGo').onclick=()=>{showTab('xray');$('xrPreset').value='last';xrRefresh();};
function liveParams(){const rec=S.live.slice(-8).filter(f=>f.voiced);if(!rec.length)return bodyParams(GOOD_ST,'set',1);
  const hs=rec.map(f=>f.h1h2).filter(v=>v!=null).map(v=>v-(CAL.mic?CAL.mic.h1h2:0)),rs=rec.map(f=>f.ring).filter(v=>v!=null).map(v=>v-(CAL.mic?CAL.mic.ring:0));
  const o1=curOpt(),f0m=median(rec.map(f=>f.f0));const h=hs.length?h1h2Corr(median(hs),f0m,o1.voice,o1.vowel):4,rg=rs.length?median(rs):-15;
  const st={...GOOD_ST,folds:h<-2?'pressed':h>10?'breathy':'balanced',pharynx:rg<-22?'narrow':'open'};st.tension=st.folds==='pressed';
  const P=bodyParams(st,'phon',0.3);
  const bc=window.BodyCam&&BodyCam.on?BodyCam.live():null; // 카메라가 켜져 있으면 실제 어깨·턱 움직임을 그림에 반영
  if(bc&&bc.rise!=null){P.sh=Math.max(0,Math.min(1,bc.rise/3));if(bc.chinUp>=6){P.ten=1;P.lo=-10;}}
  P.wave=Math.max(0.2,Math.min(1.2,(mean(rec.map(f=>f.db))+50)/30));
  P.ring=st.folds==='breathy'?0.12:Math.max(0.1,Math.min(1,(rg+30)/18));
  if(performance.now()-XR.liveTxt>300){XR.liveTxt=performance.now();$('xrCapL').textContent=`실시간 추정 — 발성 균형 H1−H2 ${h.toFixed(1)} dB (${st.folds==='pressed'?'눌림':st.folds==='breathy'?'바람 섞임':'균형'}), 울림대 ${rg.toFixed(1)} dB. 호흡은 마이크로 볼 수 없어 그림에서는 고정해 두었습니다.`;}
  return P;}
/* 호흡 훈련 */
const TR={running:false,ph:'idle',t0:0,dur:1,results:[]};
function trainerParams(now){const u=Math.min(1,(now/1000-TR.t0)/TR.dur);
  if(TR.ph==='inhale')return bodyParams(GOOD_ST,'inhale',u);
  if(TR.ph==='hold'){const P=bodyParams(GOOD_ST,'set',1);P.gap=8;return P;}
  if(TR.ph==='hiss'){const P=bodyParams(GOOD_ST,'phon',u);P.amp=0;P.gap=7;P.wave=0;P.ring=0;P.air=0.8;return P;}
  return bodyParams(GOOD_ST,'rest',Math.min(1,u*2));}
async function trPhase(name,sec,label){TR.ph=name;TR.t0=performance.now()/1000;TR.dur=sec;const end=TR.t0+sec;
  while(TR.running){const left=end-performance.now()/1000;if(left<=0)break;$('trPacer').innerHTML=`${label}<br><span class="big">${Math.ceil(left)}</span>`;await sleep(100);}}
function evalHiss(fr,L){const nd=CAL.noiseDb!=null?CAL.noiseDb:-65,on=fr.filter(f=>f.db>nd+10);const dur=on.length?on[on.length-1].t-on[0].t:0;
  const mid=on.slice(Math.floor(on.length*0.1),Math.floor(on.length*0.9)).map(f=>f.db),sd=mid.length>10?std(mid):null,q=Math.floor(mid.length/4);
  const drop=q>3?mean(mid.slice(-q))-mean(mid.slice(0,q)):null;const notes=[];let lv='good';
  if(dur<L*0.8){notes.push(`목표 ${L}초 중 ${dur.toFixed(1)}초에서 숨이 바닥났습니다. 들숨을 더 낮게(배·옆구리·등) 채우고, 처음에 숨을 아껴 쓰세요.`);lv='bad';}
  if(sd!=null&&sd>3){notes.push(`"스" 세기가 출렁입니다 (±${sd.toFixed(1)} dB). 갈비뼈를 넓게 버틴 채 가는 실을 뽑듯 일정하게.`);if(lv!=='bad')lv='warn';}
  if(drop!=null&&drop<-4){notes.push(`끝으로 갈수록 약해집니다 (${drop.toFixed(1)} dB). 옆구리가 일찍 꺼지고 있어요. 마지막 2초까지 넓게 유지하세요.`);if(lv!=='bad')lv='warn';}
  if(!on.length){notes.length=0;notes.push('"스" 소리가 잡히지 않았습니다. 마이크에 조금 더 가까이에서 해 주세요.');lv='bad';}
  if(!notes.length)notes.push('아주 좋습니다. 일정하고 끝까지 유지했습니다.');
  return{목표초:L,유지초:+dur.toFixed(1),세기흔들림dB:sd!=null?+sd.toFixed(1):null,끝변화dB:drop!=null?+drop.toFixed(1):null,lv,평가:notes.join(' ')};}
async function runBreath(){if(TR.running){TR.running=false;S.abort=true;return;}if(!runLock('호흡 훈련'))return;if(!await ensureMic()){runFree('호흡 훈련');return;}
  TR.running=true;TR.results=[];$('trStart').textContent='■ 멈추기';$('trRes').innerHTML='<tr><th>라운드</th><th>유지</th><th>평가</th></tr>';
  for(const L of [8,12,16]){if(!TR.running)break;
    await trPhase('inhale',4,'코로 천천히 들이쉬기<br><span class="muted">배·옆구리·등이 넓어지게, 어깨는 그대로</span>');if(!TR.running)break;
    await trPhase('hold',2,'멈춤<br><span class="muted">목은 열고, 갈비뼈는 넓게 버티기</span>');if(!TR.running)break;
    const cap=captureFor(L);await trPhase('hiss',L,'"스—" 일정하게 내쉬기<br><span class="muted">옆구리를 넓게 유지한 채</span>');const fr=await cap;if(!TR.running)break;
    const r=evalHiss(fr,L);TR.results.push(r);const tr=document.createElement('tr');
    tr.innerHTML=`<td>${L}초</td><td><span class="chip ${r.lv}">${r.유지초}초</span></td><td>${r.평가}</td>`;$('trRes').appendChild(tr);
    TR.ph='rest';TR.t0=performance.now()/1000;TR.dur=3;$('trPacer').innerHTML='쉬기<br><span class="muted">어깨 힘을 빼고 편하게</span>';await sleep(3000);}
  const done=TR.running;TR.running=false;runFree('호흡 훈련');TR.ph='idle';$('trStart').textContent='▶ 호흡 훈련 시작';
  $('trPacer').innerHTML=done?'훈련 끝! 결과를 보고 한 번 더 해 보세요.':'멈췄습니다.';if(TR.results.length)markFresh();
  // 세 라운드를 모두 마쳤을 때만 완료로 치고 기록에 남김
  if(done&&TR.results.length){const sc=Math.round(mean(TR.results.map(r=>Math.min(1,r.유지초/r.목표초)*(r.lv==='good'?100:r.lv==='warn'?80:60))));
    const h=load('bc_hist',[]);h.unshift({t:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),v:VOICES[$('voice').value].name,vw:'호흡',n:'호흡 "스—" 8·12·16초',sc,dur:+TR.results.reduce((a,r)=>a+r.유지초,0).toFixed(1),c:null,vr:null,ring:null,h:null,top:(TR.results.find(r=>r.lv!=='good')||{평가:'—'}).평가.slice(0,30)});store('bc_hist',h.slice(0,200));
    window.markLesson&&markLesson('breath',{score:sc});}}
$('trStart').onclick=runBreath;
function xrLoop(now){requestAnimationFrame(xrLoop);
  if(!XR.L){XR.L=new XRay($('xrL'));XR.R=new XRay($('xrR'));XR.T=new XRay($('xrT'));}
  const t=(now-XR.t0)/1000,[ph,u]=phaseAt(t),cyc=Math.floor(t/CYC),live=$('xrLive').checked;
  XR.L.update(live?liveParams():bodyParams(XR.stL,ph,u),t);XR.R.update(bodyParams(XR.stR,ph,u),t);
  XR.T.update(TR.ph!=='idle'?trainerParams(now):bodyParams(GOOD_ST,ph,u),t);
  if(ph!==XR.lastPh){XR.lastPh=ph;document.querySelectorAll('#xrBar span').forEach(s=>s.classList.toggle('on',s.dataset.p===ph));
    if(!live)$('xrCapL').textContent=captionFor(XR.stL,ph);$('xrCapR').textContent=captionFor(XR.stR,ph);}
  if($('xrSound').checked&&!live&&ph==='phon'&&XR.lastCycle!==cyc){XR.lastCycle=cyc;const side=cyc%2,c=ensureCtx(),o=curOpt();
    buildTone(c,{midi:o.midi,vowel:o.vowel,voice:o.voice,kind:side?'good':kindFor(XR.stL),dur:3.8},c.currentTime+0.02,S.master);
    $('xrHeadL').classList.toggle('playing',!side);$('xrHeadR').classList.toggle('playing',!!side);}
  if(!$('xrSound').checked){$('xrHeadL').classList.remove('playing');$('xrHeadR').classList.remove('playing');}}
requestAnimationFrame(xrLoop);

