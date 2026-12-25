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
  if((r<CR.wobRate&&M.ext>CR.wobExt)||M.ext>CR.wide)return{q:'bad',k:'wobble',t:'워블이에요',w:(r<CR.wobRate?'너무 느리고 넓게':'너무 넓게')/* bc-68: 빠르기가 정상이면 '느리고'를 뺌 */+' 흔들려요 (1초에 '+f1(r)+'번)',f:'숨을 더 받쳐 주고 소리를 조금 작게 내 봐요'};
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
    if(!ok||!BCMic.src){window.stopDrill('vibrato');if(BCMic.denied){/* 2차 리뷰 C11: 거부는 다른 화면과 같은 한 줄 띠('마이크가 꺼져 있어요 · 다시 켜기')만 */setCard('wait');try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(true);}catch(e){}return;}try{vb8Msg('bad',BCMic.errShort||'마이크를 쓸 수 없어요');}catch(e){}setT(E('vibRead'),'마이크를 쓸 수 없어요');setT(E('vibStatus'),'마이크를 쓸 수 없어요');setT(E('vibSub'),BCMic.err||'마이크를 확인해 주세요');setCard('bad');return;}
    var c=ensureCtx();S.ctx=c;S.sr=c.sampleRate;S.an=c.createAnalyser();S.an.fftSize=S.sr>60000?8192:4096;S.an.smoothingTimeConstant=0;
    BCMic.src.connect(S.an);S.src=BCMic.src;S.buf=new Float32Array(S.an.fftSize);S.hop=Math.round(S.sr*0.01);S.last0=0;S.stall0=0;S.on=true;S.raf=requestAnimationFrame(frame);
    vibWatch(true);});}
/* 고침 12-11 마이크: 공용 회색 안내 줄(다시 켜기) · 다시 켜면 새 마이크에 분석기를 다시 이음 · 트랙이 끊기면 멈추고 이유를 씀 */
function vibWatch(on){if(S.watch){S.watch.stop();S.watch=null;}if(!on||!BCMic.watch)return;S.watch=BCMic.watch(VB&&VB.stage?{host:VB.stage}:{after:E('vibSub')});}
if(window.BCMic&&BCMic.listen)BCMic.listen(function(e){if(!S.on)return;
  if(e.type==='restarted'&&S.an&&BCMic.src&&S.src!==BCMic.src){try{if(S.an.context!==BCMic.src.context){/* 고침 12-22: 새 오디오 */var c=BCMic.src.context,an=c.createAnalyser();S.ctx=c;S.sr=c.sampleRate;an.fftSize=S.an.fftSize;an.smoothingTimeConstant=0;S.an=an;S.hop=Math.round(S.sr*0.01);S.pts=[];S.ref=null;S.cand=null;S.stall0=0;/* 시각이 0부터 다시 흐르므로 옛 점을 비움 */}BCMic.src.connect(S.an);S.src=BCMic.src;S.last0=0;}catch(x){console.warn(x);}}
  else if(e.type==='dead'){window.stopDrill('vibrato');setCard('bad');setT(E('vibStatus'),'마이크가 끊겼어요');setT(E('vibSub'),BCMic.err||'다시 켜 주세요');setT(E('vibRead'),'—');}});
function micStop(){var was=S.on||S.want;S.on=false;S.want=false;cancelAnimationFrame(S.raf);vibWatch(false);
  if(S.an){try{S.src&&S.src.disconnect(S.an);}catch(e){}try{BCMic.src&&BCMic.src!==S.src&&BCMic.src.disconnect(S.an);}catch(e){}try{S.an.disconnect();}catch(e){}S.an=null;}
  if(was&&(BCMic.on||BCMic.pending))BCMic.stop();return was;}
/* 멈춘 뒤: 마지막 파형·판정을 그대로 남겨 둠(없으면 대기 그림) */
function afterStop(){try{vb8End();}catch(e){}if(S.lastD&&S.shown){path.setAttribute('d',S.lastD);stroke(COL[S.shown.q]);render({q:S.shown.q,t:'마지막 판정: '+S.shown.t,s:S.shown.w+'\n'+S.shown.f,n:S.lastRead||'—'});
    if(VB.last&&VB.res&&!VB.res.hidden)setCard(VB.last.q);/* bc-67: 바탕색을 결과 카드와 같은 색으로(마지막 순간 판정이 남아 '빨간 바탕 + 초록 결과'가 되던 것) */}
  else{setCard('');drawIdle();setT(E('vibRead'),'—');}}

var _dc=window.drillCta;
window.drillCta=function(key){if(key!=='vibrato'||!window.BCMic)return _dc.apply(this,arguments);
  var st=drillState.vibrato;if(st.running){var hd=S.on;window.stopDrill('vibrato');
    if(hd&&VB.res&&VB.res.hidden)vb8Msg('none','소리를 거의 못 쟀어요');/* 2차: 소리 없이 멈추면 말없이 돌아가던 것 — 턱 열기와 같은 한 줄 */return;}
  if(VB.res&&!VB.res.hidden&&VB.res.classList.contains('none'))vbRes(null);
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
  var mode=drillState.vibrato.mode,v=voiceId(),V=typeof VOICES!=='undefined'&&VOICES[v],m=midi||(V&&V.def)||57,o={midi:m,dur:2.6,vowel:'a'};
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

/* =====================================================================
   13차(12-12) 사용자 피드백: "글 설명 없이, 해부도 입에서 물결이 아아아앙 나가며 올바르게 떨리는 걸로"
   - 글·측정값 판·곧은/비브라토 단추·단계 목록은 숨김(위 코드·데이터는 그대로 돌아감, 판정은 늘 '비브라토' 기준)
   - 가운데: 13차 해부도(BCFig.XRay) 옆모습(머리·입) + 입에서 오른쪽으로 나가는 소리 물결(덧그림은 이 파일 안에서)
     물결 = 실제 음높이 떨림: 위아래 폭 = 반음 폭(1반음=100¢), 간격 = 떨림 빠르기(최근 2초를 입→오른쪽으로 펼침)
     연한 초록 띠(통로) = 바른 폭(±CR.ext[1]=110¢ 안). 띠 안 = 판정색(좋음 초록·조금 어긋남 노랑·빠름/워블 빨강), 띠 밖으로 삐져나온 조각만 빨강, 곧은 소리 = 평평한 회색
   - '예시': 성악가 녹음에서 고른 비브라토 2.4초(여자 파트 García 64.2초·초당 6.1번 ±78¢ / 남자 파트 Fanning 37.6초·초당 5.8번 ±78¢) + 초록 물결
   - 한 번 부르고 소리가 끝나면: 큰 색 한 면 + 아주 짧은 한 줄
   13차 재피드백(12-12 b): 물결은 입→오른쪽으로 흘러감(점 위치 = (지금 − 소리 난 시각) × 속도, 입 쪽이 밝고 오른쪽으로 옅어짐)
     물결 선은 한 색(흰색). 판정은 뒤 칸으로: 가운데부터 초록(±25~60¢)·노랑(±60~90¢)·빨강(±90¢ 넘음) 위아래 대칭 칸
     물결이 닿은 가장 바깥 칸이 진하게 켜짐(노랑·빨강은 깜빡임), 빨강 칸으로 삐져나온 부분은 빨갛게 채움
     빠르기 칸(물결 밑 줄): 빨강 <4.5 · 노랑 4.5~5 · 초록 5~6.5 · 노랑 6.5~7.5 · 빨강 >7.5 (1초에 몇 번)
     결과 한 줄도 이 칸 기준(vbJ). 위 judge()·CR은 그대로(숨긴 카드용)
     예시: 새 기준 초록 칸에 드는 구간으로 바꿈 — 여자 García 85.4초(6.3번 ±34~38¢), 남자 Caruso 'Ideale' 145.8초(6.2번 ±26~28¢)
       (Fanning 녹음은 어느 구간도 ±60¢ 안 + 고른 떨림이 안 나와서 뺌)
   ===================================================================== */
var VB={stage:null,host:null,xr:null,svg:null,g:null,P:{},mouth:null,band:null,res:null,resT:null,exBtn:null,ex:null,buf:{},cnt:{},sound:false,open:0,lastRed:0,vb:null,ov:null,Z:{},spd:[],lv:null,rate:null};
var MOUTH={x:255,y:137},KY=0.5,VIEWT=1.6,YMAX=72;
/* 칸 기준(반폭 ¢): none 아래 = 떨림 없음, small 아래 = 너무 작음(노랑), g까지 초록, y까지 노랑, 넘으면 빨강. RZ = 빠르기(1초에 몇 번) */
/* 최종리뷰 12-13(소프라노·테너): 예전 칸(초록 ±60·노랑 ±90, 빠르기 초록 5~6.5)은 정상 성악 비브라토(5~7회, ±50~100¢)를 노랑·빨강으로 봤다.
   엔진 한 음 기준(VIB_CRIT.take — '부르면서 확인하기'와 같음)에 맞춤: 초록 ±25~110¢, 노랑 ±110~130¢, 빨강(워블) ±130¢ 넘음.
   빠르기: 초록 4.8~7.4회, 노랑 4.5~4.8·7.5~8회, 빨강 4.5회 아래·8회 넘음 */
var ZN={none:15,small:(CR.ext&&CR.ext[0])||25,g:(CR.ext&&CR.ext[1])||110,y:CR.wide||130,top:150},RZ={g:[CR.rate[0]||4.8,CR.rate[1]||7.4],y:[CR.wobRate||4.5,CR.bleat||8]};
var EXC={f:{src:'audio/singers/wandrers_nachtlied_garcia.mp3',at:85.4,dur:2.2,rate:6.3,ext:36},m:{src:'audio/singers/ideale_caruso.mp3',at:145.8,dur:2.2,rate:6.2,ext:28}};
var RES={good:['good','고르게 떨렸어요'],straight:['warn','떨림이 없어요'],small:['warn','떨림이 작아요'],big:['warn','조금 크게 흔들려요'],slow:['warn','조금 느려요'],fast:['warn','조금 빨라요'],
  uneven2:['warn','조금 고르지 않아요'],wobble:['bad','너무 크게 흔들려요'],bleat:['bad','떨림이 너무 빨라요'],crawl:['bad','너무 느리게 흔들려요'],drift:['bad','음이 출렁여요'],uneven:['bad','흔들림이 불규칙해요']};
var WCOL={good:'#16B364',warn:'#F5A400',bad:'#E5484D',gray:'#8B95A1',live:'#DDE3EA',wave:'#F4F6F8'};
/* 칸 판정: 폭 칸과 빠르기 칸 중 나쁜 쪽 */
function vbJ(M){if(!M||!M.ok)return null;var r=M.rate,xr=M.xr,e=M.ext!=null?M.ext:xr,cv=M.cv,reg=r!=null&&cv!=null&&cv<CR.cvBad&&xr>=8;
  if(xr<ZN.none)return reg&&r>RZ.y[1]?'bleat':'straight';
  if(r==null||r<3)return 'drift';if(cv!=null&&cv>CR.cvBad)return 'uneven';
  var ez=e>ZN.y?3:(e>ZN.g||e<ZN.small)?2:1,rz=(r<RZ.y[0]||r>RZ.y[1])?3:(r<RZ.g[0]||r>RZ.g[1])?2:1;
  if(ez===3)return 'wobble';if(rz===3)return r>RZ.g[1]?'bleat':'crawl';
  if(ez===2)return e<ZN.small?'small':'big';if(rz===2)return r>RZ.g[1]?'fast':'slow';
  if(cv!=null&&cv>CR.cvWarn)return 'uneven2';return 'good';}
function vbReduced(){try{return !!((window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)||document.documentElement.getAttribute('data-reduced')==='1');}catch(e){return false;}}
function vbLand(){try{return matchMedia('(orientation:landscape) and (max-height:560px) and (max-width:1023px)').matches;}catch(e){return false;}}
var css8=document.createElement('style');
css8.textContent=
  '#view-vibrato > .sub,#view-vibrato #vibCard,#view-vibrato .m-tip{display:none!important}'+
  '.vb8-fig .xr-host > svg{overflow:hidden!important;-webkit-mask-image:linear-gradient(to bottom,#000 78%,transparent);mask-image:linear-gradient(to bottom,#000 78%,transparent)}'+
  'body.vb8-on .m-tip{display:none!important}'+
  '@media (orientation:portrait){.vb8-fig{width:calc(100% + 24px);margin:0 -12px}}'+
  '.vb8{display:flex;flex-direction:column;align-items:center;gap:14px;margin-top:10px}'+
  '.vb8-fig{position:relative;width:100%;max-width:560px}.vb8-fig .xr-host{width:100%!important;max-width:none!important;margin:0;pointer-events:none}.vb8-fig .xr-host svg{width:100%;height:auto;display:block;border-radius:16px}'+
  '.vb8-fig svg text,.vb8-fig .labels,.vb8-fig .tags,.vb8-fig .inset,.vb8-fig .cmp,.vb8-fig [class^="ld-"],.vb8-fig [class^="ldd-"],.vb8 .xr-hint,.vb8 .xr-inset-cap,.vb8 .xr-cap{display:none!important}'+
  '.vb8-ex{min-height:48px;padding:0 26px;border-radius:9999px;border:1.5px solid rgba(255,255,255,.6);background:transparent;color:#fff;font:700 17px Pretendard Variable,Pretendard,sans-serif;display:inline-flex;align-items:center;gap:10px;cursor:pointer}'+
  '.vb8-ex svg{width:20px;height:20px}.vb8-ex[aria-pressed="true"]{background:#16B364;border-color:#16B364;color:#09131F}.vb8-ex:active{transform:scale(.97)}.vb8-ex:focus-visible{outline:3px solid #fff;outline-offset:2px}'+
  '.vb8-res{width:100%;max-width:560px;box-sizing:border-box;border-radius:20px;padding:18px 20px;display:flex;align-items:center;gap:14px;color:#09131F;font:800 22px/1.3 Pretendard Variable,Pretendard,sans-serif;letter-spacing:-0.02em}'+
  '.vb8-res[hidden]{display:none}.vb8-res.good{background:#16B364}.vb8-res.warn{background:#F5A400}.vb8-res.bad{background:#E5484D}.vb8-res.none{background:rgba(255,255,255,.12);color:#fff}'+
  '.vb8-res svg{flex:0 0 40px;width:40px;height:40px}'+
  '.vb8 .bcmic-hint{width:100%;max-width:560px}'+
  /* 재피드백 b: 물결·칸은 해부도 위 따로 겹친 svg(아래 흐림 가림막 밖) */
  '.vb8-ov{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;overflow:hidden}'+
  '.vb8-z{transition:fill-opacity .18s ease}.vb8-z.zg{fill-opacity:.13}.vb8-z.zy{fill-opacity:.11}.vb8-z.zr{fill-opacity:.11}'+
  '.vb8-z.zg.on{fill-opacity:.42}.vb8-z.zy.on{fill-opacity:.62}.vb8-z.zr.on{fill-opacity:.7}'+
  '.vb8-z.zy.on,.vb8-z.zr.on{animation:vb8fl .42s ease-in-out infinite alternate}@keyframes vb8fl{from{fill-opacity:.38}to{fill-opacity:.8}}'+
  '.vb8-sc{transition:fill-opacity .18s ease;fill-opacity:.2}.vb8-sc.on{fill-opacity:1}'+
  '@media (prefers-reduced-motion:reduce){.vb8-z.zy.on,.vb8-z.zr.on{animation:none}}html[data-reduced="1"] .vb8-z.on{animation:none!important}'+
  '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){#view-vibrato.on > h1{display:none}.vb8{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 16px;margin-top:4px}'+
  '.vb8-fig{grid-column:1/-1;max-width:none}.vb8-ex{grid-column:2;grid-row:2}.vb8-res{grid-column:1;grid-row:2;padding:10px 16px;font-size:19px}.vb8-res svg{width:30px;height:30px;flex-basis:30px}}'+
  /* 재피드백 c(12-13): 칸 없앰, 실선 색 = 판정, 입술에서 출발, 물결 세로 폭 = 그림 높이 전부, 해부도 크게 + 성대 이름표 */
  '.vb8-fig{height:min(52vh,480px);max-height:min(52vh,480px);max-width:none!important}.vb8{align-items:stretch}.vb8-ex{align-self:center}'+
  '.vb8-fig .xr-host{position:absolute!important;left:0;top:0;width:auto!important;height:auto}.vb8-fig .xr-host svg{border-radius:0}'+
  '.vb8-fig .xr-host > svg{-webkit-mask-image:linear-gradient(to bottom,#000 88%,transparent);mask-image:linear-gradient(to bottom,#000 88%,transparent)}'+
  '.vb8-ov{overflow:visible!important}'+
  '.vb8-fig .xr-host .vf{transition:filter .3s ease}.vb8-fig .xr-host.pl-on .vf{filter:drop-shadow(0 0 2px #fff) drop-shadow(0 0 6px #fff)}.vb8-fig .xr-host.pl-bad .vf{filter:drop-shadow(0 0 2px #E5484D) drop-shadow(0 0 7px #E5484D)}'+
  '.vb8-pl{position:absolute;left:0;top:0;pointer-events:none;opacity:0;transition:opacity .3s ease;max-width:46%}.vb8-pl.on{opacity:1}'+
  '.vb8-pl b{display:inline-block;background:#fff;color:#09131F;font:700 15px/1.2 Pretendard Variable,Pretendard,sans-serif;padding:5px 11px;border-radius:9999px;letter-spacing:-0.01em}'+
  '.vb8-pl b.bad{box-shadow:0 0 0 2px #E5484D}.vb8-pl span{display:block;margin-top:5px;color:#fff;font:600 14px/1.3 Pretendard Variable,Pretendard,sans-serif;text-shadow:0 1px 3px #09131F,0 0 6px #09131F}'+
  '.vb8-ld{transition:opacity .3s ease}'+
  '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){.vb8-fig{height:max(160px,calc(100vh - 196px));max-height:max(160px,calc(100vh - 196px))}}'+
  /* 12-13 최종 리뷰(큼-2): 가로에서 그림 크게 — 예시·결과는 큰 단추 왼쪽 같은 줄로 내리고 그림 칸 높이를 늘림 */
  '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){.vb8{grid-template-columns:auto minmax(0,1fr);align-items:center}.vb8-fig{height:max(180px,calc(100vh - 142px));max-height:max(180px,calc(100vh - 142px))}.vb8-ex{grid-column:1;grid-row:2;justify-self:start}.vb8-res{grid-column:2;grid-row:2;justify-self:start;max-width:calc(100% - 300px)}}'+
  '@media (prefers-reduced-motion:reduce){.vb8-pl,.vb8-ld{transition:none}}'+
  /* 12-13 새 그림 */
  '.vb8-imgon .vb8-pl{background:#fff;border-radius:14px;padding:7px 12px 8px;box-shadow:0 2px 10px rgba(9,19,31,.3)}.vb8-imgon .vb8-pl b{padding:0;background:none;box-shadow:none;display:block}.vb8-imgon .vb8-pl b.bad{color:#C2282D}.vb8-imgon .vb8-pl span{color:#09131F;text-shadow:none;margin-top:2px}'+
  '.vb8-im{position:absolute;left:0;top:0;overflow:hidden;pointer-events:none;display:none;-webkit-mask-image:linear-gradient(to bottom,#000 84%,transparent);mask-image:linear-gradient(to bottom,#000 84%,transparent)}.vb8-imgon .vb8-im{display:block}.vb8-imgon .xr-host{visibility:hidden}.vb8-imgon .vb8-g ellipse{display:none}'+
  '.vb8-i{position:absolute;top:0;max-width:none!important;user-select:none}.vb8-i-ma{opacity:0}'+
  '.vb8-vfc{position:absolute;display:none;border-radius:50%;overflow:hidden;background:#F2E3D5;box-shadow:0 0 0 3px rgba(255,255,255,.85);transition:box-shadow .3s ease;pointer-events:none}.vb8-imgon .vb8-vfc{display:block}'+
  '.vb8-vfc img{position:absolute;inset:-6%;width:112%;height:112%;max-width:none!important;object-fit:cover}.vb8-vfc .vb8-v-vibrate{opacity:0}'+
  '.vb8-vfon .vb8-vfc{display:block;background:#F2E3D5}.vb8-vfon .vb8-pl{background:#fff;border-radius:14px;padding:7px 12px 8px;box-shadow:0 2px 10px rgba(9,19,31,.3)}.vb8-vfon .vb8-pl b{padding:0;background:none;box-shadow:none;display:block}.vb8-vfon .vb8-pl b.bad{color:#C2282D}.vb8-vfon .vb8-pl span{color:#09131F;text-shadow:none;margin-top:2px}'+
  '.vb8-vfc.pl-on{box-shadow:0 0 0 3px #fff,0 0 14px 4px rgba(255,255,255,.75)}.vb8-vfc.pl-bad{box-shadow:0 0 0 3px #E5484D,0 0 14px 4px rgba(229,72,77,.75)}';
document.head.appendChild(css8);
var RIC={good:'<svg viewBox="0 0 40 40" fill="none" stroke="#09131F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="20" cy="20" r="17" stroke-width="3"/><path d="M12 20.5l5.5 5.5L28 15"/></svg>',
  warn:'<svg viewBox="0 0 40 40" fill="none" stroke="#09131F" stroke-width="4" stroke-linecap="round" aria-hidden="true"><circle cx="20" cy="20" r="17" stroke-width="3"/><path d="M20 11v11"/><circle cx="20" cy="28.5" r="1" fill="#09131F"/></svg>',
  bad:'<svg viewBox="0 0 40 40" fill="none" stroke="#09131F" stroke-width="4" stroke-linecap="round" aria-hidden="true"><circle cx="20" cy="20" r="17" stroke-width="3"/><path d="M14 14l12 12M26 14L14 26"/></svg>',none:''};
function svgE(tag,at,par){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e;}
/* 재피드백 c: 해부도는 머리+목(성대)만 잘라 크게 왼쪽에, 덧그림 svg는 그림 칸 전체를 화면 픽셀 좌표로 씀.
   물결 시작점 = 해부도 얼굴 윤곽(.body)에서 입 높이의 가장 앞 점(입술)을 실제 화면 좌표로 바꾼 곳. 크기가 바뀌면 다시 잼 */
var CROP=[118,26,150,224],SPD=150,CMAX=200;
function vbBox(){if(!VB.svg)return;var vb=CROP.join(' ');if(VB.vb!==vb){VB.vb=vb;VB.svg.setAttribute('viewBox',vb);}vbGeom();}
function vbLip(){if(VB.lip)return VB.lip;var b=VB.svg&&VB.svg.querySelector('.body'),best=null;
  try{var L=b.getTotalLength();for(var s=0;s<L;s+=1){var p=b.getPointAtLength(s);if(p.y>=128&&p.y<=136&&p.x>230&&p.x<300&&(!best||p.x>best.x))best={x:p.x,y:p.y};}}catch(e){}
  if(best)VB.lip={x:best.x,y:132};return best?VB.lip:{x:256,y:132};}
/* 12-13 새 그림(뮤즈 수채 옆모습 1440×960): 입술·후두 자리는 그림 파일을 직접 픽셀로 잰 값(비율). 그림이 바뀌면 이 표 하나만 고침
   lip = 'ma' 그림 윗입술(726,428)·아랫입술(711,524) 사이 입 벌림 가운데 앞 끝 (720,476) · lar = 후두(성대) (526,634) · cut = 왼쪽 빈 곳 자름 */
var ANAT={w:1440,h:960,lip:[720/1440,476/960],lar:[526/1440,634/960],cut:0.06,vfc:[0.585,0.8,0.27]};
function vbGeomImg(){var fig=VB.fig,fw=fig.clientWidth;if(!fw||!fig.offsetParent)return;
  var mh=parseFloat(getComputedStyle(fig).maxHeight)||420,fh=Math.round(Math.min(mh,fw*0.95));fig.style.height=fh+'px';
  var fr=fig.getBoundingClientRect(),vr=(E('view-vibrato')||fig).getBoundingClientRect().right,ow=Math.max(fw,Math.round(vr-fr.left-2));
  var ih=fh,iw=ih*ANAT.w/ANAT.h,il=-ANAT.cut*iw;VB.im.style.width=ow+'px';VB.im.style.height=fh+'px';
  for(var i=0;i<VB.imgs.length;i++){var im=VB.imgs[i];im.style.width=iw.toFixed(1)+'px';im.style.height=ih.toFixed(1)+'px';im.style.left=il.toFixed(1)+'px';}
  VB.ov.setAttribute('width',ow);VB.ov.setAttribute('height',fh);VB.ov.setAttribute('viewBox','0 0 '+ow+' '+fh);VB.ov.style.width=ow+'px';VB.ov.style.height=fh+'px';VB.ov.style.maxWidth='none';VB.ov.style.maxHeight='none';
  VB.k=ih/224;VB.mx=il+ANAT.lip[0]*iw;VB.my=ANAT.lip[1]*ih;VB.x0=VB.mx;VB.x1=ow-4;VB.lar={x:il+ANAT.lar[0]*iw,y:ANAT.lar[1]*ih};
  var d=Math.round(ANAT.vfc[2]*ih);VB.vfc.style.width=VB.vfc.style.height=d+'px';VB.vfc.style.left=Math.round(il+ANAT.vfc[0]*iw-d/2)+'px';VB.vfc.style.top=Math.round(ANAT.vfc[1]*ih-d/2)+'px';
  VB.R=Math.max(40,Math.min(VB.my,fh-VB.my)-6);VB.viewT=Math.max(0.6,(VB.x1-VB.x0)/SPD);
  if(VB.mid){VB.mid.setAttribute('x1',VB.x0);VB.mid.setAttribute('x2',VB.x1);VB.mid.setAttribute('y1',VB.my);VB.mid.setAttribute('y2',VB.my);}
  VB.geomT=performance.now();vbPLPlace();}
function vbGeom(){if(VB.imgOn)return vbGeomImg();var fig=VB.fig;if(!fig||!VB.svg||!VB.ov)return;var fw=fig.clientWidth;if(!fw||!fig.offsetParent)return;
  var mh=parseFloat(getComputedStyle(fig).maxHeight)||420,ar=CROP[2]/CROP[3],sw=Math.min(mh*0.98*ar,fw*0.62),sh=sw/ar,fh=Math.round(Math.min(mh,sh*1.3));fig.style.height=fh+'px';
  VB.svg.style.width=sw.toFixed(1)+'px';VB.svg.style.height=sh.toFixed(1)+'px';VB.host.style.top=((fh-sh)/2).toFixed(1)+'px';/* 12-13: 넓은 화면(태블릿·PC)은 머리 그림을 가운데에 */var hl=(!vbLand()&&fw>=560)?Math.round((fw-sw)/2):0;VB.hl=hl;VB.host.style.left=hl+'px';
  VB.ov.setAttribute('width',fw);VB.ov.setAttribute('height',fh);VB.ov.setAttribute('viewBox','0 0 '+fw+' '+fh);
  var m=VB.svg.getScreenCTM(),fr=fig.getBoundingClientRect();if(!m)return;
  var lip=vbLip(),pt=VB.svg.createSVGPoint();pt.x=lip.x;pt.y=lip.y;var q=pt.matrixTransform(m);
  /* 물결 오른쪽 끝 = 앱 화면(보기 칸) 오른쪽 끝 */var vr=(E('view-vibrato')||fig).getBoundingClientRect().right,ow=Math.max(fw,Math.round(vr-fr.left-2));
  VB.ov.setAttribute('width',ow);VB.ov.setAttribute('viewBox','0 0 '+ow+' '+fh);VB.ov.style.width=ow+'px';VB.ov.style.height=fh+'px';VB.ov.style.maxWidth='none';VB.ov.style.maxHeight='none';/* 앱 공통 svg{max-width:100%}에 줄어들면 입 자리가 어긋남 */
  VB.k=m.a;VB.mx=q.x-fr.left;VB.my=q.y-fr.top;VB.x0=VB.mx+1;VB.x1=ow-4;
  VB.R=Math.max(40,Math.min(VB.my,fh-VB.my)-6);VB.viewT=Math.max(0.6,(VB.x1-VB.x0)/SPD);
  if(VB.mid){VB.mid.setAttribute('x1',VB.x0);VB.mid.setAttribute('x2',VB.x1);VB.mid.setAttribute('y1',VB.my);VB.mid.setAttribute('y2',VB.my);}
  if(VB.mouth){VB.mouth.setAttribute('cx',(VB.mx-2.5*VB.k).toFixed(1));VB.mouth.setAttribute('cy',VB.my.toFixed(1));VB.mouth.setAttribute('stroke-width',(1.4*VB.k).toFixed(2));}
  VB.geomT=performance.now();vbPLPlace();}
/* ---------- 부위 이름표(공통 규칙): 움직이는 부위 하나만 빛남 + 짧은 지시선 + 흰 칩(15px/700) + 움직임 한 줄(14px) ----------
   나중에 공용 BCPartLabel(js/v13label.js)이 생기면 이 함수 하나만 바꾸면 됨 */
function vbPartLabel(on,bad){var L=VB.pl;if(!L)return;var was=L.on;L.on=!!on;L.bad=!!bad;
  VB.host.classList.toggle('pl-on',!!on&&!bad);VB.host.classList.toggle('pl-bad',!!on&&!!bad);if(VB.vfc){VB.vfc.classList.toggle('pl-on',!!on&&!bad);VB.vfc.classList.toggle('pl-bad',!!on&&!!bad);}
  L.box.classList.toggle('on',!!on);L.ldg.setAttribute('opacity',on?1:0);L.chip.classList.toggle('bad',!!bad);
  if(on&&!was)vbPLPlace();}
function vbPLPlace(){var L=VB.pl;if(!L||!VB.fig)return;if(VB.imgOn)return vbPLPlaceImg();var vf=VB.svg.querySelector('.vf');if(!vf)return;
  var r=vf.getBoundingClientRect(),fr=VB.fig.getBoundingClientRect();if(!r.width)return;var ax=r.left+r.width/2-fr.left,ay=r.top+r.height/2-fr.top,fh=VB.fig.clientHeight;
  var bh=L.box.offsetHeight||52,top=ay+26,left=(VB.hl||0)+6,cx,cy;
  if(VB.vfOn&&VB.vfc){/* 작은 원(위에서 본 성대) + 오른쪽에 이름표, 지시선은 원 → 목의 성대 */var c=VB.vfc,d=Math.round(Math.max(56,Math.min(104,fh*0.2)));c.style.width=c.style.height=d+'px';
    var ct=ay+22,cl=(VB.hl||0)+6;if(ct+d>fh){cl=Math.round(ax+30);ct=fh-d;}c.style.left=cl+'px';c.style.top=Math.round(ct)+'px';
    left=cl+d+8;top=Math.round(Math.min(fh-bh,ct+d/2-bh/2));L.box.style.transform='translate('+left+'px,'+top+'px)';
    var ccx=cl+d/2,ccy=ct+d/2,dx=ax-ccx,dy=ay-ccy,dl=Math.sqrt(dx*dx+dy*dy)||1;
    L.ld.setAttribute('x1',(ccx+dx/dl*d/2).toFixed(1));L.ld.setAttribute('y1',(ccy+dy/dl*d/2).toFixed(1));L.ld.setAttribute('x2',ax.toFixed(1));L.ld.setAttribute('y2',ay.toFixed(1));L.dot.setAttribute('cx',ax.toFixed(1));L.dot.setAttribute('cy',ay.toFixed(1));return;}
  if(top+bh<=fh+6){cx=left+22;cy=top;}else{/* 밑에 자리가 없으면(가로 화면) 목 오른쪽 아래에 */left=Math.round(ax+34);top=Math.max(0,fh-bh);cx=left;cy=top+12;}
  L.box.style.transform='translate('+left+'px,'+top.toFixed(0)+'px)';L.ld.setAttribute('x1',cx);L.ld.setAttribute('y1',cy);L.ld.setAttribute('x2',ax.toFixed(1));L.ld.setAttribute('y2',ay.toFixed(1));L.dot.setAttribute('cx',ax.toFixed(1));L.dot.setAttribute('cy',ay.toFixed(1));}
/* 새 그림: 작은 원(위에서 본 성대) 오른쪽 아래에 이름표, 지시선은 원 → 목의 후두 자리 */
function vbPLPlaceImg(){var L=VB.pl,c=VB.vfc;if(!L||!c||!VB.lar)return;var fh=VB.fig.clientHeight,cl=c.offsetLeft,ct=c.offsetTop,d=c.offsetWidth,bh=L.box.offsetHeight||52,bw=L.box.offsetWidth||130;
  var left=cl+d+8,top=Math.min(fh-bh,ct+d*0.5-bh/2);if(left+bw>VB.x1){left=Math.max(0,cl-bw-8);top=Math.min(fh-bh,ct+d*0.62);}
  L.box.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';
  var ccx=cl+d/2,ccy=ct+d/2,dx=VB.lar.x-ccx,dy=VB.lar.y-ccy,dl=Math.sqrt(dx*dx+dy*dy)||1;
  L.ld.setAttribute('x1',(ccx+dx/dl*d/2).toFixed(1));L.ld.setAttribute('y1',(ccy+dy/dl*d/2).toFixed(1));L.ld.setAttribute('x2',VB.lar.x.toFixed(1));L.ld.setAttribute('y2',VB.lar.y.toFixed(1));
  L.dot.setAttribute('cx',VB.lar.x.toFixed(1));L.dot.setAttribute('cy',VB.lar.y.toFixed(1));}
/* 칸(위아래 대칭): 가운데 초록 하나 + 위·아래 노랑 + 위·아래 빨강. 칸 사이 1.5 틈 */
function vbZoneBox(){var Z=VB.Z;if(!Z.g)return;var x=VB.x0,w=VB.x1-VB.x0,gp=0.75,hg=ZN.g*KY,hy=ZN.y*KY,ht=ZN.top*KY,cy=MOUTH.y;
  function put(el,y0,y1){el.setAttribute('x',x);el.setAttribute('width',w);el.setAttribute('y',y0.toFixed(2));el.setAttribute('height',Math.max(0,y1-y0).toFixed(2));}
  put(Z.g,cy-hg+gp,cy+hg-gp);put(Z.yu,cy-hy+gp,cy-hg-gp);put(Z.yd,cy+hg+gp,cy+hy-gp);put(Z.ru,cy-ht,cy-hy-gp);put(Z.rd,cy+hy+gp,cy+ht);
  if(VB.fade){VB.fade.setAttribute('x1',x);VB.fade.setAttribute('x2',VB.x1);}
  /* 빠르기 칸: 물결 밑 한 줄(느림 그림 · 5칸 · 빠름 그림) */
  var sy=cy+ht+9,gx0=x+18,gx1=VB.x1-18,cw=(gx1-gx0-4*3)/5;
  for(var i=0;i<VB.spd.length;i++){var c=VB.spd[i];c.setAttribute('x',(gx0+i*(cw+3)).toFixed(2));c.setAttribute('y',sy-4);c.setAttribute('width',cw.toFixed(2));c.setAttribute('height',8);}
  if(VB.gSlow)VB.gSlow.setAttribute('transform','translate('+(x+2)+' '+sy+')');if(VB.gFast)VB.gFast.setAttribute('transform','translate('+(VB.x1-14)+' '+sy+')');}
/* 칸 켜기: lv = {u:0~3, d:0~3} (0 없음·1 초록·2 노랑·3 빨강) — 가장 바깥에 닿은 칸만 진하게 */
function vbZones(lv){var Z=VB.Z;if(!Z.g)return;var u=lv?lv.u:0,d=lv?lv.d:0,m=Math.max(u,d);
  Z.g.classList.toggle('on',m===1);Z.yu.classList.toggle('on',u===2);Z.yd.classList.toggle('on',d===2);Z.ru.classList.toggle('on',u===3);Z.rd.classList.toggle('on',d===3);}
/* 빠르기 칸 켜기 */
function vbSpd(r){var idx=-1;if(r!=null&&r>=3){idx=r<RZ.y[0]?0:r<RZ.g[0]?1:r<=RZ.g[1]?2:r<=RZ.y[1]?3:4;}
  for(var i=0;i<VB.spd.length;i++)VB.spd[i].classList.toggle('on',i===idx);VB.rate=r;}
function vb8Init(){var view=E('view-vibrato');if(!view||VB.stage||!window.BCFig||!BCFig.XRay)return;
  var h1=view.querySelector('h1'),st=document.createElement('div');st.className='vb8';st.id='vb8';
  var fig=document.createElement('div');fig.className='vb8-fig';var host=document.createElement('div');host.className='xr-host';fig.appendChild(host);st.appendChild(fig);
  var res=document.createElement('div');res.className='vb8-res';res.hidden=true;res.setAttribute('role','status');res.setAttribute('aria-live','polite');st.appendChild(res);
  var ex=document.createElement('button');ex.type='button';ex.className='vb8-ex';ex.setAttribute('aria-pressed','false');ex.setAttribute('aria-label','성악가 비브라토 예시 듣기');
  ex.innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3.5v13l11-6.5z" fill="currentColor"/></svg><span>예시</span>';st.appendChild(ex);
  if(h1&&h1.nextSibling)view.insertBefore(st,h1.nextSibling);else view.appendChild(st);
  VB.stage=st;VB.host=host;VB.res=res;VB.exBtn=ex;
  try{VB.xr=new BCFig.XRay(host);}catch(e){console.warn(e);return;}
  var svg=host.querySelector('svg');VB.svg=svg;var bgs=svg.querySelectorAll('svg > rect');for(var b=0;b<2&&b<bgs.length;b++)bgs[b].parentNode.removeChild(bgs[b]);
  svg.setAttribute('aria-hidden','true');svg.setAttribute('preserveAspectRatio','xMidYMid meet');host.setAttribute('role','img');host.removeAttribute('tabindex');host.removeAttribute('aria-pressed');
  host.setAttribute('aria-label','입에서 소리 물결이 나가는 머리 옆모습');
  /* 덧그림은 해부도 svg 위에 겹친 따로 svg(같은 viewBox) — 해부도 아래쪽 흐림 가림막에 칸이 안 묻히게 */
  /* 재피드백 c: 덧그림 svg = 그림 칸 전체(화면 픽셀 좌표). 칸·빠르기 줄은 없앰. 실선은 판정 색별 길 4개(지나간 물결은 그때 색 그대로) */
  var ov=svgE('svg',{'class':'vb8-ov','aria-hidden':'true'},null);fig.appendChild(ov);VB.ov=ov;VB.fig=fig;
  var g=svgE('g',{'class':'vb8-g','pointer-events':'none'},ov);VB.g=g;
  VB.mid=svgE('line',{stroke:'rgba(255,255,255,.16)','stroke-width':1.2,'stroke-dasharray':'3 6'},g);
  ['live','good','warn','bad'].forEach(function(k){VB.P[k]=svgE('path',{fill:'none',stroke:WCOL[k],'stroke-width':3.6,'stroke-linecap':'round','stroke-linejoin':'round'},g);});
  /* 입: '아' 모양으로 열리는 구멍(입술 사이) */
  VB.mouth=svgE('ellipse',{cx:0,cy:0,rx:1,ry:1,fill:'#2a1216',stroke:'#e59aa1','stroke-width':1.6},g);
  /* 성대 이름표 */
  var pl=document.createElement('div');pl.className='vb8-pl';pl.setAttribute('aria-hidden','true');pl.innerHTML='<b>성대</b><span>소리 낼 때 떨려요</span>';fig.appendChild(pl);
  var ldg=svgE('g',{'class':'vb8-ld',opacity:0},g);
  VB.pl={box:pl,chip:pl.querySelector('b'),ldg:ldg,ld:svgE('line',{stroke:'#fff','stroke-width':1.5,'stroke-opacity':.85},ldg),dot:svgE('circle',{r:3,fill:'#fff'},ldg),on:false};
  /* 12-13 새 그림: 옆모습 basic(쉼)·ma(입 열림) 겹쳐 교차 페이드 + 작은 원 안 성대(open 쉼·vibrate 소리). 미리 다 불러온 뒤에 바꿔 깜빡임 없음. 못 불러오면 옛 해부도 그대로 */
  var im=document.createElement('div');im.className='vb8-im';im.setAttribute('aria-hidden','true');fig.insertBefore(im,ov);VB.im=im;VB.imgs=[];VB.IM={};
  /* 12-13 최종 리뷰(큼-2): 옆모습은 예전 코드 그림(어두운 바탕에서 또렷함). 수채화 옆모습은 안 불러옴. 작은 원 안 성대 그림만 새 그림 */
  var vfc=document.createElement('div');vfc.className='vb8-vfc';vfc.setAttribute('aria-hidden','true');fig.insertBefore(vfc,ov);VB.vfc=vfc;
  (window.BCFolds?[]:['open','vibrate']).forEach(function(n){var e=document.createElement('img');e.alt='';e.decoding='async';e.className='vb8-v-'+n;e.src='img/anat/vocal_folds_'+n+'.webp';vfc.appendChild(e);VB.IM['vf_'+n]=e;});
  var need=2,okN=0;function one(){okN++;if(okN===need){VB.vfOn=true;fig.classList.add('vb8-vfon');vbPLPlace();}}
  /* bc-58(사용자): 작은 원 안 성대 = 공용 BCFolds(수채화 그림 안 씀) */
  if(window.BCFolds){try{VB.bf=BCFolds.create(vfc,{w:20,amp:12,hz:1.6,mode:'good'});vfc.classList.add('vb8-bf');VB.vfOn=true;fig.classList.add('vb8-vfon');setTimeout(function(){try{vbPLPlace();}catch(e){}},0);}catch(e){}}
  (window.BCFolds?[]:['vf_open','vf_vibrate']).forEach(function(k){var e=VB.IM[k];if(e.complete&&e.naturalWidth)one();else{e.addEventListener('load',one);e.addEventListener('error',function(){need=99;});}});
  VB.vb=null;
  vbBox();vbPose(0,0);vbIdle();
  ex.addEventListener('click',function(){if(window.buzz)try{buzz();}catch(x){}if(VB.ex){vb8ExStop();return;}vb8Example();});
  try{window.addEventListener('resize',function(){vbBox();if(!S.on&&!VB.ex)vbIdle();});}catch(e){}}
/* 몸 그림 자세: 소리 나는 동안 성대가 떨고 입이 열림 */
function vbPose(open,t){if(VB.imgOn){var o=Math.max(0,Math.min(1,open));VB.IM.ma.style.opacity=o.toFixed(3);VB.IM.vf_vibrate.style.opacity=o>0.3?'1':'0';return;}if(VB.bf){try{VB.bf.draw(performance.now()/1000,open>0.3);}catch(e){}}else if(VB.vfOn&&VB.IM.vf_vibrate)VB.IM.vf_vibrate.style.opacity=open>0.3?'1':'0';if(!VB.xr)return;var P=BCFig.bodyParams(BCFig.GOOD_ST,open>0.05?'phon':'rest',open>0.05?0.25:1);P.wave=0;P.air=0;P.sh=0;if(open<=0.05){P.amp=0;}
  try{VB.xr.update(P,t);}catch(e){}
  if(VB.mouth){var k=VB.k||1;VB.mouth.setAttribute('ry',((0.6+6.4*open)*k).toFixed(2));VB.mouth.setAttribute('rx',((3.2+1.2*open)*k).toFixed(2));}}
/* 재피드백 b: 물결 한 색 한 줄 + 빨강 칸으로 삐져나온 부분 채움 + 닿은 칸 높이(위/아래) 돌려줌. segs = [{x,y,dev}|null] */
function vbLv(a){return a>ZN.y?3:a>ZN.g?2:a>=ZN.small?1:0;}
function vbPaths(segs){/* 재피드백 c: 점마다 그때 판정 색(k) — 색이 바뀌는 곳에서 길을 나눠 이음. 칸 높이(lv)도 계속 돌려줌 */
  var d={live:'',good:'',warn:'',bad:''},prev=null,i,s,lv={u:0,d:0};
  for(i=0;i<segs.length;i++){s=segs[i];if(!s){prev=null;continue;}
    var L=vbLv(Math.abs(s.dev));if(s.dev>=0){if(L>lv.u)lv.u=L;}else if(L>lv.d)lv.d=L;
    if(prev){var k=s.k||'live';d[k]+='M'+prev.x.toFixed(1)+' '+prev.y.toFixed(1)+' L'+s.x.toFixed(1)+' '+s.y.toFixed(1)+' ';}
    prev=s;}
  for(var k in d)if(VB.P[k])VB.P[k].setAttribute('d',d[k]);
  return lv;}
/* 점 색: 그 순간 판정(q) + 그 점의 폭(±90¢ 넘으면 빨강, ±60¢ 넘으면 적어도 노랑). 판정 전(첫 1.5초)은 흰색 */
function vbPk(q,dev){var a=Math.abs(dev);if(a>ZN.y)return 'bad';if(!q)return 'live';if(a>ZN.g&&q==='good')return 'warn';return q;}
function yOf(dev){/* 재피드백 c: 그림 칸 높이 전부 = ±200¢ */return (VB.my||MOUTH.y)-Math.max(-CMAX,Math.min(CMAX,dev))/CMAX*(VB.R||60);}
function vbIdle(){if(!VB.P.good)return;vbPaths([]);vbZones(null);vbSpd(null);vbPartLabel(false);vbPose(0,performance.now()/1000);}
/* 내 소리: S.pts(10 ms 음높이)·S.ref(평균 음)·S.shown(판정)으로 그림. 새 소리가 입 쪽, 오래된 소리가 오른쪽 */
function baseKey(){var sh=S.shown;if(!sh)return 'live';var k=sh.k;
  if(k==='straight'||k==='narrow')return 'gray';if(k==='good'||k==='wide'||k==='wobble')return 'good';/* 너무 크게 흔들림: 통로 안은 초록, 삐져나온 조각만 빨강 */return sh.q==='bad'?'bad':sh.q==='warn'?'warn':'live';}
function vb8Live(tn,M){if(!VB.g||VB.ex)return;var now=performance.now(),red=vbReduced();
  var sounding=!M.silent;VB.open+=((sounding?1:0)-VB.open)*0.25;
  /* 판정 모으기: 소리가 이어지는 동안 판정 종류별 시간 */
  /* 재피드백 b: 결과는 칸 기준 판정(vbJ)을 모음 */
  var jk=M.ok?vbJ(M):null;
  if(jk){VB.cnt[jk]=(VB.cnt[jk]||0)+1;VB.silT=0;if(!VB.res.hidden)vbRes(null);if(M.rate!=null)vbSpd(M.rate);}
  else if(M.collect){if(!VB.res.hidden)vbRes(null);VB.silT=0;}
  else if(M.silent){if(!VB.silT)VB.silT=now;if(now-VB.silT>600&&vbHasCnt())vbFinal();}
  if(red&&now-(VB.lastDraw||0)<700){vbPose(VB.open,now/1000);return;}VB.lastDraw=now;
  /* 방향: 점의 x = 입 + (지금 − 그 소리가 난 시각) × 속도 → 한 번 난 소리는 시간이 갈수록 오른쪽으로 밀려 나감 */
  if(now-(VB.geomT||0)>800)vbGeom();
  var P=S.pts,ref=S.ref,segs=[],x0=VB.x0,vt=VB.viewT||VIEWT,q=jk&&RES[jk]?RES[jk][0]:null;
  if(ref!=null)for(var i=0;i<P.length;i++){var p=P[i],age=tn-p.t;if(age>vt||age<0)continue;
    if(p.c==null||Math.abs(p.c-ref)>400){segs.push(null);continue;}
    var a=P[i-1]&&P[i-1].c!=null?P[i-1].c:p.c,b=P[i+1]&&P[i+1].c!=null?P[i+1].c:p.c,c=Math.max(Math.min(a,b),Math.min(Math.max(a,b),p.c)),dev=c-ref;
    if(p.k==null)p.k=vbPk(q,dev);/* 색은 처음 그릴 때 한 번 정하고 그대로(지나간 물결은 그때 판정 색) */
    segs.push({x:x0+age*SPD,y:yOf(dev),dev:dev,k:p.k||'live'});}
  if(jk)VB.curQ=q;else if(M.silent)VB.curQ=null;
  VB.lv=vbPaths(segs);vbPartLabel(VB.open>0.4,VB.curQ==='bad');vbPose(VB.open,now/1000);}
function vbHasCnt(){for(var k in VB.cnt)return true;return false;}
function vbFinal(){var best=null,n=0;for(var k in VB.cnt){n+=VB.cnt[k];if(!best||VB.cnt[k]>VB.cnt[best])best=k;}VB.cnt={};VB.silT=0;if(!best||n<10)return;
  var r=RES[best]||['warn','다시 해 봐요'];vbRes(r[0],r[1]);VB.last={k:best,q:r[0],t:Date.now()};vbTint(r[0]);}
/* 2차: 결과가 뜨면 남은 물결도 결과 색으로(마지막 순간 색이 남아 '초록 결과 + 노랑 물결'이 되던 것) */
function vbTint(q){if(!VB.P[q])return;S.pts.forEach(function(p){if(p.k!=null)p.k=q;});var d='',k;for(k in VB.P){d+=VB.P[k].getAttribute('d')||'';VB.P[k].setAttribute('d','');}VB.P[q].setAttribute('d',d);}
function vbRes(q,txt){if(!VB.res)return;if(!q){VB.res.hidden=true;return;}VB.res.className='vb8-res '+q;VB.res.innerHTML=(RIC[q]||'')+'<span>'+txt+'</span>';VB.res.hidden=false;}
function vb8Msg(q,txt){vbRes(q==='bad'?'none':q,txt);}
function vb8End(){if(vbHasCnt())vbFinal();if(VB.last&&VB.res&&!VB.res.hidden&&VB.res.classList.contains(VB.last.q))vbTint(VB.last.q);VB.open=0;vbPose(0,performance.now()/1000);}
/* ---------- 예시: 성악가 녹음 2.4초 + 초록 물결 ---------- */
function exPick(){var v=voiceId(),V=typeof VOICES!=='undefined'&&VOICES[v];var fem=V?!!V.female:!/tenor|baritone|bass/.test(v);return fem?EXC.f:EXC.m;}
function exLoad(E2,c){if(VB.buf[E2.src])return VB.buf[E2.src];VB.buf[E2.src]=fetch(E2.src).then(function(r){if(!r.ok)throw new Error('no');return r.arrayBuffer();}).then(function(a){return c.decodeAudioData(a);});
  VB.buf[E2.src].catch(function(){VB.buf[E2.src]=null;});return VB.buf[E2.src];}
function vb8ExStop(){var X=VB.ex;if(!X)return;VB.ex=null;cancelAnimationFrame(X.raf);clearTimeout(X.to);try{if(X.src)X.src.stop();}catch(e){}if(X.synth&&window.BCSound)try{BCSound.stop();}catch(e){}
  if(VB.exBtn){VB.exBtn.setAttribute('aria-pressed','false');vbExLbl(false);}VB.open=0;vbIdle();}
/* 12-13 최종 리뷰(보통-8): 예시가 나오는 동안 단추 글자 '멈추기' */
function vbExLbl(on){var b=VB.exBtn;if(!b)return;var sp=b.querySelector('span');if(sp)sp.textContent=on?'멈추기':'예시';var pa=b.querySelector('svg path');if(pa)pa.setAttribute('d',on?'M5 5h10v10H5z':'M5 3.5v13l11-6.5z');b.setAttribute('aria-label',on?'예시 멈추기':'성악가 비브라토 예시 듣기');}
function vb8Example(){var wasRun=!!drillState.vibrato.running;if(wasRun)window.stopDrill('vibrato');stopExample();vbRes(null);
  if(wasRun){vbRes('none','연습을 멈추고 예시를 들려드려요');VB.open=0;vbIdle();}/* 남은 내 물결 지움 *//* 보통-8: 연습 중에 누르면 말없이 끝나지 않게 알림 */
  var c=window.ensureCtx?ensureCtx():null;if(!c)return;var E2=exPick(),X={E:E2,raf:0,t0:0,dur:E2.dur,rate:E2.rate,ext:E2.ext};VB.ex=X;VB.exBtn.setAttribute('aria-pressed','true');vbExLbl(true);
  function go(t0){X.t0=t0;X.raf=requestAnimationFrame(exFrame);X.to=setTimeout(function(){if(VB.ex===X)vb8ExStop();},X.dur*1000+250);}
  exLoad(E2,c).then(function(buf){if(VB.ex!==X)return;var s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+0.05;s.buffer=buf;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+0.06);g.gain.setValueAtTime(1,t+X.dur-0.18);g.gain.linearRampToValueAtTime(0,t+X.dur);
    s.connect(g);g.connect((window.S&&S.master)||c.destination);s.start(t,E2.at,X.dur+0.05);X.src=s;X.kind='singer';go(performance.now()/1000+0.05);
  }).catch(function(){if(VB.ex!==X)return;/* 녹음을 못 열면 앱 합성 목소리(좋은 비브라토 5.5번 ±50¢) */
    X.synth=true;X.kind='synth';X.rate=5.5;X.ext=50;X.dur=2.6;var v=voiceId(),V=typeof VOICES!=='undefined'&&VOICES[v];
    try{if(window.BCSound&&BCSound.voice)BCSound.voice.example(v,{midi:(V&&V.def)||57,dur:2.6,vowel:'a',kind:'good',pmod:{vibR:5.5,vibE:50}});}catch(e){}go(performance.now()/1000);});}
function exFrame(){var X=VB.ex;if(!X)return;var now=performance.now()/1000,el=now-X.t0,red=vbReduced();
  VB.open+=((el>=0&&el<X.dur?1:0)-VB.open)*0.25;
  if(performance.now()-(VB.geomT||0)>800)vbGeom();
  var segs=[],x0=VB.x0,vt=VB.viewT||VIEWT,N=Math.max(120,Math.round(vt*110));
  for(var i=0;i<=N;i++){var age=i/N*vt,ts=red?(X.dur-age):(el-age);/* 움직임 줄이기: 물결 전체를 한 번에 정지 그림으로 */
    if(ts<0||ts>X.dur){segs.push(null);continue;}var dev=X.ext*Math.sin(2*Math.PI*X.rate*ts);segs.push({x:x0+age*SPD,y:yOf(dev),dev:dev,k:vbPk('good',dev)});}
  VB.lv=vbPaths(segs);vbPartLabel(red||(el>=0&&el<X.dur),false);vbPose(red?1:VB.open,now);X.raf=requestAnimationFrame(exFrame);}

/* 판정은 늘 '비브라토' 기준(곧은 소리 단추는 숨김) */
function vbMode(){var st=drillState.vibrato;if(st.mode!=='vib'){st.mode='vib';document.querySelectorAll('.drill-btn[data-drill^="vibrato:"]').forEach(function(b){var on=b.getAttribute('data-drill')==='vibrato:vib';b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on?'true':'false');});}}
var _sh8=window.show;
window.show=function(v){try{document.body.classList.toggle('vb8-on',v==='vibrato');}catch(e){}if(v==='vibrato'){vbMode();try{vb8Init();vbBox();vbRes(null);if(!S.on)vbIdle();}catch(e){console.warn(e);}setTimeout(function(){try{vbBox();}catch(e){}},60);}return _sh8.apply(this,arguments);};
try{vbMode();vb8Init();}catch(e){console.warn(e);}
/* 12-13: 앱 안쪽 show()는 window.show를 거치지 않는 길이 있음(연습 탭 줄·이론 링크 등) — 보기 칸이 켜지는 것 자체를 보고 같은 준비를 함 */
function vbOnView(){var v=E('view-vibrato'),on=!!(v&&v.classList.contains('on'));try{document.body.classList.toggle('vb8-on',on);}catch(e){}
  if(on&&!VB.wasOn){vbMode();try{vb8Init();vbBox();vbRes(null);if(!S.on)vbIdle();}catch(e){console.warn(e);}setTimeout(function(){try{vbBox();}catch(e){}},60);}VB.wasOn=on;}
try{var vbV=E('view-vibrato');if(vbV&&window.MutationObserver)new MutationObserver(vbOnView).observe(vbV,{attributes:true,attributeFilter:['class']});vbOnView();}catch(e){console.warn(e);}
window.BCVib3={state:S,measure:measure,judge:judge,CR:CR,vb8:VB,example:function(){vb8Example();},stopExample:vb8ExStop};
})();
