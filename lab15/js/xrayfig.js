/* 배포본(최종본 3, finals/3/js/xray.js 6–246줄) 해부도를 화면과 떼어 그대로 옮김 — 새 디자인(v3.html)에서 씀. 사용자: "해부학 이미지는 배포했던 이미지가 더 좋았다" (2026-12-11)
   window.BCFig = {XRay, bodyParams, phaseAt, GOOD_ST, XPRESETS, kindFor, stateFromDiag} */
(function(){'use strict';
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
var XR_RM=null;function xrStill(){try{if(XR_RM===null)XR_RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):false;return !!((XR_RM&&XR_RM.matches)||document.documentElement.getAttribute('data-reduced')==='1');}catch(e){return false;}}
/* 해부도 색: 뼈(상아) · 연골(청회) · 근육(적갈) · 점막(분홍) · 폐(연분홍) */
const AN={bone:'#e6d8bd',boneE:'#b9a888',cart:'#a9c6d6',cartE:'#6f93a8',musc:'#b8544d',muscL:'#d0786c',muc:'#e59aa1',lung:'#e8a9ae',lungE:'#f3c9cb',skin:'#e2b596',lumen:'#1c0d12',txt:'#dfe7ee',lead:'rgba(223,231,238,.42)',red:'#d93a30'};
const XR_LABELS=[ // [글, 글 x, 글 y, 가리키는 x, 가리키는 y, 정렬]
  ['코 안',276,86,232,103,'start'],['입천장',276,100,224,117,'start'],['혀',276,156,224,141,'start'],['숨길',276,262,188,252,'start'],['가슴뼈',276,300,231,300,'start'],
  ['물렁입천장',8,128,181,128,'start'],['목 안',8,160,0,0,'start'],['목뼈',8,224,153,214,'start'],['식도',8,248,0,0,'start'],['갈비뼈',8,264,116,266,'start'],['폐',8,318,140,306,'start']/* 고침 재리뷰 D14: 갈비뼈·폐 이름표 떼기 */,['심장',8,338,0,0,'start'],['등뼈',8,410,113,410,'start']];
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
      <path class="fx-neckline" fill="none" stroke="#E5484D" stroke-width="3" stroke-dasharray="5 4" opacity="0"/>
      <ellipse class="fx-mist" cx="196" rx="26" ry="18" fill="url(#${id}mistg)" opacity="0"/>
      <path class="fx-dia" fill="none" stroke="#E5484D" stroke-width="16" stroke-linecap="round" opacity="0" filter="url(#${id}glow)"/>
      <g class="fx-arrows" fill="none" stroke="#ff7a6e" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0">
        <path class="fa0"/><path class="fa1"/><path class="fa2"/></g>
      <path class="fx-sh" fill="none" stroke="#E5484D" stroke-width="10" stroke-linecap="round" opacity="0" filter="url(#${id}glow)"/>
      <g class="fx-sharr" fill="none" stroke="#ff7a6e" stroke-width="2.6" stroke-linecap="round" opacity="0"><path d="M150,226 l0,-14 m-5,5 l5,-5 l5,5"/><path d="M220,226 l0,-14 m-5,5 l5,-5 l5,5"/></g>
    </g>
    <g class="labels" font-size="10.5" fill="${AN.txt}" font-family="Pretendard Variable, sans-serif"></g>
    <g font-size="10.5" fill="${AN.txt}" font-family="Pretendard Variable, sans-serif">
      <line class="ld-dia" stroke="${AN.lead}" stroke-width=".8"/><circle class="ldd-dia" r="1.6" fill="${AN.txt}"/><text class="l-dia" x="276">횡격막</text>
      <line class="ld-lar" stroke="${AN.lead}" stroke-width=".8"/><circle class="ldd-lar" r="1.6" fill="${AN.txt}"/><text class="l-lar" x="276">성대</text>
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
      <path class="cmp-ok" fill="none" stroke="rgba(22,179,100,.8)" stroke-width="7"/>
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
    xrLab14(this);/* 더함(디자인 11차 D14) */
  }
  /* 나침반: 머리 중심(190,96), 반지름 92, 위쪽 130도. -50~+50 cent */
  cmpPt(c,r){const a=(270+c*1.3)*Math.PI/180;return[190+r*Math.cos(a),96+r*Math.sin(a)];}
  cmpInit(){const E=this.el,arc=(c0,c1,r)=>{const[a,b]=this.cmpPt(c0,r),[x,y]=this.cmpPt(c1,r);return`M${a.toFixed(1)},${b.toFixed(1)} A${r},${r} 0 0 1 ${x.toFixed(1)},${y.toFixed(1)}`;};
    E['cmp-arc'].setAttribute('d',arc(-50,50,92));E['cmp-ok'].setAttribute('d',arc(-10,10,92));
    let h='';for(let c=-50;c<=50;c+=10){const[a,b]=this.cmpPt(c,c===0?80:85),[x,y]=this.cmpPt(c,99);h+=`<line x1="${a.toFixed(1)}" y1="${b.toFixed(1)}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"${c===0?' stroke="#16B364" stroke-width="2.4"':''}/>`;}
    E['cmp-ticks'].innerHTML=h;const[lx,ly]=this.cmpPt(-50,108),[hx,hy]=this.cmpPt(50,108);
    this.el['cmp-lo'].setAttribute('x',lx);this.el['cmp-lo'].setAttribute('y',ly+3);this.el['cmp-hi'].setAttribute('x',hx);this.el['cmp-hi'].setAttribute('y',hy+3);this.cmpC=0;}
  cmpDraw(p){const E=this.el;if(!p){E.cmp.setAttribute('opacity',0);return;}E.cmp.setAttribute('opacity',1);
    this.cmpC+=(Math.max(-50,Math.min(50,p.cents))-this.cmpC)*0.35;const c=this.cmpC,ac=Math.abs(p.cents),col=ac<=20?'#16B364':ac<=30?'#F5A400':'#E5484D';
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
    const fc=P.th?'#E5484D':'#f1e6da';A(E.vf,{y1:213,y2:213,stroke:P.amp>0?fc:'rgba(241,230,218,.45)'});
    const lead=(n,tx,ty,px,py)=>{if(tx>100&&this._rx)tx=this._rx;A(E['l-'+n],{y:ty});A(E['ld-'+n],{x1:tx<100?tx+(this._leftW&&this._leftW[n]||40):tx-3,y1:ty-3.5,x2:px,y2:py});A(E['ldd-'+n],{cx:px,cy:py});};
    lead('dia',276,Math.min(Fy+18,398),Fx-2,Fy);lead('lar',276,Math.max(188,Ly+6),205,Ly+1);lead('hy',276,Math.max(170,Ly-20),210,Ly-21);lead('epi',8,Math.max(174,Ly-24),186,Ly-24);
    if(this.lab['목 안']){const L=this.lab['목 안'];const px=182-P.pw/2+1,py=Math.min(172,Ly-26);A(L.ln,{x2:px,y2:py});A(L.dt,{cx:px,cy:py});}
    const pt=(n,px,py)=>{const L=this.lab[n];if(L){A(L.ln,{x2:px,y2:py});A(L.dt,{cx:px,cy:py});}};pt('심장',200,hy-16);pt('식도',176,Ly+34);
    A(E.scm,{d:'M150,142 Q192,192 224,242',stroke:P.ten?`rgba(255,90,79,${0.4+0.55*P.ten})`:'rgba(184,84,77,.35)',filter:P.ten?`url(#${this.id}glow)`:''});
    A(E['l-tense'],{y:Ly+20});{const lt=P.ten>0.5&&!(P.fx&&P.fx.neck)?'목에 힘!':'';if(E['l-tense'].textContent!==lt)E['l-tense'].textContent=lt;}/* bc-67: 매 장 넣었다 지우지 않음 */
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
    const col=P.th?'#E5484D':P.leak?'#F5A400':'#16B364';/* bc-59(사용자): 소리 색 = 쨍한 초록·노랑·빨강(bc-57 색) */
    this.wv.forEach((p,i)=>{if(!P.wave){p.setAttribute('opacity',0);return;}const s=((t*0.9+i/3)%1),x=262+s*58,h=8+s*14,jit=P.th&&!xrStill()?Math.sin(t*7+i)*3:0;
      A(p,{d:`M${x},${128-h} Q${x+10+s*6+jit},${128-jit} ${x},${128+h}`,stroke:col,'stroke-width':1+P.ring*2.2+(P.th?1:0),opacity:(1-s)*P.wave,'stroke-dasharray':P.leak?'3 3':'none',filter:P.ring>0.5?`url(#${this.id}glow)`:''});});
    // 성대 (후두경 시야): 앞쪽이 위
    /* 고침 12-13: 성대 떨림 = 느리고 부드러운 물결(초당 1.6번, 매 프레임 깜빡임 없음). 움직임 줄이기면 멈춤 */const a=P.gap+(P.amp>0?P.amp*(xrStill()?0.5:0.5-0.5*Math.cos(t*2*Math.PI*1.6)):0),th=P.th||0,ff=P.th?'#E5484D':'#efe5d9';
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
      if(lines){/* bc-67: 글·자리가 그대로면 크기를 다시 재지 않음 */const bk=sig+T.getAttribute('x')+','+T.getAttribute('y');if(T._bk!==bk||!T._bb||!T._bb.width){T._bk=bk;T._bb=T.getBBox();}const b=T._bb;A(R,{x:b.x-5,y:b.y-3,width:b.width+10,height:b.height+6,fill:color,opacity:0.85+0.15*pu});}else R.setAttribute('opacity',0);};
    tag('dia',dz?['숨이','출렁여요']:null,'횡격막',AN.red);
    tag('lar',nk?['소리가','눌린 듯해요']:fx.breathy?['숨이','섞여요']:null,'성대',/* 더함(디자인 11차 D14): 14px 이름표가 그림 안에 들어가게 짧게 */nk?AN.red:'#2f6fd6');
    E['l-sh'].setAttribute('y',226-shy);tag('sh',sz?['어깨가','올라갔어요']:null,'',AN.red);
    if(nk&&E['l-tense'].textContent)E['l-tense'].textContent='';
    this.cmpDraw(P.pitch);
    const fs=P.air<0||P.gap>=12?'활짝 열림 (숨 들어감)':P.amp===0?(P.gap===0?'꽉 닫힘 (숨을 막음)':'살짝 열림'):P.th?'세게 눌려 닫힘':P.leak?'뒤쪽에 틈이 남음 (숨 샘)':'부드럽게 닫히며 떨림';if(E.fstate.textContent!==fs)E.fstate.textContent=fs;/* bc-67: 같은 글을 매 장 다시 넣으면 앱 전체 모양을 다시 계산함(css :has) */
  }
}
/* ---------- 더함(디자인 11차 D14): 해부도 이름표 — 꼭 필요한 4개(폐·갈비뼈·횡격막·성대)만 14px 진한 글씨로 늘 보이고,
   나머지는 그림을 누르면 13px로 나타남(0.15초). 그림 아래 한 줄 안내. 글씨 크기는 그림이 화면에 그려진 폭에 맞춰 늘 14px이 되게 --xr-k로 맞춤 ---------- */
var XR_MAJ={'갈비뼈':1,'폐':1};
function xrCss(){if(document.getElementById('xrLab14'))return;var st=document.createElement('style');st.id='xrLab14';
  st.textContent='.xr-host{cursor:pointer;-webkit-tap-highlight-color:transparent}'+
  '.xr-host text.xr-maj:not([font-weight="800"]){font-size:calc(14px * var(--xr-k,1));font-weight:700;fill:#191F28}'+
  '.xr-host .xr-min{opacity:0;transition:opacity .15s ease}.xr-host.xr-all .xr-min{opacity:1}'+
  '.xr-host text.xr-min{font-size:min(calc(13px * var(--xr-k,1)),14px);/* 작은 그림에서는 이름표끼리 겹치지 않게 그림 단위 14까지만 */font-weight:600;fill:#4E5968}'+
  '.xr-hint{align-self:stretch;margin:6px 0 0;font-size:13px;line-height:18px;font-weight:600;color:#4E5968;text-align:center}'+'.xr-host .xr-tiny{display:none}.xr-inset-cap{align-self:stretch;margin:6px 0 0;font-size:14px;line-height:20px;font-weight:600;color:#4E5968;text-align:center}@media (max-height:700px){.xr-inset-cap{display:none}}'+/* 낮은 화면에서는 아래 단추를 밀지 않게 숨김 *//* 고침 재리뷰 D14: 작은 원 안 9px 글씨는 숨기고 그림 아래 14px 한 줄로 */
  '.xr-host.br-on .l-lar,.xr-host.br-on .ld-lar,.xr-host.br-on .ldd-lar{opacity:.22}'+/* 숨 쉬기 진행 중에는 다른 이름표처럼 흐리게(숨 단계 꼬리표와 겹치지 않게) */
  '.xr-host{max-width:343px}.xr-host > svg{overflow:visible}'+/* 작은 그림에서 14px 이름표(횡격막 등)가 그림 밖 여백으로 넘쳐도 잘리지 않게 *//* 폭 상한만. 높이에 맞춘 크기는 v3breath·v3final 규칙(아래 단추를 밀지 않게) 그대로 */
  '.anat-wrap svg{max-width:343px}.anat-wrap svg .anat-maj{font-size:calc(14px * var(--ak,1));font-weight:700;fill:#191F28}'+
  '.anat-wrap svg .anat-min{opacity:0;transition:opacity .15s ease;font-size:calc(13px * var(--ak,1));font-weight:600;fill:#4E5968}.anat-wrap svg.anat-all .anat-min{opacity:1}'+
  '@media (prefers-reduced-motion:reduce){.xr-host .xr-min,.anat-wrap svg .anat-min{transition:none}}';
  document.head.appendChild(st);}
function xrLab14(xr){var host=xr.host,svg=host.querySelector('svg');if(!svg)return;xrCss();
  var lg=xr.q('.labels'),L=xr.lab,k;
  for(k in L){var maj=!!XR_MAJ[k];[L[k].ln,L[k].dt].forEach(function(n){n.classList.add(maj?'xr-maj-ln':'xr-min');});}
  [].forEach.call(lg.querySelectorAll('text'),function(t){t.classList.add(XR_MAJ[t.textContent]?'xr-maj':'xr-min');});
  ['dia','lar'].forEach(function(n){var t=xr.q('.l-'+n);if(t)t.classList.add('xr-maj');});
  ['hy','epi'].forEach(function(n){['.l-','.ld-','.ldd-'].forEach(function(p){var e=xr.q(p+n);if(e)e.classList.add('xr-min');});});
  host.setAttribute('role','button');host.setAttribute('tabindex','0');host.setAttribute('aria-pressed','false');host.setAttribute('aria-label','몸 속 해부 그림. 누르면 이름이 더 나와요');
  function tog(){var on=host.classList.toggle('xr-all');host.setAttribute('aria-pressed',on?'true':'false');}
  host.addEventListener('click',tog);host.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();tog();}});
  /* 고침 재리뷰 D14: 작은 원(위에서 본 성대)·음정 반원의 9px 이하 글씨를 숨기고, 성대 상태는 그림 아래 한 줄로 */
  var ins=xr.q('.inset');if(ins)[].forEach.call(ins.querySelectorAll('text'),function(t){t.classList.add('xr-tiny');});['.cmp-lo','.cmp-hi'].forEach(function(c){var e=xr.q(c);if(e)e.classList.add('xr-tiny');});
  var wrap0=host.parentNode,fs=xr.q('.fstate');if(wrap0&&fs&&!wrap0.querySelector('.xr-inset-cap')){var cap=document.createElement('p');cap.className='xr-inset-cap';cap.setAttribute('aria-live','off');wrap0.appendChild(cap);
    var syncCap=function(){var v=fs.textContent||'';var t=v?'작은 원은 위에서 본 성대예요 · '+v:'작은 원은 위에서 본 성대예요';if(cap.textContent!==t)cap.textContent=t;};syncCap();if(window.MutationObserver)new MutationObserver(syncCap).observe(fs,{childList:true,characterData:true,subtree:true});}
  var wrap=host.parentNode;if(wrap&&!wrap.querySelector('.xr-hint')){var h=document.createElement('p');h.className='xr-hint';h.textContent='그림을 누르면 이름이 더 나와요';wrap.appendChild(h);}
  xr._leftW={};
  /* bc-67: 그림을 담은 판이 넘치는 것을 자를 때(부르면서 확인하기)만, 잘리는 이름표를 판 가장자리에서 6px 안으로 옮김. 그림 크기·자리는 그대로. 다른 화면은 원래 자리 */
  function inPanel(t){var x0=t._x0!=null?t._x0:(t._x0=+t.getAttribute('x')),x=x0,w=host.parentNode,m=svg.getScreenCTM();
    if(w&&m&&m.a>0&&getComputedStyle(w).overflowX!=='visible'){var r=w.getBoundingClientRect(),lo=(r.left+6-m.e)/m.a,hi=(r.right-6-m.e)/m.a;
      if(r.width>0){if(x0<100)x=Math.max(x0,lo);else{var n=t.getComputedTextLength();if(n>0)x=Math.min(x0,Math.max(lo,hi-n));}}}
    x=Math.round(x*10)/10;if(+t.getAttribute('x')!==x){t.setAttribute('x',x);[].forEach.call(t.querySelectorAll('tspan'),function(p){p.setAttribute('x',x);});}return x;}
  function fit(){var w=svg.getBoundingClientRect().width;if(!(w>0))return;host.style.setProperty('--xr-k',(340/w).toFixed(3));
    [].forEach.call(lg.querySelectorAll('text'),function(t){var x=t.getAttribute('text-anchor')==='start'?inPanel(t):+t.getAttribute('x');if(x<100&&t.getAttribute('text-anchor')==='start'){var lb=L[t.textContent];if(lb){try{lb.ln.setAttribute('x1',(x+t.getComputedTextLength()+3).toFixed(1));}catch(e){}}}});
    /* 오른쪽 이름표(횡격막·성대 …)도 판 끝에 닿으면 같은 만큼 안으로. 지시선 시작은 update()가 _rx로 맞춤 */
    for(var rk in L){var rt=L[rk].ln.nextSibling&&L[rk].dt.nextSibling;if(rt&&+rt._x0>100)L[rk].ln.setAttribute('x1',(+rt.getAttribute('x')-3).toFixed(1));}
    var rx=276;['dia','lar','hy'].forEach(function(n){var t=xr.q('.l-'+n);if(t){t._x0=276;rx=Math.min(rx,inPanel(t));}});
    ['dia','lar','hy'].forEach(function(n){var t=xr.q('.l-'+n),d=xr.q('.ld-'+n);if(t){t.setAttribute('x',rx);[].forEach.call(t.querySelectorAll('tspan'),function(p){p.setAttribute('x',rx);});}if(d)d.setAttribute('x1',rx-3);});xr._rx=rx<276?rx:0;
    var ep=xr.q('.l-epi');if(ep){try{xr._leftW.epi=Math.max(40,ep.getComputedTextLength()+3);}catch(e){}}}
  fit();if(window.ResizeObserver){new ResizeObserver(function(){fit();}).observe(svg);}else window.addEventListener('resize',fit);
  /* 이름표가 처음 숨겨진 채로 시작했다가 보이면 글자 폭이 바뀌므로 누를 때도 다시 맞춤 */host.addEventListener('click',function(){setTimeout(fit,0);});}
/* 디자인 해부도(겉보기 #fb · 부르면서 확인하기 #fb2) 이름표도 같은 규칙: 폐·갈비뼈·성대·횡격막은 늘, 후두·기관은 누르면 */
function anatLab14(id){var svg=document.getElementById(id);if(!svg||svg._lab14)return;svg._lab14=1;xrCss();
  [].forEach.call(svg.querySelectorAll('text.anat-label'),function(t){var c={'폐':'anat-maj','갈비뼈':'anat-maj','성대':'anat-maj','횡격막':'anat-maj','후두':'anat-min','기관':'anat-min'}[t.textContent];if(c)t.classList.add(c);});
  svg.style.cursor='pointer';svg.addEventListener('click',function(){svg.classList.toggle('anat-all');});
  function fit(){var w=svg.getBoundingClientRect().width;if(w>0)svg.style.setProperty('--ak',(340/w).toFixed(3));}
  fit();if(window.ResizeObserver)new ResizeObserver(fit).observe(svg);else window.addEventListener('resize',fit);}
try{anatLab14('fb');anatLab14('fb2');}catch(e){}
window.BCFig={XRay,bodyParams,phaseAt,GOOD_ST,XPRESETS,kindFor,stateFromDiag,ease};})();
/* ---------- 더함 12-13(사용자): 성대 그림 하나로 통일 — 이론 '성구와 파사지오'의 위에서 본 성대(회색 원 안 크림색 성대 두 개) ----------
   window.BCFolds.create(host, {w, amp, hz, mode}) → {svg, set(o), draw(t, on), destroy()}
   mode: good(부드럽게 닫힘) · pressed(세게 꽉 닫힘 — 두껍고 붉게, 작은 떨림) · leak(뒤쪽에 세모난 틈이 남음) · open(숨 쉴 때 열림)
   떨림은 느리고 작은 사인 물결(보이는 속도 1~3Hz, 실제 떨림수 흉내 아님). 움직임 줄이기면 멈춤. 어디에도 스스로 붙지 않음. */
(function(){
  var NS='http://www.w3.org/2000/svg';
  function mk(tag,at,par){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e;}
  function still(){try{return !!((window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)||document.documentElement.getAttribute('data-reduced')==='1');}catch(e){return false;}}
  function create(host,opts){
    var O={w:20,amp:12,hz:1.6,mode:'good'},k;for(k in (opts||{}))O[k]=opts[k];
    var svg=mk('svg',{viewBox:'0 0 200 200','class':'bc-folds','aria-hidden':'true'});
    mk('circle',{cx:100,cy:100,r:92,fill:'#8B95A1'},svg);/* 1차 리뷰 A15: 성대 원은 검정 대신 회색 */
    mk('ellipse',{cx:100,cy:100,rx:70,ry:78,fill:'#5B6672'},svg);
    var halo=mk('ellipse',{cx:100,cy:100,rx:58,ry:74,fill:'#E5484D','class':'bc-folds-halo',opacity:0},svg);
    var gl=mk('path',{fill:'#05080C','class':'gl'},svg);
    var L=mk('path',{fill:'#F2E3D5','class':'fl'},svg),R=mk('path',{fill:'#F2E3D5','class':'fl'},svg);
    if(host)host.appendChild(svg);
    var cur=-1;/* 틈이 갑자기 튀지 않게 조금씩 따라감 */
    function draw(t,on){
      var m=O.mode,w=O.w,amp=O.amp,st=still(),f=Math.max(1,Math.min(3,1.2+O.hz*0.5)),osc=st?0.5:0.5-0.5*Math.cos(t*Math.PI*2*f),a,top=0;
      if(on===false||m==='open')a=8+(st?0:3*Math.sin(t*1.4));
      else if(m==='pressed'){a=0.4+(st?0:0.5*(0.5-0.5*Math.cos(t*Math.PI*2*3)));w=w+9;}
      else if(m==='leak'){a=12+2*osc;top=1.2;}
      else a=1.5+amp*0.32*osc;
      if(cur<0||st)cur=a;else cur+=(a-cur)*0.25;a=cur;
      var red=m==='pressed'&&on!==false,col=red?'#F4B5AE':'#F2E3D5';
      if(L.getAttribute('fill')!==col){L.setAttribute('fill',col);R.setAttribute('fill',col);}
      halo.setAttribute('opacity',red?(st?0.4:(0.32+0.14*Math.sin(t*3)).toFixed(2)):0);
      /* 앞(위)은 붙어 있고 뒤(아래)가 열림. leak은 가운데까지 붙고 뒤쪽에만 세모 틈 */
      var mid=m==='leak'&&on!==false?a*0.18:a*0.6;
      L.setAttribute('d','M'+(100-top)+',34 Q'+(100-top-mid).toFixed(1)+',100 '+(100-a).toFixed(1)+',166 L'+(100-a-w).toFixed(1)+',166 Q'+(100-a-w-6).toFixed(1)+',100 '+(100-w*0.35).toFixed(1)+',34 Z');
      R.setAttribute('d','M'+(100+top)+',34 Q'+(100+top+mid).toFixed(1)+',100 '+(100+a).toFixed(1)+',166 L'+(100+a+w).toFixed(1)+',166 Q'+(100+a+w+6).toFixed(1)+',100 '+(100+w*0.35).toFixed(1)+',34 Z');
      gl.setAttribute('d','M'+(100-top)+',34 Q'+(100-top-mid).toFixed(1)+',100 '+(100-a).toFixed(1)+',166 L'+(100+a).toFixed(1)+',166 Q'+(100+top+mid).toFixed(1)+',100 '+(100+top)+',34 Z');
    }
    draw(0,false);
    return {svg:svg,L:L,R:R,gl:gl,opts:O,draw:draw,set:function(o){for(var q in (o||{}))O[q]=o[q];},destroy:function(){if(svg.parentNode)svg.parentNode.removeChild(svg);}};
  }
  window.BCFolds={create:create,still:still};
})();

/* ---------- bc-58(사용자): 코드 해부도(XRay)의 작은 성대 원도 BCFolds 하나로 ----------
   예전 작은 원 그림(붉은 원)은 지우지 않고 숨기고, 같은 자리에 BCFolds를 넣어 XRay.update 때 함께 그림 */
(function(){
  if(!window.BCFig||!BCFig.XRay||!window.BCFolds)return;
  var XP=BCFig.XRay.prototype,_u=XP.update;
  function attach(x){
    try{var ins=x.q?x.q('.inset'):null;if(!ins){x._bf=0;return;}
      var kids=ins.children,i;for(i=0;i<kids.length;i++){if(kids[i].tagName.toLowerCase()!=='text')kids[i].style.display='none';}
      var bf=BCFolds.create(null,{w:20,amp:12,hz:1.6,mode:'good'});
      bf.svg.setAttribute('x','262');bf.svg.setAttribute('y','10');bf.svg.setAttribute('width','76');bf.svg.setAttribute('height','76');
      ins.insertBefore(bf.svg,ins.firstChild);x._bf=bf;}catch(e){x._bf=0;}
  }
  XP.update=function(P,t){var r=_u.apply(this,arguments);
    try{if(this._bf===undefined)attach(this);var b=this._bf;
      if(b&&P){var on=P.amp>0,m=P.th?'pressed':(P.leak>0.3?'leak':'good');if(b.opts.mode!==m)b.set({mode:m});b.draw(t||0,on);}}catch(e){}
    return r;};
})();
