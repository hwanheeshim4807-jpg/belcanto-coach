 
"use strict";


const NOTE_NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const midiToHz=m=>window.BCTuning?BCTuning.hz(m):440*Math.pow(2,(m-69)/12);    
const hzToMidi=f=>window.BCTuning?BCTuning.midi(f):69+12*Math.log2(f/440);
const noteName=m=>{m=Math.round(m);return NOTE_NAMES[((m%12)+12)%12]+(Math.floor(m/12)-1)};
const VOICES={
  soprano:{name:'소프라노',lo:60,hi:84,def:67,female:true,sf:3200},
  mezzo:{name:'메조소프라노',lo:57,hi:79,def:64,female:true,sf:3100},
  alto:{name:'알토',lo:53,hi:77,def:62,female:true,sf:2950},
  tenor:{name:'테너',lo:48,hi:72,def:57,female:false,sf:3100,fs:1.06},
  baritone:{name:'바리톤',lo:43,hi:67,def:53,female:false,sf:2900},
  bass:{name:'베이스',lo:40,hi:64,def:50,female:false,sf:2750}
};
 
const VOW={
  m:{a:[650,1080,2650],e:[440,1800,2550],i:[290,2150,2900],o:[430,800,2600],u:[320,700,2450]},
  f:{a:[800,1200,2900],e:[500,2000,2900],i:[320,2500,3300],o:[500,900,2850],u:[360,800,2800]}
};
const VOWEL_KO={a:'아',e:'에',i:'이',o:'오',u:'우'};


const JUDGE_TH={press:{h2:-2,h1:1,al:-6,rg:-15,need:2,alG:null,aT:null,gAl:null},breath:{f:12,m:10,cp1:0.65,cp2:0.75,cp3:1.2,hard:18,bT2:null,bCp2:0.6},
  

  f:{press:{h2:-8,al:0,alG:-10,gAl:-10},breath:{bT2:3,bCp2:0.75}},
  m:{press:{h2:-8,al:0,alG:-3,gAl:-6.5},breath:{m:8}}};
function judgeTh(voice,f0){const fem=!!(VOICES[voice]||{}).female,o=JUDGE_TH[fem?'f':'m']||{};return{press:{...JUDGE_TH.press,...(o.press||{})},breath:{...JUDGE_TH.breath,...(o.breath||{})},fem};}
window.JUDGE_TH=JUDGE_TH;window.judgeTh=judgeTh;



const BCBase={K:'bc_base_v1',st:null,dirty:0,lastSave:0,lastLearn:-9,
   
  PRIOR_B:-0.3,MIN_N:6,
  dev(){let d='';try{d=localStorage.getItem('bc_base_dev')||'';}catch(e){}
    if(!d){const s=(navigator.userAgent||'')+'|'+(screen&&screen.width||0);let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;d='d'+(h>>>0).toString(36);try{localStorage.setItem('bc_base_dev',d);}catch(e){}}
    const mic=(typeof CAL!=='undefined'&&CAL&&CAL.micId)||'';return mic?d+'_'+mic.slice(0,8):d;},
  load(){if(this.st)return this.st;try{this.st=JSON.parse(localStorage.getItem(this.K)||'{}')||{};}catch(e){this.st={};}return this.st;},
  save(force){const now=Date.now();this.dirty=1;if(!force&&now-this.lastSave<2000)return;this.lastSave=now;this.dirty=0;try{localStorage.setItem(this.K,JSON.stringify(this.st||{}));}catch(e){}},
  vs(voice){const S0=this.load(),d=this.dev();const D=S0[d]||(S0[d]={});return D[voice]||(D[voice]={c:{},dbm:null,dbn:0});},
  kv(name){const S0=this.load(),d=this.dev();const D=S0[d]||(S0[d]={});return{get:(k,def)=>{const o=(D._kv||{})[name];return o&&o[k]!==undefined?o[k]:def;},
    set:(k,v)=>{D._kv=D._kv||{};(D._kv[name]=D._kv[name]||{})[k]=v;this.save();},all:()=>((D._kv||{})[name]||{}),clear:()=>{if(D._kv)delete D._kv[name];this.save(true);}};},
  reset(){this.st={};this.lastLearn=-9;try{localStorage.removeItem(this.K);}catch(e){}},
   
  seen(voice,db){if(db==null||!isFinite(db))return;const V=this.vs(voice);V.dbn=(V.dbn||0)+1;const a=Math.max(0.02,1/Math.min(V.dbn,50));V.dbm=V.dbm==null?db:V.dbm+(db>V.dbm?a:-a)*Math.min(3,Math.abs(db-V.dbm));},
  comfy(voice,midi){const V=VOICES[voice]||{lo:48,hi:72};const P=window.PartCfg?PartCfg.fixedPass(voice):[];const top=P.length?P[0].lo-1:V.lo+Math.round((V.hi-V.lo)*0.45);return midi>=V.lo-1&&midi<=top;},
   
  learn(voice,f0,vowel,x,ok,now){if(!f0||x.h==null)return false;this.seen(voice,x.db);if(!ok)return false;
    if(now!=null&&now-this.lastLearn<0.3)return false;const midi=Math.round(hzToMidi(f0));if(!this.comfy(voice,midi))return false;
    const V=this.vs(voice);if(V.dbm!=null&&V.dbn>=10&&x.db>V.dbm+1)return false;
    if(now!=null)this.lastLearn=now;const k=midi+'|'+(vowel||'a'),c=V.c[k]||(V.c[k]={n:0,sx:0,sy:0,sxx:0,sxy:0,al:null,rg:null,cp:null});
    if(c.n>=40){const f=39/c.n;['n','sx','sy','sxx','sxy'].forEach(q=>c[q]*=f);}
    const db=x.db;c.n++;c.sx+=db;c.sy+=x.h;c.sxx+=db*db;c.sxy+=db*x.h;const w=1/Math.min(c.n,20),em=(o,v)=>v==null?o:o==null?v:o+(v-o)*w;
    c.al=em(c.al,x.al);c.rg=em(c.rg,x.rg);c.cp=em(c.cp,x.cp);this.save();return true;},
   
  ref(voice,f0,vowel,db,opt){if(!f0)return null;opt=opt||{};const midi=hzToMidi(f0),V=this.vs(voice),lo=opt.wide?-7:-2;let n=0,sx=0,sy=0,sxx=0,sxy=0,al=0,aw=0,rg=0,rw=0,cp=0,cw=0,dm=99;
    for(const [k,c] of Object.entries(V.c)){const p=k.split('|');if(p[1]!==(vowel||'a'))continue;const d=+p[0]-midi;if(d<lo-0.5||d>2.5)continue;const w=c.n/(1+Math.abs(d)/2);
      n+=w;sx+=c.sx*w/c.n;sy+=c.sy*w/c.n;sxx+=c.sxx*w/c.n;sxy+=c.sxy*w/c.n;if(c.al!=null){al+=c.al*w;aw+=w;}if(c.rg!=null){rg+=c.rg*w;rw+=w;}if(c.cp!=null){cp+=c.cp*w;cw+=w;}dm=Math.min(dm,Math.abs(d));}
    if(n<this.MIN_N){const CV=typeof CAL!=='undefined'&&CAL?CAL.voice:null;if(!CV||CV.h1h2==null||CV.midi==null||Math.abs(CV.midi-midi)>(opt.wide?7:2))return null;
      return{n:1,src:'cal',h:CV.h1h2,db:CV.db!=null?CV.db:db,b:null,al:CV.alpha,rg:CV.ring,cp:CV.cpp,near:CV.db==null||Math.abs(db-CV.db)<=3,far:Math.abs(CV.midi-midi)>2.5,exp:d0=>CV.h1h2+this.PRIOR_B*(d0-(CV.db!=null?CV.db:d0))};}
    const mx=sx/n,my=sy/n,vx=sxx/n-mx*mx;let b=null;if(n>=10&&vx>=4){b=(sxy/n-mx*my)/vx;b=Math.max(-1,Math.min(0.3,b));}
    const bb=b!=null?b:this.PRIOR_B;return{n:Math.round(n),src:'base',h:my,db:mx,b,al:aw?al/aw:null,rg:rw?rg/rw:null,cp:cw?cp/cw:null,near:db==null||Math.abs(db-mx)<=3,far:dm>2.5,exp:d0=>my+bb*(d0-mx)};}
};
window.BCBase=BCBase;


function pressTraces(a){const JP=a.JP,h=a.h,al=a.al,rg=a.rg;let ps=0;const tr=[];if(h==null)return{ps,tr,B:null};
  const B=a.voice&&window.BCBase?BCBase.ref(a.voice,a.f0,a.vowel,a.db,{wide:!!a.wide}):null,hGate=JP.alG==null||(al!=null&&al>JP.alG);
  const useB=B&&B.near&&!B.far;
  if(hGate&&h<JP.h2){ps+=2;tr.push(`H1−H2 아주 낮음(${h.toFixed(1)} < ${JP.h2})`);}
  else if(hGate&&h<JP.h1&&!(useB&&B.n>=10&&h>=B.h-1.5&&!(al!=null&&B.al!=null&&al>B.al+1))){ps+=1;tr.push(`H1−H2 낮음(${h.toFixed(1)} < ${JP.h1})`);}
  if(!useB&&al!=null&&al>JP.al&&rg!=null&&rg<JP.rg&&!a.ringOff){ps+=1;tr.push('높은 배음 거칠고 울림 약함');}
  let bDrop=0,vTr=false;
  if(B){const drop=B.h-h,up=Math.max(al!=null&&B.al!=null?al-B.al:-99,rg!=null&&B.rg!=null?rg-B.rg:-99);
    if(useB){bDrop=drop;if(drop>3.5&&up>1.5){ps+=drop>6?2:1;tr.push(`내 기준선보다 H1−H2 ${drop.toFixed(1)} dB 낮고 밝기 +${up.toFixed(1)}`);}
      else if(al!=null&&B.al!=null&&al>B.al+4){ps+=1;tr.push(`내 기준선보다 알파비 +${(al-B.al).toFixed(1)}`);}}
    if(a.db!=null&&!B.near){const e=B.exp(a.db);if(h<e-3){ps+=1;vTr=true;tr.push(`크기 대비 H1−H2 낮음(기대 ${e.toFixed(1)}, ${a.db>B.db?'더 크게':'더 작게'} ${Math.abs(a.db-B.db).toFixed(0)} dB)`);}}
    if(B.far)bDrop=drop;}
  return{ps,tr,B,bDrop,vTr,loudUp:!!(B&&a.db!=null&&a.db>B.db+3)};}
window.pressTraces=pressTraces;
 
const JUDGE_DOI={pressed:'10.1016/j.jvoice.2025.02.017 · 10.1121/1.3478784 · 10.1016/j.jvoice.2017.03.024',pressGuard:'10.1016/j.jvoice.2025.02.017 · 10.1121/1.3478784',throat:'10.1016/j.jvoice.2025.02.017 · 10.1016/j.jvoice.2014.05.004',
  breathy:'10.1016/j.jvoice.2025.02.017 · 10.1044/1092-4388(2011/10-0195) · 10.1016/j.jvoice.2016.09.012',noisy:'10.1159/000535152 · 10.1016/j.jvoice.2025.02.017',support:'10.1016/s0892-1997(05)80222-x · 10.1016/s0892-1997(98)80051-9',
  ring:'10.1016/j.jvoice.2023.01.031 · 10.1121/1.3132526',ringF:'10.1121/1.3518766 · 10.1016/j.jvoice.2008.02.003',holdHi:'10.3109/14015439.2012.679967 · 10.1016/j.jvoice.2016.10.006',hiPress:'10.1038/s41598-024-62598-8 · 10.1121/1.3518766',
  gate:'10.1016/j.jvoice.2004.07.003',wob:'10.1016/j.jvoice.2021.08.004 · 10.1186/s40463-020-00481-y',pass:'10.1371/journal.pone.0175865 · 10.1590/2317-1782/20232020266pt',hiss:'10.1007/s40520-016-0573-y · 10.1016/s0892-1997(00)80079-x',
  pitch:'10.1121/1.4881915',vib:'10.1016/j.jvoice.2012.06.004',larynx:'10.1044/jshr.1804.707',dark:'10.1044/jshr.1804.707',onsetB:'(직접 근거 못 찾음 — 참고)',onsetH:'(직접 근거 못 찾음 — 참고)'};
window.JUDGE_DOI=JUDGE_DOI;
 
const JUDGE_CRIT={};
window.JUDGE_CRIT=JUDGE_CRIT;


JUDGE_CRIT.coach4_v1={src:'뮤즈 4차 코치 영상 474구간(2026-12-10)',f0:[80,800],strength:'중',
  m:{breathy:{all:[{key:'cpp',op:'<',th:0.695},{any:[{key:'h1h2',op:'>',th:8.565},{key:'alpha',op:'<',th:-13.881}]}]},
     pressed:{k2:[{key:'hnr',op:'<',th:4.479},{key:'cpp',op:'<',th:0.637},{key:'h1h2',op:'<',th:0.479}]}},
  f:{breathy:{all:[{key:'cpp',op:'<',th:1.016},{any:[{key:'h1h2',op:'>',th:1.643},{key:'alpha',op:'<',th:-13.292}]}]},
     pressed:{k2:[{key:'hnr',op:'<',th:14.508},{key:'cpp',op:'<',th:0.524},{key:'h1h2',op:'<',th:-3.437}]}},
   
  acc:{n:474,nVid:117,pressHit:'23/75',pressFA:'9/158',breHit:'48/76',breFA:'31/158',cv:{mPress:[0.45,0.16],fPress:[0.42,0.21],mBre:[0.52,0.14],fBre:[0.71,0.26]}},
  doi:{pressed:'10.1016/j.jvoice.2025.02.017 · 10.1121/1.3478784 · 10.1016/j.jvoice.2014.05.004',breathy:'10.1044/1092-4388(2012/12-0194) · 10.1016/j.jvoice.2025.02.017 · 10.1016/j.jvoice.2019.09.001'}};


const VIB_CRIT={bleat:{m:5.74,f:5.3},wobble:{rate:5.0,extLo:75,extHi:600,cv:0.25},straight:20,good:{rate:[4.2,6.8],ext:[25,110]},src:'coach4_v1',
  

  

  take:{bleat:8.0,bleatNarrow:7.0, wobbleRate:4.5,wobbleExt:60,wideExt:130,good:{rate:[4.8,7.4],ext:[25,110]}}};
window.VIB_CRIT=VIB_CRIT;
function vibJudge(r,x,cv,female,mode){const C=VIB_CRIT;if(x==null)return null;
   
  if(x<C.straight)return (mode==='take'||mode==='note')&&r!=null&&x>=15&&r>C.take.bleatNarrow&&cv!=null&&cv<0.2?'bleat':'straight';if(r==null)return null;
  if(mode==='take'||mode==='note'){const T=C.take;if(r>T.bleat||(r>T.bleatNarrow&&x<30))return 'bleat';if((r<T.wobbleRate&&x>T.wobbleExt&&(cv==null||cv<0.35))||x>T.wideExt)return 'wobble';
    if(r>=T.good.rate[0]&&r<=T.good.rate[1]&&x>=T.good.ext[0]&&x<=T.good.ext[1])return 'good';return 'ok';}
  if(r>(female?C.bleat.f:C.bleat.m))return 'bleat';
  if(r<C.wobble.rate&&x>C.wobble.extLo&&x<C.wobble.extHi&&cv!=null&&cv<C.wobble.cv)return 'wobble';
  if(r>=C.good.rate[0]&&r<=C.good.rate[1]&&x>=C.good.ext[0]&&x<=C.good.ext[1])return 'good';return 'ok';}
window.vibJudge=vibJudge;
 


function cppLowK(f0,female){return !female&&f0&&f0<98?0.72:1;}
window.cppLowK=cppLowK;


function h1NotWeak(s){return !!s&&s.h1h2M!=null&&isFinite(s.h1h2M)&&s.h1h2M>=2&&(s.f0<160||s.F1<=2.055*s.f0)&&!(s.alpha!=null&&s.ring!=null&&s.alpha-s.ring>7);}
window.h1NotWeak=h1NotWeak;
function phonJudge(v,female,o){const R=JUDGE_CRIT.coach4_v1,W=female?R.f:R.m;if(!v||[v.hnr,v.cpp,v.h1h2,v.alpha].some(x=>x==null||!isFinite(x)))return null;
  const k=cppLowK(v.f0,female),vv=k<1?Object.assign({},v,{cpp:v.cpp/k}):v;
  const dk=(o&&o.dark)||v.voice==='alto'||v.voice==='mezzo'||v.voice==='contralto';
   
  const hF=v.h1h2Full!=null&&isFinite(v.h1h2Full)?v.h1h2Full:v.h1h2,vB=Object.assign({},vv,{h1h2:Math.min(v.h1h2,hF)}),vP=Object.assign({},vv,{h1h2:h1NotWeak(v)?99:Math.max(v.h1h2,hF)}); 
  if(dk?(critEval(W.breathy.all[0],vB)&&critEval(W.breathy.all[1].any[0],vB)):critEval(W.breathy,vB))return 'breathy';if(W.pressed.k2.filter(e=>critEval(e,vP)).length>=2)return 'pressed';return 'good';}
window.phonJudge=phonJudge;

function critEval(e,s){if(e==null)return true;if(e.any)return e.any.some(x=>critEval(x,s));if(e.all)return e.all.every(x=>critEval(x,s));
  const v=s[e.key];if(v==null||!isFinite(v))return false;return e.op==='>'?v>e.th:e.op==='<'?v<e.th:e.op==='>='?v>=e.th:e.op==='<='?v<=e.th:false;}
 
function phraseJudge(s,opt,V){const R=JUDGE_CRIT.coach4_v1;if(!V||!s||!s.f0||s.f0<R.f0[0]||s.f0>R.f0[1])return null;
  if([s.alpha,s.hnr,s.cpp,s.h1h2].some(v=>v==null||!isFinite(v)))return null;
  if(s.mode==='take'&&V.female&&s.f0>=500)return null;               
  if(s.mode!=='take'&&(s.voicedSec||s.dur||0)<1)return null;         
  const vo=opt&&opt.voice,k=phonJudge(s,!!V.female,{dark:vo==='alto'||vo==='mezzo'||vo==='contralto'||!!(vo&&typeof PartCfg!=='undefined'&&PartCfg.isDarkVoice&&PartCfg.isDarkVoice(vo))});return k?{k,R}:null;}
window.phraseJudge=phraseJudge;
const isProMode=()=>{try{return JSON.parse(localStorage.getItem('bc_mode'))==='pro';}catch(e){return false;}};



 
const FFT_TW={};
function fftTw(n){let T=FFT_TW[n];if(T)return T;T=FFT_TW[n]={c:new Float64Array(n),s:new Float64Array(n)};
  for(let len=2;len<=n;len<<=1){const ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang),h=len>>1;let cr=1,ci=0;
    for(let j=0;j<h;j++){T.c[h+j]=cr;T.s[h+j]=ci;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}
  return T;}
function fft(re,im){
  const n=re.length,T=fftTw(n),C=T.c,S=T.s;
  for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;
    if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
  for(let len=2;len<=n;len<<=1){
    const h=len>>1;
    for(let i=0;i<n;i+=len){
      for(let j=0;j<h;j++){const a=i+j,b=a+h,cr=C[h+j],ci=S[h+j];
        const xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;
        re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;}}}
}
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const std=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/a.length)};
const median=a=>{const b=[...a].sort((x,y)=>x-y);const n=b.length;return n?(n%2?b[n>>1]:(b[n/2-1]+b[n/2])/2):null};
function movAvg(a,W){const h=W>>1,out=new Array(a.length);for(let i=0;i<a.length;i++){let s=0,c=0;for(let k=Math.max(0,i-h);k<=Math.min(a.length-1,i+h);k++){s+=a[k];c++;}out[i]=s/c;}return out}
function slope(xs,ys){const mx=mean(xs),my=mean(ys);let n=0,d=0;for(let i=0;i<xs.length;i++){n+=(xs[i]-mx)*(ys[i]-my);d+=(xs[i]-mx)**2;}return d?n/d:0}



class Analyzer{
  constructor(sr){
    this.sr=sr;this.N=sr>60000?8192:4096;const N=this.N;
    this.hann=new Float64Array(N);for(let i=0;i<N;i++)this.hann[i]=0.5-0.5*Math.cos(2*Math.PI*i/(N-1));
    this.hsum=this.hann.reduce((a,b)=>a+b,0);
    this.re=new Float64Array(2*N);this.im=new Float64Array(2*N);
    this.sre=new Float64Array(N);this.sim=new Float64Array(N);
    this.mag=new Float32Array(N/2);this.binHz=sr/N;this.short=Math.round(sr*0.01);
    this.tMax=Math.min(Math.floor(sr/60),N/4);this.floor=-58;this.nsdf=new Float64Array(this.tMax+2);
    this.cre=new Float64Array(N);this.cim=new Float64Array(N);
    this.adaptive=false;this.noise=null;this.pf=null;this.pgap=99;
  }
   
  floorNow(){if(!this.adaptive||this.noise==null)return this.floor;return Math.max(this.floor-8,Math.min(-40,this.noise+9));}
  frame(x){const o=this._frame(x);
    if(o.voiced){this.pf=o.f0;this.pgap=0;}else{this.pgap++;if(this.pgap>6)this.pf=null;
      if(this.adaptive){const d=o.db;this.noise=this.noise==null?d:(d<this.noise?this.noise*0.8+d*0.2:this.noise+0.01);}}
    o.floor=this.floorNow();return o;}
  _frame(x){
    const N=this.N,sr=this.sr;let e=0;for(let i=0;i<N;i++)e+=x[i]*x[i];
    const db=10*Math.log10(e/N+1e-18);
    let es=0;for(let i=N-this.short;i<N;i++)es+=x[i]*x[i];
    const dbShort=10*Math.log10(es/this.short+1e-18);
    const out={db,dbShort,voiced:false};
    if(db<this.floorNow()){this.mag.fill(-140);return out;}
     
    const sre=this.sre,sim=this.sim,mag=this.mag,sc=2/this.hsum;
    for(let i=0;i<N;i++){sre[i]=x[i]*this.hann[i];sim[i]=0;}
    fft(sre,sim);
    for(let k=0;k<N/2;k++)mag[k]=20*Math.log10(Math.hypot(sre[k],sim[k])*sc+1e-12);
     
     
    const P=N/2,off=N-P,re=this.re,im=this.im;re.fill(0);im.fill(0);let ep=0;
    for(let i=0;i<P;i++){re[i]=x[off+i];ep+=re[i]*re[i];}
    const pw=this.pw||(this.pw=new Float64Array(2*N));fft(re,im);for(let k=0;k<2*N;k++){pw[k]=re[k]=re[k]*re[k]+im[k]*im[k];im[k]=0;}fft(re,im);
    const tMax=this.tMax,ns=this.nsdf;let m=2*ep;
    for(let t=0;t<=tMax+1;t++){if(t>0)m-=x[off+t-1]**2+x[off+P-t]**2;ns[t]=m>0?(re[t]/(2*N))*2/m:0;}
    const tMin=Math.floor(sr/1500);const peaks=[];let pos=false,cT=-1,cV=-1;
    for(let t=1;t<=tMax;t++){const v=ns[t];
      if(!pos&&v>0&&ns[t-1]<=0){pos=true;cT=-1;cV=-1;}
      if(pos){if(v>cV){cV=v;cT=t;}if(v<=0&&ns[t-1]>0){if(cT>=tMin)peaks.push([cT,cV]);pos=false;}}}
    if(pos&&cT>=tMin&&cT<tMax)peaks.push([cT,cV]);
    if(!peaks.length)return out;
    const mx=Math.max(...peaks.map(p=>p[1]));let pk=peaks.find(p=>p[1]>=0.88*mx);
    

    if(pk[1]>=0.6){const bh=this.binHz,at=f=>{const b=Math.round(f/bh);return b+1<N/2?Math.max(mag[b-1],mag[b],mag[b+1]):-200;};
      const fc=sr/pk[0],v0=pk[1],cs=[];let bv=at(fc)+20,bf=0;for(const p of peaks){const fp=sr/p[0];if(fp<150)break;if(p[1]>=0.6){cs.push(p);if(fp>=200&&p[1]>=v0-0.03){const v=at(fp);if(v>bv){bv=v;bf=fp;}}}}
       
      if(bf){let k=Math.round(bf/bh);for(let n=0;n<6&&k>1&&k<N/2-2;n++){if(mag[k+1]>mag[k])k++;else if(mag[k-1]>mag[k])k--;else break;}
        const a=mag[k-1],b=mag[k],c=mag[k+1],dn=a-2*b+c,f1=(k+(dn?(a-c)/(2*dn):0))*bh;let bd=9,q=null;for(const p of cs){const d=Math.abs(Math.log(sr/p[0]/f1));if(d<bd){bd=d;q=p;}}
         
        if(!peaks.some(p=>{const r=p[0]/q[0],n=Math.round(r);return (n===2||n===3)&&Math.abs(r-n)<0.05*n&&p[1]>q[1]+0.02;}))pk=q;}}
    

    let clar0=0;if(pk[1]>=0.6&&sr/pk[0]>700){const bh=this.binHz,b0=Math.round(sr/pk[0]/bh);let lm=-200;for(let k=Math.ceil(60/bh);k*bh<1000;k++)if(mag[k]>lm)lm=mag[k];
      if(Math.max(mag[b0-1],mag[b0],mag[b0+1])<lm-25){const bw=sr/(2*N);for(let k=0;k<=N;k++){const f=k*bw,w=f<=900?1:f>=1300?0:0.5+0.5*Math.cos(Math.PI*(f-900)/400),v=pw[k]*w;re[k]=v;if(k&&k<N)re[2*N-k]=v;}im.fill(0);fft(re,im);
        const r0=re[0],L=[];if(r0>0){const n2=t=>re[t]/r0/(1-t/P);let up=false,bT=-1,bV=-1;for(let t=1;t<=tMax;t++){const v=n2(t);if(!up&&v>0&&n2(t-1)<=0){up=true;bT=bV=-1;}if(up){if(v>bV){bV=v;bT=t;}if(v<=0){if(bT>=tMin)L.push([bT,bV]);up=false;}}}if(up&&bT>=tMin&&bT<tMax)L.push([bT,bV]);
          if(L.length){const lx=Math.max(...L.map(p=>p[1])),q=L.find(p=>p[1]>=0.88*lx);if(q[1]>=0.6&&q[0]>1.3*pk[0]&&sr/q[0]>=70){clar0=pk[1];pk=q;for(let t=1;t<=tMax+1;t++)ns[t]=n2(t);}}}}}
     
     
     
    if(!clar0){const t0=pk[0];if(sr/t0<800&&pk[1]>=0.6){for(const p of peaks){const q=p[0]/t0;if(q>1&&q<=1.3&&p[1]>pk[1]+0.06)pk=p;}
       
      const bh=this.binHz;const k0=Math.round(sr/pk[0]/bh),kw=Math.min(4,Math.floor(0.25*k0));let k=k0;for(let j=Math.max(2,k0-kw);j<=k0+kw;j++)if(mag[j]>mag[k])k=j;
      const a=mag[k-1],b=mag[k],c=mag[k+1],dn=a-2*b+c,f1=(k+(dn?(a-c)/(2*dn):0))*bh,ds=p=>Math.abs(Math.log(sr/p[0]/f1));const t1=pk[0];for(const p of peaks){const q=p[0]/t1;if(q>0.77&&q<=1.3&&p[1]>pk[1]+0.015&&ds(p)<ds(pk))pk=p;}}}
     
     
     
    {const t0=pk[0];if(!clar0&&sr/t0>1300&&sr/t0<=1500&&pk[1]>=0.6){const cand=peaks.filter(p=>p[0]>=3.5*t0&&p[1]>=0.6&&p[1]>=0.6*mx);
      if(cand.length){const bh=this.binHz,hs=f=>{let s=0;for(let h=1;h<=6;h++){const b=Math.round(h*f/bh);if(b+1>=N/2)break;s+=Math.pow(10,Math.max(mag[b-1],mag[b],mag[b+1])/20)/Math.sqrt(h);}return s;};
        const s0=hs(sr/t0)*1.3;let best=s0,bp=null;for(const p of cand){const v=hs(sr/p[0]);if(v>best){best=v;bp=p;}}if(bp)pk=bp;}}}
    const refine=t0=>{let t=Math.round(t0);for(let k=Math.max(2,t-2);k<=Math.min(tMax,t+2);k++)if(ns[k]>ns[t])t=k;
      const a=ns[t-1],b=ns[t],c=ns[t+1],den=a-2*b+c,d=den?(a-c)/(2*den):0;return[t+d,Math.min(0.9999,b-0.25*(a-c)*d)];};
    let [tau,clar]=refine(pk[0]);let f0=sr/tau;
     
    if(this.pf){const jump=1200*Math.log2(f0/this.pf);
      

      let fx=0;
       
      const half=f=>{if(f<200)return true;const bh=this.binHz,g=x=>{const b=Math.round(x/bh);return Math.max(mag[b-1],mag[b],mag[b+1]);};return Math.max(g(f/2),g(1.5*f))>g(f)-30;};
      if(Math.abs(jump-1200)<90&&tau*2<=tMax){const [t2,c2]=refine(tau*2);if(c2>0.8*clar&&half(f0)){fx=-1;if(c2>clar+0.02||(this.octD===-1?this.octN:0)<4){tau=t2;clar=c2;f0=sr/tau;out.octFix=-1;}}}
      else if(Math.abs(jump+1200)<90&&tau/2>=tMin){const [t2,c2]=refine(tau/2);if(c2>0.8*clar){fx=1;if(c2>=clar-0.02||(this.octD===1?this.octN:0)<4){tau=t2;clar=c2;f0=sr/tau;out.octFix=1;}}}
      if(fx&&out.octFix){this.octN=(this.octD===fx?(this.octN||0):0)+1;this.octD=fx;}else{this.octN=0;this.octD=0;}}
    else{this.octN=0;this.octD=0;}
    

    if(clar>=0.6&&f0>=80&&f0<260&&2*tau<N/2){const L=Math.round(tau),L2=2*L,ac=lag=>{let s=0,a=0,b=0;for(let i=0;i+lag<N;i++){s+=x[i]*x[i+lag];a+=x[i]*x[i];b+=x[i+lag]*x[i+lag];}return s/Math.sqrt(a*b+1e-20);};
      const r1=ac(L),r2=ac(L2);
      if(r2>r1+0.04&&r2>0.7){const bh=this.binHz,pk=f=>{const b=Math.round(f/bh);let v=-200;for(let k=Math.max(1,b-1);k<=Math.min(N/2-1,b+1);k++)if(mag[k]>v)v=mag[k];return v;};
        const odd=Math.max(pk(1.5*f0),pk(2.5*f0)),even=Math.max(pk(f0),pk(2*f0));
         
        if(odd>even-12){f0=f0/2;tau=tau*2;out.lowFix=1;}}}
     
    

    if(clar>=0.6&&f0>=260&&f0<=1500&&2.1*tau<tMax){let T=Math.round(2*tau),w=Math.ceil(0.06*tau);for(let k=Math.round(2*tau)-w;k<=2*tau+w;k++)if(ns[k]>ns[T])T=k;const [t2,c2]=refine(T);
       
      if(c2>clar+(f0<1000?0.05:0.025)){const bh=this.binHz,tooth=f=>{const c=f/bh,w=Math.max(1.2,0.025*c);for(let k=Math.max(2,Math.ceil(c-w));k<=c+w&&k<N/2-1;k++)if(mag[k]>=mag[k-1]&&mag[k]>=mag[k+1]&&mag[k]>pk(f0)-24)return true;return false;},pk=f=>{const b=Math.round(f/bh);let v=-200;for(let k=Math.max(1,b-1);k<=Math.min(N/2-1,b+1);k++)if(mag[k]>v)v=mag[k];return v;};
        if(pk(sr/t2)>pk(f0)-24&&(f0>=1000||(!out.lowFix&&!(this.pf&&Math.abs(1200*Math.log2(f0/this.pf))<150)&&tooth(f0/2)&&tooth(1.5*f0)))){tau=t2;clar=c2;f0=sr/tau;out.hiFix=1;}}}
    if(clar0)clar=clar0;
    if(clar<0.6||f0<55||f0>1500)return out;
    out.voiced=true;out.f0=f0;out.clarity=clar;out.hnr=10*Math.log10(clar/(1-clar));
     
    const bh=this.binHz,half=N/2;
    const amp=f=>{const bb=Math.round(f/bh),w=Math.max(1,Math.round(f0*0.2/bh));let v=-200;
      for(let k=Math.max(1,bb-w);k<=Math.min(half-1,bb+w);k++)if(mag[k]>v)v=mag[k];return v;};
    if(f0<700)out.h1h2=amp(f0)-amp(2*f0);
     
    {const hx=[];for(let h=1;h<=12;h++){const fh=h*f0;if(fh>4500||fh>=sr/2-2*bh)break;hx.push(amp(fh));}out.hx=hx;}
     
    let p02=-200,p24=-200,eLo=0,eHi=0;
    for(let k=Math.ceil(50/bh);k<half;k++){const fr=k*bh;if(fr>5000)break;const v=mag[k];const pw=Math.pow(10,v/10);
      if(fr<2000){if(v>p02)p02=v;}else if(fr<4000){if(v>p24)p24=v;}
      if(fr<1000)eLo+=pw;else eHi+=pw;}
    out.ring=p24-p02;out.alpha=10*Math.log10(eHi/(eLo+1e-20)+1e-20);
    if(f0<380){const fm=lpcFormants(x,sr);if(fm){out.F1=fm.F1;out.F2=fm.F2;}}
    out.cpp=this.cpp(f0);
    

    {const odd=[],chk=(k,lo,hi)=>{if(out[k]!=null&&!(out[k]>=lo&&out[k]<=hi)){out[k]=null;odd.push(k);}};
      chk('h1h2',-30,40);chk('ring',-60,10);chk('alpha',-60,10);chk('F1',150,1200);chk('F2',500,3200);
      if(out.F1!=null&&out.F2!=null&&out.F2<out.F1*1.15){out.F1=out.F2=null;odd.push('F2');}
      if(odd.includes('h1h2'))out.ring=out.alpha=out.F1=out.F2=null;
      if(db<this.floorNow()+3){out.h1h2=out.ring=out.alpha=out.F1=out.F2=null;out.weak=1;}
      if(odd.length)out.odd=odd;}
    return out;
  }
   
  cpp(f0){const N=this.N,h=N/2,re=this.cre,im=this.cim,mag=this.mag,sr=this.sr;
    for(let k=0;k<h;k++){re[k]=mag[k];im[k]=0;}re[h]=mag[h-1];im[h]=0;for(let k=1;k<h;k++){re[N-k]=mag[k];im[N-k]=0;}
    fft(re,im);const c=i=>Math.abs(re[i])/N;
    const q0=Math.round(sr/1000),q1=Math.min(h-1,Math.round(sr/55));
    const lo=Math.max(q0,Math.round(sr/(f0*1.25))),hi=Math.min(q1,Math.round(sr/(f0*0.8)));if(hi<=lo)return null;
    let pi=lo,pv=-1;for(let i=lo;i<=hi;i++){const v=c(i);if(v>pv){pv=v;pi=i;}}
    let sx=0,sy=0,sxx=0,sxy=0,n=0;for(let i=q0;i<=q1;i++){const v=c(i);sx+=i;sy+=v;sxx+=i*i;sxy+=i*v;n++;}
    const b=(n*sxy-sx*sy)/(n*sxx-sx*sx),a=(sy-b*sx)/n;return pv-(a+b*pi);
  }
}
 
const LPC_TW={};
function lpcTw(fs,M,pts,p,fmax){const k0=fs+'/'+M;let T=LPC_TW[k0];if(T)return T;T=LPC_TW[k0]={c:new Float64Array(pts*(p+1)),s:new Float64Array(pts*(p+1)),h:new Float64Array(M)};
  for(let n=0;n<pts;n++){const w=2*Math.PI*(n/pts*fmax)/fs;for(let k=0;k<=p;k++){T.c[n*(p+1)+k]=Math.cos(w*k);T.s[n*(p+1)+k]=Math.sin(w*k);}}
  for(let i=0;i<M;i++)T.h[i]=0.54-0.46*Math.cos(2*Math.PI*i/(M-1));return T;}
function lpcFormants(x,sr){
  const D=Math.max(1,Math.round(sr/11025)),fs=sr/D,M=Math.floor(x.length/D);const y=new Float64Array(M);
  for(let i=0;i<M;i++){let s=0;for(let k=0;k<D;k++)s+=x[i*D+k];y[i]=s/D;}
  for(let i=M-1;i>0;i--)y[i]-=0.94*y[i-1];
  const p=12,pts=320,fmax=Math.min(4500,fs/2),TW=lpcTw(fs,M,pts,p,fmax),TC=TW.c,TS=TW.s;for(let i=0;i<M;i++)y[i]*=TW.h[i];
  const R=new Float64Array(p+1);
  for(let k=0;k<=p;k++){let s=0;for(let i=k;i<M;i++)s+=y[i]*y[i-k];R[k]=s;}
  if(R[0]<=0)return null;R[0]*=1.0001;
  let a=new Float64Array(p+1);a[0]=1;let E=R[0];
  for(let i=1;i<=p;i++){let acc=R[i];for(let j=1;j<i;j++)acc+=a[j]*R[i-j];const k=-acc/E;
    const na=a.slice();na[i]=k;for(let j=1;j<i;j++)na[j]=a[j]+k*a[i-j];a=na;E*=(1-k*k);if(E<=0)return null;}
  const env=new Float64Array(pts);
  for(let n=0;n<pts;n++){const o=n*(p+1);let r=0,ii=0;
    for(let k=0;k<=p;k++){r+=a[k]*TC[o+k];ii-=a[k]*TS[o+k];}env[n]=-10*Math.log10(r*r+ii*ii);}
  const pk=[];for(let n=1;n<pts-1;n++)if(env[n]>env[n-1]&&env[n]>env[n+1]){const f=n/pts*fmax;if(f>200)pk.push(f);}
  return pk.length>=2?{F1:pk[0],F2:pk[1]}:null;
}



const HUM_F=(()=>{const o=[];[50,60].forEach(b=>{for(let h=1;h*b<=480;h++)if(!o.includes(h*b))o.push(h*b);});return o.sort((x,y)=>x-y);})();
 
function humCut(data,sr,opt){const g=humRun(data,sr,opt);let r=g.next();while(!r.done)r=g.next();return r.value;}
function* humRun(data,sr,opt){const n=data.length,D=Math.max(1,Math.floor(sr/2400)),fs=sr/D,m=Math.floor(n/D);if(n<sr*0.9)return opt&&opt.lines?[]:data;
  const x=new Float32Array(m);for(let i=0;i<m;i++){let s=0;for(let j=i*D;j<(i+1)*D;j++)s+=data[j];x[i]=s/D;}
  const L=Math.min(m,Math.round(2*fs)),H=L>>1,win=new Float64Array(L);let ws=0;for(let i=0;i<L;i++){win[i]=0.5-0.5*Math.cos(2*Math.PI*(i+0.5)/L);ws+=win[i];}
  const at=(o,f)=>{const w=2*Math.PI*f/fs,c=Math.cos(w),s=Math.sin(w);let cr=1,ci=0,a=0,b=0;for(let i=0;i<L;i++){const v=x[o+i]*win[i];a+=v*cr;b-=v*ci;const t=cr*c-ci*s;ci=cr*s+ci*c;cr=t;}return[2*a/ws,2*b/ws];};
  const pw=(o,f)=>{const q=at(o,f);return q[0]*q[0]+q[1]*q[1];},u=fs/L; 
  const starts=[];for(let o=0;o+L<=m;o+=H)starts.push(o);if(starts[starts.length-1]+L<m)starts.push(m-L);
  let out=null;const all=[];
  const one=(o,si)=>{const found=[];
    for(const f0 of HUM_F){const p0=pw(o,f0);if(p0<1e-9)continue;let nb=0;for(const d of[3,5,8])nb=Math.max(nb,pw(o,f0-d*u),pw(o,f0+d*u));if(p0<nb*8)continue;
      let bf=f0,bp=p0;for(let e=-0.3;e<=0.301;e+=0.1){const p=pw(o,f0+e);if(p>bp){bp=p;bf=f0+e;}}
      if(bp<nb*16||pw(o,bf-1.5*u)>bp*0.12||pw(o,bf+1.5*u)>bp*0.12)continue; 
      const q=at(o,bf),g=Math.abs(Math.sin(Math.PI*bf*D/sr)/(D*Math.sin(Math.PI*bf/sr)))||1;found.push([bf,q[0]/g,q[1]/g,Math.sqrt(bp)/g]);}
     
    const gcd=(x,y)=>y?gcd(y,x%y):x,fam=b=>found.filter(q=>Math.abs(q[0]-b*Math.round(q[0]/b))<0.35),ok=(F,b)=>F.length>=2&&F.reduce((g,q)=>gcd(g,Math.round(q[0]/b)),0)===1;
    const F5=fam(50),F6=fam(60),o5=ok(F5,50),o6=ok(F6,60);if(!o5&&!o6)return;const keep=o6&&(!o5||F6.length>=F5.length)?F6:F5;
    keep.forEach(q=>all.push({f:q[0],a:q[3]}));if(opt&&opt.lines)return;if(!out)out=new Float32Array(data);
     
    const AI=k=>Math.max(starts[k]*D,k>1?(starts[k-2]+L)*D:0),last=si===starts.length-1,A=AI(si),B=(o+L)*D,pv=si?(starts[si-1]+L)*D:A,nx=last?n:AI(si+1),e1=last?n:B;
    for(const [f,a,b] of keep){const w=2*Math.PI*f/sr,c=Math.cos(w),s=Math.sin(w),ph=-w*(D-1)/2;let cr=Math.cos(ph+w*(A-o*D)),ci=Math.sin(ph+w*(A-o*D));
      for(let i=A;i<e1;i++){const g=i<pv?(i-A)/(pv-A):!last&&i>=nx?Math.max(0,(B-i)/(B-nx)):1;out[i]-=g*(a*cr-b*ci);const t=cr*c-ci*s;ci=cr*s+ci*c;cr=t;}}};
  for(let si=0;si<starts.length;si++){if(si)yield si;one(starts[si],si);}
  return opt&&opt.lines?all:out||data;}
window.humCut=humCut;window.humRun=humRun;



 
function formantGainDb(f,F,B){const b=B/2,num=(F*F+b*b)**2,den=((f-F)**2+b*b)*((f+F)**2+b*b);return 10*Math.log10(num/den);}
function h1h2Corr(h,f0,voice,vowel){if(h==null||!f0)return h;const V=VOICES[voice]||VOICES.tenor,vw=VOW[V.female?'f':'m'][vowel||'a'];
  let F1=Math.max(vw[0],f0*1.08),F2=Math.max(vw[1],F1*1.25);const c=f=>formantGainDb(f,F1,90)+formantGainDb(f,F2,110);
  return h-c(f0)+c(2*f0);}
const H12_FREE_CAP=6;
function ringLimits(voice,vowel){const fem=(VOICES[voice]||{}).female,back='ou'.includes(vowel||'a');const off=(fem?5:0)+(back?6:0);return{good:-15-off,bad:-25-off};}
function vibrato(c,hop){
  const n=c.length,W=(Math.round(0.5/hop))|1;if(n<W+12)return null;
  const tr=movAvg(c,W),h=W>>1;let d=[];for(let i=h;i<n-h;i++)d.push(c[i]-tr[i]);
  const ext=Math.sqrt(2*mean(d.map(v=>v*v)));
  d=movAvg(d,3);  
  const ups=[];for(let i=1;i<d.length;i++)if(d[i-1]<0&&d[i]>=0)ups.push(i-1+(-d[i-1])/(d[i]-d[i-1]));
  let rate=null,cv=null;
  if(ups.length>=3){const per=[];for(let i=1;i<ups.length;i++)per.push((ups[i]-ups[i-1])*hop);const m=mean(per);rate=1/m;cv=std(per)/m;}
  return {rate,ext,cv,wander:std(tr.slice(h,n-h)),len:d.length};
}
function fillGaps(arr){  
  const out=arr.slice();let last=-1;
  for(let i=0;i<out.length;i++){if(out[i]!=null){if(last>=0&&i-last>1){for(let k=last+1;k<i;k++)out[k]=out[last]+(out[i]-out[last])*(k-last)/(i-last);}last=i;}}
  return out;
}
function medOf(fr,key){const v=fr.map(f=>f[key]).filter(v=>v!=null&&isFinite(v));return v.length?median(v):null}



function leapIn(fr,hop){const m=fr.map(f=>hzToMidi(f.f0)),W=Math.max(1,Math.round(0.08/hop)),L=Math.max(1,Math.round(0.3/hop));
  const q=m.map((_,i)=>median(m.slice(Math.max(0,i-W),i+W+1)));for(let i=L;i<q.length;i++)if(Math.abs(q[i]-q[i-L])>3.5)return true;return false;}


function noteCuts(F,hop){const c=F.map(x=>1200*Math.log2(x.f0/440)),t=F.map(x=>x.i*hop),n=F.length;
  const W=Math.max(1,Math.round(0.09/hop)),g=c.map((_,k)=>{let q=0,m=0;for(let i=Math.max(0,k-W);i<=Math.min(n-1,k+W);i++)if(Math.abs(t[i]-t[k])<=0.1){q+=c[i];m++;}return q/m;}); 
  const md=(a,b)=>{const v=[];for(let k=0;k<n;k++)if(t[k]>=a-1e-6&&t[k]<b-1e-6)v.push(g[k]);return v.length>=5?median(v):null;};
  const R=[],put=(T,d)=>{const L=R[R.length-1];if(L&&T-L.t<0.3&&T-L.e<=0.1&&Math.sign(L.d)===Math.sign(d)){L.e=T;if(Math.abs(d)>Math.abs(L.d)){L.d=d;L.t=T;}}else R.push({t:T,e:T,d});};
  for(let k=0;k<n;k++){const T=t[k];
    if(k+1<n&&t[k+1]-T>0.1&&k>=4&&k+5<n){ const d=median(c.slice(k+1,k+11))-median(c.slice(Math.max(0,k-9),k+1));if(Math.abs(d)>=75){put(t[k+1],d);continue;}}
    const A=md(T-0.28,T-0.08),B=md(T+0.08,T+0.28);if(A==null||B==null)continue;const d=B-A;if(Math.abs(d)<75)continue;
    const A0=md(T-0.46,T-0.28),B1=md(T+0.28,T+0.46),fa=B1!=null&&Math.abs(B1-B)<=0.4*Math.abs(d),fb=A0==null||Math.abs(A-A0)<=0.4*Math.abs(d);if(!fa&&!fb)continue;
     
    if(d<0&&!fa){const x=md(T-0.14,T-0.03),y=md(T+0.03,T+0.14);if(x==null||y==null||y-x>0.7*d)continue;}
    put(T,d);}
   
  if(n>20){const E=t[n-1],z=c.slice(-3),a=c.filter((_,k)=>t[k]>E-0.36&&t[k]<=E-0.16),L=R[R.length-1];if(a.length>=5&&(!L||E-L.t>0.3)){const r=median(a),d=median(z)-r,m=c.filter((_,k)=>t[k]>E-0.16&&t[k]<=E-0.1);if(Math.abs(d)>=75&&m.length&&Math.abs(median(m)-r)<0.3*Math.abs(d))put(E-0.1,d);}}
  return R;}
 
function heldNote(F,hop){const C=noteCuts(F,hop);if(!C.length)return{cuts:0,F};const B=[-1].concat(C.map(x=>x.t),[1e9]),N=[];
  for(let k=0;k+1<B.length;k++){const g=F.filter(x=>x.i*hop>=B[k]+(k?0.12:0)&&x.i*hop<=B[k+1]-0.1);N.push(g);}
  const len=g=>g.length?(g[g.length-1].i-g[0].i+1)*hop:0,Z=N[N.length-1];if(len(Z)>=NOTE_HOLD)return{cuts:C.length,F:Z};
  const M=N.slice().sort((a,b)=>len(b)-len(a))[0];return{cuts:C.length,F:len(M)>=NOTE_HOLD?M:null};}
const NOTE_HOLD=0.8;


function subRead(f){const h=f&&f.hx;if(!h||h.length<4)return false;
  return (h[0]<h[1]-25&&h[2]<Math.max(h[1],h[3])-12)||(h[0]<h[2]-25&&h[1]<h[2]-25);}
function summarize(frames,opt){
  if(opt.free)frames=frames.map(f=>f.voiced&&subRead(f)?Object.assign({},f,{voiced:false,f0:null}):f); 
  const hop=opt.hop||0.02;
  const vIdx=[];frames.forEach((f,i)=>{if(f.voiced)vIdx.push(i)});
  if(vIdx.length<15)return {ok:false,reason:'소리(유성음)가 0.3초보다 짧게 잡혔습니다. 조금 더 크게, 길게 불러 주세요.'};
  const first=vIdx[0],last=vIdx[vIdx.length-1];
  const s={ok:true,mode:opt.mode,hop};
  try{Object.defineProperty(s,'voice',{value:opt.voice||null,configurable:true,enumerable:false});}catch(e){}
  s.dur=(last-first+1)*hop;
  let sus;
  if(opt.mode==='take'){
    const a=first+Math.round(0.25/hop),b=last-Math.round(0.15/hop);
    sus=frames.slice(a,Math.max(a+1,b)).filter(f=>f.voiced);
    if(sus.length<10)sus=frames.slice(first,last+1).filter(f=>f.voiced);
  }else sus=frames.filter(f=>f.voiced);
  s.n=sus.length;
  s.f0=median(sus.map(f=>f.f0));s.midi=hzToMidi(s.f0);
  ['h1h2','hnr','ring','alpha','F1','F2','cpp'].forEach(k=>s[k]=medOf(sus,k));
  if(opt.cal)calApply(s);
  

  if(opt.mode==='take'&&s.h1h2!=null&&opt.vowel){s.h1h2Uncorr=s.h1h2;s.h1h2Full=h1h2Corr(s.h1h2,s.f0,opt.voice,opt.vowel);
    s.h1h2=opt.free?s.h1h2Uncorr+Math.max(-H12_FREE_CAP,Math.min(H12_FREE_CAP,s.h1h2Full-s.h1h2Uncorr)):s.h1h2Full;}
  

  if(opt.mode==='take'&&s.h1h2!=null&&s.F1!=null&&s.F2!=null&&s.f0&&s.F1>=1.5*s.f0){const c=f=>formantGainDb(f,s.F1,90)+formantGainDb(f,s.F2,110),h=s.h1h2Uncorr!=null?s.h1h2Uncorr:s.h1h2;s.h1h2M=h-c(s.f0)+c(2*s.f0);}
  s.db=median(sus.map(f=>f.db));
  if(opt.mode==='take'){
    const ref=opt.targetMidi!=null?midiToHz(opt.targetMidi):midiToHz(Math.round(s.midi));
    s.refMidi=opt.targetMidi!=null?opt.targetMidi:Math.round(s.midi);
    const seg=frames.slice(first+Math.round(0.25/hop),last-Math.round(0.15/hop)+1);
    const cents=fillGaps(seg.map(f=>f.voiced?1200*Math.log2(f.f0/ref):null)).filter(v=>v!=null);
    s.cents=median(cents);
     
    let vc=cents;if(opt.free&&cents.length>20){const rm=(a,W)=>a.map((_,i)=>median(a.slice(Math.max(0,i-W),i+W+1)));const m1=rm(cents,7);vc=cents.map((v,i)=>Math.abs(v-m1[i])>300?m1[i]:v);const m2=rm(vc,8);vc=vc.map((v,i)=>v-m2[i]);}
    const vb=vibrato(vc,hop);if(vb){s.vibRate=vb.ext>=15?vb.rate:null;s.vibExt=vb.ext;s.vibCV=vb.ext>=15?vb.cv:null;s.wander=vb.wander;}
     
    const ts=sus.map((f,i)=>i*hop),dbs=sus.map(f=>f.db);
    s.slope=slope(ts,dbs);
    const qd=Math.floor(dbs.length/4);if(qd>=5)s.levelDrop=mean(dbs.slice(3*qd))-mean(dbs.slice(qd,2*qd));
     
    {const n3=Math.floor(sus.length/3);if(n3>=10){const A=sus.slice(0,2*n3),Z=sus.slice(2*n3),d=k=>{const a=medOf(A,k),z=medOf(Z,k);return a!=null&&z!=null?z-a:null;};
      s.endH12=d('h1h2');s.endDb=d('db');s.endRing=d('ring');s.leap=leapIn(sus,hop);}}
    const q=Math.floor(cents.length/4);
    if(q>=5){const mid=mean(cents.slice(q,3*q)),end=mean(cents.slice(3*q));s.endDrift=end-mid;}
     
    if(opt.free){const V=[];sus.forEach(f=>V.push({i:frames.indexOf(f),f0:f.f0,f}));const H=heldNote(V,hop);s.noteCuts=H.cuts;
      if(H.cuts){s.slope=s.levelDrop=s.endDrift=s.endH12=s.endDb=s.endRing=s.wander=null;s.noteCV=null;
        if(H.F){const g=H.F.map(x=>x.f),cc=H.F.map(x=>1200*Math.log2(x.f0/440)),q4=Math.floor(g.length/4),n3=Math.floor(g.length/3);
          s.slope=slope(H.F.map(x=>(x.i-H.F[0].i)*hop),g.map(f=>f.db));s.levelDrop=mean(g.slice(3*q4).map(f=>f.db))-mean(g.slice(q4,2*q4).map(f=>f.db));
          s.endDrift=mean(cc.slice(3*q4))-mean(cc.slice(q4,3*q4));
          if(n3>=10){const d=k=>{const a=medOf(g.slice(0,2*n3),k),z=medOf(g.slice(2*n3),k);return a!=null&&z!=null?z-a:null;};s.endH12=d('h1h2');s.endDb=d('db');s.endRing=d('ring');}
          const nv=vibrato(cc,hop);if(nv){s.noteCV=nv.ext>=15?nv.cv:null;s.wander=nv.wander;}}}}
     
    const susDb=s.db;let i0=first,lim=Math.max(0,first-25);
    while(i0>lim&&frames[i0-1].dbShort>susDb-30)i0--;
     
    const cross=(from,th)=>{for(let k=Math.max(1,from);k<frames.length;k++){if(frames[k].dbShort>=th){const a=frames[k-1].dbShort,b=frames[k].dbShort;return k-1+(b>a?(th-a)/(b-a):1);}}return null};
    const tA=cross(i0,susDb-30),tB=cross(i0,susDb-4);
    const lag=Math.round(0.05/hop);  
    s.onsetRise=tA!=null&&tB!=null?Math.max(0,tB-tA)*hop*1000:null;s.onsetPre=Math.max(0,(first-i0)-lag)*hop*1000;
     
    if(first<=2&&(frames[0]&&frames[0].dbShort!=null&&frames[0].dbShort>susDb-30)){s.onsetRise=null;s.onsetPre=null;}
    const early=frames.slice(first,first+5).map(f=>f.hnr).filter(v=>v!=null);
    s.onsetHnrDrop=early.length&&s.hnr!=null?s.hnr-mean(early):0;
  }else{
     
    const runs=[];let cur=[];
    frames.forEach(f=>{if(f.voiced)cur.push(f);else{if(cur.length)runs.push(cur);cur=[];}});if(cur.length)runs.push(cur);
    let wR=0,sR=0,sE=0,sCV=0,wE=0,straight=0;
    runs.filter(r=>r.length*hop>=0.6).forEach(r=>{
      const base=median(r.map(f=>f.f0));const c=r.map(f=>1200*Math.log2(f.f0/base));
       
      const vb=vibrato(c,hop);if(!vb)return;
      wE+=vb.len;sE+=vb.ext*vb.len;
      if(vb.ext>=15&&vb.rate){wR+=vb.len;sR+=vb.rate*vb.len;sCV+=(vb.cv||0)*vb.len;}else straight+=vb.len;});
    s.vibRate=wR?sR/wR:null;s.vibExt=wE?sE/wE:null;s.vibCV=wR?sCV/wR:null;s.straightRatio=wE?straight/wE:null;
    s.voicedSec=vIdx.length*hop;
  }
  return s;
}



const EX={
  breath:'【복식 호흡·지지】 ① 누워서 배 위에 책을 올리고 코로 4초 들숨(책이 올라감) – 2초 멈춤 – "스—" 8초 날숨. ② 서서 양손을 아래 갈비뼈 옆구리에 대고, 들숨에 옆·뒤로 넓어지는 것을 확인한 뒤 "쓰—" 15~20초 내쉬는 동안 갈비뼈가 바로 꺼지지 않게 버티기(아포죠). ③ "스·스·스·스" 스타카토로 배꼽 아래가 짧게 튀어나오는지 느끼기. 하루 5분.',
  sovt:'【목 풀기·반폐쇄 발성】 빨대(지름 3~5mm)를 물고 "우—"로 아래→위→아래 사이렌 1분, 이어서 립트릴 "브르르—"로 5음 음계. 저항이 입술·빨대 쪽에서 느껴지면 성대가 눌리지 않고 진동합니다. 직후 같은 느낌으로 "우→오→아".',
  onset:'【균형 잡힌 시작음】 "하(바람 먼저)" → "아(동시에)" → "읍아(성문 터뜨림)" 세 가지를 번갈아 내보며 가운데 "동시 시작"의 감각을 익히세요. 숨을 들이쉰 뒤 멈추지 말고 들숨의 끝에서 곧바로 소리로 이어 갑니다.',
  larynx:'【후두 안정】 하품이 막 시작될 때처럼 목 안쪽을 열고 "호—" 한숨 글리산도(위→아래). 거울을 보며 고음으로 갈 때 목울대와 턱이 올라가지 않는지 확인하고, 혀끝은 아랫니 뒤에 둡니다. 억지로 누르지 말고 "열린 채 두기".',
  dark:'【모음 밝기 되찾기】 혀뿌리로 눌러 만든 어두운 소리입니다. "이—에—아"를 말하듯 가볍게, 혀끝을 아랫니 뒤에 둔 채 미소 짓는 광대 느낌으로 앞쪽에 소리를 둡니다.',
  ring:'【울림(싱어즈 포먼트)】 입을 다물고 "응(ng)" 허밍으로 코·광대 앞쪽의 진동을 느끼고, 그 진동을 유지한 채 "응-아"로 엽니다. 작게 "냐냐냐"(트왱) → 같은 앞쪽 집중으로 둥근 "아". 소리를 크게 미는 것이 아니라 "좁고 밝은 핵"을 찾는 연습입니다.',
  vibrato:'【자연스러운 비브라토】 비브라토는 만드는 것이 아니라 "허락"하는 것입니다. 목과 턱 힘을 빼고 호흡이 일정하게 흐르면 초당 5~7회쯤으로 저절로 생깁니다. 감각 익히기: 메트로놈 60에 맞춰 반음 위아래를 한 박에 4번 → 5번 → 6번 천천히 오르내린 뒤 힘을 빼고 한 음을 길게.',
  messa:'【메사 디 보체】 한 음을 여리게→세게→여리게 8~10초. 커질 때 목이 조이지 않고, 작아질 때 음정이 떨어지지 않는지 — 호흡 지지를 가장 정직하게 보여 주는 연습입니다.',
  pitch:'【음정】 목표음을 듣고 먼저 마음속으로 불러 본 뒤 "응" 허밍으로 맞추고 모음을 엽니다. 위로 뜨면 힘(특히 목)을 빼고, 아래로 처지면 들숨을 더 낮게 하고 끝까지 지지를 유지하세요.'
};
const fmtC=c=>(c>0?'+':'')+c.toFixed(0)+' cent';
const f1=v=>v==null?'–':v.toFixed(1);

function diagnose(s,opt){
  const F=[];const add=(o)=>F.push(o);
  const V=VOICES[opt.voice]||VOICES.tenor;const take=s.mode==='take';
   
  const highFemale=V.female&&(typeof hiZone==='function'?hiZone(s.f0,opt.vowel||'a',opt.voice):s.f0>600);
  const ev={};
   
  if(take&&s.cents!=null){const c=s.cents;
    if(Math.abs(c)<=15)add({key:'pitch',cat:'음정',level:'good',title:'음정이 정확합니다',ev:`목표 ${noteName(s.refMidi)} 대비 ${fmtC(c)}`,why:'목표음의 중심을 잘 잡고 있습니다.'});
    else add({key:'pitch',cat:'음정',level:Math.abs(c)>35?'bad':'warn',title:c>0?'음이 위로 떠 있습니다':'음이 아래로 처져 있습니다',ev:`목표 ${noteName(s.refMidi)} 대비 ${fmtC(c)}`,
      why:c>0?'음이 높게 뜨는 것은 흔히 목에 힘을 주어 "밀어 올릴" 때 나타납니다.':'음이 낮게 처지는 것은 흔히 호흡 에너지(지지)가 부족하거나 소리를 너무 어둡게 누를 때 나타납니다.',fix:EX.pitch,demo:c>0?'pressed':'collapse'});
  }
   
  let vibState='none';
  if(s.vibExt!=null){
    const VJ=vibJudge(s.vibRate,s.vibExt,s.vibCV,!!V.female,s.mode||opt.mode);
    if(VJ==='straight'){vibState='straight';add({key:'straight',cat:'비브라토',level:'warn',title:'비브라토가 거의 없는 직선음입니다',ev:`흔들림 폭 ±${s.vibExt.toFixed(0)} cent`,why:'성악적 소리에서는 초당 5~7회쯤의 자연스러운 흔들림이 생깁니다. 없다는 것은 후두·목을 고정하고 있거나 호흡 흐름이 멈춰 있을 수 있다는 신호입니다. (의도한 직선음이라면 무시하세요.)',fix:EX.vibrato,demo:'straight'});}
    else if(s.vibRate!=null){
      const r=s.vibRate,x=s.vibExt,TK=(s.mode||opt.mode)==='take',GW=TK?VIB_CRIT.take.good:VIB_CRIT.good,gw=`초당 ${GW.rate[0]}~${GW.rate[1]}회, 폭 ±${GW.ext[0]}~${GW.ext[1]} cent`;
      if(VJ==='bleat'){vibState='bleat';add({key:'bleat',cat:'비브라토',level:'bad',title:'떨림이 너무 빠릅니다 (염소 떨림)',ev:`초당 ${r.toFixed(1)}회, 폭 ±${x.toFixed(0)} cent`,why:(TK?'길게 끄는 한 음에서 초당 7회를 넘는 ':'노래 한 소절에서 앱이 잰 값이 남 5.7·여 5.3회를 넘는(코치들이 "염소 떨림"이라 짚은 소리) ')+'빠르고 잘게 떨리는 소리는 목·턱·혀의 긴장이 호흡 대신 소리를 붙잡을 때 생깁니다.',fix:EX.sovt,demo:'bleat'});}
      else if(VJ==='wobble'){vibState='wobble';add({key:'wobble',cat:'비브라토',level:'bad',title:'비브라토가 느리고 넓게 흔들립니다 (워블)',ev:`초당 ${r.toFixed(1)}회, 폭 ±${x.toFixed(0)} cent`,why:'느리고 넓은 흔들림은 호흡 지지가 일정하지 않거나, 반대로 숨을 너무 세게 밀어 성대가 버티지 못할 때 생깁니다.',fix:EX.messa,demo:'wobble'});}
      else if(VJ==='good'){vibState='good';add({key:'vib',cat:'비브라토',level:'good',title:'비브라토가 자연스럽습니다',ev:`초당 ${r.toFixed(1)}회, 폭 ±${x.toFixed(0)} cent`,why:`${TK?'좋은 성악 비브라토 범위':'코치들이 좋다고 한 비브라토 범위'}(${gw}) 안에 있습니다.`});}
      else {vibState='ok';add({key:'vib',cat:'비브라토',level:'warn',title:'비브라토가 기준 범위의 가장자리입니다',ev:`초당 ${r.toFixed(1)}회, 폭 ±${x.toFixed(0)} cent`,why:`크게 나쁘지 않지만 ${gw} 안으로 들어오면 더 안정적으로 들립니다.`,fix:EX.vibrato});}
      if(s.vibCV!=null&&s.vibCV>0.35)add({key:'vibirr',cat:'비브라토',level:'warn',title:'비브라토의 주기가 불규칙합니다',ev:`주기 변동 ${(s.vibCV*100).toFixed(0)}%`,why:'흔들림의 간격이 들쭉날쭉한 것은 호흡 압력이 고르게 유지되지 않는다는 신호입니다.',fix:EX.messa});
    }
  }
   
  let phon='flow';
   
  const PV=phraseJudge(s,opt,V);ev.phrase=PV&&{k:PV.k,alpha:s.alpha,hnr:s.hnr,cpp:s.cpp};
  const takeHiRest=V.female&&take&&s.f0>=500;
  const pvEv=()=>`맑기(HNR) ${f1(s.hnr)} dB · 배음 선명도(CPP) ${s.cpp.toFixed(2)} · H1−H2 ${f1(s.h1h2)} dB · 알파비 ${f1(s.alpha)} dB — 코치 영상 474구간 기준(${V.female?'여':'남'})`;
  if(PV){const tB=window.BCTrust&&BCTrust.adj?BCTrust.adj('breathy'):{d:0,hide:false};
    if(PV.k==='pressed'){phon='pressed';add({key:'pressed',cat:'발성',level:'warn',src:'coach4_v1',doi:PV.R.doi.pressed,title:'조임 흔적이 보여요(참고)',ev:pvEv(),why:'소리 맑기(HNR)·배음 선명도(CPP)가 낮고 기본음이 약해(H1−H2), 코치들이 "눌렀다"고 짚은 소리와 비슷한 모양이에요. 코치 영상 117개로 맞춘 기준이지만 반주·마이크에 따라 틀릴 수 있어요 — 목이 편한지 스스로 확인하고, 소리를 반으로 줄여 "하" 하듯 가볍게 시작해 보세요.',fix:EX.sovt,demo:'pressed'});}
    else if(PV.k==='breathy'&&tB.hide){phon='breathy';add({key:'breathy',cat:'발성',level:'good',hold:true,src:'coach4_v1',title:'숨 섞임 판정을 숨겼어요 (내 목소리 맞춤)',ev:pvEv(),why:'나 › 판정 믿음도 점검에서 이 판정을 숨기기로 했어요. 다시 켜려면 그 화면에서 되돌리기를 눌러요.'});}
    else if(PV.k==='breathy'){phon='breathy';add({key:'breathy',cat:'발성',level:'warn',src:'coach4_v1',doi:PV.R.doi.breathy,title:'숨이 섞인 소리예요(참고)',ev:pvEv(),why:'배음 사이에 숨소리 잡음이 있어 배음 선명도(CPP)가 낮아요. 성대가 끝까지 닫히지 않아 공기가 새는 모양이에요. 코치들이 "숨이 샌다"고 짚은 소리로 맞춘 기준이에요(참고).',fix:EX.onset+'\n'+EX.breath,demo:'breathy'});}
    else if(PV.k==='good')add({key:'phon',cat:'발성',level:'good',src:'coach4_v1',title:'성대 접촉이 균형 잡혀 있습니다',ev:pvEv(),why:'누르지도 새지도 않는 범위예요(코치 영상 474구간 기준 — 참고).'});
    else add({key:'phon',cat:'발성',level:'good',hold:true,src:'coach4_v1',title:'성대 판정은 단정하지 않아요',ev:pvEv(),why:'눌림·숨 섞임 흔적이 뚜렷하지 않지만 바르다고 단정할 근거도 모자라요.'});
  }
  

  if(PV&&(PV.k==='good'||PV.k==='unsure')&&take&&s.h1h2!=null&&!highFemale&&!(!V.female&&s.f0<175)){
    const hC=s.h1h2,hF=s.h1h2Full!=null?s.h1h2Full:s.h1h2,hi=Math.max(hC,hF),T=V.female?-4.5:-1;
    const nw=h1NotWeak(s),sure=!nw&&hi<T,zone=!nw&&!sure&&!V.female&&hC<-3&&s.ring!=null&&s.ring<-15;
    if(sure||zone){ev.pressSoft=sure?'low':'zone';add({key:'pressSoft',cat:'발성',level:'warn',title:'조금 눌린 듯해요(참고)',ev:`H1−H2 ${f1(hC)} dB${hF!==hC?` (모음 '아' 가정 ${f1(hF)} dB)`:''}${zone?` · 울림 ${f1(s.ring)} dB`:''}`,why:'잡음 없이 맑은데 기본음이 둘째 배음보다 약해요. 성대를 세게 붙여 낼 때 나오는 모양이지만, 모음에 따라서도 이렇게 보일 수 있어 참고로만 보여요. 소리를 반으로 줄이고 "하" 하듯 가볍게 시작해 보세요.',fix:EX.sovt,demo:'pressed'});}}
  else if(takeHiRest)add({key:'phon',cat:'발성',level:'good',hold:true,title:'고음 — 눌림·숨 섞임 판정은 쉬어요',ev:`기본음 ${s.f0.toFixed(0)} Hz (500 Hz 넘음)`,why:'이 높이의 모음 하나로는 눌린 소리와 바른 소리를 가르지 못해요(여성 성악가 녹음에서도). 대신 이렇게 연습해 보세요: 같은 음을 립트릴이나 빨대로 3번 → 바로 "우"로 → "오" → "아"로 입을 세로로 열어 가며 부르고, 목이 편한지 스스로 확인해요. 여러 모음을 이어 부른 2초 넘는 녹음은 \'녹음 살펴보기\'에서 판정해요.',fix:EX.sovt});
  if(!PV&&!takeHiRest&&s.h1h2!=null&&!highFemale){
    

     
    const tB=window.BCTrust&&BCTrust.adj?BCTrust.adj('breathy'):{d:0,hide:false},bT=(V.female?12:10)+2*tB.d;
    const PB=window.BCBase?BCBase.ref(opt.voice,s.f0,opt.vowel||'a',s.db):null,cpAbs=s.f0<140?0.65:0.75,cpT=PB&&PB.cp!=null&&!PB.far?Math.max(0.45,PB.cp*0.8):cpAbs,cpL=s.cpp!=null&&s.cpp<cpT;
     
    const PT=pressTraces({JP:{h2:-2,h1:1,al:-6,rg:-15,alG:null},h:s.h1h2,al:s.alpha,rg:s.ring,f0:s.f0,vowel:opt.vowel||'a',voice:opt.voice,db:s.db,wide:!V.female&&s.f0&&hzToMidi(s.f0)>=70.5});ev.press=PT;try{Object.defineProperty(s,'_pt',{value:PT,configurable:true,enumerable:false});}catch(e){}
    const isBr=(s.h1h2>bT&&cpL)||(s.cpp!=null&&s.cpp<Math.min(0.6,cpT)&&s.h1h2>6);
    if(isBr&&tB.hide){phon='breathy';add({key:'breathy',cat:'발성',level:'good',hold:true,title:'숨 섞임 판정을 숨겼어요 (내 목소리 맞춤)',ev:`H1−H2 ${f1(s.h1h2)} dB`,why:'나 › 판정 믿음도 점검에서 이 판정을 숨기기로 했어요. 다시 켜려면 그 화면에서 되돌리기를 눌러요.'});}
    else if(isBr){phon='breathy';add({key:'breathy',cat:'발성',level:'bad',title:'바람이 새는 소리입니다',ev:`배음 선명도(CPP) ${s.cpp!=null?s.cpp.toFixed(2):'–'}(문턱 ${cpT.toFixed(2)}${PB&&PB.cp!=null&&!PB.far?' · 내 기준선의 80%':''}), H1−H2 ${f1(s.h1h2)} dB`,why:'배음 사이에 숨소리 잡음이 있고(CPP 낮음) 첫 번째 배음만 강합니다. 성대가 끝까지 닫히지 않아 공기가 새는 상태로, 흔히 "숨을 많이 내보내야 한다"는 오해나 지지 없이 숨이 빠져나갈 때 생깁니다.',fix:EX.onset+'\n'+EX.breath,demo:'breathy'});}
    else if(PT.ps>=2){phon='pressed';add({key:'pressed',cat:'발성',level:'bad',title:'목을 눌러 내는 소리입니다',ev:`H1−H2 ${f1(s.h1h2)} dB · 흔적: ${PT.tr.join(' · ')}`,why:'성대를 세게 눌러 붙여 기본음이 약해지고 고배음만 거칠게 퍼졌습니다. 후두 주변 근육(목)으로 소리를 만드는 대표 흔적입니다.'+(PT.B?' (같은 음·모음·크기의 내 평소 소리와 견줬어요.)':''),fix:EX.sovt,demo:'pressed'});}
    else if(PT.ps===1&&PT.B){add({key:'pressGuard',cat:'발성',level:'warn',title:'평소보다 조금 눌린 소리예요',ev:PT.tr.join(' · '),why:'같은 음·모음·크기의 내 평소 소리보다 기본음이 약해졌어요. 소리를 반으로 줄이고 "하" 하듯 가볍게 시작해 보세요.',fix:EX.sovt,demo:'pressed'});}
    else add({key:'phon',cat:'발성',level:'good',title:'성대 접촉이 균형 잡혀 있습니다',ev:`H1−H2 ${f1(s.h1h2)} dB`,why:'누르지도 새지도 않는 "흐르는 발성" 범위입니다.'});
  }
   
  const cpK=cppLowK(s.f0,!!V.female);
  if(s.cpp!=null&&s.cpp<0.6*cpK&&phon!=='breathy'&&!(PV&&PV.k==='good'))add({key:'noisy',cat:'발성',level:'warn',title:'소리에 잡음(숨소리·거칠음)이 많습니다',ev:`배음 선명도(CPP) ${s.cpp.toFixed(2)}${s.hnr!=null?` · 맑기(HNR) ${f1(s.hnr)} dB(참고)`:''}`,why:'배음이 깨끗하게 이어지지 않습니다. 성대 접촉이 불안정하거나 목이 피곤할 때도 나타납니다. 방 소음이 크면 이 값이 낮아질 수 있습니다.',fix:EX.onset});
   
  let ringState='ok';const RL=ringLimits(opt.voice,s.mode==='take'?opt.vowel:'a');
  if(s.ring!=null){
    if(highFemale)add({key:'ringF',cat:'울림',level:'good',title:'고음 소프라노 영역 — 울림대 판정 보류',ev:`기본음 ${s.f0.toFixed(0)} Hz`,why:'이 높이에서는 싱어즈 포먼트 대신 첫 포먼트를 기본음에 맞추는 "포먼트 튜닝"으로 음량을 얻습니다. 입을 조금 더 세로로 열어 모음이 "아" 쪽으로 가는 것은 정상입니다.'});
    else if(s.ring>=RL.good)add({key:'ring',cat:'울림',level:'good',title:'성악적 울림(싱어즈 포먼트)이 살아 있습니다',ev:`2–4 kHz 울림대 ${f1(s.ring)} dB`,why:'오케스트라를 뚫고 나가는 2.5~3.5 kHz의 밝은 핵이 충분합니다.'});
    else{ringState=s.ring<RL.bad?'none':'weak';add({key:'ring',cat:'울림',level:s.ring<RL.bad?'bad':'warn',title:s.ring<RL.bad?'성악적 울림이 거의 없습니다':'울림이 조금 약합니다',ev:`2–4 kHz 울림대 ${f1(s.ring)} dB (이 성부·모음의 목표 ${RL.good} dB 이상)`,why:'소리의 "핵"이 되는 2.5~3.5 kHz 에너지가 부족합니다. 인두(목 안쪽) 공간이 좁거나, 후두가 높거나, 소리를 입 안에 가두었을 때 생깁니다. 마이크가 작은 노트북 내장형이면 낮게 나올 수 있습니다.',fix:EX.ring,demo:'noring'});}
  }
   
  let larynxHigh=false;
  const vref=VOW[V.female?'f':'m'][opt.vowel||'a'];
  if(s.F1&&s.F2&&s.f0<380&&s.F2<vref[1]*1.6&&s.F2>vref[1]*0.5&&s.F1>s.f0*1.5){  
    const ref=vref;const r1=s.F1/ref[0],r2=s.F2/ref[1];
    if(r1>1.25&&r2>1.15){larynxHigh=true;add({key:'larynx',cat:'후두·모음',level:'warn',title:'후두가 올라갔거나 입이 옆으로 퍼진 소리입니다',ev:`F1 ${s.F1.toFixed(0)} Hz / F2 ${s.F2.toFixed(0)} Hz (모음 기준 ${ref[0]} / ${ref[1]} Hz)`,why:'포먼트가 전체적으로 올라가면 성도(목~입술 길이)가 짧아졌다는 뜻입니다. 후두가 올라가거나 입꼬리를 옆으로 당기면 이렇게 되고, 소리가 얇고 날카로워집니다. (포먼트 추정은 참고용입니다.)',fix:EX.larynx});}
    else if(r2<0.75&&'aei'.includes(opt.vowel||'a'))add({key:'dark',cat:'후두·모음',level:'warn',title:'소리를 지나치게 어둡게 누르고 있습니다',ev:`F2 ${s.F2.toFixed(0)} Hz (기준 ${ref[1]} Hz)`,why:'혀뿌리를 눌러 후두를 억지로 내린 "인위적으로 굵은" 소리일 수 있습니다. 목이 빨리 지칩니다.',fix:EX.dark});
  }
   
  let hardOnset=false,breathyOnset=false;
  if(take&&s.onsetPre!=null){
    if(s.onsetPre>=80){breathyOnset=true;add({key:'onsetB',cat:'시작음',level:'warn',title:'바람이 먼저 나가고 소리가 시작됩니다',ev:`소리 앞 숨소리 ${s.onsetPre.toFixed(0)} ms`,why:'"하—아"처럼 숨이 먼저 빠져나가면 처음부터 호흡을 낭비하고 성대가 늦게 닫힙니다.',fix:EX.onset,demo:'breathy'});}
    else if(s.onsetRise!=null&&s.onsetRise<=20){hardOnset=true;add({key:'onsetH',cat:'시작음',level:'warn',title:'성문을 터뜨리며 딱딱하게 시작합니다',ev:`시작음 상승 ${s.onsetRise.toFixed(0)} ms`,why:'숨을 막았다가 성대를 "탁" 열며 시작하는 소리(글로탈 어택)입니다. 반복하면 성대에 부담이 되고, 목으로 소리를 시작하는 습관의 신호입니다.',fix:EX.onset,demo:'pressed'});}
    else if(s.onsetRise!=null)add({key:'onset',cat:'시작음',level:'good',title:'시작음이 균형 잡혀 있습니다',ev:`상승 ${s.onsetRise.toFixed(0)} ms`,why:'숨과 성대 닫힘이 동시에 일어나는 좋은 시작입니다.'});
  }
   
  if(take){
    const ind=[];
    if(s.dur>1.5&&((s.slope!=null&&s.slope<-2.5)||(s.levelDrop!=null&&s.levelDrop<-4)))ind.push(`음이 끝으로 갈수록 작아짐 (${(s.slope||0).toFixed(1)} dB/초, 끝부분 ${f1(s.levelDrop)} dB)`);
    if(s.endDrift!=null&&s.endDrift<-20)ind.push(`끝에서 음정이 처짐 (${fmtC(s.endDrift)})`);
    if(opt.hold&&s.dur<opt.hold*0.7)ind.push(`목표 ${opt.hold}초 중 ${s.dur.toFixed(1)}초만 유지`);
    if(phon==='breathy'||(s.cpp!=null&&s.cpp<0.6*cpK))ind.push('바람 섞임·잡음');
     
    const endP=s.endH12!=null&&s.endH12<-3&&s.endDb!=null&&s.endDb<-1&&s.endRing!=null&&s.endRing<-1;
    if(endP){ind.push(`숨이 모자라 누르는 중 — 끝 1/3에서 H1−H2 ${s.endH12.toFixed(1)} dB · 크기 ${s.endDb.toFixed(1)} dB · 울림 ${s.endRing.toFixed(1)} dB`);ev.endPress=true;}
    if(vibState==='wobble'||((s.noteCuts?s.noteCV:s.vibCV)!=null&&(s.noteCuts?s.noteCV:s.vibCV)>0.35))ind.push('비브라토가 느리게 흔들리거나 불규칙');
    if(s.wander!=null&&s.wander>20)ind.push(`음정이 천천히 흔들림 (±${s.wander.toFixed(0)} cent)`);
    if(!opt.free&&s.cents!=null&&s.cents<-30) ind.push('전체적으로 음이 낮음');
    if(breathyOnset)ind.push('시작에서 숨이 먼저 새어 나감');
    ev.support=ind;
     
    if(ind.length>=2||endP)add({key:'support',cat:'음 끝 유지',level:'warn',title:endP?'음 끝에서 숨이 모자라 누르는 듯해요':'음을 끝까지 같은 크기로 유지해 봐요',ev:ind.join(' · '),why:(endP?'끝으로 갈수록 기본음이 약해지고 크기·울림도 함께 줄었어요. 숨이 모자랄 때 목으로 버티면 이렇게 돼요. ':'')+'음 끝까지 크기·음정이 고르게 이어지지 않았어요. 음 끝의 약간 처짐은 정상 끝맺음일 수 있어요. (마이크는 숨을 직접 못 보니 소리의 흔적으로 짐작한 것이에요.)',fix:EX.messa+'\n'+EX.breath,demo:'collapse'});
    else if(ind.length===1)add({key:'support',cat:'음 끝 유지',level:'warn',title:'음 끝 유지에 작은 흔들림이 보여요 (참고)',ev:ind[0],why:'한 가지 흔적만 보여 아직 확정하기는 어렵습니다. 다음 녹음에서도 반복되는지 지켜보세요.',fix:EX.messa});
    else add({key:'support',cat:'음 끝 유지',level:'good',title:'음 끝까지 고르게 유지했어요',ev:`${s.dur.toFixed(1)}초 동안 음량·음정이 고르게 유지`,why:'음 끝까지 크기·음정·소리 모양이 고르게 이어졌어요.'});
  }
   
  {
    const ind=[];
    if(phon==='pressed')ind.push(PV&&PV.k==='pressed'?'조임 흔적 (알파비·맑기, 참고)':'눌린 발성 (H1−H2 음수)');
    if(ev.endPress&&!s.leap)ind.push('음 끝에서 눌림 (끝 1/3 H1−H2 하락)');
    if(hardOnset)ind.push('딱딱한 시작음');
    if(vibState==='bleat')ind.push('빠르고 잘게 떨림');
    if(vibState==='straight')ind.push('비브라토 없음 (후두 고정)');
    if(take&&!opt.free&&s.cents!=null&&s.cents>25)ind.push('음정이 위로 뜸');
    if(larynxHigh)ind.push('포먼트 상승 (후두 상승)');
    if(s.alpha!=null&&s.alpha>-6&&ringState!=='ok'&&!highFemale)ind.push('고음역이 거칠게 퍼지지만 울림 핵은 없음');
    ev.throat=ind;
    const strong=ind.filter(x=>!x.startsWith('비브라토 없음')&&!x.startsWith('조임 흔적')).length;  
    if(strong>=2)add({key:'throat',cat:'목 긴장',level:'bad',title:'목으로 소리를 밀고 있습니다',ev:ind.join(' · '),why:'호흡과 공명 대신 후두 주변 근육으로 소리의 크기와 높이를 만들고 있습니다. 오래 하면 목이 쉬고 고음이 막힙니다. 소리를 "크게" 보다 "자유롭게"를 먼저 목표로 하세요.',fix:EX.sovt+'\n'+EX.larynx,demo:'pressed'});
    else if(ind.length>=1)add({key:'throat',cat:'목 긴장',level:'warn',title:'목에 약간의 긴장 흔적이 있습니다',ev:ind.join(' · '),why:'한 가지 흔적만 보입니다. 거울 앞에서 턱·목울대·혀가 굳는지 함께 확인해 보세요.',fix:EX.sovt});
    else add({key:'throat',cat:'목 긴장',level:'good',title:'목의 긴장 흔적이 없습니다',ev:'눌림·딱딱한 시작·떨림 없음',why:'목이 자유로운 상태로 소리를 내고 있습니다.'});
  }
   
   
  if(highFemale&&window.BCHighPress&&BCHighPress.judge){try{const fr=(opt.frames||(window.S&&S.frames)||[]).filter(f=>f.voiced&&f.f0&&Math.abs(hzToMidi(f.f0)-hzToMidi(s.f0))<1.5);
    const j=fr.length>=5?BCHighPress.judge(fr,{vowel:opt.vowel||'a',fem:true}):null;ev.hiPress=j;
    if(j&&j.st==='suspect'&&phon!=='pressed'&&!ev.phrase)add({key:'pressGuard',cat:'발성',level:'warn',title:'고음 눌림 의심 (참고)',ev:(j.signs||[]).concat(j.rel||[]).join(' · '),why:'높은 음에서 기본음이 약하고 높은 배음이 거칠게 퍼졌어요. 고음은 성대 판정을 쉬는 구간이라 확실히 못 가려 참고로만 보여요. 힘을 빼고 입을 세로로 열어요.',fix:EX.sovt,demo:'pressed'});
    else if(j&&j.st==='unsure')add({key:'hiPress',cat:'발성',level:'good',hold:true,title:'고음 눌림은 확실히 못 가려요',ev:(j.weak||[]).join(' · ')||'근거 엇갈림',why:'목이 편한지 스스로 확인해 주세요.'});}catch(e){}}
  if(typeof voiceAdjust==='function'){const G=voiceAdjust(F,s,opt);F.length=0;G.forEach(x=>F.push(x));}
   
  if(isProMode())F.forEach(f=>{const d=f.doi||JUDGE_DOI[f.key];if(d&&f.why&&!/근거 doi/.test(f.why))f.why+=` (근거 doi: ${d})`;});
  const bad=F.filter(f=>f.level==='bad').length,warn=F.filter(f=>f.level==='warn').length;
  let score=Math.max(5,Math.min(100,100-bad*14-warn*5));
   
  if(F.some(f=>(f.key==='pressed'||f.key==='pressGuard')&&f.level!=='good'||f.key==='throat'&&f.level==='bad'))score=Math.min(score,69);
  return {F,score,ev};
}

function coachSentence(s,d,opt){
  const order=['support','throat','pressed','breathy','onsetH','onsetB','wobble','bleat','ring','larynx','dark','pitch','straight','vibirr','noisy','vib'];
  const issues=d.F.filter(f=>f.level!=='good').sort((a,b)=>(a.level==='bad'?0:1)-(b.level==='bad'?0:1)||order.indexOf(a.key)-order.indexOf(b.key));
  const goods=d.F.filter(f=>f.level==='good').map(f=>f.cat);
  let t='';
  if(goods.length)t+=`좋은 점: ${[...new Set(goods)].join(', ')}. `;
  if(!issues.length)return t+'이번 소리는 기준표의 모든 항목을 통과했습니다. 이제 같은 음을 메사 디 보체(여리게→세게→여리게)로 불러 지지를 시험해 보세요.';
  const top=issues[0];
  t+=`가장 먼저 고칠 것은 "${top.title}"입니다. `;
  if(issues.length>1)t+=`그다음으로 ${issues.slice(1,3).map(f=>'"'+f.title+'"').join(', ')}을(를) 봅시다. `;
  t+='아래 각 항목의 연습을 5분씩 한 뒤 같은 음을 다시 녹음해 비교하세요.';
  return t;
}

