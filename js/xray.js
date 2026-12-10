/* 벨칸토 코치 — 몸 속 보기(X-ray)와 호흡 훈련 */
"use strict";
/* =========================================================
   X-ray 몸 속 보기
   ========================================================= */
const GOOD_ST={breath:'low',support:'steady',folds:'balanced',larynx:'neutral',pharynx:'open',tension:false};
const XPRESETS={
  last:{name:'내 마지막 녹음 결과'},
  chest:{name:'어깨가 들리는 얕은 숨',st:{...GOOD_ST,breath:'chest',support:'weak'}},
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
/* bc-final G5(해부도 바로잡기, 연구 적용안 G절): 그림 매개변수를 더했다. 모두 없어도 되는 값(기본값이 예전 그림과 같은 쪽).
   pm 음높이(성부 가장 낮은 음 위 옥타브 수) → 성대 길이 · thk 성대 두께 0(가성·두성, 얇고 김)~1(가슴, 두껍고 접촉면 넓음) · cq 한 번 떨 때 닫혀 있는 몫
   vr 떨림 표시 속도(Hz, 눈에 보이게 늦춤) · mo 입 벌림 0~1.3(음높이·모음) · tg 혀 몸통 {dx,dy,rb}(모음) · vel 물렁입천장 올림 0(내려옴)~1(연인두 닫음)
   ep 후두개관 입구 좁힘 0~1(울림: 좁은 입구 + 넓은 하인두) · sg 성대 위(가성대) 좁힘 0~1(눌림 — 건강한 가수에게도 흔해 빨갛게 칠하지 않음) */
function bodyParams(st,ph,u){const chest=st.breath==='chest';
  const P={dd:0,r:0,b:0,sh:0,lo:4,pw:16,ten:0,gap:14,amp:0,th:0,leak:0,air:0,wave:0,ring:0,thk:0.6,cq:0.5,mo:0.25,vel:0.2,ep:0,sg:0};
  if(ph==='inhale'){const e=ease(u);if(chest){P.dd=0.22*e;P.r=0.35*e;P.sh=e;P.b=-0.25*e;}else{P.dd=e;P.r=e;P.b=e;}P.air=-1;P.mo=0.25+0.15*e;P.vel=0.1;}
  else if(ph==='set'){if(chest){P.dd=0.22;P.r=0.35;P.sh=1;P.b=-0.25;}else{P.dd=1;P.r=1;P.b=1;}P.gap=st.folds==='pressed'?0:6;P.ten=st.tension?0.6:0;P.lo=st.larynx==='high'?-6:4;P.mo=0.45;P.vel=0.6;P.sg=st.folds==='pressed'?0.8:0;}
  else if(ph==='phon'){const base=chest?0.22:1,rb=chest?0.35:1;let dd,r;
    if(st.support==='collapse'){dd=base*(1-0.88*Math.min(1,u/0.4))-(u>0.4?0.12*base*(u-0.4)/0.6:0);r=rb*Math.max(0,1-1.4*u);}
    else if(st.support==='weak'){dd=base*(1-0.8*u);r=rb*(1-0.6*u);}
    else{dd=base*(1-0.55*u);r=rb*(1-0.2*u);}
    P.dd=Math.max(0,dd);P.r=Math.max(0,r);P.sh=chest?1-0.6*u:0;P.b=chest?-0.25:P.dd*0.9;
    P.lo=st.larynx==='high'?-12:st.larynx==='low'?13:4;P.pw=st.pharynx==='narrow'?8:19;P.ten=st.tension?1:0;
    /* G5: 눌림은 진폭만 줄이지 않고 '닫힌 시간이 긴' 떨림(cq↑) + 성대 위가 좁아짐(sg). 숨 섞임은 끝까지 닫히지 않음(cq 0) */
    if(st.folds==='pressed'){P.gap=0;P.amp=1.5;P.th=4;P.cq=0.78;P.thk=0.85;P.sg=1;}else if(st.folds==='breathy'){P.gap=5;P.amp=3;P.leak=1;P.cq=0;P.thk=0.45;}else{P.gap=0;P.amp=2.6;P.cq=0.5;}
    P.air=st.support==='collapse'?(u<0.4?2.2:0.4):st.folds==='breathy'?1.8:1;
    P.wave=st.support==='collapse'?Math.max(0.25,1-u):st.folds==='breathy'?0.55:1;
    P.ring=st.pharynx==='open'&&st.folds!=='breathy'?1:0.12;P.ep=st.pharynx==='open'&&st.folds==='balanced'?1:0;P.mo=0.62;P.vel=0.85;}
  else{const E=bodyParams(st,'phon',1),k=ease(u);['dd','r','b','sh'].forEach(key=>P[key]=E[key]*(1-k));P.lo=E.lo*(1-k)+4*k;P.gap=14*k;P.mo=E.mo*(1-k)+0.25*k;P.vel=E.vel*(1-k)+0.2*k;}
  return P;}
/* G5: 성대 길이 배율 — 성부 가장 낮은 음에서 n옥타브 위. 첫 옥타브 +13.5%, 둘째 옥타브 +7% 더, 그 위는 거의 안 늘어남(고음 끝 둔함).
   근거 10.1016/j.jvoice.2012.05.007 · 10.1002/lary.26984 · 10.1016/j.jvoice.2016.03.011 */
function foldLen(n){n=n==null?0.6:n;return 1+0.135*Math.max(0,Math.min(1,n))+0.07*Math.max(0,Math.min(1,n-1))+0.02*(1-Math.exp(-2*Math.max(0,n-2)));}
let XR_ID=0;
/* 해부도 색: 뼈(상아) · 연골(청회) · 근육(적갈) · 점막(분홍) · 폐(연분홍) */
const AN={bone:'#e6d8bd',boneE:'#b9a888',cart:'#a9c6d6',cartE:'#6f93a8',musc:'#b8544d',muscL:'#d0786c',muc:'#e59aa1',lung:'#e8a9ae',lungE:'#f3c9cb',skin:'#e2b596',lumen:'#1c0d12',txt:'#dfe7ee',lead:'rgba(223,231,238,.42)',red:'#d93a30'};
const XR_LABELS=[ // [글, 글 x, 글 y, 가리키는 x, 가리키는 y, 정렬]
  ['코 안',276,86,232,103,'start'],['입천장',276,100,224,117,'start'],['혀',276,156,224,141,'start'],['숨길',276,262,188,252,'start'],['가슴뼈',276,300,231,300,'start'],
  ['물렁입천장',8,136,181,128,'start'],['목 안',8,160,0,0,'start'],['목뼈',8,224,153,214,'start'],['식도',8,248,0,0,'start'],['갈비뼈',8,272,116,266,'start'],['폐',8,306,140,306,'start'],['심장',8,338,0,0,'start'],['등뼈',8,410,113,410,'start']];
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
    <!-- G5: 아래턱은 입 벌림(mo)만큼 턱관절(176,114) 둘레로 돈다 -->
    <g class="jaw"><path fill="rgba(230,216,189,.12)" stroke="${AN.bone}" stroke-opacity=".75" stroke-width="2" d="M170,112 L176,150 Q200,162 236,160 L250,158 L250,140 L243,141 L236,152 Q206,152 186,146 L181,118 Z"/>
    <g fill="#f4ecdc" stroke="${AN.boneE}" stroke-width=".6"><rect x="238" y="137" width="5" height="6" rx="1.5"/><rect x="244" y="137" width="5" height="6" rx="1.5"/></g></g>
    <g fill="#f4ecdc" stroke="${AN.boneE}" stroke-width=".6"><rect x="238" y="121" width="5" height="7" rx="1.5"/><rect x="244" y="121" width="5" height="7" rx="1.5"/></g>
    <path fill="rgba(28,13,18,.55)" stroke="${AN.muc}" stroke-opacity=".55" stroke-width="1" d="M190,116 L248,114 L250,104 L236,94 Q214,90 194,98 Z"/>
    <path fill="none" stroke="${AN.muc}" stroke-opacity=".7" stroke-width="1.6" d="M206,99 Q222,95 240,101 M204,106 Q222,103 242,108 M200,112 Q220,110 244,113"/>
    <path fill="${AN.bone}" fill-opacity=".8" d="M188,116 L248,114 L248,118 L188,119 Z"/>
    <circle class="ringglow" cx="182" r="10" fill="url(#${id}ring)"/>
    <ellipse class="hypo" cx="182" fill="${AN.lumen}" fill-opacity=".85" stroke="${AN.muc}" stroke-width="1.4"/>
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
    <!-- G5: 후두개관(성대 바로 위 짧은 관)과 가성대. 울림이면 입구가 좁고, 눌림이면 가성대가 안쪽으로 모임(빨간색 아님) -->
    <path class="epil" fill="${AN.lumen}" fill-opacity=".9" stroke="${AN.muc}" stroke-width="1.1"/>
    <path class="ffold" fill="none" stroke="${AN.muscL}" stroke-linecap="round"/>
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
      <text class="fstate" x="300" y="110" font-size="9" text-anchor="middle" fill="#ffd36b" font-family="Pretendard Variable, sans-serif"></text>
      <text class="freg" x="300" y="121" font-size="8" text-anchor="middle" fill="rgba(223,231,238,.78)" font-family="Pretendard Variable, sans-serif"></text></g>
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
    this.el={};['body','organs','lung','fiss','heart','stern','eso','clav','diaph','trach','ringglow','phar','oral','tongue','tongueF','scm','lar','vf','l-dia','ld-dia','ldd-dia','l-lar','ld-lar','ldd-lar','l-hy','ld-hy','ldd-hy','l-epi','ld-epi','ldd-epi','l-tense','lf','rf','fstate','freg','velum','jaw','hypo','epil','ffold','fx-neck','fx-neckline','fx-mist','fx-dia','fx-arrows','fa0','fa1','fa2','fx-sh','fx-sharr','cmp','cmp-arc','cmp-ok','cmp-ticks','cmp-lo','cmp-hi','cmp-needle','cmp-dot','cmp-note','cmp-cent','tags','tg-dia','tg-lar','tg-sh','l-sh'].forEach(k=>this.el[k]=this.q('.'+k));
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
    /* G5: 입 벌림(mo) → 아래턱 회전각. mo 0.25(쉼)에서 0도 = 예전 그림 */
    const mo=P.mo!=null?P.mo:0.25,jA=Math.max(-1,Math.min(10,8*(mo-0.25))),rot=(x,y,k)=>{const a=jA*(k==null?1:k)*Math.PI/180,dx=x-176,dy=y-114;return (176+dx*Math.cos(a)-dy*Math.sin(a)).toFixed(1)+','+(114+dx*Math.sin(a)+dy*Math.cos(a)).toFixed(1);};
    A(E.jaw,{transform:`rotate(${jA.toFixed(2)} 176 114)`});
    A(E.body,{d:`M150,192 C140,170 118,150 118,100 C118,48 155,22 196,24 C238,26 258,58 255,92 L266,114 L256,120 L${rot(258,134)} L${rot(250,140)} L${rot(252,152)} C${rot(250,164)} ${rot(240,168)} ${rot(228,170)} L${rot(214,176,0.5)} C212,186 214,196 220,206 C${cf-8},${226-shy} ${cf},${250-shy} ${cf+2},300 C${cf+2},330 ${bf-6},350 ${bf},400 C${bf+2},440 245,462 238,505 L108,505 C100,450 92,400 94,340 C95,290 90,250 97,224 C108,204 140,202 150,192 Z`});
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
    /* G5 울림: 넓은 인두 하나가 아니라 '좁은 후두개관 입구 + 넓은 하인두'(ep). 근거 10.1121/10.0014359 · 10.1121/1.2832337 */
    const ep=P.ep||0,sg=P.sg||0;
    A(E.phar,{x:182-P.pw/2,y:118,width:P.pw,height:Math.max(10,Ly-118-22),rx:P.pw/2});
    A(E.hypo,{cy:Ly-19,rx:P.pw/2+1+4.5*ep,ry:7+2*ep});
    const we=Math.max(2.5,9-5*ep-1.5*sg);A(E.epil,{d:`M${(184-we/2).toFixed(1)},${Ly-16} L180.5,${Ly} L187.5,${Ly} L${(184+we/2).toFixed(1)},${Ly-16} Z`});
    A(E.ffold,{d:`M180.8,${Ly-5} l${(1+2.6*sg).toFixed(1)},0 M187.2,${Ly-5} l${(-(1+2.6*sg)).toFixed(1)},0`,'stroke-width':1.5+1.3*sg,opacity:0.5+0.5*sg});
    A(E.ringglow,{cy:Ly-16,r:6+P.ring*26,opacity:P.ring>0?0.25+0.55*P.ring*(0.85+0.15*Math.sin(t*12)):0});
    /* G5 입 벌림: 성대 진폭이 아니라 음높이·모음(mo)에 묶음 */
    A(E.oral,{d:`M192,121 Q222,${118} 248,124 L${rot(248,128)} Q222,${(128+16*mo).toFixed(1)} 192,121`});
    /* G5 혀: 몸통이 모음에 따라(/i/ 앞·위, /a/ 낮게, /u/ 뒤), 혀끝·바닥은 턱을 따라, 혀뿌리는 예전처럼 후두를 따라감 */
    const tg=P.tg||{dx:0,dy:0,rb:0},jy=4*(mo-0.25),dx=tg.dx,dy=tg.dy+jy,rb=tg.rb,tb=P.lo<0?-4:0,tr=Ly-30;
    A(E.tongue,{d:`M${rot(246,139)} C${(240+dx*0.6).toFixed(1)},${(129+tb+dy*0.7).toFixed(1)} ${(222+dx).toFixed(1)},${(123+tb+dy).toFixed(1)} ${(206+dx).toFixed(1)},${(125+tb+dy).toFixed(1)} C${(194+dx*0.5+rb).toFixed(1)},${(127+tb+dy*0.6).toFixed(1)} ${(189+rb).toFixed(1)},${(138+tb+dy*0.3).toFixed(1)} ${(189+rb).toFixed(1)},151 C${(189+rb*0.6).toFixed(1)},${tr-10} 190,${tr-2} 194,${tr+4} C200,${tr+2} 204,${tr-8} ${rot(210,158,0.5)} C${rot(220,155,0.7)} ${rot(232,152,0.8)} ${rot(240,146)} Z`});
    /* G5 물렁입천장: 노래할 때 올라가 연인두를 닫고 고음일수록 더 확실히(vel). 작은 틈은 흔해서 색으로 경고하지 않음 */
    {const v=Math.max(0,Math.min(1,P.vel!=null?P.vel:0.2)),L0=[188,117,182,124,179,134,178,139,182,138,186,128,194,121],H0=[188,117,181,116,174,114,171,117,175,119,183,121,194,121],q=L0.map((x,i)=>(x+(H0[i]-x)*v).toFixed(1));
      A(E.velum,{d:`M${q[0]},${q[1]} Q${q[2]},${q[3]} ${q[4]},${q[5]} Q${q[6]},${q[7]} ${q[8]},${q[9]} Q${q[10]},${q[11]} ${q[12]},${q[13]} Z`});}
    E.tongueF.setAttribute('d',E.tongue.getAttribute('d'));
    A(E.lar,{transform:`translate(0,${Ly-212})`});E.lar.querySelector('rect').setAttribute('y',212-10);
    /* G5 성대 길이(음높이)·두께(성구): 옆모습은 앞쪽 끝이 늘고, 선 굵기 = 위아래 접촉면 두께 */
    const thk=P.thk!=null?P.thk:0.6,fl=foldLen(P.pm);
    const fc=P.th?'#ff5a4f':'#f1e6da';A(E.vf,{y1:213,y2:213,x2:(180+19*fl).toFixed(1),'stroke-width':(1.8+2.6*thk).toFixed(2),stroke:P.amp>0?fc:'rgba(241,230,218,.45)'});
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
    /* G5: 한 번 떨 때 닫혀 있는 몫(cq) — 눌림은 오래 닫혀 있다 짧게 열림. 떨림 표시 속도는 음높이에 따라 조금 빨라짐(vr). 길이는 음높이, 두께(w)는 성구 */
    const cq=P.cq!=null?P.cq:0.5,op=1-cq,vp=(t*(P.vr||12))%1,osc=op>=1?Math.sin(Math.PI*vp):vp<op?Math.sin(Math.PI*vp/op):0;
    const a=P.gap+(P.amp>0?P.amp*osc:0),th=P.th||0,ff=P.th?'#ff5a4f':'#efe5d9',ya=(72-40*fl).toFixed(1),ym=((72-40*fl+72)/2).toFixed(1),w=(thk-0.5)*5;
    A(E.lf,{d:`M300,${ya} Q${299-a*0.6},${ym} ${300-a},72 L${287-th-w},72 Q${284-th-w},${ym} ${291-w*0.5},${ya} Z`,fill:ff});
    A(E.rf,{d:`M300,${ya} Q${301+a*0.6},${ym} ${300+a},72 L${313+th+w},72 Q${316+th+w},${ym} ${309+w*0.5},${ya} Z`,fill:ff});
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
    E.fstate.textContent=P.air<0||P.gap>=12?'활짝 열림 (숨 들어감)':P.amp===0?(P.gap===0?'꽉 닫힘 (숨을 막음)':'살짝 열림'):P.th?'오래 닫혀 있다 짧게 열림':P.leak?'뒤쪽에 틈이 남음 (숨 샘)':'부드럽게 닫히며 떨림';
    E.freg.textContent=P.amp>0?`${thk>0.62?'두껍게':thk<0.3?'얇게':'중간 두께'} · 길이 +${Math.round((fl-1)*100)}%`:'';
  }
}
function captionFor(st,ph){const chest=st.breath==='chest';
  if(ph==='inhale')return chest?'어깨와 빗장뼈가 들리며 숨이 위로만 얕게 들어가요. 갈비뼈가 넓어지는 것은 괜찮지만, 어깨로 들이쉬면 횡격막(붉은 갈색 띠)이 거의 내려가지 않고 아랫배는 오히려 들어가요.':'코와 입으로 조용히 들이쉬면 횡격막(붉은 갈색 띠)이 아래로 내려가 폐가 아래로 길어져요. 아랫배·옆구리·등이 넓어지고 어깨는 그대로예요.';
  if(ph==='set')return st.tension||st.folds==='pressed'?'소리를 내기 바로 앞에 숨을 목에서 꽉 막아요. 성대가 미리 세게 닫혀 있어요.':chest?'숨이 위쪽에만 차 있어서 버틸 힘이 적어요.':'넓어진 갈비뼈를 그대로 둔 채, 숨을 멈추지 않고 소리 낼 준비를 해요. 목 안은 하품하기 바로 앞처럼 열리고, 물렁입천장이 올라가 코로 가는 길을 막기 시작해요.';
  if(ph==='phon'){const p=[];
    p.push(st.folds==='pressed'?'성대를 세게 눌러 붙여(빨간 성대) 한 번 떨 때 오래 닫혀 있다가 짧게만 열려요. 성대 바로 위(가성대)도 안쪽으로 모이고 후두가 올라가서 소리가 거칠고 좁아져요.':st.folds==='breathy'?'성대 사이에 틈이 남아 숨이 새어 나가요(흩어지는 파란 점). 소리가 흐리고 숨이 빨리 바닥나요.':'성대가 부드럽게, 끝까지 닫히며 떨어요. 음이 오를수록 성대는 길게 늘어나고, 가슴 소리는 두껍게·가성 쪽은 얇게 떨어요.');
    p.push(st.support==='collapse'?'갈비뼈와 배가 한꺼번에 꺼져서 숨이 쏟아져요. 음 끝이 작아지고 처져요.':st.support==='weak'?'횡격막이 너무 빨리 올라와서 숨이 일찍 줄어들어요.':'횡격막은 천천히 올라오지만 옆구리는 넓게 버텨요. 이것이 "숨 받침"이에요.');
    p.push(st.pharynx==='narrow'?'목 안이 좁아 멀리 가는 울림이 생기지 않아요.':st.folds==='balanced'?'성대 바로 위 입구(후두개관)는 좁게, 그 둘레 목 안 아래쪽(하인두)은 넓게 — 이 모양에서 금빛 울림이 생겨 소리가 앞으로 뻗어요. 물렁입천장은 올라가 코로 가는 길을 막아요.':'');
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
function liveParams(){const r=liveCore();if(!r)return bodyParams(GOOD_ST,'set',1);const{st}=r,P=liveDraw(r);
  if(performance.now()-XR.liveTxt>300){XR.liveTxt=performance.now();
    $('xrCapL').textContent=`지금 소리로 짐작한 그림이에요. 성대는 ${st.folds==='pressed'?'눌린 쪽(닫힌 시간이 길어요)':st.folds==='breathy'?'바람이 섞인 쪽':'알맞은 균형'}이고, ${P.reg}이에요. 음이 높아 성대가 가장 낮은 음보다 ${Math.round((foldLen(P.pm)-1)*100)}% 길게 늘어났어요. 후두는 ${P.lo<-6?'조금 올라갔어요':'편한 높이예요'}. 입과 혀는 '${VOWEL_KO[P.vow]||P.vow}' 모음과 음높이에 맞춰 그렸어요. 숨은 마이크로 볼 수 없어서, 소리가 이어진 시간(${P.vd.toFixed(1)}초)만큼 횡격막을 천천히 올려 그렸어요.`;}
  return P;}
/* bc-final G5: 라이브 그림 매개변수 — liveCore가 낸 P를 복사해 그림 쪽 값만 더한다(liveCore의 판정 계산은 건드리지 않음).
   음높이 → 성대 길이·후두 높이·입 벌림·물렁입천장 · 성구 점수(analysis2 regFrame) → 성대 두께 · 고른 모음 → 혀·입 · 유성 지속 → 횡격막 진행 */
const LD={t:0};
const TONGUE={a:{dx:-2,dy:7,rb:-3},i:{dx:7,dy:-4.5,rb:3},u:{dx:-7,dy:-3.5,rb:-1},e:{dx:4,dy:-1.5,rb:2},o:{dx:-5,dy:1,rb:-2}};
const MOUTH={a:1,o:0.72,e:0.62,u:0.42,i:0.38};
function liveDraw(r){const P=Object.assign({},r.P),now=performance.now()/1000,o=curOpt(),V=VOICES[o.voice]||VOICES.tenor,fem=!!V.female,f0=r.f0||220,st=r.st;
  const dt=Math.max(0,Math.min(0.25,now-(LD.t||now)));LD.t=now;const sm=(k,v,tau)=>{LD[k]=LD[k]==null?v:LD[k]+(v-LD[k])*Math.min(1,dt/tau);return LD[k];};
  const n=Math.max(-0.5,Math.min(2.5,(hzToMidi(f0)-V.lo)/12)),hiP=Math.max(0,Math.min(1,n/2)),pressed=st.folds==='pressed',breathy=st.folds==='breathy';
  P.pm=n;P.f0=f0;
  /* 성대 두께: 성구 점수(음수 가슴, 양수 가성). 없으면 H1−H2로. 여성 500 Hz 위는 두성 구역(얇음). 전환 구간은 시간 평활로 연속.
     근거 10.1121/1.5008497 · 10.1121/10.0043582 · 10.1016/j.jvoice.2023.02.021 */
  const R=window.A2&&A2.regFrame?S.live.filter(f=>f.voiced&&now-f.t<0.5).map(A2.regFrame).filter(Boolean):[],sc=R.length>=2?median(R.map(x=>x.sc)):null;
  let tk=sc!=null?(0.7-sc)/1.4:(10-(r.h!=null?r.h:4))/14;if(fem&&f0>500)tk=Math.min(tk,0.25);if(pressed)tk=Math.max(tk,0.75);
  const thk=sm('thk',Math.max(0.05,Math.min(1,tk)),0.25);P.thk=thk;P.reg=thk>0.62?'가슴 소리 쪽(성대가 두껍고 접촉면이 넓음)':thk<0.3?'가성·두성 쪽(성대가 얇고 길게 당겨짐)':'섞인 소리(두께 중간)';
  P.cq=pressed?0.78:breathy?0:0.3+0.3*thk;
  P.amp=(pressed?1.5:breathy?3:2.6)*(0.65+0.45*thk)*(1-0.25*Math.max(0,Math.min(1.5,n-1)));
  P.vr=Math.max(7,Math.min(15,8+3*Math.log2(f0/110)));
  /* 후두 높이: 음이 오르면 조금(훈련된 고전 가수는 폭이 작음 → 두 옥타브에 4.5), 눌림·좁은 울림이면 높게. 카메라 턱 들림(liveCore P.lo −10)은 그대로.
     근거 10.1044/jshr.1804.707 · 10.1159/000266409 · 10.1016/j.jvoice.2024.11.023 */
  let lo=4-4.5*hiP;if(pressed)lo=Math.min(lo,-10);else if(st.pharynx==='narrow')lo=Math.min(lo,-6);if(r.P.lo<0)lo=Math.min(lo,r.P.lo);
  P.lo=sm('lo',lo,0.3);
  /* 입 벌림: 음이 오를수록, /a/가 가장 크게, f0가 모음 F1에 다가가면 크게, 가슴 소리가 가성보다 조금 넓게.
     근거 10.1016/s0892-1997(97)80008-2 · 10.1016/j.jvoice.2005.08.013 · 10.1121/1.3589249 */
  const vw=MOUTH[o.vowel]!=null?o.vowel:'a',F1v=(VOW[fem?'f':'m'][vw]||[700])[0],near=f0>0.7*F1v?Math.min(0.45,(f0/F1v-0.7)*1.5):0;
  P.mo=sm('mo',Math.max(0.15,Math.min(1.3,MOUTH[vw]*0.6+0.3*hiP+near+0.08*(thk-0.5))),0.2);P.vow=vw;
  /* 혀 몸통: 모음. 근거 10.1371/journal.pone.0112405 · 10.1044/2019_jslhr-19-00164 */
  const T=TONGUE[vw];P.tg={dx:sm('tdx',T.dx,0.15),dy:sm('tdy',T.dy,0.15),rb:sm('trb',T.rb,0.15)};
  /* 물렁입천장: 노래 중 올라가 연인두를 닫고, 고음일수록 더 확실히. 근거 10.1016/s0892-1997(97)80080-x · 10.1016/s0892-1997(02)00073-5 */
  P.vel=0.78+0.22*hiP;
  /* 울림 모양: 울림이 있을수록 후두개관 입구가 좁고 하인두가 넓게. 눌림은 성대 위가 좁아짐(색은 빨갛게 하지 않음 — 건강한 가수도 흔함, 10.1002/lary.24310) */
  P.ep=breathy||pressed?0:Math.max(0,Math.min(1,P.ring));P.sg=pressed?1:0;
  /* 횡격막: 0.3에 멈추지 않고, 소리가 이어진 시간만큼 진행(7초에 거의 끝). 0.3초 넘게 끊기면 새 숨 */
  let t1=null,t0=null,lastV=null;for(let i=S.live.length-1;i>=0;i--){const f=S.live[i];if(t1==null)t1=f.t;if(f.voiced){t0=f.t;lastV=f.t;}else if(lastV!=null&&lastV-f.t>0.3)break;}
  const vd=t1!=null&&t0!=null?Math.max(0,t1-t0):0,u=Math.min(0.95,vd/7);P.vd=vd;
  const B=bodyParams({...st,support:r.fx&&r.fx.dia?'weak':'steady'},'phon',u);P.dd=B.dd;P.r=B.r;P.b=B.b;
  if(r.fx&&r.fx.dia){P.dd=Math.min(P.dd,0.15);P.b=Math.min(P.b,0.1);}
  return P;}
/* 마이크 최근 프레임으로 몸 상태 추정. 마이크가 꺼졌거나 0.45초 넘게 소리가 없으면 null */
function liveCore(){if(!S.stream)return null;const now=performance.now()/1000;const rec=S.live.slice(-8).filter(f=>f.voiced&&now-f.t<0.45);if(!rec.length)return null;
  const hs=rec.map(f=>f.h1h2).filter(v=>v!=null).map(v=>v-(CAL.mic?CAL.mic.h1h2:0)),rs=rec.map(f=>f.ring).filter(v=>v!=null).map(v=>v-(CAL.mic?CAL.mic.ring:0));
  const o1=curOpt(),f0m=median(rec.map(f=>f.f0));let h=hs.length?h1h2Corr(median(hs),f0m,o1.voice,o1.vowel):4,rg=rs.length?median(rs):-15;
  /* 연구 반영(1.0.9): 여성 고음은 공명 맞추기로 H1이 커져 '숨 섞임'으로 잘못 보이고(Joliveau 2004), 울림 봉우리 대신 공명 맞추기를 써서 울림 판정이 맞지 않음 → 판정하지 않음 */
  /* bc-final H15 (적용안 H 5): 여성 고음 보류는 parts.js hiZone(모음 F1×0.75) 하나로 — 예전 판정 500 Hz·울림 440 Hz가 따로였다. 보류 구간에서는 BCHighPress를 반드시 같이 돌린다(아래 hp) */
  const fem=!!(VOICES[o1.voice]||{}).female,vw0=o1.vowel||'a',hiF=fem&&(window.hiZone?hiZone(f0m,vw0,o1.voice):f0m>500),ringOff=hiF;
  /* 12-09 의견: 목을 세게 조여도 '좋아요'가 떴다. H1−H2 < −2 한 가지만 봐서 휴대폰 마이크에서는 거의 안 걸렸다.
     → 흔적 여러 개를 점수로 더한다: H1−H2 낮음, 고음역이 거칠게 퍼지는데 울림 핵은 약함(알파비↑·울림↓), 내 기준 소리보다 눌림·거칠음이 커짐 */
  const al=median(rec.map(f=>f.alpha).filter(v=>v!=null));let ps=0;
  /* bc-final F1: 문턱은 engine.js JUDGE_TH(실제 녹음 학습 몫으로 고름) */
  const JT=window.judgeTh?judgeTh(o1.voice,f0m):{press:{h2:-2,h1:1,al:-6,rg:-15,need:2},breath:{f:12,m:10,cp1:0.65,cp2:0.75,cp3:1.2,hard:18,bCp2:0.6}},JP=JT.press,JB=JT.breath,hGate=JP.alG==null||(al!=null&&al>JP.alG);
  /* bc-final H15 (적용안 H 1): 눌림 흔적은 engine.js pressTraces 하나로 센다(아래) — 같은 음높이·모음·크기 칸의 내 기준선(BCBase) 대비 H1−H2 하락 + 밝기 상승, 크기 대비 기대 H1−H2 이탈.
     절대 규칙(H1−H2 < h1·h2, 알파비 높음 + 울림 약함)은 안전망으로 남는다. 예전 CAL.voice(기준 소리) 대비 규칙도 BCBase가 칸이 없을 때 대신 쓴다 */
  /* bc-redesign: 성부별 보류(parts.js liveHold) — 베이스 저음은 성대·울림 판정 쉼, 남성 고음은 눌림 문턱을 높임, 알토는 어두움 허용 */
  const LH=typeof liveHold==='function'?liveHold(f0m):null,holdF=!!(LH&&LH.folds),holdR=!!(LH&&LH.ring);
  /* bc-final E6: 저음(G2~F3 남성)은 쉬지 않고 판정 — 마이크가 깎은 기본음을 되돌려(A2.lowCorr) 눌림은 더 엄하게(soft: 흔적 3개), 숨 섞임은 CPP가 낮을 때만.
     숨 섞임은 H1−H2 하나로 내지 않는다(남 10·여 12 dB 넘고 CPP 낮음, 또는 18 dB↑) — 알토·베이스 중저음에서 '숨이 섞여요'가 계속 뜨던 것(P27·P30).
     내 목소리 맞춤(trust.js BCTrust.adj)이 문턱을 옮기거나 숨긴다 */
  const TA=k=>window.BCTrust&&BCTrust.adj?BCTrust.adj(k):{d:0,hide:false},tB=TA('breathy'),tP=TA('pressed');
  const cp=median(rec.map(f=>f.cpp).filter(v=>v!=null)),lowC=LH&&LH.low&&!holdF&&window.A2&&A2.lowCorr?A2.lowCorr(f0m)-A2.lowCorr(2*f0m):0;
  if(lowC)h+=lowC;
  const dbm=median(rec.map(f=>f.db)),maleHi=!fem&&!!(LH&&LH.soft&&!LH.low);
  const PT=window.pressTraces?pressTraces({JP,h,al,rg,f0:f0m,vowel:vw0,voice:o1.voice,db:dbm,ringOff,wide:maleHi}):{ps:0,tr:[],B:null,bDrop:0};ps=PT.ps;
  /* 남성 B4 위(적용안 H 1): 덮인 소리(teacher.js coverOf 'closed')면 눌림 경고를 내지 않는다. 모음 열림 + 기준선 대비 H1−H2 하락 + 크기 상승이면 보통 문턱 그대로, 그 밖은 흔적 하나 더 */
  let cov=null;if(maleHi&&window.BCMeas&&BCMeas.coverOf){try{cov=BCMeas.coverOf(S.live.filter(f=>now-f.t<0.7));}catch(e){}}
  const coverClosed=!!(cov&&cov.st==='closed'),pushOpen=!!(cov&&cov.st==='open'&&PT.bDrop>3.5&&PT.loudUp);
  const need=(LH&&LH.soft&&!pushOpen?JP.need+1:JP.need)+Math.max(0,Math.min(1,tP.d));
  const pressed=!hiF&&!holdF&&!coverClosed&&ps>=need;
  /* 모음 공명 보정(h1h2Corr)이 8 dB 넘게 크면(2f0가 모음 F1 가까이 — 소프라노 G4·베이스 E4 '아') 보정값만 믿지 않는다: 숨 섞임은 보정 전 값도 커야, 눌림은 보정 전 값으로 '참고' */
  /* bc-final H15 (적용안 H 2): 숨 섞임은 CPP 중심 — H1−H2 > 18 단독 규칙은 뺐다(H1−H2는 F1 맞추기로도 커짐). CPP는 내 기준선이 있으면 그 80% 아래를 '낮음'으로 */
  const raw=hs.length?median(hs):null,bigC=raw!=null&&Math.abs(h-raw-lowC)>8,cpB=PT.B&&PT.B.cp!=null&&!PT.B.far?Math.max(0.45,PT.B.cp*0.8):null,cpT=cpB!=null?cpB:f0m<140?JB.cp1:f0m<300?JB.cp2:JB.cp3;
  const bT=(fem?JB.f:JB.m)+2*tB.d,breathy=!pressed&&!hiF&&!holdF&&!tB.hide&&hs.length>0&&((h>bT&&cp!=null&&cp<cpT)||(JB.bT2!=null&&h>JB.bT2+2*tB.d&&cp!=null&&cp<Math.min(JB.bCp2,cpT)));
  const st={...GOOD_ST,folds:pressed?'pressed':breathy?'breathy':'balanced',pharynx:(rg<-(LH&&LH.dark?28:22)&&!ringOff&&!holdR)?'narrow':'open'};st.tension=st.folds==='pressed';
  const P=bodyParams(st,'phon',0.3);
  const bc=window.BodyCam&&BodyCam.on?BodyCam.live():null; // 카메라가 켜져 있으면 실제 어깨·턱 움직임을 그림에 반영
  if(bc&&bc.rise!=null){P.sh=Math.max(0,Math.min(1,bc.rise/3));if(bc.chinUp>=6){P.ten=1;P.lo=-10;}}
  P.wave=Math.max(0.2,Math.min(1.2,(mean(rec.map(f=>f.db))+50)/30));
  P.ring=st.folds==='breathy'?0.12:Math.max(0.1,Math.min(1,(rg+30)/18));
  /* 숨 지지: 횡격막은 소리로 직접 볼 수 없어서, 최근 1.5초 소리 세기가 출렁이는 정도(+카메라의 어깨)로 추정 */
  /* bc-final H15 (적용안 H 4): 0.5초 넘는 창(25프레임)으로 평균해 비브라토(4–7 Hz) 성분을 먼저 거른 뒤 최근 2초 흔들림 — '숨 출렁임'은 '참고'(probs0) */
  const lng=S.live.filter(f=>f.voiced&&now-f.t<2),dbs=lng.map(f=>f.db),span=lng.length?lng[lng.length-1].t-lng[0].t:0;
  const sm=dbs.map((_,i)=>{const w=dbs.slice(Math.max(0,i-12),i+13);return w.reduce((a,b)=>a+b,0)/w.length;}),wob=span>=1.2&&dbs.length>40?std(sm.slice(12,Math.max(13,sm.length-12))):0,shUp=bc&&bc.rise!=null&&bc.rise>=1.5;
  const fx={neck:st.folds==='pressed'?Math.min(1,0.35+ps*0.15+Math.max(0,-2-h)/8):0,breathy:st.folds==='breathy'?Math.min(1,0.4+(h-10)/10):0,dia:Math.max(wob>3.5?Math.min(1,(wob-3.5)/3+0.4):0,shUp?0.8:0),sh:shUp?1:0};
  if(bc&&bc.chinUp>=6)fx.neck=1;
  if(fx.dia){P.dd=Math.min(P.dd,0.15);P.b=Math.min(P.b,0.1);}
  P.fx=fx;const mf=hzToMidi(f0m),mr=Math.round(mf);P.pitch={name:noteKo(mr),cents:(mf-mr)*100};
  /* bc-final D4 (P57): 최근 프레임 값이 모두 비정상(engine odd/weak)이라 H1−H2를 못 쟀으면 판정 쉼 */
  const odd=!hs.length&&rec.some(f=>f.odd||f.weak);
  /* bc-final E6 (P09·P17·P20): 여성 고음은 성대·울림 대신 F1 맞추기(analysis2.js A2.f1Of, 추정)를 판정으로 낸다 */
  /* bc-final F2: F1은 1.2초 평균+히스테리시스(A2.f1Stable — 분석 칸과 같은 값), 여성 고음 눌림 의심(BCHighPress), 판정 문(A2.gate: 찌그러짐·작은 소리·소음) */
  const f1=hiF&&window.A2?(A2.f1Stable?A2.f1Stable():A2.f1Of?A2.f1Of(S.live.filter(f=>now-f.t<0.7)):null):null;
  const G=window.A2&&A2.gate?A2.gate(S.live.filter(f=>now-f.t<1.5)):{hold:false,lv:'보통'},hp=hiF&&window.BCHighPress?BCHighPress.live():null;
  /* 개인 기준선 쌓기(BCBase.learn): 편한 중저음·여린~중간 크기(그 조건은 BCBase가 봄)·절대 흔적 없음·숨 섞임 아님·판정 문 열림·음 안정일 때만 */
  if(window.BCBase){const absTr=(hGate&&h<JP.h1)||(al!=null&&al>JP.al&&rg<JP.rg),ms=rec.map(f=>hzToMidi(f.f0));
    const ok=!hiF&&!holdF&&!(LH&&(LH.soft||LH.low))&&!pressed&&!breathy&&!absTr&&ps===0&&!G.hold&&!odd&&hs.length>0&&cp!=null&&(Math.max(...ms)-Math.min(...ms))<0.8;
    try{BCBase.learn(o1.voice,f0m,vw0,{h,al,rg,cp,db:dbm},ok,now);}catch(e){}}
  return{JP,G,hp,P,h,rg,st,f0:f0m,bc,fx,wob,ringOff:ringOff||holdR,hold:LH,al,hiF,ps,odd,cp,cpT,f1,low:!!(LH&&LH.low),bT,rT:-(LH&&LH.dark?28:22),raw,bigC,pT:need,PT,cov,coverClosed,db:dbm};}
/* 문제점을 짧은 한 줄로: [등급, 제목, 고치는 법] — 위가 더 급함. '내 몸' 화면과 옆 패널이 같이 씀 */
/* bc-final F2: 판정 우선순위 — ① 찌그러짐 ② 작은 소리 ③ 소음(A2.gate)이면 음색 판정(눌림·숨·울림·F1·성구)을 모두 쉬고 이유+어떻게 한 줄만(카메라 어깨·음정은 남김).
   ④ 성부·높이 보류(liveHold) ⑤ 나쁨(bad) > 주의(warn) > 좋음 ⑥ '좋아요'·'공명 맞았어요'는 신뢰도가 높고 근거가 강할 때만 단정, 아니면 '아마 …(추정)' ⑦ 여성 고음 눌림 의심이 있으면 좋음을 내지 않음.
   마지막에 같은 음 안에서는 0.6초 넘게 이어진 판정으로만 바꾼다(히스테리시스) */
function probs(r){if(!r)return[];const L0=probs0(r);return probStab(L0,r);}
const PST={m:null,key:'',L:null,cand:'',candT:0,t:0};
function probStab(L,r){const now=performance.now()/1000;if(!L.length)return L;
  const key=L[0][0]+'|'+L[0][1].replace(/^아마 /,'').replace(/ \(.*\)$/,''),m=Math.round(hzToMidi(r.f0||440));
  if((r.G&&r.G.hold)||PST.m!==m||!PST.L||now-PST.t>1.0){Object.assign(PST,{m,key,L,cand:'',t:now});return L;}
  /* 보이는 판정이 0.6초 넘게 한 번도 안 나오면 바꾼다(새 판정들이 서로 엇갈려도 옛 판정에 묶이지 않게) */
  PST.t=now;if(key===PST.key){PST.L=L;PST.cand='';return L;}
  if(!PST.cand){PST.cand=key;PST.candT=now;}
  if(now-PST.candT>=0.6){Object.assign(PST,{key,L,cand:''});return L;}
  return PST.L;}
function probs0(r){const L=[],{st,rg,fx,P}=r;
  if(fx.sh)L.push(['bad','어깨가 올라갔어요','어깨 내리고 숨은 아래로']);
  if(r.G&&r.G.hold){L.push(['warn',r.G.title,r.G.how]);
    /* bc-final H15 (적용안 H 3): 소음으로 음색을 쉬어도 음정은 그대로 본다 */
    const c=P.pitch?P.pitch.cents:0;if((r.G.k==='clip'||r.G.k==='noise')&&Math.abs(c)>30)L.push(['warn',c>0?'음이 조금 높아요':'음이 조금 낮아요','모범 소리를 다시 들어요']);
    L.forEach(x=>{const e=probWhy(r,x);if(e){x[3]=e.ev;if(e.ex)x[4]=e.ex;}});return L;}
  if(fx.dia)L.push(['warn','숨이 출렁여요 (참고)','같은 크기로 고르게 — 옆구리를 넓게 둔 채']); /* bc-final H15 (적용안 H 4): 나쁨 → 참고. 비브라토는 거르고 봄 */
  if(st.folds==='pressed')L.push(['bad','소리가 눌린 듯해요','힘으로 밀지 말고 조금 가볍게']);
  else if(st.folds==='breathy')L.push(['warn','숨이 섞여요','"응" 하듯 성대를 살짝 모아요']);
  /* 피드백 13 (bc-final W3): 눌림 점수가 문턱에 못 미쳐도, H1−H2 낮음 + 알파비 높음(조인 소리의 모양)이면 '좋아요'로 두지 않는다. 베이스 저음 보류는 '판정 쉬는 음'으로 남는다 */
  else if(r.bigC&&r.raw!=null&&r.raw<-2&&r.al!=null&&r.al>(r.JP?r.JP.al:-6)&&!(r.hold&&r.hold.folds))L.push(['warn','목이 조여 보여요 (참고)','힘을 빼고 "하" 하듯 가볍게']); /* bc-final E6: 보정이 클 때는 보정 전 값으로 참고 */
  /* bc-final H15: 기준선 흔적 하나(평소보다 H1−H2 하락·크기 대비 이탈)만 있어도 '평소보다 조금 눌린 소리'(주의) — 눌림 문턱 전에 알린다 */
  else if(r.PT&&r.PT.B&&r.ps>=1&&(r.PT.bDrop>3.5||r.PT.vTr)&&!r.coverClosed&&!(r.hold&&r.hold.folds))L.push(['warn','평소보다 조금 눌린 소리예요','소리를 반으로 줄이고 "하" 하듯 가볍게']);
  else if(r.al!=null&&!r.coverClosed&&((r.h<(r.JP?r.JP.h1:1)&&r.al>(r.JP?r.JP.al:-6))||(!r.hiF&&r.JP&&r.JP.aT!=null&&r.al>r.JP.aT))&&!(r.hold&&r.hold.folds))L.push(['warn',r.hiF?'소리가 조여 보여요':'목이 조금 조여요',r.hiF?'입을 세로로 더 열고 힘을 빼요':'힘을 빼고 "하" 하듯 가볍게']); /* bc-final F1: 알파비가 아주 높으면(aT) H1−H2와 상관없이 조임 */
  if(rg<=(r.hold&&r.hold.dark?-28:-22)&&!r.ringOff)L.push(['warn','울림이 약해요','입 안 뒤쪽을 넓게']);
  /* bc-final E6 (P09·P17·P20): 여성 고음 — 쉬지 않고 F1 맞추기(추정)로 "좋아요 / 입을 더 열어요" */
  /* bc-final F2: C6 근처(900 Hz↑)는 배음이 성겨 CPP가 원래 낮다(앱 합성 좋은 소리 0.8) → 문턱 0.45 */
  if(r.hiF&&r.cp!=null&&r.cp<(r.f0>900?0.45:1.5))L.push(['warn','숨이 섞여 보여요 (참고)','"응" 하듯 성대를 살짝 모아요']);
  /* bc-final F2: 여성 고음 눌림 의심(참고) — 의심이면 '좋음' 판정을 내지 않는다 */
  if(r.hiF&&r.hp&&r.hp.st==='suspect')L.push(['warn','눌림 의심 (참고)','고음을 목으로 밀지 말고 — 힘을 빼고 입을 세로로']);
  if(r.f1&&!L.some(x=>x[0]==='bad')){const F=window.A2&&A2.f1Say&&r.f1.stable?A2.f1Say(r.f1,r.hp):{tuned:['good','공명이 맞았어요 (추정)','입 모양이 음에 딱 맞았어요 — 이대로'],near:['warn','거의 맞았어요 (추정)','입을 세로로 조금만 더 열어요'],
    below:['warn','입을 더 열어요 (추정)','F1이 음보다 낮아 소리가 얇아져요 — 턱을 세로로'],above:['good','좋아요 — F1이 아직 위 (추정)','더 높아지면 입을 열어요']}[r.f1.st];
    if(F&&!(F[0]==='good'&&L.some(x=>x[0]==='warn'&&/눌림 의심/.test(x[1]))))L.push([...F]);}
  if(!L.length&&r.odd)L.push(['good','판정 쉬는 음','소리가 작아요 — 휴대폰을 입에서 한 뼘, 조금 더 크게']); /* bc-final D4 (P57) · E6: 어떻게 하면 판정되는지 */
  /* bc-final E6 (P60·P64·P71): G2 아래 저음은 저음 보정 '참고' 판정(teacher.js BCMeas.lowRef)을 낸다 */
  if(!L.length&&r.low&&r.hold&&r.hold.folds&&window.BCMeas&&BCMeas.lowRef){const lr=BCMeas.lowRef();if(lr&&lr.lv>=1&&lr.reg)L.push([lr.ringT==='약해요'?'warn':'good',`저음 참고: ${lr.reg}${lr.ringT?' · 울림 '+lr.ringT:''}`,'참고 판정이에요 — 외부 마이크면 더 정확해요']);}
  if(!L.length&&r.hold&&r.hold.folds&&r.hold.why)L.push(['good','판정 쉬는 음',r.hold.why+(r.hold.how?' — '+r.hold.how:'')]);
  /* 남성 고음·전환 위: 성대 판정은 했으니 '쉼'이 아니라 모음 닫기(추정)나 안내를 '좋아요'와 함께 */
  if(!L.length&&!r.hiF&&window.BCMeas&&BCMeas.coverOf){const cv=BCMeas.coverOf(S.live.filter(f=>performance.now()/1000-f.t<0.7));
    if(cv&&cv.st)L.push(cv.st==='closed'?['good','모음 닫기 맞음 (추정)','이대로 — 덮인 소리예요']:cv.st==='near'?['warn','모음 닫기 거의 (추정)','"아"를 "오" 쪽으로 조금 더 둥글게']:['warn','모음이 아직 열려요 (추정)','입술을 살짝 모아 "오" 쪽으로']);}
  /* bc-final F2: 여성 고음에서 F1을 못 쟀고 눌림도 '흔적 없음'이 아니면 '좋아요'를 단정하지 않는다 */
  if(!L.length&&r.hiF)L.push(['good','판정 쉬는 음',r.hp&&r.hp.st==='unsure'?'고음 눌림은 아직 확실히 못 가려요 — 목이 편한지 스스로 확인':'고음 — 모음을 세로로 열고 한 음을 길게 이어 주세요']);
  /* bc-final F1: '좋아요'는 눌림 반대 근거(알파비 < gAl)가 있을 때만 — 실제 녹음에서 눌린 소리의 '좋아요'를 줄이려고. 아니면 지적도 칭찬도 아닌 한 줄 */
  /* bc-final H15: 저음(G2~F3 보정 판정)도 같은 조건 — 베이스 D3 조인 소리(H1−H2 −5, 알파비 −2)가 '좋아요 (저음 · 참고)'로 나오던 것(F1_b6, d4b4a32부터) */
  if(!L.length&&!r.hiF&&r.JP&&r.JP.gAl!=null&&!(r.al!=null&&r.al<r.JP.gAl))L.push(['warn','뚜렷한 문제는 없어요 (단정 안 함)','높은 배음이 조금 밝아요 — 목이 편한지 스스로 확인해요']);
  if(!L.length)L.push(['good',r.low?'좋아요 (저음 · 참고)':r.G&&r.G.lv!=='높음'?'좋아 보여요 (신뢰도 보통)':'좋아요! 이대로',r.hold&&r.hold.why?r.hold.why:r.G&&r.G.lv!=='높음'?'소리가 조금 흔들리거나 소음이 있어 단정하지 않아요':'이 느낌을 기억하세요']);
  /* bc-final H15: 음정 줄은 소리 판정(좋아요·뚜렷한 문제 없음 등)을 다 정한 뒤 맨 끝에 붙인다 — 예전에는 음정 줄이 있으면 소리 판정 줄이 통째로 빠져,
     눌린 소리가 음만 조금 어긋나면 아무 지적도 안 나왔다(실제 녹음 측정에서는 '좋아요'로 셈됨) */
  const c=P.pitch?P.pitch.cents:0;if(Math.abs(c)>30)L.push(['warn',c>0?'음이 조금 높아요':'음이 조금 낮아요','모범 소리를 다시 들어요']);
  /* bc-final E6: 음정 판정도 내 목소리 맞춤(문턱 +10 cent씩·숨기기)을 따른다 */
  {const tp=window.BCTrust&&BCTrust.adj?BCTrust.adj('pitch'):{d:0,hide:false};if(tp.hide||(tp.d>0&&Math.abs(c)<=30+10*tp.d))for(let i=L.length-1;i>=0;i--)if(/^음이 조금/.test(L[i][1]))L.splice(i,1);}
  L.forEach(x=>{const e=probWhy(r,x);if(e){x[3]=e.ev;if(e.ex)x[4]=e.ex;}if(r.f1&&r.f1.conf!=null&&/공명|입을 더|거의 맞|F1/.test(x[1]))x[5]=r.f1.conf;});
  return L;}
/* bc-final E6 (bw 우선순위): 판정마다 근거 한 줄 — 초보자는 쉬운 말, 전문가는 수치. 쉬면 '대신 이 연습' */
/* bc-final H15: 판정마다 근거 doi를 전문가 모드 근거 줄 끝에(engine.js JUDGE_DOI) */
function doiKey(r,t){return /눌림 의심|공명 판정 보류/.test(t)?'hiPress':/눌린|눌림|조여|조인|평소보다/.test(t)?'pressed':/숨이 섞/.test(t)?'breathy':/출렁/.test(t)?'wob':/판정을 쉬어요/.test(t)?'gate':
  /울림이 약/.test(t)?'ring':/공명|F1|입을 더|거의 맞/.test(t)||(r.hiF&&/판정 쉬는/.test(t))?'ringF':/모음 닫기|모음이 아직|덮인/.test(t)?'holdHi':/음이 조금/.test(t)?'pitch':null;}
function probWhy(r,x){const e=probWhy0(r,x);if(!e)return e;let pro=false;try{pro=JSON.parse(localStorage.getItem('bc_mode'))==='pro';}catch(err){}
  const k=pro&&window.JUDGE_DOI?doiKey(r,x[1]):null;if(k&&JUDGE_DOI[k])e.ev=(e.ev?e.ev+' · ':'')+'근거 doi '+JUDGE_DOI[k];return e;}
function probWhy0(r,x){const pro=(()=>{try{return JSON.parse(localStorage.getItem('bc_mode'))==='pro';}catch(e){return false;}})(),n=v=>v==null?'–':(+v).toFixed(1),t=x[1];
  const E=(easy,num,ex)=>({ev:pro?num:easy,ex});
  if(/어깨/.test(t))return E('카메라로 본 어깨가 올라갔어요','카메라: 어깨 높이 올라감');
  if(/찌그러져 판정/.test(t))return E('소리가 너무 커서 마이크가 다 못 담았어요 — 이때 배음 값은 믿을 수 없어 공명·눌림 판정을 쉬어요','최근 2초 안에 파형이 끝(±1)에 닿음(클리핑) → H1−H2·울림·F1·성구 판정 쉼, 음정만 봐요');
  if(/값이 이상해 판정/.test(t))return E('배음이 이상하게 잡혀(둘째 배음이 없거나 너무 큼) 음색을 못 재요','최근 1.5초 프레임 60% 넘게 H1−H2 범위(−30~40 dB) 밖 → 음색 판정 쉼');
  if(/작아 판정/.test(t))return E('소리가 작아 배음이 잡음에 묻혀요','최근 1.5초 프레임 60% 넘게 작은 소리·이상한 값 → 음색 판정 쉼');
  if(/소음이 커서/.test(t))return E('주변 소리가 커서 배음을 못 가려요 — 음정은 계속 봐요',`소리 − 방 소음 ${r.G&&r.G.snr!=null?n(r.G.snr):'–'} dB (30 아래) → 음색(H1−H2·CPP·울림·성구·F1) 판정 쉼, 음정은 그대로`);
  if(/눌림 의심/.test(t)&&r.hp)return E('기본음이 약하고 높은 배음이 거칠게 퍼졌어요 (고음은 확실히 못 가려 참고)',`${(r.hp.short||[]).join(' · ')||'근거 엇갈림'} dB → 흔적 ${r.hp.score}개 (참고)`);
  if(/공명 판정 보류/.test(t))return E('눌린 듯한 흔적이 있어 공명이 맞아도 좋다고 하지 않아요',`눌림 의심 근거 ${r.hp?r.hp.score:'?'}개 → 공명 '맞음' 보류`);
  if(/숨이 출렁/.test(t))return E('소리 크기가 천천히 출렁여요 (떨림은 빼고 봤어요 · 숨은 직접 못 봐서 참고)',`최근 2초 소리 세기 흔들림 ${n(r.wob)} dB (0.5초 평균으로 비브라토를 거름 · 문턱 3.5) — 참고`);
  if(/평소보다/.test(t))return E('같은 음·모음·크기의 내 평소 소리보다 기본음이 약해졌어요',`${(r.PT&&r.PT.tr||[]).join(' · ')} → 흔적 ${r.ps}개(문턱 ${r.pT}) · 기준선 ${r.PT&&r.PT.B?r.PT.B.n:0}번 모음`);
  if(/눌린 듯/.test(t))return E('기본음이 약하고 높은 배음이 거칠어요'+(r.PT&&r.PT.B?' (내 평소 소리와 견줌)':''),`H1−H2 ${n(r.h)} dB · 알파비 ${n(r.al)} dB · 울림 ${n(r.rg)} dB → ${(r.PT&&r.PT.tr||[]).join(' · ')} — 흔적 ${r.ps}개(문턱 ${r.pT})`);
  if(/조여 보여요 \(참고\)/.test(t)&&r.bigC)return E('기본음이 약하고 높은 배음이 퍼졌어요 (모음 공명 보정이 커서 참고)',`보정 전 H1−H2 ${n(r.raw)} dB · 알파비 ${n(r.al)} dB — 보정 ${n(r.h-r.raw)} dB가 커서 참고`);
  if(/숨이 섞여 보여요/.test(t))return E('배음 사이에 숨소리가 섞였어요 (고음이라 참고)',`배음 선명도 CPP ${r.cp!=null?(+r.cp).toFixed(2):'–'} (1.5 아래) — 고음이라 참고`);
  if(/조여|조인/.test(t))return E('기본음이 둘째 배음보다 약하고 높은 배음이 퍼졌어요',`H1−H2 ${n(r.h)} dB(<1) · 알파비 ${n(r.al)} dB(>−6) → 조임`);
  if(/숨이 섞여/.test(t))return E('배음 사이에 숨소리가 섞였어요(배음 선명도가 낮음)',`배음 선명도 CPP ${r.cp!=null?(+r.cp).toFixed(2):'–'}(문턱 ${r.cpT!=null?(+r.cpT).toFixed(2):'–'}${r.PT&&r.PT.B&&r.PT.B.cp!=null?' · 내 기준선의 80%':''}) · H1−H2 ${n(r.h)} dB(문턱 ${n(r.bT)}) → 숨 섞임`);
  if(/울림이 약/.test(t))return E('멀리 가는 밝은 소리(2–4 kHz)가 적어요',`울림 2–4 kHz − 0–2 kHz ${n(r.rg)} dB (문턱 ${r.rT} dB)`);
  if(/음이 조금/.test(t))return E('음 한가운데에서 벗어났어요',`${n(r.P&&r.P.pitch?r.P.pitch.cents:null)} cent (±30 밖)`);
  if(r.f1&&/공명|입을 더|거의 맞|F1/.test(t))return E(`기본음이 혼자 얼마나 큰지로 입 모양을 짐작했어요${r.f1.conf!=null?` · 믿음 ${Math.round(r.f1.conf*100)}%`:''}`,`H1−H2 ${n(r.f1.h12)} · H1 세기 ${n(r.f1.h1d)} dB → F1 ${r.f1.st==='tuned'?'≈ f0':r.f1.st==='below'?'< f0':r.f1.st==='above'?'> f0':'≈ f0 근처'}${r.f1.stable?` ${window.A2&&A2.f1Hz?A2.f1Hz(r.f1):Math.round(r.f1.F1)} Hz`:''} (추정${r.f1.conf!=null?` · 믿음 ${Math.round(r.f1.conf*100)}%`:''})`);
  if(/모음 닫기|모음이 아직/.test(t))return E('둘째 배음이 얼마나 센지로 모음 공간을 짐작했어요','F1을 배음 세기로 짐작 — 2f0보다 아래면 닫힘 (추정)');
  if(/저음 참고/.test(t))return E('마이크가 깎은 기본음을 되돌려 셈한 참고 판정이에요','저음 이득 보정 후 배음 기울기·울림 (참고)');
  if(/판정 쉬는/.test(t)){const hi=r.hiF,lo=r.low;return E('','',hi?{id:'hum',name:'허밍(음—)으로 가볍게',m:null}:lo?{id:'long',name:"한 음 위 '아' 길게",m:Math.round(hzToMidi(r.f0))+2}:{id:'long',name:"'아' 한 음 길게",m:null});}
  if(/판정 쉬는 음/.test(t)&&r.hiF)return E('고음은 성대 판정 대신 F1 맞추기로 보는데, 지금은 F1을 짐작할 근거가 모자라요','');
  if(x[0]==='good')return E('눌림·숨 섞임·울림이 모두 기준 안이에요',`H1−H2 ${n(r.h)} dB${r.bigC?`(모음 공명 보정 ${n(r.h-r.raw)} dB 포함)`:''} · 울림 ${n(r.rg)} dB · CPP ${r.cp!=null?(+r.cp).toFixed(2):'–'} → 기준 안`);
  return null;}
const probHTML=L=>L.map(([lv,t,f,ev,ex,cf])=>`<li class="pb ${lv}"><b>${t}</b>${cf!=null&&window.A2&&A2.confBar?A2.confBar(cf):''}<small>${f}</small>${ev?`<small class="e6-ev">근거: ${ev}</small>`:''}${ex?`<button type="button" class="e6-ex" data-e6ex="${ex.id}"${ex.m!=null?` data-m="${ex.m}"`:''}>대신 이 연습: ${ex.name}</button>`:''}</li>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-e6ex]');if(!b)return;try{go('stage');if(typeof vzOpen==='function')vzOpen(b.dataset.e6ex,b.dataset.m!=null?+b.dataset.m:undefined);}catch(err){}});
/* '내 몸' 메인 화면 */
const ST={txt:0,key:''};
function stageParams(now){const r=liveCore();
  if(now-ST.txt>300){ST.txt=now;const k=r?'on':S.stream?'quiet':'off';
    $('stLive').textContent=k==='on'?'소리 나는 중':k==='quiet'?'듣는 중':'쉬는 중';$('stLive').className='bs-live '+k;
    const html=r?probHTML(probs(r)):window.F3cue?F3cue(k):k==='quiet'?'<li class="pb idle"><b>"아—" 해 보세요</b><small>소리를 내면 바로 몸 속이 움직여요</small></li>':'<li class="pb idle"><b>마이크를 켜 주세요</b><small>켜고 "아—" 하면 문제가 바로 보여요</small></li>';
    if(html!==ST.key){ST.key=html;$('stProb').innerHTML=html;}
    const on=!!S.stream;$('stMic').classList.toggle('on',on);$('stMicL').textContent=on?'마이크 켜짐':'마이크 켜기';}
  return r?liveDraw(r):bodyParams(GOOD_ST,'set',1);}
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
  return r?liveDraw(r):bodyParams(GOOD_ST,'set',1);}
/* 호흡 훈련 */
const TR={running:false,ph:'idle',t0:0,dur:1,results:[]};
function trainerParams(now){const u=Math.min(1,(now/1000-TR.t0)/TR.dur);
  if(TR.ph==='inhale')return bodyParams(GOOD_ST,'inhale',u);
  if(TR.ph==='hold'){const P=bodyParams(GOOD_ST,'set',1);P.gap=8;return P;}
  if(TR.ph==='hiss'){const P=bodyParams(GOOD_ST,'phon',u);P.amp=0;P.gap=7;P.wave=0;P.ring=0;P.air=0.8;return P;}
  return bodyParams(GOOD_ST,'rest',Math.min(1,u*2));}
async function trPhase(name,sec,label){TR.ph=name;TR.t0=performance.now()/1000;TR.dur=sec;const end=TR.t0+sec;
  while(TR.running){const left=end-performance.now()/1000;if(left<=0)break;$('trPacer').innerHTML=`${label}<br><span class="big tr-count">${Math.ceil(left)}</span>`;await sleep(100);}}
/* thr: 판정 문턱(dB). 안내 "스—" 소리가 마이크로 새어 들어오면 그만큼 올린다 */
function evalHiss(fr,L,thr){const nd=CAL.noiseDb!=null?CAL.noiseDb:-65,th=thr!=null?thr:nd+10,on0=fr.filter(f=>f.db>th);
  /* 버틴 시간 = 가장 길게 이어진 구간(0.4초 안쪽 끊김은 이어진 것으로 본다). 예전에는 '마지막 소리 − 첫 소리'여서 도중에 쉬어도 길게 나왔다 */
  let on=[],cur=[];on0.forEach(f=>{if(cur.length&&f.t-cur[cur.length-1].t>0.4){if(cur.length>on.length)on=cur;cur=[];}cur.push(f);});if(cur.length>on.length)on=cur;
  const broke=on0.length>on.length+5,dur=on.length?on[on.length-1].t-on[0].t:0;
  const mid=on.slice(Math.floor(on.length*0.1),Math.floor(on.length*0.9)).map(f=>f.db),sd=mid.length>10?std(mid):null,q=Math.floor(mid.length/4);
  const drop=q>3?mean(mid.slice(-q))-mean(mid.slice(0,q)):null;const notes=[];let lv='good';
  /* bc-final H15 (적용안 H 4): 최대 지속 시간은 날마다 −5~+8초 흔들리고 6번 넘게 재야 최고치가 나온다(10.1007/s40520-016-0573-y) →
     한 번 값으로 '나쁨'을 주지 않는다(짧으면 '주의'). 최근 여러 번(목표 대비 비율)의 최고·가운데 값 추세를 같이 보인다. 3 dB·−4 dB 문턱은 직접 근거가 없어 '참고' */
  const HK='bc_hiss_hist_v1';let H=[];try{H=JSON.parse(localStorage.getItem(HK)||'[]')||[];}catch(e){}
  if(on.length&&!fr.__noHist){H.push({L,d:+dur.toFixed(1),r:+(dur/L).toFixed(2),ts:Date.now()});H=H.slice(-20);try{localStorage.setItem(HK,JSON.stringify(H));}catch(e){}}
  const R8=H.slice(-8).map(x=>x.r),best=R8.length?Math.max(...R8):null,medR=R8.length?median(R8):null,prev=H.slice(-16,-8).map(x=>x.r),medP=prev.length>=3?median(prev):null;
  if(dur<L*0.8){notes.push(`${L}초 중 ${dur.toFixed(1)}초${broke?', 중간에 끊겼어요':''}. 숨을 배·옆구리까지 채우고, 처음에 아껴 쓰세요.`);lv='warn';}
  if(sd!=null&&sd>3){notes.push(`소리가 출렁였어요(참고). 실을 뽑듯 일정하게.`);}
  if(drop!=null&&drop<-4){notes.push(`끝에서 약해졌어요(참고). 옆구리를 끝까지 넓게.`);}
  if(!on.length){notes.length=0;notes.push('"스" 소리가 안 들렸어요. 마이크에 가까이.');lv='bad';}
  if(!notes.length)notes.push('아주 좋아요. 끝까지 고르게.');
  const trend=R8.length>=3?`최근 ${R8.length}번: 최고 ${Math.round(best*100)}% · 가운데 ${Math.round(medR*100)}%(목표 대비)${medP!=null?` · 그 전 ${Math.round(medP*100)}%에서 ${medR>medP+0.05?'늘었어요':medR<medP-0.05?'줄었어요':'비슷해요'}`:''}`:null;
  if(trend&&on.length)notes.push(trend+'.');
  return{목표초:L,유지초:+dur.toFixed(1),세기흔들림dB:sd!=null?+sd.toFixed(1):null,끝변화dB:drop!=null?+drop.toFixed(1):null,lv,평가:notes.join(' '),추세:trend};}
/* ---------------------------------------------------------------
   bc-final W2 (사용자 피드백 7~12)
   7  숨소리: Web Audio로 만든 잡음 소리(녹음 아님). 들이쉼 = 낮은 대역 숨소리가 부드럽게 커짐, 내쉼 = 높은 대역 "스—"를 일정 세기로. 국면 길이만큼 이어진다.
   8  자동으로 넘기지 않는다: 내쉬기는 사용자가 '다 했어요'(또는 화면 아무 데나 톡)를 눌러야 끝난다.
   9  매 회차 앞에 "준비되셨나요?" 화면 + 녹음 음성(br_r1~3).
   10 준비(들이쉬기 전)·시작(내쉬기 전)·끝(목표 3초 전) 3·2·1 큰 숫자 + 삑.
   11 눈 감고도: 국면 시작·끝을 소리로, 내쉬기 절반에서 낮은 삑 두 번.
   12 말 안내는 audio/guide의 Sohee 녹음만. 녹음이 없는 줄은 화면 글 + 짧은 신호음(기기 합성 음성은 쓰지 않음). 새로 녹음할 문장은 notes/W2.md.
   --------------------------------------------------------------- */
TR.log=[];TR.snds=new Set();
const trSndOn=()=>{try{return localStorage.getItem('bc_brSnd')!=='0';}catch(e){return true;}};
function trCtx(){const c=typeof ensureCtx==='function'?ensureCtx():S.ctx;if(c&&c.state==='suspended')c.resume();return c;}
function trNote(k){TR.log.push({k,t:+(performance.now()/1000).toFixed(2)});if(TR.log.length>200)TR.log.shift();}
let TR_NOISE=null;
function trNoise(c){if(TR_NOISE&&TR_NOISE.sampleRate===c.sampleRate)return TR_NOISE;const n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);
  for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return TR_NOISE=n;}
/* kind 'in' 들이쉼 / 'hiss' 내쉼. force=true면 숨소리 끔 설정이어도 냄(예시 듣기) */
function trSound(kind,sec,force){if(!force&&!trSndOn())return null;const c=trCtx();if(!c)return null;
  const s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+0.03;s.buffer=trNoise(c);s.loop=true;let head;
  if(kind==='in'){/* 코로 들이쉬는 소리: 300~1100Hz 낮은 숨, 처음엔 작다가 끝으로 갈수록 커짐 */
    const lp=c.createBiquadFilter(),bp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1600;bp.type='bandpass';bp.Q.value=0.7;
    bp.frequency.setValueAtTime(450,t);bp.frequency.linearRampToValueAtTime(900,t+sec);s.connect(lp);lp.connect(bp);head=bp;
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.06,t+0.4);g.gain.linearRampToValueAtTime(0.4,t+Math.max(0.6,sec-0.35));g.gain.linearRampToValueAtTime(0.0001,t+sec);}
  else{/* "스—": 4.5kHz 위 치찰음, 처음 0.15초 뒤 끝까지 같은 세기 */
    const hp=c.createBiquadFilter(),bp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=4200;bp.type='bandpass';bp.frequency.value=6500;bp.Q.value=0.9;
    s.connect(hp);hp.connect(bp);head=bp;const lv=0.16;
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(lv,t+0.15);g.gain.setValueAtTime(lv,t+Math.max(0.2,sec-0.3));g.gain.linearRampToValueAtTime(0.0001,t+sec);}
  head.connect(g);g.connect(S.master||c.destination);s.start(t);s.stop(t+sec+0.05);
  TR.snds.add(s);s.onended=()=>{TR.snds.delete(s);};TR.snd=s;trNote('snd:'+kind+':'+sec);return s;}
function trBeep(hi,low){const c=S.ctx;if(!c)return;const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+0.02;o.frequency.value=hi?1320:low?520:880;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.18,t+0.01);g.gain.exponentialRampToValueAtTime(0.001,t+0.18);o.connect(g);g.connect(S.master||c.destination);o.start(t);o.stop(t+0.2);trNote(hi?'beep:hi':low?'beep:low':'beep');}
/* 녹음이 없는 안내 줄: 부드러운 두 음(도-솔) 신호 */
function trCue(){const c=S.ctx;if(!c)return;[660,990].forEach((f,i)=>{const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+0.02+i*0.16;o.type='sine';o.frequency.value=f;
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(0.14,t+0.02);g.gain.exponentialRampToValueAtTime(0.001,t+0.3);o.connect(g);g.connect(S.master||c.destination);o.start(t);o.stop(t+0.32);});trNote('cue');}
/* 3·2·1 큰 숫자 + 삑. 마지막은 높은 삑 */
async function trCount(sec,label){TR.ph='count';TR.t0=performance.now()/1000;TR.dur=sec;
  for(let i=sec;i>0&&TR.running;i--){$('trPacer').innerHTML=`${label}<br><span class="big tr-count">${i}</span>`;trBeep(false);await sleep(1000);}if(TR.running)trBeep(true);}
/* 안내 목소리: Qwen3-TTS(Sohee)로 미리 만든 녹음(audio/guide)만 쓴다 */
const TR_CLIP={'첫 번째, 8초예요. 준비되면 화면을 눌러요.':'br_r1','두 번째, 12초예요. 준비되면 화면을 눌러요.':'br_r2','세 번째, 16초예요. 준비되면 화면을 눌러요.':'br_r3',
  '셋 세고 들이쉬어요':'br_count','코로 들이쉬세요':'br_in','멈추고, 삑 하면 내쉬어요.':'br_hold','끝났어요. 수고했어요.':'br_end'};
const TR_BUF={};
function trLoadClips(){const c=trCtx();if(!c)return;Object.values(TR_CLIP).forEach(k=>{if(TR_BUF[k]&&TR_BUF[k]!=='fail')return;TR_BUF[k]='loading';
  fetch('audio/guide/'+k+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(a=>c.decodeAudioData(a)).then(b=>{TR_BUF[k]=b;}).catch(()=>{TR_BUF[k]='fail';});});}
async function trClipsReady(ms){const t=performance.now();while(performance.now()-t<ms&&Object.values(TR_CLIP).some(k=>TR_BUF[k]==='loading'))await sleep(100);}
function trClip(k){const c=S.ctx,b=TR_BUF[k];if(!c||!b||typeof b==='string')return null;trNote('clip:'+k);
  return new Promise(res=>{const s=c.createBufferSource();s.buffer=b;s.connect(S.master||c.destination);let done=false;const fin=()=>{if(done)return;done=true;if(TR.say===s)TR.say=null;res();};
    s.onended=fin;TR.say=s;TR.sayEnd=fin;s.start();setTimeout(fin,b.duration*1000+400);});}
function trHush(){try{if(TR.say)TR.say.stop();}catch(e){}if(TR.sayEnd)TR.sayEnd();TR.say=null;TR.sayEnd=null;}
/* 녹음이 있으면 틀고 끝날 때까지 기다림. 없으면 신호음(화면 글은 부르는 쪽이 띄움) */
function trSay(text){if(!TR.running)return Promise.resolve();trHush();const k=TR_CLIP[text],p=k?trClip(k):null;if(p)return p;
  trCue();trNote('noclip:'+text);return sleep(500);}
function trSoundStop(){TR.snds.forEach(s=>{try{s.stop();}catch(e){}});TR.snds.clear();TR.snd=null;}
function trSndBtn(){return `<button class="btn tr-mini" type="button" id="trSnd" aria-pressed="${trSndOn()}">숨소리 ${trSndOn()?'켬':'끔'}</button>`;}
/* 기다림 화면: 사용자가 누를 때까지 넘어가지 않는다(단추·아래 띠 단추·화면 아무 데나 톡) */
function trWait(label,html,say){TR.ph='ready';TR.wait=label;
  $('trPacer').innerHTML=html+`<span class="tr-row"><button class="btn tr-mini" type="button" id="trDemo">"스—" 예시 듣기</button>${trSndBtn()}</span>`;
  $('trDemo').onclick=e=>{e.stopPropagation();trHush();trSoundStop();trSound('hiss',3,true);};
  $('trSnd').onclick=e=>{e.stopPropagation();try{localStorage.setItem('bc_brSnd',trSndOn()?'0':'1');}catch(x){}const b=$('trSnd');b.textContent='숨소리 '+(trSndOn()?'켬':'끔');b.setAttribute('aria-pressed',trSndOn());};
  if(say)trSay(say);
  return new Promise(res=>{TR.go=()=>{TR.wait=null;TR.go=null;trSoundStop();res();};});}
/* 눈 감고 하는 사람: 기다리는 동안 화면 아무 데나 한 번 톡 하면 다음으로(단추·링크·입력칸은 제외) */
document.addEventListener('click',e=>{if(!TR.running||!TR.go||!TR.wait)return;const a=$('app');if(a&&a.dataset.v&&a.dataset.v!=='breath')return;
  if(e.target.closest('button,a,input,select,textarea,summary,label,[role="button"],nav,.f3-dock,.f3-leg'))return;TR.go();});
/* 내쉬기: 사용자가 '다 했어요'를 누를 때까지 잰다(소리가 그쳐도 저절로 끝내지 않음). 안전 상한 목표+40초 */
async function trHiss(L){TR.ph='hiss';TR.t0=performance.now()/1000;TR.dur=L;TR.wait='다 했어요';const nd=CAL.noiseDb!=null?CAL.noiseDb:-65;
  const guide=trSndOn();if(guide)trSound('hiss',L);
  /* 안내 "스—"가 마이크로 새는 정도: 삑 뒤 0.12~0.35초(사람이 아직 내기 전)의 아래 25% 값 */
  const leak=[];let half=false,endN=4,reached=false;
  const cap=captureFor(L+40,(f,t)=>{if(guide&&t>0.12&&t<0.35)leak.push(f.db);});
  TR.go=()=>{TR.wait=null;TR.go=null;if(S.sinkEnd)S.sinkEnd();};
  const tick=setInterval(()=>{if(!TR.running){if(S.sinkEnd)S.sinkEnd();return;}const el=performance.now()/1000-TR.t0,left=Math.ceil(L-el);
    if(!half&&el>=L/2){half=true;trBeep(false,true);setTimeout(()=>trBeep(false,true),220);trNote('half');}
    if(left<=3&&left>=1&&left<endN){endN=left;trBeep(false);}
    if(left<=0&&!reached){reached=true;trBeep(true);setTimeout(()=>trBeep(true),180);trNote('target');}
    $('trPacer').innerHTML=left>3?`"스—" 고르게<br><span class="big tr-count">${left}</span><span class="muted">${half?'절반 왔어요. ':''}다 되면 화면을 한 번 톡</span>`
      :left>0?`곧 끝나요<br><span class="big tr-count">${left}</span><span class="muted">끝까지 같은 세기로</span>`
      :`목표 넘었어요!<br><span class="big tr-count">+${Math.floor(el-L)}</span><span class="muted">숨이 다하면 화면을 톡</span>`;},100);
  const fr=await cap;clearInterval(tick);trSoundStop();TR.wait=null;TR.go=null;
  leak.sort((a,b)=>a-b);const lk=leak.length?leak[Math.floor(leak.length*0.25)]:null;TR.thr=lk!=null&&lk>nd+4?Math.min(lk+6,nd+30):null;trNote('hiss-end');return fr;}
async function runBreath(){if(TR.running){TR.running=false;S.abort=true;trSoundStop();trHush();if(TR.go)TR.go();return;}if(!runLock('호흡 훈련'))return;if(!await ensureMic()){runFree('호흡 훈련');return;}
  trLoadClips();TR.running=true;TR.stopped=false;TR.results=[];TR.log=[];$('trStart').textContent='멈추기';$('trRes').innerHTML='<tr><th>목표</th><th>버틴 시간</th><th>어땠나요</th></tr>';
  await trClipsReady(2500);
  const RN=[8,12,16];
  for(let k=0;k<RN.length;k++){const L=RN[k];if(!TR.running)break;
    const last=TR.results[TR.results.length-1];
    await trWait('준비됐어요',`준비되셨나요?<span class="muted">${last?`방금 ${last.유지초}초. `:''}<b>${k+1}번째 · ${L}초</b> · 어깨 힘 빼고, 준비되면 화면을 톡</span>`,`${['첫','두','세'][k]} 번째, ${L}초예요. 준비되면 화면을 눌러요.`);if(!TR.running)break;
    $('trPacer').innerHTML='셋 세고 들이쉬어요<span class="muted">어깨 힘 빼고</span>';await trSay('셋 세고 들이쉬어요');if(!TR.running)break;
    await trCount(3,'들이쉴 준비');if(!TR.running)break;
    trSound('in',4);trSay('코로 들이쉬세요');await trPhase('inhale',4,'코로 들이쉬기<span class="muted">배·옆구리가 풍선처럼 부풀게</span>');if(!TR.running)break;
    TR.ph='hold';TR.t0=performance.now()/1000;TR.dur=3;$('trPacer').innerHTML='잠깐 멈춤<span class="muted">목은 열고, 갈비뼈는 넓게. 삑 하면 내쉬어요</span>';
    await trSay('멈추고, 삑 하면 내쉬어요.');if(!TR.running)break;
    await trCount(3,"내쉴 준비");if(!TR.running)break;trHush();
    const fr=await trHiss(L);if(!TR.running)break;trBeep(true);
    const r=evalHiss(fr,L,TR.thr);TR.results.push(r);const tr=document.createElement('tr');
    tr.innerHTML=`<td>${L}초</td><td><span class="chip ${r.lv}">${r.유지초}초</span></td><td>${r.평가}</td>`;$('trRes').appendChild(tr);
    if(k===RN.length-1){$('trPacer').innerHTML='끝났어요. 수고했어요.';await trSay('끝났어요. 수고했어요.');}}
  const done=TR.running;TR.stopped=!done;TR.running=false;trSoundStop();runFree('호흡 훈련');TR.ph='idle';TR.wait=null;TR.go=null;$('trStart').textContent='시작';
  $('trPacer').innerHTML=done?'끝났어요. 결과를 보세요.':'멈췄어요.';if(TR.results.length)markFresh();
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

