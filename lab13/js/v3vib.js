/* v3vib — 비브라토 연습 화면(#view-vibrato) 실제 마이크 판정 (2026-12-11)
   - 파형: 실제 음높이(센트)를 최근 3초, 화면 새로 그릴 때마다(초당 약 60번) 그림. 음높이는 10 ms 간격으로 따로 잼(마이크 프레임 50 ms보다 촘촘)
           → 5~7 Hz 떨림이 매끄럽게 보임. 세로축은 고정 ±100¢(±50¢ 보조선), 가운데 줄 = 평균 음.
   - 숫자: 빠르기(Hz) · 폭(±¢) · 고르기(%) → #vibRead
   - 판정색: 초록/노랑/빨강(v3.html --good/--warn/--bad) → #vibCard 테두리·바탕, #vibStatus 글자, 파형 색. #vibSub = 이유 한 줄 + 고치는 법 한 줄
   - 1.5초 넘게 소리가 이어진 뒤에만 판정, 소리 없으면 회색 대기
   - 모드 단추(시작 전): 그 모드의 올바른 예시 소리(좋은 비브라토 5.5 Hz ±50¢ / 곧은 소리) — BCVib.compare를 이 방식으로 바꿈
   기준(근거): engine.js VIB_CRIT.take(한 음 길게 끄는 경우, Prame 1994·1997 문헌값)와 같음
     곧은 소리  폭 ±20¢ 아래           (VIB_CRIT.straight = 20)
     염소 떨림  초당 7회 넘게           (VIB_CRIT.take.bleat = 7.0)
     워블       초당 4.6회 아래 + ±60¢ 넘게, 또는 ±140¢ 넘게 (take.wobbleRate·wobbleExt·wideExt)
     좋음       초당 4.8~6.8회 · ±30~110¢ (take.good, BCVib.read와 같음)
     고르기     주기 변동(CV) 0.15 아래 고름, 0.35 넘으면 불규칙(BCVib.read 'uneven'과 같음)
   필요: v3.html(drillState·drillCta·stopDrill·ctaBtn·show·stopAll) · engine.js(VIB_CRIT) · soundkit.js(BCSound) · v3wire.js(BCMic) · v3prep.js(BCVib) · v3final.js */
(function(){
'use strict';
var card=document.getElementById('vibCard');
if(!card||typeof drillState==='undefined'||!drillState.vibrato)return;
function E(id){return document.getElementById(id);}
function setT(el,s){if(el&&el.textContent!==s)el.textContent=s;}

/* ---------- 기준 ---------- */
var VC=window.VIB_CRIT||{},TK=VC.take||{};
var CR={straight:VC.straight||20,bleat:TK.bleat||7.0,wobRate:TK.wobbleRate||4.6,wobExt:TK.wobbleExt||60,wide:TK.wideExt||140,
  rate:(TK.good&&TK.good.rate)||[4.8,6.8],ext:(TK.good&&TK.good.ext)||[30,110],cvWarn:0.15,cvBad:0.35,/* 고르기: 주기 변동 15% 아래 고름(85% 넘게 = 초록), 35% 넘으면 불규칙(BCVib.read 'uneven'과 같음). 엔진 wobble.cv 0.25는 '워블은 주기가 고르다'는 조건이라 여기 노랑 문턱으로는 느슨함(합성 3~8 Hz 마구 바뀜이 cv 0.2로 초록이 됨) */
  slopeWarn:30,/* 곧은 소리에서 1초에 30¢ 넘게 움직이면 처짐/올라감 */judgeAfter:1.5,win:2.5,view:3};

/* ---------- 모양 ---------- */
var css=document.createElement('style');
css.textContent='#vibCard{transition:box-shadow .2s ease,background-color .2s ease;}'+
 '#vibCard.vb-wait{box-shadow:inset 0 0 0 2px #D1D6DB;}'+
 '#vibCard.vb-good{box-shadow:inset 0 0 0 2px var(--good);background:var(--good-soft);}'+
 '#vibCard.vb-warn{box-shadow:inset 0 0 0 2px var(--warn);background:var(--warn-soft);}'+
 '#vibCard.vb-bad{box-shadow:inset 0 0 0 2px var(--bad);background:var(--bad-soft);}'+
 '#vibCard.vb-good #vibStatus,#vibCard.vb-good #vibRead{color:var(--good-dark);}'+
 '#vibCard.vb-warn #vibStatus,#vibCard.vb-warn #vibRead{color:var(--warn-dark);}'+
 '#vibCard.vb-bad #vibStatus,#vibCard.vb-bad #vibRead{color:var(--bad-dark);}'+
 '#vibCard.vb-wait #vibStatus{color:var(--ink-2);}'+
 '#vibSub{white-space:pre-line;}'+
 '#vibRead{font-size:16px;letter-spacing:-0.02em;text-align:right;white-space:nowrap;flex:0 0 auto;}'+
 '#vibCard .drill-read .dr-label{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'+
 '#vibCard .vb-grid text{font-family:inherit;font-size:9.5px;font-weight:700;fill:#8B95A1;}';
document.head.appendChild(css);

var path=E('vibPath'),svg=path&&path.ownerSVGElement,NS='http://www.w3.org/2000/svg';
var X0=36,X1=298,YC=48,KY=0.4;/* 그림을 300×96으로 키움: ±100¢ = ±40 (y 8~88) */
function Y(c){c=Math.max(-112,Math.min(112,c));return YC-c*KY;}
function X(dt){return X1-dt/CR.view*(X1-X0);}
(function grid(){if(!svg)return;svg.setAttribute('viewBox','0 0 300 96');var g=document.createElementNS(NS,'g');g.setAttribute('class','vb-grid');
  [[100,'반음 위',''],[50,'','3 3'],[0,'평균',''],[-50,'','3 3'],[-100,'반음 밑','']]/* 더함(디자인 11차 D2): ¢ 눈금 대신 쉬운 말 */.forEach(function(r){
    var l=document.createElementNS(NS,'line');l.setAttribute('x1',X0);l.setAttribute('x2',X1);l.setAttribute('y1',Y(r[0]));l.setAttribute('y2',Y(r[0]));
    l.setAttribute('stroke',r[0]===0?'#B0B8C1':(r[2]?'#E5E8EB':'#D1D6DB'));l.setAttribute('stroke-width',r[0]===0?'1.2':'1');if(r[2])l.setAttribute('stroke-dasharray',r[2]);g.appendChild(l);
    var t=document.createElementNS(NS,'text');t.setAttribute('x','2');t.setAttribute('y',(Y(r[0])+3).toFixed(1));t.textContent=r[1];g.appendChild(t);});
  svg.insertBefore(g,path);
  /* 디자인의 가운데 줄(0~300)은 눈금의 '평균' 줄과 겹치므로 숨김 */
  for(var i=0;i<svg.children.length;i++){if(svg.children[i].tagName.toLowerCase()==='line'){svg.children[i].setAttribute('stroke','transparent');break;}}})();
var lab=card.querySelector('.drill-read .dr-label');if(lab)lab.textContent='측정값';
var note=E('vibNote');if(note)note.textContent='가운데 줄이 평균 음, 바깥 줄은 반음 위·아래예요. 점선 근처까지 고르게 흔들리면 좋아요.';
var COL={good:'var(--good)',warn:'var(--warn)',bad:'var(--bad)',wait:'#8B95A1',live:'#09131F',idle:'#B0B8C1'};
function setCard(q){['vb-wait','vb-good','vb-warn','vb-bad'].forEach(function(c){card.classList.toggle(c,c==='vb-'+q);});}
function stroke(c){if(path){path.style.stroke=c;path.style.strokeWidth='2.2';}}

/* 대기 그림: 지금 모드의 '좋은 모양'을 같은 눈금으로(비브라토 5.5 Hz ±50¢ / 곧은 소리 = 평평) */
function drawIdle(c){if(!path)return;var m=drillState.vibrato.mode,d='',i,x,t;
  for(i=0;i<=132;i++){x=X0+i/132*(X1-X0);t=i/132*CR.view;d+=(i?' L':'M')+x.toFixed(1)+' '+Y(m==='vib'?50*Math.sin(2*Math.PI*5.5*t):0).toFixed(1);}
  path.setAttribute('d',d);stroke(c||COL.idle);}

/* ---------- 촘촘한 음높이(10 ms) ----------
   마이크 프레임(50 ms, engine Analyzer)이 정한 중심 음 근처(±350¢)에서만 NSDF 봉우리를 찾음 → 옥타브 튐 없이 가볍게 */
var S={on:false,want:false,pts:[],raf:0,ref:null,shown:null,cand:null,candT:0,last:null,lastD:'',lastTxt:null,numT:0,ex:null};
function refF0(){var fr=BCMic.frames,n=fr.length;if(!n)return 0;var tl=fr[n-1].t,a=[],lastV=-9;
  for(var i=n-1;i>=0&&tl-fr[i].t<=0.5;i--){if(fr[i].voiced&&fr[i].f0&&fr[i].f0>=70){/* 고침 12-11 마이크: 70 Hz 아래 웅웅 잡음은 뺌 */a.push(fr[i].f0);if(lastV<0)lastV=fr[i].t;}}
  if(!a.length||tl-lastV>0.2)return 0;a.sort(function(p,q){return p-q;});return a[a.length>>1];}
function pitchAt(b,end,lo,hi,W){var s=end-W-hi;if(s<0)return 0;
  function ns(t){var r=0,m=0,i,x,y;for(i=0;i<W;i++){x=b[s+i];y=b[s+i+t];r+=x*y;m+=x*x+y*y;}return m>1e-9*W?2*r/m:0;}
  var st=Math.max(1,Math.floor((hi-lo)/48)),bt=lo,bv=-2,t,v;
  for(t=lo;t<=hi;t+=st){v=ns(t);if(v>bv){bv=v;bt=t;}}
  var a0=Math.max(lo,bt-st),a1=Math.min(hi,bt+st);for(t=a0;t<=a1;t++){if(t===bt)continue;v=ns(t);if(v>bv){bv=v;bt=t;}}
  if(bv<0.55||bt<=lo||bt>=hi)return 0;
  var A=ns(bt-1),C=ns(bt+1),den=A-2*bv+C,d=den?(A-C)/(2*den):0;if(d>1||d<-1)d=0;return bt+d;}
function track(){var c=S.ctx,end=Math.round(c.currentTime*S.sr);if(!S.last0){S.last0=1;S.lastIdx=end-S.hop;}
  S.an.getFloatTimeDomainData(S.buf);var N=S.buf.length,f=refF0(),lo=0,hi=0,W=0;
  if(f){var tc=S.sr/f;lo=Math.floor(tc*0.8170);hi=Math.ceil(tc*1.2240);W=Math.max(Math.round(1.5*hi),Math.round(S.sr*0.012));if(W+hi+4>N)W=N-hi-4;}
  var back=N-(W+hi)-2;if(end-S.lastIdx>back)S.lastIdx=end-back;
  for(var pos=S.lastIdx+S.hop;pos<=end;pos+=S.hop){var cc=null;
    if(f&&W>32){var p=pitchAt(S.buf,N-(end-pos),lo,hi,W);if(p)cc=1200*Math.log2(S.sr/p/440);}
    S.pts.push({t:pos/S.sr,c:cc});S.lastIdx=pos;}
  var tn=S.lastIdx/S.sr;while(S.pts.length&&tn-S.pts[0].t>4)S.pts.shift();return tn;}

/* ---------- 재기: 빠르기·폭·고르기 ---------- */
function median(a){var b=a.slice().sort(function(p,q){return p-q;});return b.length?b[b.length>>1]:null;}
function measure(tn){var P=S.pts,n=P.length,li=-1,i,k;
  for(i=n-1;i>=0;i--)if(P[i].c!=null){li=i;break;}
  if(li<0||tn-P[li].t>0.35)return{silent:true};
  var st=li,lv=P[li].t;for(k=li-1;k>=0;k--){if(P[k].c!=null){if(lv-P[k].t>0.15)break;lv=P[k].t;st=k;}}
  var dur=P[li].t-P[st].t;if(dur<CR.judgeAfter)return{collect:true,dur:dur};
  var t0=P[li].t-Math.min(CR.win,dur),T=[],Cs=[],raw=[];for(i=st;i<=li;i++)if(P[i].t>=t0){T.push(P[i].t);raw.push(P[i].c);}
  var med=median(raw.filter(function(v){return v!=null;}));
  raw=raw.map(function(v){return v!=null&&Math.abs(v-med)<400?v:null;});
  /* 빈 곳 메우기(선형) */
  var lastI=-1;for(i=0;i<raw.length;i++){if(raw[i]!=null){if(lastI<0){for(k=0;k<i;k++)raw[k]=raw[i];}else for(k=lastI+1;k<i;k++)raw[k]=raw[lastI]+(raw[i]-raw[lastI])*(k-lastI)/(i-lastI);lastI=i;}}
  if(lastI<0)return{silent:true};for(k=lastI+1;k<raw.length;k++)raw[k]=raw[lastI];
  var m=raw.length,mt=0,mc=0;for(i=0;i<m;i++){mt+=T[i];mc+=raw[i];}mt/=m;mc/=m;
  var sxy=0,sxx=0;for(i=0;i<m;i++){sxy+=(T[i]-mt)*(raw[i]-mc);sxx+=(T[i]-mt)*(T[i]-mt);}var slope=sxx?sxy/sxx:0;
  var d=[],ss=0;for(i=0;i<m;i++){d.push(raw[i]-(mc+slope*(T[i]-mt)));ss+=d[i]*d[i];}
  var xr=Math.SQRT2*Math.sqrt(ss/m);/* 폭(실효값 기준): 사인이면 ±반폭과 같음 */
  var sm=[];for(i=0;i<m;i++)sm.push((d[Math.max(0,i-1)]+2*d[i]+d[Math.min(m-1,i+1)])/4);
  var h=Math.max(4,0.3*xr),state=0,z=[],amp=[],pk=0,lz=T[0];
  for(i=0;i<m;i++){var v=sm[i];if(i&&(sm[i-1]<0)!==(v<0)){var den=sm[i-1]-v;lz=den?T[i-1]+(T[i]-T[i-1])*sm[i-1]/den:T[i];}
    if(state>=0&&v<-h){if(state===1){z.push(lz);amp.push(pk);}state=-1;pk=0;}
    else if(state<=0&&v>h){if(state===-1){z.push(lz);amp.push(pk);}state=1;pk=0;}
    if(state)pk=Math.max(pk,Math.abs(v));}
  var r=null,cv=null,x=xr;
  if(z.length>=3){r=(z.length-1)/(2*(z[z.length-1]-z[0]));
    var per=[];for(i=0;i+2<z.length;i++)per.push(z[i+2]-z[i]);
    if(per.length>=2){var pm=per.reduce(function(a,b){return a+b;},0)/per.length,pv=0;per.forEach(function(p){pv+=(p-pm)*(p-pm);});cv=Math.sqrt(pv/per.length)/pm;}
    if(amp.length>=2){var w=Math.cos(Math.PI*r/100);x=median(amp.slice(1))/(w*w);}}
  return{ok:true,dur:dur,rate:r,ext:x,xr:xr,cv:cv,slope:slope,center:mc};}

/* ---------- 판정 ---------- */
function f1(v){return v.toFixed(1);}
/* 더함(디자인 11차 D2): 폭(¢)을 그림의 줄로 말함 — 점선 = 반음의 절반, 바깥 줄 = 반음 */
function wd(x){return x<CR.ext[0]?'좁아요':x>CR.ext[1]?'넓어요':'알맞아요';}
function judge(mode,M){var r=M.rate,x=Math.round(M.ext),xr=Math.round(M.xr),cv=M.cv,g=cv==null?null:Math.max(0,Math.min(100,Math.round(100*(1-cv))));
  var good='1초에 '+CR.rate[0]+'~'+CR.rate[1]+'번',gx='점선 근처';
  /* 폭은 ±20¢ 아래여도 주기가 뚜렷하면(고르기 65% 넘게) '흔들림'으로 봄: 초당 8번 ±15¢ 같은 잘고 빠른 떨림을 곧은 소리로 잘못 보지 않게 */
  var reg=r!=null&&cv!=null&&cv<CR.cvBad&&M.xr>=8;
  if(mode!=='vib'){
    if(M.xr<CR.straight&&reg&&M.xr>=12)return{q:'warn',k:'s-tremble',t:'조금 떨려요',w:'1초에 '+f1(r)+'번, 잘게 흔들려요',f:'목·턱 힘을 빼고 숨을 고르게 내요'};
    if(M.xr<CR.straight){if(Math.abs(M.slope)>CR.slopeWarn)return{q:'warn',k:'s-drift',t:M.slope<0?'음이 조금씩 처져요':'음이 조금씩 올라가요',w:'한 음에서 조금씩 '+(M.slope<0?'내려가요':'올라가요'),f:'숨을 끝까지 고르게 받쳐요'};
      return{q:'good',k:'s-good',t:'좋아요 · 곧은 소리',w:'흔들림 없이 곧게 유지돼요',f:'이제 비브라토와 번갈아 내 봐요'};}
    if(M.xr<35)return{q:'warn',k:'s-shake',t:'조금 흔들려요',w:'조금 흔들려요 (곧은 소리는 가운데 줄에 붙어 있어요)',f:'숨을 고르게, 소리를 조금 작게 해 봐요'};
    if(r!=null&&r>=4&&r<=8)return{q:'bad',k:'s-vib',t:'비브라토가 섞였어요',w:'1초에 '+f1(r)+'번 흔들려요',f:'숨은 일정하게, 흔들림을 멈추고 곧게 내요'};
    return{q:'bad',k:'s-wave',t:'음이 흔들려요',w:'음이 위아래로 흔들려요',f:'한 음에 머물며 숨을 고르게 받쳐요'};}
  if(M.xr<CR.straight&&reg&&r>CR.bleat)return{q:'bad',k:'bleat',t:'떨림이 너무 빨라요',w:'잘고 빠르게 떨려요 (염소 떨림 · 1초에 '+f1(r)+'번)',f:'목·턱 힘을 빼고 숨을 편하게 흘려요'};
  if(M.xr<CR.straight&&reg&&r>=3)return{q:'warn',k:'narrow',t:'폭이 좁아요',w:'아주 작게 흔들려요 (좋은 폭은 '+gx+')',f:'소리를 풀고 숨을 조금 더 흘려요'};
  if(M.xr<CR.straight)return{q:'wait',k:'straight',t:'아직이에요',w:'지금은 곧은 소리예요. 억지로 만들지 않아요',f:'숨을 편하게 흘리며 목 힘을 빼면 저절로 흔들려요'};
  if(r==null||r<3)return{q:'bad',k:'drift',t:'음이 출렁여요',w:'떨림이 아니라 음 자체가 천천히 오르내려요',f:'한 음에 머물며 숨을 고르게 받쳐요'};
  if(cv!=null&&cv>CR.cvBad)return{q:'bad',k:'uneven',t:'흔들림이 불규칙해요',w:'빠르기가 들쭉날쭉해요 (고르기 '+g+'%)',f:'소리를 조금 작게, 숨을 일정하게 내보내요'};
  if(r>CR.bleat)return{q:'bad',k:'bleat',t:'떨림이 너무 빨라요',w:'잘고 빠르게 떨려요 (염소 떨림 · 1초에 '+f1(r)+'번)',f:'목·턱 힘을 빼고 숨을 편하게 흘려요'};
  if((r<CR.wobRate&&M.ext>CR.wobExt)||M.ext>CR.wide)return{q:'bad',k:'wobble',t:'워블이에요',w:'너무 느리고 넓게 흔들려요 (1초에 '+f1(r)+'번)',f:'숨을 더 받쳐 주고 소리를 조금 작게 내 봐요'};
  if(r<CR.rate[0])return{q:'warn',k:'slow',t:'조금 느려요',w:'1초에 '+f1(r)+'번이에요 (좋은 빠르기 '+good+')',f:'숨 받침을 조금 더 단단히 해 봐요'};
  if(r>CR.rate[1])return{q:'warn',k:'fast',t:'조금 빨라요',w:'1초에 '+f1(r)+'번이에요 (좋은 빠르기 '+good+')',f:'목·턱 힘을 살짝 빼 봐요'};
  if(M.ext<CR.ext[0])return{q:'warn',k:'narrow',t:'폭이 좁아요',w:'작게 흔들려요 (좋은 폭은 '+gx+')',f:'소리를 풀고 숨을 조금 더 흘려요'};
  if(M.ext>CR.ext[1])return{q:'warn',k:'wide',t:'폭이 조금 넓어요',w:'넓게 흔들려요 (좋은 폭은 '+gx+')',f:'소리를 조금 작게 내 봐요'};
  if(cv!=null&&cv>CR.cvWarn)return{q:'warn',k:'uneven2',t:'조금 고르지 않아요',w:'빠르기가 조금 들쭉날쭉해요 (고르기 '+g+'%)',f:'숨을 일정하게 내보내요'};
  return{q:'good',k:'good',t:'좋아요 · 고른 비브라토',w:'1초에 '+f1(r)+'번, 알맞은 폭으로 고르게 흔들려요',f:'이 느낌 그대로 유지해요'};}
function nums(mode,M){if(mode!=='vib')return '흔들림 '+(M.xr<CR.straight?'거의 없음':M.xr<35?'조금':'큼');/* 더함(디자인 11차 D2): Hz·¢ 대신 쉬운 말 */
  if(M.rate==null||M.rate<3)return M.xr<CR.straight?'곧은 소리':'천천히 출렁임';
  var g=M.cv==null?'—':Math.max(0,Math.min(100,Math.round(100*(1-M.cv))))+'%';return '1초에 '+f1(M.rate)+'번 · 폭 '+wd(M.ext)+' · 고르기 '+g;}

/* ---------- 그리기 ---------- */
function draw(tn,col){var P=S.pts,i,d='',pen=false,ref=S.ref;if(ref==null){return;}
  for(i=0;i<P.length;i++){var p=P[i];if(tn-p.t>CR.view)continue;
    if(p.c==null||Math.abs(p.c-ref)>400){pen=false;continue;}
    var a=P[i-1]&&P[i-1].c!=null?P[i-1].c:p.c,b=P[i+1]&&P[i+1].c!=null?P[i+1].c:p.c,c=Math.max(Math.min(a,b),Math.min(Math.max(a,b),p.c));/* 3점 중앙값 */
    d+=(pen?' L':'M')+X(tn-p.t).toFixed(1)+' '+Y(c-ref).toFixed(1);pen=true;}
  if(!d)d='M'+X0+' '+YC+' L'+X1+' '+YC;path.setAttribute('d',d);stroke(col);S.lastD=d;}
function updRef(tn){var a=[];for(var i=S.pts.length-1;i>=0&&tn-S.pts[i].t<=1.5;i--)if(S.pts[i].c!=null)a.push(S.pts[i].c);
  if(a.length<8)return;var md=median(a),s=0,n=0;a.forEach(function(v){if(Math.abs(v-md)<400){s+=v;n++;}});var m=s/n;
  if(S.ref==null||Math.abs(m-S.ref)>150)S.ref=m;else S.ref+=(m-S.ref)*0.12;}

function render(o){setCard(o.q);setT(E('vibStatus'),o.t);setT(E('vibSub'),o.s);if(o.n!=null){setT(E('vibRead'),o.n);if(o.n&&o.n!=='—'&&o.n!=='— Hz')S.lastRead=o.n;}S.lastTxt=o;}
function frame(){if(!S.on)return;
  if(!BCMic.on){window.stopDrill('vibrato');return;}
  /* 고침 12-11 마이크: 오디오가 멈췄으면(전화·알림·잠금) 옛 버퍼를 재지 않고 깨움. 1초 넘으면 '화면을 한 번 눌러 주세요' */
  if(S.ctx&&S.ctx.state!=='running'){if(window.ensureCtx)ensureCtx();var now0=performance.now();if(!S.stall0)S.stall0=now0;
    if(now0-S.stall0>1000)render({q:'wait',t:'소리가 멈췄어요',s:'화면을 한 번 눌러 주세요',n:'멈춤'});S.raf=requestAnimationFrame(frame);return;}
  if(S.stall0){S.stall0=0;S.last0=0;}
  var tn=track(),mode=drillState.vibrato.mode,M=measure(tn),now=performance.now();updRef(tn);
  if(M.silent){draw(tn,COL.wait);var L=BCMic.level?BCMic.level():null;
    if(L&&(L.state==='silent'||L.state==='noise'))render({q:'wait',t:L.text,s:L.state==='silent'?'아래 다시 켜기를 누르거나, 휴대폰 마이크를 막지 않았는지 봐 주세요':'한 음을 1.5초 넘게 길게 내 주세요',n:'듣는 중'});/* 고침 12-11 마이크: 공용 점검 */
    else render({q:'wait',t:mode==='vib'?'비브라토를 얹어 길게 내 봐요':'곧은 소리로 길게 내 봐요',
      s:S.shown?'방금: '+S.shown.t.replace('좋아요 · ','좋아요 — ')+'\n1.5초 넘게 이어지면 다시 판정해요':'1.5초 넘게 이어지면 판정해요',n:S.shown?null:'듣는 중'});}
  else if(M.collect){draw(tn,COL.live);render({q:'wait',t:'조금만 더 길게 내 주세요',s:'1.5초 넘게 이어지면 판정해요',n:'듣는 중'});}
  else{var J=judge(mode,M);
    /* 같은 판정이면 글(숫자 포함)은 1.5초마다만 새로: 디자인의 글 바뀜 효과(m-swap)가 계속 다시 돌지 않게 */
    if(!S.shown||S.shown.k===J.k){if(!S.shown||S.shown.k!==J.k||now-(S.shownT||0)>1500){S.shown=J;S.shownT=now;}S.cand=null;}
    else if(S.cand!==J.k){S.cand=J.k;S.candT=now;}
    else if(now-S.candT>350){S.shown=J;S.shownT=now;S.cand=null;}
    var sh=S.shown,n=null;if(now-S.numT>200){S.numT=now;n=nums(mode,M);}
    draw(tn,COL[sh.q]);render({q:sh.q,t:sh.t,s:sh.w+'\n'+sh.f,n:n});}
  try{vb8Live(tn,M);}catch(e){}
  S.raf=requestAnimationFrame(frame);}

/* ---------- 켜고 끄기 ---------- */
function stopExample(){try{vb8ExStop();}catch(e){}if(S.ex){clearTimeout(S.ex);S.ex=null;if(window.BCSound)BCSound.stop();}}
function micStart(){var st=drillState.vibrato;stopExample();if(window.BCSound)BCSound.stop();
  S.lastRead=null;S.want=true;S.shown=null;S.cand=null;S.ref=null;S.pts=[];S.lastD='';S.lastTxt=null;
  setCard('wait');setT(E('vibRead'),'마이크 켜는 중');setT(E('vibStatus'),'마이크 켜는 중');setT(E('vibSub'),'편한 음으로 길게 내 주세요');
  var tok=S.tok=(S.tok||0)+1;
  BCMic.start().then(function(ok){
    if(tok!==S.tok)return;/* 빠르게 멈춤·다시 시작: 앞 요청 결과는 버림 */
    if(!S.want||!st.running){if(ok&&!S.on&&(BCMic.on||BCMic.pending))BCMic.stop();return;}
    S.want=false;
    if(!ok||!BCMic.src){window.stopDrill('vibrato');try{vb8Msg('bad',BCMic.errShort||'마이크를 쓸 수 없어요');}catch(e){}setT(E('vibRead'),'마이크를 쓸 수 없어요');setT(E('vibStatus'),'마이크를 쓸 수 없어요');setT(E('vibSub'),BCMic.err||'마이크를 확인해 주세요');setCard('bad');return;}
    var c=ensureCtx();S.ctx=c;S.sr=c.sampleRate;S.an=c.createAnalyser();S.an.fftSize=S.sr>60000?8192:4096;S.an.smoothingTimeConstant=0;
    BCMic.src.connect(S.an);S.src=BCMic.src;S.buf=new Float32Array(S.an.fftSize);S.hop=Math.round(S.sr*0.01);S.last0=0;S.stall0=0;S.on=true;S.raf=requestAnimationFrame(frame);
    vibWatch(true);});}
/* 고침 12-11 마이크: 공용 회색 안내 줄(다시 켜기) · 다시 켜면 새 마이크에 분석기를 다시 이음 · 트랙이 끊기면 멈추고 이유를 씀 */
function vibWatch(on){if(S.watch){S.watch.stop();S.watch=null;}if(!on||!BCMic.watch)return;S.watch=BCMic.watch(VB&&VB.stage?{host:VB.stage}:{after:E('vibSub')});}
if(window.BCMic&&BCMic.listen)BCMic.listen(function(e){if(!S.on)return;
  if(e.type==='restarted'&&S.an&&BCMic.src&&S.src!==BCMic.src){try{BCMic.src.connect(S.an);S.src=BCMic.src;S.last0=0;}catch(x){console.warn(x);}}
  else if(e.type==='dead'){window.stopDrill('vibrato');setCard('bad');setT(E('vibStatus'),'마이크가 끊겼어요');setT(E('vibSub'),BCMic.err||'다시 켜 주세요');setT(E('vibRead'),'—');}});
function micStop(){var was=S.on||S.want;S.on=false;S.want=false;cancelAnimationFrame(S.raf);vibWatch(false);
  if(S.an){try{S.src&&S.src.disconnect(S.an);}catch(e){}try{BCMic.src&&BCMic.src!==S.src&&BCMic.src.disconnect(S.an);}catch(e){}try{S.an.disconnect();}catch(e){}S.an=null;}
  if(was&&(BCMic.on||BCMic.pending))BCMic.stop();return was;}
/* 멈춘 뒤: 마지막 파형·판정을 그대로 남겨 둠(없으면 대기 그림) */
function afterStop(){try{vb8End();}catch(e){}if(S.lastD&&S.shown){path.setAttribute('d',S.lastD);stroke(COL[S.shown.q]);render({q:S.shown.q,t:'마지막 판정: '+S.shown.t,s:S.shown.w+'\n'+S.shown.f,n:S.lastRead||'—'});}
  else{setCard('');drawIdle();setT(E('vibRead'),'—');}}

var _dc=window.drillCta;
window.drillCta=function(key){if(key!=='vibrato'||!window.BCMic)return _dc.apply(this,arguments);
  var st=drillState.vibrato;if(st.running){window.stopDrill('vibrato');return;}
  stopDrills();st.running=true;st.start=performance.now();ctaBtn.textContent='그만하기';ctaBtn.classList.add('weak');micStart();};
var _sd=window.stopDrill;
window.stopDrill=function(key){if(key!=='vibrato')return _sd.apply(this,arguments);
  micStop();_sd.apply(this,arguments);afterStop();};
var _sa=window.stopAll;
window.stopAll=function(){var r=_sa.apply(this,arguments);if(S.on||S.want)window.stopDrill('vibrato');stopExample();return r;};
var _sh=window.show;
window.show=function(v){if(typeof current!=='undefined'&&current==='vibrato'&&v!=='vibrato'){if(S.on||S.want||drillState.vibrato.running)window.stopDrill('vibrato');stopExample();}return _sh.apply(this,arguments);};

/* ---------- 예시 소리: 모드 단추(연습 전) ----------
   v3final.js가 모드 단추를 누를 때 BCVib.compare()를 부름(연습 중이 아닐 때만). 예전엔 늘 '곧은 → 비브라토' 둘 다 → 지금 고른 모드의 올바른 소리 하나만 */
function voiceId(){return window.BCPrefs&&BCPrefs.voice?BCPrefs.voice():'tenor';}
function playExample(midi){if(!window.BCSound||!BCSound.voice)return function(){};if(window.ensureCtx)ensureCtx();
  var mode=drillState.vibrato.mode,v=voiceId(),V=window.VOICES&&VOICES[v],m=midi||(V&&V.def)||57,o={midi:m,dur:2.6,vowel:'a'};
  stopExample();BCSound.stop();
  if(mode==='vib'){o.kind='good';o.pmod={vibR:5.5,vibE:50};}else o.kind='straight';
  var end=BCSound.voice.example(v,o),c=ensureCtx(),ms=Math.max(800,((end||c.currentTime+2.9)-c.currentTime)*1000);
  setCard('');drawIdle(COL.live);setT(E('vibStatus'),'예시 듣는 중');
  setT(E('vibSub'),mode==='vib'?'좋은 비브라토: 1초에 5.5번, 점선 근처까지\n위 그림처럼 고르게 흔들려요':'곧은 소리: 흔들림 없이 평평하게\n위 그림처럼 가운데 줄에 머물러요');
  S.ex=setTimeout(function(){S.ex=null;if(!drillState.vibrato.running){drawIdle();drillSetStatus('vibrato');}},ms);
  return function(){stopExample();};}
if(window.BCVib){BCVib.compare=playExample;BCVib.example=playExample;}

/* 모드 바꿈: 연습 중이면 판정을 새로, 아니면 대기 그림(디자인의 가짜 물결 대신) */
document.querySelectorAll('.drill-btn[data-drill^="vibrato:"]').forEach(function(b){b.addEventListener('click',function(){
  if(S.on){S.shown=null;S.cand=null;}else if(!S.ex){setCard('');drawIdle();setT(E('vibRead'),'—');}});});
drawIdle();
window.BCVib3={state:S,measure:measure,judge:judge,CR:CR};
})();
