/* 벨칸토 코치 — 몸 속 보기(X-ray)와 호흡 훈련 */
"use strict";
/* =========================================================
   X-ray 몸 속 보기
   ========================================================= */
const GOOD_ST={breath:'low',support:'steady',folds:'balanced',larynx:'neutral',pharynx:'open',tension:false};
const XPRESETS={
  last:{name:'내 마지막 녹음 결과'},
  chest:{name:'가슴·어깨로 얕게 숨쉬기',st:{...GOOD_ST,breath:'chest',support:'weak'}},
  pressed:{name:'목 조임 (눌린 소리)',st:{...GOOD_ST,breath:'chest',folds:'pressed',larynx:'high',tension:true}},
  breathy:{name:'바람 새는 소리',st:{...GOOD_ST,folds:'breathy',support:'weak'}},
  collapse:{name:'숨 받침이 무너짐',st:{...GOOD_ST,support:'collapse'}},
  noring:{name:'울림 없는 소리 (좁은 목 안·올라간 후두)',st:{...GOOD_ST,pharynx:'narrow',larynx:'high'}}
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
/* 해부도 색: 뼈(상아) · 연골(청회) · 근육(적갈) · 점막(분홍) · 폐(연분홍) */
const AN={bone:'#e6d8bd',boneE:'#b9a888',cart:'#a9c6d6',cartE:'#6f93a8',musc:'#b8544d',muscL:'#d0786c',muc:'#e59aa1',lung:'#e8a9ae',lungE:'#f3c9cb',skin:'#e2b596',lumen:'#1c0d12',txt:'#dfe7ee',lead:'rgba(223,231,238,.42)',red:'#d93a30'};
const XR_LABELS=[ // [글, 글 x, 글 y, 가리키는 x, 가리키는 y, 정렬]
  ['코 안',276,86,232,103,'start'],['입천장',276,100,224,117,'start'],['혀',276,156,224,141,'start'],['숨길',276,262,188,252,'start'],['가슴뼈',276,300,231,300,'start'],
  ['물렁입천장',8,128,181,128,'start'],['목 안',8,160,0,0,'start'],['목뼈',8,224,153,214,'start'],['식도',8,248,0,0,'start'],['갈비뼈',8,272,116,266,'start'],['폐',8,306,140,306,'start'],['심장',8,338,0,0,'start'],['등뼈',8,410,113,410,'start']];
class XRay{
  constructor(host){const id='x'+(++XR_ID);this.id=id;this.host=host;const NS='http://www.w3.org/2000/svg';
    host.innerHTML=`<svg viewBox="0 0 340 540" xmlns="${NS}" role="img" aria-label="소리 내는 몸 속 그림">
    <defs>
      <radialGradient id="${id}bg" cx="55%" cy="38%" r="80%"><stop offset="0" stop-color="#14202c"/><stop offset="1" stop-color="#070b10"/></radialGradient>
      <radialGradient id="${id}ring"><stop offset="0" stop-color="#ffd36b" stop-opacity=".9"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient>
      <linearGradient id="${id}lung" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${AN.lungE}" stop-opacity=".55"/><stop offset="1" stop-color="${AN.lung}" stop-opacity=".38"/></linearGradient>
      <linearGradient id="${id}dia" gradientUnits="userSpaceOnUse" x1="110" y1="0" x2="232" y2="0"><stop offset="0" stop-color="${AN.musc}"/><stop offset=".38" stop-color="${AN.muscL}"/><stop offset=".5" stop-color="#eadfcf"/><stop offset=".64" stop-color="${AN.muscL}"/><stop offset="1" stop-color="${AN.musc}"/></linearGradient>
      <linearGradient id="${id}liver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a2f2a" stop-opacity=".32"/><stop offset="1" stop-color="#4a1d1a" stop-opacity=".08"/></linearGradient>
      <pattern id="${id}fib" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(55)"><line x1="0" y1="0" x2="0" y2="4" stroke="rgba(255,220,210,.18)" stroke-width="1"/></pattern>
      <filter id="${id}glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="${id}soft"><feGaussianBlur stdDeviation=".6"/></filter>
    </defs>
    <rect width="340" height="540" fill="url(#${id}bg)"/>
    <rect x="3.5" y="3.5" width="333" height="533" rx="10" fill="none" stroke="rgba(223,231,238,.08)"/>
    <path class="body" fill="rgba(226,181,150,.07)" stroke="rgba(232,194,168,.5)" stroke-width="1.3"/>
    <path class="organs" fill="url(#${id}liver)" stroke="rgba(160,70,60,.45)" stroke-width="1"/>
    <g class="spine"></g>
    <path class="eso" fill="none" stroke="rgba(214,130,130,.45)" stroke-width="7" stroke-linecap="round"/>
    <path class="lung" fill="url(#${id}lung)" stroke="${AN.lungE}" stroke-width="1.4"/>
    <path class="fiss" fill="none" stroke="rgba(160,70,80,.6)" stroke-width="1" stroke-dasharray="3 2"/>
    <path class="heart" fill="rgba(150,40,48,.55)" stroke="rgba(210,90,95,.7)" stroke-width="1"/>
    <path class="stern" fill="${AN.bone}" fill-opacity=".85" stroke="${AN.boneE}" stroke-width="1"/>
    <g class="ribs" fill="none" stroke-linecap="round"></g>
    <path class="clav" fill="none" stroke="${AN.bone}" stroke-width="4" stroke-linecap="round"/>
    <path class="diaph" fill="none" stroke="url(#${id}dia)" stroke-width="6" stroke-linecap="round"/>
    <path class="trach" fill="none" stroke="${AN.cart}" stroke-width="9" stroke-dasharray="2.4 1.5"/>
    <!-- 머리뼈 -->
    <path fill="rgba(230,216,189,.10)" stroke="${AN.bone}" stroke-opacity=".75" stroke-width="2" d="M130,112 C124,62 158,32 197,33 C236,35 252,62 249,92 L256,104 L258,111 L251,113 L249,121 L188,118 L172,112 L150,126 L134,124 Z"/>
    <path fill="none" stroke="${AN.boneE}" stroke-opacity=".6" stroke-width="1" d="M232,72 Q240,80 238,94 M213,46 Q236,52 245,74"/>
    <path fill="rgba(230,216,189,.12)" stroke="${AN.bone}" stroke-opacity=".75" stroke-width="2" d="M170,112 L176,150 Q200,162 236,160 L250,158 L250,140 L243,141 L236,152 Q206,152 186,146 L181,118 Z"/>
    <g fill="#f4ecdc" stroke="${AN.boneE}" stroke-width=".6"><rect x="238" y="121" width="5" height="7" rx="1.5"/><rect x="244" y="121" width="5" height="7" rx="1.5"/><rect x="238" y="137" width="5" height="6" rx="1.5"/><rect x="244" y="137" width="5" height="6" rx="1.5"/></g>
    <path fill="rgba(28,13,18,.55)" stroke="${AN.muc}" stroke-opacity=".55" stroke-width="1" d="M190,116 L248,114 L250,104 L236,94 Q214,90 194,98 Z"/>
    <path fill="none" stroke="${AN.muc}" stroke-opacity=".7" stroke-width="1.6" d="M206,99 Q222,95 240,101 M204,106 Q222,103 242,108 M200,112 Q220,110 244,113"/>
    <path fill="${AN.bone}" fill-opacity=".8" d="M188,116 L248,114 L248,118 L188,119 Z"/>
    <circle class="ringglow" cx="182" r="10" fill="url(#${id}ring)"/>
    <rect class="phar" fill="${AN.lumen}" fill-opacity=".85" stroke="${AN.muc}" stroke-width="1.4"/>
    <path class="oral" fill="${AN.lumen}" fill-opacity=".8" stroke="${AN.muc}" stroke-opacity=".7" stroke-width="1"/>
    <path class="velum" fill="${AN.musc}" fill-opacity=".85" stroke="${AN.muscL}" stroke-width=".8" d="M188,117 Q182,124 179,134 Q178,139 182,138 Q186,128 194,121 Z"/>
    <path class="tongue" fill="${AN.musc}" fill-opacity=".62" stroke="${AN.muscL}" stroke-width="1"/>
    <path class="tongueF" fill="url(#${id}fib)"/>
    <path class="scm" fill="none" stroke-width="5" stroke-linecap="round"/>
    <g class="lar">
      <path class="hyoid" fill="${AN.bone}" stroke="${AN.boneE}" stroke-width=".8" d="M184,190 Q196,186 210,190 L210,194 Q196,191 184,194 Z"/>
      <path class="epi" fill="${AN.cart}" fill-opacity=".9" stroke="${AN.cartE}" stroke-width=".8" d="M188,212 Q181,198 186,184 Q190,182 191,186 Q188,198 192,210 Z"/>
      <rect x="178" width="26" height="18" rx="4" fill="${AN.cart}" fill-opacity=".35" stroke="${AN.cartE}" stroke-width="1.2"/>
      <path fill="${AN.cart}" fill-opacity=".55" stroke="${AN.cartE}" stroke-width="1" d="M190,201 L206,199 L208,206 L205,223 L192,224 Z"/>
      <path fill="${AN.cart}" fill-opacity=".6" stroke="${AN.cartE}" stroke-width="1" d="M180,224 L204,223 L203,232 L181,233 Z"/>
      <path fill="${AN.cart}" stroke="${AN.cartE}" stroke-width=".8" d="M178,208 L184,206 L184,214 L179,215 Z"/>
      <line class="vf" x1="180" x2="203" stroke-width="3" stroke-linecap="round"/>
    </g>
    <g class="air"></g><g class="waves" fill="none" stroke-linecap="round"></g>
    <!-- 문제 효과: 소리에 문제가 들리면 그 자리가 바로 빛남 -->
    <radialGradient id="${id}neckg"><stop offset="0" stop-color="#ff4b3e" stop-opacity=".85"/><stop offset="1" stop-color="#ff4b3e" stop-opacity="0"/></radialGradient>
    <radialGradient id="${id}mistg"><stop offset="0" stop-color="#8fc4ff" stop-opacity=".75"/><stop offset="1" stop-color="#8fc4ff" stop-opacity="0"/></radialGradient>
    <g class="fx" pointer-events="none">
      <ellipse class="fx-neck" cx="196" rx="34" ry="46" fill="url(#${id}neckg)" opacity="0"/>
      <path class="fx-neckline" fill="none" stroke="#ff5a4f" stroke-width="3" stroke-dasharray="5 4" opacity="0"/>
      <ellipse class="fx-mist" cx="196" rx="26" ry="18" fill="url(#${id}mistg)" opacity="0"/>
      <path class="fx-dia" fill="none" stroke="#ff5a4f" stroke-width="16" stroke-linecap="round" opacity="0" filter="url(#${id}glow)"/>
      <g class="fx-arrows" fill="none" stroke="#ff7a6e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0">
        <path class="fa0"/><path class="fa1"/><path class="fa2"/></g>
      <path class="fx-sh" fill="none" stroke="#ff5a4f" stroke-width="10" stroke-linecap="round" opacity="0" filter="url(#${id}glow)"/>
      <g class="fx-sharr" fill="none" stroke="#ff7a6e" stroke-width="2.6" stroke-linecap="round" opacity="0"><path d="M150,226 l0,-14 m-5,5 l5,-5 l5,5"/><path d="M220,226 l0,-14 m-5,5 l5,-5 l5,5"/></g>
    </g>
    <g class="labels" font-size="10.5" fill="${AN.txt}" font-family="Pretendard Variable, sans-serif"></g>
    <g font-size="10.5" fill="${AN.txt}" font-family="Pretendard Variable, sans-serif">
      <line class="ld-dia" stroke="${AN.lead}" stroke-width=".8"/><circle class="ldd-dia" r="1.6" fill="${AN.txt}"/><text class="l-dia" x="276">횡격막</text>
      <line class="ld-lar" stroke="${AN.lead}" stroke-width=".8"/><circle class="ldd-lar" r="1.6" fill="${AN.txt}"/><text class="l-lar" x="276">후두·성대</text>
      <line class="ld-hy" stroke="${AN.lead}" stroke-width=".8"/><circle class="ldd-hy" r="1.6" fill="${AN.txt}"/><text class="l-hy" x="276">목뿔뼈</text>
      <line class="ld-epi" stroke="${AN.lead}" stroke-width=".8"/><circle class="ldd-epi" r="1.6" fill="${AN.txt}"/><text class="l-epi" x="8">후두개</text>
      <text class="l-tense" x="276" fill="#ff7a6e" font-weight="700"></text>
    </g>
    <g class="inset" transform="translate(-244,4)"><circle cx="300" cy="48" r="34" fill="#2a1216" stroke="rgba(223,231,238,.35)"/>
      <circle cx="300" cy="48" r="34" fill="none" stroke="rgba(229,154,161,.25)" stroke-width="6"/>
      <path fill="${AN.cart}" fill-opacity=".75" d="M280,24 Q300,14 320,24 Q300,20 280,24 Z"/>
      <path fill="rgba(214,110,120,.85)" d="M287,22 Q277,48 279,74 L274,74 Q270,48 284,22 Z M313,22 Q323,48 321,74 L326,74 Q330,48 316,22 Z"/>
      <path class="lf"/><path class="rf"/>
      <ellipse cx="289" cy="77" rx="7" ry="5" fill="rgba(214,110,120,.9)"/><ellipse cx="311" cy="77" rx="7" ry="5" fill="rgba(214,110,120,.9)"/>
      <text x="300" y="98" font-size="9" text-anchor="middle" fill="${AN.txt}" font-family="Pretendard Variable, sans-serif">위에서 본 성대</text>
      <text x="300" y="12" font-size="8" text-anchor="middle" fill="rgba(223,231,238,.6)" font-family="Pretendard Variable, sans-serif">앞</text>
      <text class="fstate" x="300" y="110" font-size="9" text-anchor="middle" fill="#ffd36b" font-family="Pretendard Variable, sans-serif"></text></g>
    <g class="tags" font-family="Pretendard Variable, sans-serif" font-size="11" font-weight="800" pointer-events="none">
      <rect class="tg-dia" rx="5" fill="${AN.red}" opacity="0"/><rect class="tg-lar" rx="5" fill="${AN.red}" opacity="0"/><rect class="tg-sh" rx="5" fill="${AN.red}" opacity="0"/>
      <text class="l-sh" x="280" fill="#fff"></text>
    </g>
    <!-- 음정 나침반: 머리 위 반원. 가운데(맨 위)가 정확한 음, 왼쪽은 낮음, 오른쪽은 높음 -->
    <g class="cmp" opacity="0" font-family="Pretendard Variable, sans-serif" pointer-events="none">
      <path class="cmp-arc" fill="none" stroke="rgba(223,231,238,.16)" stroke-width="7" stroke-linecap="round"/>
      <path class="cmp-ok" fill="none" stroke="rgba(61,213,152,.55)" stroke-width="7"/>
      <g class="cmp-ticks" stroke="rgba(223,231,238,.45)" stroke-width="1.2"></g>
      <text class="cmp-lo" font-size="9" fill="rgba(223,231,238,.6)" text-anchor="middle">낮음</text>
      <text class="cmp-hi" font-size="9" fill="rgba(223,231,238,.6)" text-anchor="middle">높음</text>
      <line class="cmp-needle" stroke-width="3" stroke-linecap="round"/>
      <circle class="cmp-dot" r="7"/>
      <text class="cmp-note" x="334" y="30" font-size="26" font-weight="800" text-anchor="end" fill="#ECEEF1"></text>
      <text class="cmp-cent" x="334" y="46" font-size="11" font-weight="700" text-anchor="end"></text>
    </g>
    </svg>`;
    const s=host.querySelector('svg');this.q=sel=>s.querySelector(sel);const mk=(tag,at,par)=>{const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);par.appendChild(e);return e;};
    // 척추: 경추 7 + 흉추 12 (+요추 일부)
    const sp=this.q('.spine'),vert=(x,y,w,h,ang)=>{const g=mk('g',{transform:`rotate(${ang} ${x+w/2} ${y+h/2})`},sp);
      mk('rect',{x,y,width:w,height:h,rx:2.5,fill:AN.bone,'fill-opacity':.78,stroke:AN.boneE,'stroke-width':.8},g);
      mk('path',{d:`M${x},${y+h*0.3} L${x-7},${y+h*0.55} L${x},${y+h*0.8}`,fill:AN.bone,'fill-opacity':.55,stroke:AN.boneE,'stroke-width':.6},g);};
    for(let i=0;i<7;i++){const y=128+i*15.5,x=156-i*1.4;vert(x,y,12,11,-6+i);}
    for(let i=0;i<14;i++){const y=238+i*17.5,u=i/13,x=140-26*Math.min(1,u*2.4)+ (u>0.6?(u-0.6)*10:0);vert(x,y,14,14,6-i*0.8);}
    this.ribs=[];const rg=this.q('.ribs');for(let i=0;i<7;i++){this.ribs.push([mk('path',{stroke:AN.boneE,'stroke-width':4.4,'stroke-opacity':.7},rg),mk('path',{stroke:AN.bone,'stroke-width':2.6},rg),mk('path',{stroke:AN.cart,'stroke-width':2.4,'stroke-opacity':.85},rg)]);}
    this.parts=[];const ag=this.q('.air');for(let i=0;i<26;i++){this.parts.push(mk('circle',{r:i<18?2.2:1.6},ag));}
    this.wv=[];const wg=this.q('.waves');for(let i=0;i<3;i++){this.wv.push(mk('path',{},wg));}
    // 지시선 이름표 (고정된 것)
    const lg=this.q('.labels');this.lab={};
    XR_LABELS.forEach(([t,tx,ty,px,py,an])=>{const w=t.length*10.6;const x1=an==='start'?(tx<100?tx+w+3:tx-3):tx;
      const ln=mk('line',{x1,y1:ty-3.5,x2:px,y2:py,stroke:AN.lead,'stroke-width':1},lg),dt=mk('circle',{cx:px,cy:py,r:1.9,fill:AN.txt},lg);
      mk('text',{x:tx,y:ty,'text-anchor':an},lg).textContent=t;this.lab[t]={ln,dt,x1};});
    this.el={};['body','organs','lung','fiss','heart','stern','eso','clav','diaph','trach','ringglow','phar','oral','tongue','tongueF','scm','lar','vf','l-dia','ld-dia','ldd-dia','l-lar','ld-lar','ldd-lar','l-hy','ld-hy','ldd-hy','l-epi','ld-epi','ldd-epi','l-tense','lf','rf','fstate','fx-neck','fx-neckline','fx-mist','fx-dia','fx-arrows','fa0','fa1','fa2','fx-sh','fx-sharr','cmp','cmp-arc','cmp-ok','cmp-ticks','cmp-lo','cmp-hi','cmp-needle','cmp-dot','cmp-note','cmp-cent','tags','tg-dia','tg-lar','tg-sh','l-sh'].forEach(k=>this.el[k]=this.q('.'+k));
    this.cmpInit();
  }
  /* 나침반: 머리 중심(190,96), 반지름 92, 위쪽 130도. -50~+50 cent */
  cmpPt(c,r){const a=(270+c*1.3)*Math.PI/180;return[190+r*Math.cos(a),96+r*Math.sin(a)];}
  cmpInit(){const E=this.el,arc=(c0,c1,r)=>{const[a,b]=this.cmpPt(c0,r),[x,y]=this.cmpPt(c1,r);return`M${a.toFixed(1)},${b.toFixed(1)} A${r},${r} 0 0 1 ${x.toFixed(1)},${y.toFixed(1)}`;};
    E['cmp-arc'].setAttribute('d',arc(-50,50,92));E['cmp-ok'].setAttribute('d',arc(-10,10,92));
    let h='';for(let c=-50;c<=50;c+=10){const[a,b]=this.cmpPt(c,c===0?80:85),[x,y]=this.cmpPt(c,99);h+=`<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"${c===0?' stroke="#3DD598" stroke-width="2.4"':''}/>`;}
    E['cmp-ticks'].innerHTML=h;const[lx,ly]=this.cmpPt(-50,108),[hx,hy]=this.cmpPt(50,108);
    this.el['cmp-lo'].setAttribute('x',lx);this.el['cmp-lo'].setAttribute('y',ly+3);this.el['cmp-hi'].setAttribute('x',hx);this.el['cmp-hi'].setAttribute('y',hy+3);this.cmpC=0;}
  cmpDraw(p){const E=this.el;if(!p){E.cmp.setAttribute('opacity',0);return;}E.cmp.setAttribute('opacity',1);
    this.cmpC+=(Math.max(-50,Math.min(50,p.cents))-this.cmpC)*0.35;const c=this.cmpC,ac=Math.abs(p.cents),col=ac<=20?'#3DD598':ac<=30?'#F6B94B':'#F2705F';
    const[x0,y0]=this.cmpPt(c,70),[x1,y1]=this.cmpPt(c,92);
    E['cmp-needle'].setAttribute('x1',x0);E['cmp-needle'].setAttribute('y1',y0);E['cmp-needle'].setAttribute('x2',x1);E['cmp-needle'].setAttribute('y2',y1);E['cmp-needle'].setAttribute('stroke',col);
    E['cmp-dot'].setAttribute('cx',x1);E['cmp-dot'].setAttribute('cy',y1);E['cmp-dot'].setAttribute('fill',col);
    E['cmp-note'].textContent=p.name;E['cmp-cent'].setAttribute('fill',col);
    E['cmp-cent'].textContent=ac<=20?'딱 맞아요':ac<=50?(p.cents>0?'조금 높아요':'조금 낮아요'):(p.cents>0?'많이 높아요':'많이 낮아요');}
  update(P,t){const E=this.el,A=(e,o)=>{for(const k in o)e.setAttribute(k,o[k]);};
    const Ly=192+P.lo,shy=P.sh*10,ex=P.r*7,bf=250+P.b*22,cf=250+ex*0.6+P.sh*4;
    A(E.body,{d:`M150,192 C140,170 118,150 118,100 C118,48 155,22 196,24 C238,26 258,58 255,92 L266,114 L256,120 L258,134 L250,140 L252,152 C250,164 240,168 228,170 L214,176 C212,186 214,196 220,206 C${cf-8},${226-shy} ${cf},${250-shy} ${cf+2},300 C${cf+2},330 ${bf-6},350 ${bf},400 C${bf+2},440 245,462 238,505 L108,505 C100,450 92,400 94,340 C95,290 90,250 97,224 C108,204 140,202 150,192 Z`});
    this.ribs.forEach(([o,b,c],i)=>{const y0=246+i*20-shy*(1-i/7),fx=226+ex-i*2.5+P.sh*3*(1-i/7),fy=y0+28-P.r*6*(i/6+0.3),mx=fx-9,my=fy-5;
      const d=`M116,${y0} C150,${y0-8} ${mx-18},${my-16} ${mx},${my}`;o.setAttribute('d',d);b.setAttribute('d',d);c.setAttribute('d',`M${mx},${my} Q${fx-3},${fy-2} ${fx+2},${fy-5}`);});
    A(E.stern,{d:`M${223+ex*0.8},${238-shy} L${230+ex*0.8},${238-shy} L${234+ex},${330-shy*0.4} L${227+ex},${334-shy*0.4} Z`});
    A(E.clav,{d:`M140,${236-shy} Q185,${228-shy} 228,${236-shy}`});
    const Fx=226+ex*0.7,Fy=352+P.dd*8,Bx=112,By=372+P.dd*10,top=298+P.dd*52,cy=2*top-(Fy+By)/2;
    A(E.diaph,{d:`M${Fx},${Fy} Q170,${cy} ${Bx},${By}`});
    A(E.lung,{d:`M172,236 C212,236 ${232+ex},262 ${234+ex},300 L${Fx-3},${Fy-3} Q170,${cy-5} ${Bx+3},${By-3} L114,300 C114,262 136,236 172,236 Z`});
    A(E.fiss,{d:`M150,262 Q180,${(270+top)/2} ${Fx-14},${Fy-14} M190,276 Q${208+ex*0.5},284 ${226+ex*0.8},296`});
    const hy=top-4;A(E.heart,{d:`M182,${hy} C176,${hy-24} 196,${hy-40} 214,${hy-30} C${226+ex*0.3},${hy-22} 224,${hy-4} 214,${hy+2} Q196,${hy+6} 182,${hy} Z`});
    A(E.organs,{d:`M${Fx-4},${Fy+8} Q170,${cy+16} ${Bx+4},${By+8} L114,470 Q180,480 ${bf-14},460 Q${bf-8},420 ${Fx-4},${Fy+8} Z`});
    A(E.trach,{d:`M190,${Ly+24} L184,300 M184,300 L174,322 M184,300 L190,322`});
    A(E.eso,{d:`M177,${Ly-12} L176,${Ly+24} Q172,280 170,${Fy-6}`});
    A(E.phar,{x:182-P.pw/2,y:118,width:P.pw,height:Math.max(10,Ly-118-10),rx:P.pw/2});
    A(E.ringglow,{cy:Ly-12,r:6+P.ring*26,opacity:P.ring>0?0.25+0.55*P.ring*(0.85+0.15*Math.sin(t*12)):0});
    A(E.oral,{d:`M192,121 Q222,${118} 248,124 Q222,${136+P.amp*1.5} 192,121`});
    const tb=P.lo<0?-4:0,tr=Ly-30;A(E.tongue,{d:`M246,139 C240,${129+tb} 222,${123+tb} 206,${125+tb} C194,${127+tb} 189,${138+tb} 189,151 C189,${tr-10} 190,${tr-2} 194,${tr+4} C200,${tr+2} 204,${tr-8} 210,158 C220,155 232,152 240,146 Z`});
    E.tongueF.setAttribute('d',E.tongue.getAttribute('d'));
    A(E.lar,{transform:`translate(0,${Ly-212})`});E.lar.querySelector('rect').setAttribute('y',212-10);
    const fc=P.th?'#ff5a4f':'#f1e6da';A(E.vf,{y1:213,y2:213,stroke:P.amp>0?fc:'rgba(241,230,218,.45)'});
    const lead=(n,tx,ty,px,py)=>{A(E['l-'+n],{y:ty});A(E['ld-'+n],{x1:tx<100?tx+40:tx-3,y1:ty-3.5,x2:px,y2:py});A(E['ldd-'+n],{cx:px,cy:py});};
    lead('dia',276,Math.min(Fy+18,398),Fx-2,Fy);lead('lar',276,Math.max(188,Ly+6),205,Ly+1);lead('hy',276,Math.max(170,Ly-20),210,Ly-21);lead('epi',8,Math.max(174,Ly-24),186,Ly-24);
    if(this.lab['목 안']){const L=this.lab['목 안'];const px=182-P.pw/2+1,py=Math.min(172,Ly-26);A(L.ln,{x2:px,y2:py});A(L.dt,{cx:px,cy:py});}
    const pt=(n,px,py)=>{const L=this.lab[n];if(L){A(L.ln,{x2:px,y2:py});A(L.dt,{cx:px,cy:py});}};pt('심장',200,hy-16);pt('식도',176,Ly+34);
    A(E.scm,{d:'M150,142 Q192,192 224,242',stroke:P.ten?`rgba(255,90,79,${0.4+0.55*P.ten})`:'rgba(184,84,77,.35)',filter:P.ten?`url(#${this.id}glow)`:''});
    A(E['l-tense'],{y:Ly+20});E['l-tense'].textContent=P.ten>0.5?'목에 힘!':'';
    // 숨의 흐름
    const ptsOut=[[176,330],[184,300],[190,Ly+8],[190,Ly-4],[182,122],[205,124],[250,126],[300,124]];
    const pts=P.air<0?[[300,124],[250,126],[205,124],[182,122],[190,Ly-4],[184,300],[176,330]]:ptsOut;
    const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const tot=L[L.length-1];
    const at=s=>{const d=s*tot;let i=1;while(i<L.length-1&&L[i]<d)i++;const k=(d-L[i-1])/(L[i]-L[i-1]||1);return[pts[i-1][0]+(pts[i][0]-pts[i-1][0])*k,pts[i-1][1]+(pts[i][1]-pts[i-1][1])*k];};
    const spd=Math.abs(P.air)*0.35;
    this.parts.forEach((c,i)=>{if(i>=18){if(!P.leak){c.setAttribute('opacity',0);return;}const s=((t*1.6+i*0.13)%1);const x=190+s*80+Math.sin(i*7+t*9)*s*14,y=Ly-6-s*40+Math.cos(i*5+t*8)*s*16;
        A(c,{cx:x,cy:y,fill:'#8fb8ff',opacity:(1-s)*0.9});return;}
      if(!P.air){c.setAttribute('opacity',0);return;}
      const s=((t*spd+i/18)%1),[x,y]=at(s),j=Math.sin(i*12.9)*4;A(c,{cx:x+j*(1-Math.abs(s-0.5)),cy:y,fill:P.air<0?'#9fe3ff':'#cfeaff',opacity:Math.sin(Math.PI*s)*0.9});});
    // 소리 물결
    const col=P.th?'#ff6b5e':P.leak?'#8fb8ff':'#ffd36b';
    this.wv.forEach((p,i)=>{if(!P.wave){p.setAttribute('opacity',0);return;}const s=((t*0.9+i/3)%1),x=262+s*58,h=8+s*14,jit=P.th?Math.sin(t*40+i)*4:0;
      A(p,{d:`M${x},${128-h} Q${x+10+s*6+jit},${128-jit} ${x},${128+h}`,stroke:col,'stroke-width':1+P.ring*2.2+(P.th?1:0),opacity:(1-s)*P.wave,'stroke-dasharray':P.leak?'3 3':'none',filter:P.ring>0.5?`url(#${this.id}glow)`:''});});
    // 성대 (후두경 시야): 앞쪽이 위
    const a=P.gap+(P.amp>0?P.amp*Math.abs(Math.sin(t*2*Math.PI*7)):0),th=P.th||0,ff=P.th?'#ff5a4f':'#efe5d9';
    A(E.lf,{d:`M300,24 Q${299-a*0.6},48 ${300-a},72 L${287-th},72 Q${284-th},48 291,24 Z`,fill:ff});
    A(E.rf,{d:`M300,24 Q${301+a*0.6},48 ${300+a},72 L${313+th},72 Q${316+th},48 309,24 Z`,fill:ff});
    /* 문제 효과 */
    const fx=P.fx||{},pu=0.55+0.45*Math.abs(Math.sin(t*4.2));
    const nk=fx.neck||0;A(E['fx-neck'],{cy:Ly-6,opacity:nk*pu});A(E['fx-neckline'],{d:`M166,${Ly-50} Q160,${Ly} 170,${Ly+40} M226,${Ly-46} Q232,${Ly} 222,${Ly+40}`,opacity:nk*0.9});
    A(E.scm,{stroke:nk?`rgba(255,90,79,${0.5+0.5*pu})`:E.scm.getAttribute('stroke')});
    A(E['fx-mist'],{cy:Ly+2,rx:22+8*Math.sin(t*3),opacity:(fx.breathy||0)*(0.5+0.4*Math.sin(t*5))});
    const dz=fx.dia||0;A(E['fx-dia'],{d:E.diaph.getAttribute('d'),opacity:dz*0.75*pu});
    if(dz){A(E.diaph,{stroke:'#ff6b5e'});for(let i=0;i<3;i++){const ph=((t*0.9+i/3)%1),x=140+i*30,y=top+40-ph*34;A(E['fa'+i],{d:`M${x-7},${y+6} L${x},${y} L${x+7},${y+6}`,opacity:Math.sin(Math.PI*ph)});}A(E['fx-arrows'],{opacity:dz});}
    else{A(E.diaph,{stroke:`url(#${this.id}dia)`});A(E['fx-arrows'],{opacity:0});}
    const sz=fx.sh||0;A(E['fx-sh'],{d:E.clav.getAttribute('d'),opacity:sz*0.8*pu});A(E['fx-sharr'],{opacity:sz*pu,transform:`translate(0,${-shy-4*Math.abs(Math.sin(t*4))})`});
    /* 이름표가 문제를 직접 말함: 빨간 받침 + 흰 글씨, 짧은 두 줄 */
    const tag=(key,lines,base,color)=>{const T=E['l-'+key],R=E['tg-'+key],sig=lines?lines.join('|')+color:'';
      if(T._sig!==sig){T._sig=sig;if(lines){T.innerHTML=lines.map((l,i)=>`<tspan x="${T.getAttribute('x')}" dy="${i?13:0}">${l}</tspan>`).join('');}else T.textContent=base;
        T.setAttribute('fill',lines?'#fff':AN.txt);T.setAttribute('font-weight',lines?'800':'400');T.setAttribute('font-size',lines?'11':'10.5');}
      if(lines){const b=T.getBBox();A(R,{x:b.x-5,y:b.y-3,width:b.width+10,height:b.height+6,fill:color,opacity:0.85+0.15*pu});}else R.setAttribute('opacity',0);};
    tag('dia',dz?['숨이','출렁여요']:null,'횡격막',AN.red);
    tag('lar',nk?['소리가','눌린 듯해요']:fx.breathy?['숨이','섞여요']:null,'후두·성대',nk?AN.red:'#2f6fd6');
    E['l-sh'].setAttribute('y',226-shy);tag('sh',sz?['어깨가','올라갔어요']:null,'',AN.red);
    if(nk)E['l-tense'].textContent='';
    this.cmpDraw(P.pitch);
    E.fstate.textContent=P.air<0||P.gap>=12?'활짝 열림 (숨 들어감)':P.amp===0?(P.gap===0?'꽉 닫힘 (숨을 막음)':'살짝 열림'):P.th?'세게 눌려 닫힘':P.leak?'뒤쪽에 틈이 남음 (숨 샘)':'부드럽게 닫히며 떨림';
  }
}
function captionFor(st,ph){const chest=st.breath==='chest';
  if(ph==='inhale')return chest?'숨이 가슴과 어깨로 얕게 들어가요. 횡격막(붉은 갈색 띠)이 거의 내려가지 않고 아랫배는 오히려 들어가요.':'코와 입으로 조용히 들이쉬면 횡격막(붉은 갈색 띠)이 아래로 내려가 폐가 아래로 길어져요. 아랫배·옆구리·등이 넓어지고 어깨는 그대로예요.';
  if(ph==='set')return st.tension||st.folds==='pressed'?'소리를 내기 바로 앞에 숨을 목에서 꽉 막아요. 성대가 미리 세게 닫혀 있어요.':chest?'숨이 위쪽에만 차 있어서 버틸 힘이 적어요.':'넓어진 갈비뼈를 그대로 둔 채, 숨을 멈추지 않고 소리 낼 준비를 해요. 목 안은 하품하기 바로 앞처럼 열려 있어요.';
  if(ph==='phon'){const p=[];
    p.push(st.folds==='pressed'?'성대를 세게 눌러 붙이고(빨간 성대) 목 근육으로 소리를 밀어내요. 후두가 올라가서 소리가 거칠고 좁아져요.':st.folds==='breathy'?'성대 사이에 틈이 남아 숨이 새어 나가요(흩어지는 파란 점). 소리가 흐리고 숨이 빨리 바닥나요.':'성대가 부드럽게, 끝까지 닫히며 떨어요.');
    p.push(st.support==='collapse'?'갈비뼈와 배가 한꺼번에 꺼져서 숨이 쏟아져요. 음 끝이 작아지고 처져요.':st.support==='weak'?'횡격막이 너무 빨리 올라와서 숨이 일찍 줄어들어요.':'횡격막은 천천히 올라오지만 옆구리는 넓게 버텨요. 이것이 "숨 받침"이에요.');
    p.push(st.pharynx==='narrow'?'목 안이 좁아 멀리 가는 울림이 생기지 않아요.':st.folds!=='breathy'?'넓은 목 안에서 금빛 울림이 생겨 소리가 앞으로 뻗어요.':'');
    return p.filter(Boolean).join(' ');}
  return '숨을 편안히 내려놓고 다음 숨을 들이쉴 준비를 해요.';}
const XR={L:null,R:null,T:null,stL:XPRESETS.chest.st,stR:GOOD_ST,lastPh:'',lastCycle:-1,t0:performance.now(),liveTxt:0};
function xrBuildPresets(){$('xrPreset').innerHTML=Object.entries(XPRESETS).map(([k,p])=>`<option value="${k}">${p.name}</option>`).join('');$('xrPreset').value=S.lastDiag?'last':'chest';xrRefresh();}
function xrRefresh(){if(!$('xrPreset').options.length)return;const k=$('xrPreset').value;
  if(k==='last'&&!S.lastDiag){$('xrEvL').textContent='아직 녹음이 없어요. 이 화면에서 한 음을 녹음하면 그 결과가 여기에 그려져요.';XR.stL=XPRESETS.chest.st;}
  else if(k==='last'){XR.stL=stateFromDiag(S.lastDiag);const iss=S.lastDiag.F.filter(f=>f.level!=='good');
    $('xrEvL').innerHTML=iss.length?'녹음에서 찾은 것: '+iss.map(f=>`${f.title} (${f.ev})`).join(' · '):'녹음에서 크게 고칠 곳을 찾지 못했어요. 오른쪽 그림과 거의 같아요.';}
  else{XR.stL=XPRESETS[k].st;$('xrEvL').textContent='보기로 든 그림이에요. "내 마지막 녹음 결과"를 고르면 내 녹음대로 그려져요.';}
  const st=XR.stL,fx=[];if(st.breath==='chest'||st.support!=='steady')fx.push(EX.breath);if(st.folds==='pressed'||st.tension)fx.push(EX.sovt);
  if(st.folds==='breathy')fx.push(EX.onset);if(st.larynx==='high')fx.push(EX.larynx);if(st.pharynx==='narrow')fx.push(EX.ring);
  $('xrFixR').innerHTML=(fx.length?fx:[EX.messa]).join('<br><br>');XR.lastPh='';}
$('xrPreset').onchange=xrRefresh;
$('xrGo').onclick=()=>{showTab('xray');$('xrPreset').value='last';xrRefresh();};
function liveParams(){const r=liveCore();if(!r)return bodyParams(GOOD_ST,'set',1);const{P,h,rg,st}=r;
  if(performance.now()-XR.liveTxt>300){XR.liveTxt=performance.now();$('xrCapL').textContent=`지금 소리로 짐작한 그림이에요. 성대는 ${st.folds==='pressed'?'눌린 쪽':st.folds==='breathy'?'바람이 섞인 쪽':'알맞은 균형'}이에요. 숨은 마이크로 볼 수 없어서 그림에서는 그대로 두었어요.`;}
  return P;}
/* 마이크 최근 프레임으로 몸 상태 추정. 마이크가 꺼졌거나 0.45초 넘게 소리가 없으면 null */
function liveCore(){if(!S.stream)return null;const now=performance.now()/1000;const rec=S.live.slice(-8).filter(f=>f.voiced&&now-f.t<0.45);if(!rec.length)return null;
  const hs=rec.map(f=>f.h1h2).filter(v=>v!=null).map(v=>v-(CAL.mic?CAL.mic.h1h2:0)),rs=rec.map(f=>f.ring).filter(v=>v!=null).map(v=>v-(CAL.mic?CAL.mic.ring:0));
  const o1=curOpt(),f0m=median(rec.map(f=>f.f0));const h=hs.length?h1h2Corr(median(hs),f0m,o1.voice,o1.vowel):4,rg=rs.length?median(rs):-15;
  /* 연구 반영(1.0.9): 여성 고음은 공명 맞추기로 H1이 커져 '숨 섞임'으로 잘못 보이고(Joliveau 2004), 울림 봉우리 대신 공명 맞추기를 써서 울림 판정이 맞지 않음 → 판정하지 않음 */
  const fem=!!(VOICES[o1.voice]||{}).female,hiF=fem&&f0m>500,ringOff=fem&&f0m>440;
  const st={...GOOD_ST,folds:h<-2?'pressed':(h>10&&!hiF)?'breathy':'balanced',pharynx:(rg<-22&&!ringOff)?'narrow':'open'};st.tension=st.folds==='pressed';
  const P=bodyParams(st,'phon',0.3);
  const bc=window.BodyCam&&BodyCam.on?BodyCam.live():null; // 카메라가 켜져 있으면 실제 어깨·턱 움직임을 그림에 반영
  if(bc&&bc.rise!=null){P.sh=Math.max(0,Math.min(1,bc.rise/3));if(bc.chinUp>=6){P.ten=1;P.lo=-10;}}
  P.wave=Math.max(0.2,Math.min(1.2,(mean(rec.map(f=>f.db))+50)/30));
  P.ring=st.folds==='breathy'?0.12:Math.max(0.1,Math.min(1,(rg+30)/18));
  /* 숨 지지: 횡격막은 소리로 직접 볼 수 없어서, 최근 1.5초 소리 세기가 출렁이는 정도(+카메라의 어깨)로 추정 */
  const lng=S.live.filter(f=>f.voiced&&now-f.t<1.5),dbs=lng.map(f=>f.db),span=lng.length?lng[lng.length-1].t-lng[0].t:0;
  const sm=dbs.map((_,i)=>{const w=dbs.slice(Math.max(0,i-6),i+7);return w.reduce((a,b)=>a+b,0)/w.length;}),wob=span>=0.8&&dbs.length>12?std(sm):0,shUp=bc&&bc.rise!=null&&bc.rise>=1.5;
  const fx={neck:st.folds==='pressed'?Math.min(1,0.45+(-2-h)/8):0,breathy:st.folds==='breathy'?Math.min(1,0.4+(h-10)/10):0,dia:Math.max(wob>3.5?Math.min(1,(wob-3.5)/3+0.4):0,shUp?0.8:0),sh:shUp?1:0};
  if(bc&&bc.chinUp>=6)fx.neck=1;
  if(fx.dia){P.dd=Math.min(P.dd,0.15);P.b=Math.min(P.b,0.1);}
  P.fx=fx;const mf=hzToMidi(f0m),mr=Math.round(mf);P.pitch={name:noteKo(mr),cents:(mf-mr)*100};
  return{P,h,rg,st,f0:f0m,bc,fx,wob,ringOff};}
/* 문제점을 짧은 한 줄로: [등급, 제목, 고치는 법] — 위가 더 급함. '내 몸' 화면과 옆 패널이 같이 씀 */
function probs(r){if(!r)return[];const L=[],{st,rg,fx,P}=r;
  if(fx.sh)L.push(['bad','어깨가 올라갔어요','어깨 내리고 숨은 아래로']);
  if(fx.dia)L.push(['bad','숨이 출렁여요','옆구리를 넓게 버티며 고르게']);
  if(st.folds==='pressed')L.push(['bad','소리가 눌린 듯해요','힘으로 밀지 말고 조금 가볍게']);
  else if(st.folds==='breathy')L.push(['warn','숨이 섞여요','"응" 하듯 성대를 살짝 모아요']);
  if(rg<=-22&&!r.ringOff)L.push(['warn','울림이 약해요','입 안 뒤쪽을 넓게']);
  const c=P.pitch?P.pitch.cents:0;if(Math.abs(c)>30)L.push(['warn',c>0?'음이 조금 높아요':'음이 조금 낮아요','모범 소리를 다시 들어요']);
  if(!L.length)L.push(['good','좋아요! 이대로','이 느낌을 기억하세요']);
  return L;}
const probHTML=L=>L.map(([lv,t,f])=>`<li class="pb ${lv}"><b>${t}</b><small>${f}</small></li>`).join('');
/* '내 몸' 메인 화면 */
const ST={txt:0,key:''};
function stageParams(now){const r=liveCore();
  if(now-ST.txt>300){ST.txt=now;const k=r?'on':S.stream?'quiet':'off';
    $('stLive').textContent=k==='on'?'소리 나는 중':k==='quiet'?'듣는 중':'쉬는 중';$('stLive').className='bs-live '+k;
    const html=r?probHTML(probs(r)):window.F3cue?F3cue(k):k==='quiet'?'<li class="pb idle"><b>"아—" 해 보세요</b><small>소리를 내면 바로 몸 속이 움직여요</small></li>':'<li class="pb idle"><b>마이크를 켜 주세요</b><small>켜고 "아—" 하면 문제가 바로 보여요</small></li>';
    if(html!==ST.key){ST.key=html;$('stProb').innerHTML=html;}
    const on=!!S.stream;$('stMic').classList.toggle('on',on);$('stMicL').textContent=on?'마이크 켜짐':'마이크 켜기';}
  return r?r.P:bodyParams(GOOD_ST,'set',1);}
function stageNext(){const el=$('stNext');if(!el||typeof crsRecommend!=='function')return;
  const A=CRS.act&&!CRS.act.finished&&crsFind(CRS.act.id),c=A||crsRecommend().c;if(!c)return;
  const n=A?CRS.act.done.filter(Boolean).length:0;
  el.innerHTML=`<div class="k">${A?'이어서 할 묶음 연습':'오늘 할 것'}</div><b>${c.name}</b><small>${A?`${n}/${c.steps.length}단계 · `:''}약 ${c.min}분</small><button class="btn primary sm" id="stGo"><svg class="i"><use href="#i-play"/></svg>${A?'이어서 하기':'시작'}</button>`;
  $('stGo').onclick=()=>A?crsGoStep():crsStart(c.id);}
$('stMic').onclick=()=>$('micBtn').click();
$('stPlay').onclick=()=>$('playTarget').click();
/* 옆 패널: 어느 화면에서든 실시간 */
const BS={txt:0,was:null};
function sideParams(now){const r=liveCore();
  if(now-BS.txt>250){BS.txt=now;const k=r?'on':S.stream?'quiet':'off';
    if(k!==BS.was||r){BS.was=k;$('bsLive').textContent=k==='on'?'소리 나는 중':k==='quiet'?'듣는 중':'쉬는 중';$('bsLive').className='bs-live '+k;
      if(!r){$('bsChips').innerHTML='';$('bsCap').textContent=k==='quiet'?'소리를 내면 바로 움직여요. 지금은 쉬는 자세예요.':'마이크를 켜고 소리를 내면 성대·목·울림이 이 그림에서 바로 움직여요.';}
      else{const{st,rg,f0,bc}=r,c=(lv,t)=>`<span class="chip ${lv}">${t}</span>`;
        const fo=st.folds==='pressed'?c('bad','성대 눌림'):st.folds==='breathy'?c('warn','바람 섞임'):c('good','성대 균형');
        const ph=st.pharynx==='narrow'?c('warn','목 안 좁음'):c('good','목 열림');const rn=rg>-14?c('good','울림 강함'):rg>-22?c('warn','울림 보통'):c('bad','울림 약함');
        const sh=bc&&bc.rise!=null&&bc.rise>=1.5?c('bad','어깨 들림'):'';const sp=r.fx.dia?c('bad','숨 받침 약함'):'';
        $('bsChips').innerHTML=fo+ph+rn+sp+sh;
        const L=probs(r);$('bsCap').innerHTML=`<b>${L[0][1]}</b> · ${L[0][2]}`;}}}
  return r?r.P:bodyParams(GOOD_ST,'set',1);}
/* 호흡 훈련 */
const TR={running:false,ph:'idle',t0:0,dur:1,results:[]};
function trainerParams(now){const u=Math.min(1,(now/1000-TR.t0)/TR.dur);
  if(TR.ph==='inhale')return bodyParams(GOOD_ST,'inhale',u);
  if(TR.ph==='hold'){const P=bodyParams(GOOD_ST,'set',1);P.gap=8;return P;}
  if(TR.ph==='hiss'){const P=bodyParams(GOOD_ST,'phon',u);P.amp=0;P.gap=7;P.wave=0;P.ring=0;P.air=0.8;return P;}
  return bodyParams(GOOD_ST,'rest',Math.min(1,u*2));}
async function trPhase(name,sec,label){TR.ph=name;TR.t0=performance.now()/1000;TR.dur=sec;const end=TR.t0+sec;
  while(TR.running){const left=end-performance.now()/1000;if(left<=0)break;$('trPacer').innerHTML=`${label}<br><span class="big">${Math.ceil(left)}</span>`;await sleep(100);}}
function evalHiss(fr,L){const nd=CAL.noiseDb!=null?CAL.noiseDb:-65,on0=fr.filter(f=>f.db>nd+10);
  /* 버틴 시간 = 가장 길게 이어진 구간(0.4초 안쪽 끊김은 이어진 것으로 본다). 예전에는 '마지막 소리 − 첫 소리'여서 도중에 쉬어도 길게 나왔다 */
  let on=[],cur=[];on0.forEach(f=>{if(cur.length&&f.t-cur[cur.length-1].t>0.4){if(cur.length>on.length)on=cur;cur=[];}cur.push(f);});if(cur.length>on.length)on=cur;
  const broke=on0.length>on.length+5,dur=on.length?on[on.length-1].t-on[0].t:0;
  const mid=on.slice(Math.floor(on.length*0.1),Math.floor(on.length*0.9)).map(f=>f.db),sd=mid.length>10?std(mid):null,q=Math.floor(mid.length/4);
  const drop=q>3?mean(mid.slice(-q))-mean(mid.slice(0,q)):null;const notes=[];let lv='good';
  if(dur<L*0.8){notes.push(`목표 ${L}초 중 ${dur.toFixed(1)}초${broke?' 이어 내고 숨이 끊겼어요':'에서 숨이 끝났어요'}. 숨을 배·옆구리·등까지 낮게 채우고, 처음에 숨을 아껴 쓰세요.`);lv='bad';}
  if(sd!=null&&sd>3){notes.push(`"스" 소리가 출렁였어요. 갈비뼈를 넓게 버틴 채 가는 실을 뽑듯 고르게 내쉬세요.`);if(lv!=='bad')lv='warn';}
  if(drop!=null&&drop<-4){notes.push(`끝으로 갈수록 약해졌어요. 옆구리가 일찍 꺼지고 있어요. 마지막 2초까지 넓게 버티세요.`);if(lv!=='bad')lv='warn';}
  if(!on.length){notes.length=0;notes.push('"스" 소리가 들리지 않았어요. 마이크에 조금 더 가까이에서 해 주세요.');lv='bad';}
  if(!notes.length)notes.push('아주 좋아요. 고르게, 끝까지 내쉬었어요.');
  return{목표초:L,유지초:+dur.toFixed(1),세기흔들림dB:sd!=null?+sd.toFixed(1):null,끝변화dB:drop!=null?+drop.toFixed(1):null,lv,평가:notes.join(' ')};}
async function runBreath(){if(TR.running){TR.running=false;S.abort=true;return;}if(!runLock('호흡 훈련'))return;if(!await ensureMic()){runFree('호흡 훈련');return;}
  TR.running=true;TR.stopped=false;TR.results=[];$('trStart').textContent='멈추기';$('trRes').innerHTML='<tr><th>목표</th><th>버틴 시간</th><th>어땠나요</th></tr>';
  for(const L of [8,12,16]){if(!TR.running)break;
    await trPhase('inhale',4,'코로 천천히 들이쉬기<br><span class="muted">배·옆구리·등이 넓어지게, 어깨는 그대로</span>');if(!TR.running)break;
    await trPhase('hold',2,'숨 멈추기<br><span class="muted">목은 열고, 갈비뼈는 넓게 버티기</span>');if(!TR.running)break;
    const cap=captureFor(L);await trPhase('hiss',L,'"스—" 고르게 내쉬기<br><span class="muted">옆구리를 넓게 둔 채</span>');const fr=await cap;if(!TR.running)break;
    const r=evalHiss(fr,L);TR.results.push(r);const tr=document.createElement('tr');
    tr.innerHTML=`<td>${L}초</td><td><span class="chip ${r.lv}">${r.유지초}초</span></td><td>${r.평가}</td>`;$('trRes').appendChild(tr);
    TR.ph='rest';TR.t0=performance.now()/1000;TR.dur=3;$('trPacer').innerHTML='쉬기<br><span class="muted">어깨 힘을 빼고 편하게</span>';await sleep(3000);}
  const done=TR.running;TR.stopped=!done;TR.running=false;runFree('호흡 훈련');TR.ph='idle';$('trStart').textContent='시작';
  $('trPacer').innerHTML=done?'끝났어요. 결과를 보고 한 번 더 해 보세요.':'멈췄어요.';if(TR.results.length)markFresh();
  // 세 라운드를 모두 마쳤을 때만 완료로 치고 기록에 남김
  if(done&&TR.results.length){const sc=Math.round(mean(TR.results.map(r=>Math.min(1,r.유지초/r.목표초)*(r.lv==='good'?100:r.lv==='warn'?80:60))));
    const h=load('bc_hist',[]);h.unshift({t:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),v:VOICES[$('voice').value].name,vw:'호흡',n:'호흡 "스—" 8·12·16초',sc,dur:+TR.results.reduce((a,r)=>a+r.유지초,0).toFixed(1),c:null,vr:null,ring:null,h:null,top:(TR.results.find(r=>r.lv!=='good')||{평가:'—'}).평가.slice(0,30)});store('bc_hist',h.slice(0,200));
    window.markLesson&&markLesson('breath',{score:sc});}}
$('trStart').onclick=runBreath;
function xrLoop(now){requestAnimationFrame(xrLoop);
  if(!XR.L){XR.L=new XRay($('xrL'));XR.R=new XRay($('xrR'));XR.T=new XRay($('xrT'));XR.S=new XRay($('xrS'));XR.M=new XRay($('xrM'));}
  const t=(now-XR.t0)/1000,[ph,u]=phaseAt(t),cyc=Math.floor(t/CYC),live=$('xrLive').checked;
  const vis=x=>x.host.offsetParent!==null,vL=vis(XR.L);
  if(vL)XR.L.update(live?liveParams():bodyParams(XR.stL,ph,u),t);if(vis(XR.R))XR.R.update(bodyParams(XR.stR,ph,u),t);
  if(vis(XR.S))XR.S.update(sideParams(now),t);
  if(vis(XR.M))XR.M.update(stageParams(now),t);
  if(vis(XR.T))XR.T.update(TR.ph!=='idle'?trainerParams(now):bodyParams(GOOD_ST,ph,u),t);
  if(ph!==XR.lastPh){XR.lastPh=ph;document.querySelectorAll('#xrBar span').forEach(s=>s.classList.toggle('on',s.dataset.p===ph));
    if(!live)$('xrCapL').textContent=captionFor(XR.stL,ph);$('xrCapR').textContent=captionFor(XR.stR,ph);}
  if($('xrSound').checked&&vL&&!document.hidden&&!live&&ph==='phon'&&XR.lastCycle!==cyc){XR.lastCycle=cyc;const side=cyc%2,c=ensureCtx(),o=curOpt();
    buildTone(c,{midi:o.midi,vowel:o.vowel,voice:o.voice,kind:side?'good':kindFor(XR.stL),dur:3.8},c.currentTime+0.02,S.master);
    $('xrHeadL').classList.toggle('playing',!side);$('xrHeadR').classList.toggle('playing',!!side);}
  if(!$('xrSound').checked){$('xrHeadL').classList.remove('playing');$('xrHeadR').classList.remove('playing');}}
requestAnimationFrame(xrLoop);


/* 옆 몸 그림 보이기·숨기기 (가로 화면) */
function sideSet(on){document.querySelector('.app').classList.toggle('noside',!on);try{localStorage.setItem('bc_side2',on?'1':'0');}catch(e){}}
$('sideBtn').onclick=()=>sideSet(document.querySelector('.app').classList.contains('noside'));
$('bsHide').onclick=()=>sideSet(false);
/* 단순화(1.0.10): 옆 몸 그림은 처음엔 숨김 — 다른 화면이 좁아져 헷갈림. '몸 그림' 단추로 켠 사람만 보임 */
try{sideSet(localStorage.getItem('bc_side2')==='1');}catch(e){sideSet(false);}

