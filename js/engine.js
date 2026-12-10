/* 벨칸토 코치 — 분석 엔진: 기본 데이터, FFT, 프레임 분석, 요약, 진단 규칙 */
"use strict";
/* =========================================================
   기본 데이터
   ========================================================= */
const NOTE_NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
const midiToHz=m=>440*Math.pow(2,(m-69)/12);
const hzToMidi=f=>69+12*Math.log2(f/440);
const noteName=m=>{m=Math.round(m);return NOTE_NAMES[((m%12)+12)%12]+(Math.floor(m/12)-1)};
const VOICES={
  soprano:{name:'소프라노',lo:60,hi:84,def:67,female:true,sf:3200},
  mezzo:{name:'메조소프라노',lo:57,hi:79,def:64,female:true,sf:3100},
  alto:{name:'알토',lo:53,hi:77,def:62,female:true,sf:2950},
  tenor:{name:'테너',lo:48,hi:72,def:57,female:false,sf:3100,fs:1.06},
  baritone:{name:'바리톤',lo:43,hi:67,def:53,female:false,sf:2900},
  bass:{name:'베이스',lo:40,hi:64,def:50,female:false,sf:2750}
};
// 성악 모음의 대략적 포먼트 (F1, F2, F3) — 남/여
const VOW={
  m:{a:[650,1080,2650],e:[440,1800,2550],i:[290,2150,2900],o:[430,800,2600],u:[320,700,2450]},
  f:{a:[800,1200,2900],e:[500,2000,2900],i:[320,2500,3300],o:[500,900,2850],u:[360,800,2800]}
};
const VOWEL_KO={a:'아',e:'에',i:'이',o:'오',u:'우'};

/* =========================================================
   FFT (기수 2)
   ========================================================= */
function fft(re,im){
  const n=re.length;
  for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;
    if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
  for(let len=2;len<=n;len<<=1){
    const ang=-2*Math.PI/len,wr=Math.cos(ang),wi=Math.sin(ang),h=len>>1;
    for(let i=0;i<n;i+=len){let cr=1,ci=0;
      for(let j=0;j<h;j++){const a=i+j,b=a+h;
        const xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;
        re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;
        const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}
}
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const std=a=>{const m=mean(a);return Math.sqrt(a.reduce((s,v)=>s+(v-m)*(v-m),0)/a.length)};
const median=a=>{const b=[...a].sort((x,y)=>x-y);const n=b.length;return n?(n%2?b[n>>1]:(b[n/2-1]+b[n/2])/2):null};
function movAvg(a,W){const h=W>>1,out=new Array(a.length);for(let i=0;i<a.length;i++){let s=0,c=0;for(let k=Math.max(0,i-h);k<=Math.min(a.length-1,i+h);k++){s+=a[k];c++;}out[i]=s/c;}return out}
function slope(xs,ys){const mx=mean(xs),my=mean(ys);let n=0,d=0;for(let i=0;i<xs.length;i++){n+=(xs[i]-mx)*(ys[i]-my);d+=(xs[i]-mx)**2;}return d?n/d:0}

/* =========================================================
   한 프레임 분석: 음정(MPM), 배음, 울림대, HNR, 포먼트(LPC)
   ========================================================= */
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
  // 실시간 마이크: 방 소음을 따라 문턱을 자동으로 맞춤 (조용하면 여린 소리도 잡고, 시끄러우면 잡음을 거름)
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
    // 스펙트럼
    const sre=this.sre,sim=this.sim,mag=this.mag,sc=2/this.hsum;
    for(let i=0;i<N;i++){sre[i]=x[i]*this.hann[i];sim[i]=0;}
    fft(sre,sim);
    for(let k=0;k<N/2;k++)mag[k]=20*Math.log10(Math.hypot(sre[k],sim[k])*sc+1e-12);
    // 음정: McLeod NSDF (FFT 자기상관)
    // 음정은 짧은 창(N/2 ≈ 43ms)으로: 빠른 비브라토가 뭉개지지 않도록
    const P=N/2,off=N-P,re=this.re,im=this.im;re.fill(0);im.fill(0);let ep=0;
    for(let i=0;i<P;i++){re[i]=x[off+i];ep+=re[i]*re[i];}
    fft(re,im);for(let k=0;k<2*N;k++){re[k]=re[k]*re[k]+im[k]*im[k];im[k]=0;}fft(re,im);
    const tMax=this.tMax,ns=this.nsdf;let m=2*ep;
    for(let t=0;t<=tMax+1;t++){if(t>0)m-=x[off+t-1]**2+x[off+P-t]**2;ns[t]=m>0?(re[t]/(2*N))*2/m:0;}
    const tMin=Math.floor(sr/1500);const peaks=[];let pos=false,cT=-1,cV=-1;
    for(let t=1;t<=tMax;t++){const v=ns[t];
      if(!pos&&v>0&&ns[t-1]<=0){pos=true;cT=-1;cV=-1;}
      if(pos){if(v>cV){cV=v;cT=t;}if(v<=0&&ns[t-1]>0){if(cT>=tMin)peaks.push([cT,cV]);pos=false;}}}
    if(pos&&cT>=tMin&&cT<tMax)peaks.push([cT,cV]);
    if(!peaks.length)return out;
    const mx=Math.max(...peaks.map(p=>p[1]));let pk=peaks.find(p=>p[1]>=0.88*mx);
    // (아래 두 바로잡기는 원래 '소리 있음'으로 판정될 프레임(0.6 이상)에만: 소리 없던 프레임을 새로 살리지 않음)
    // 높은 포먼트(에·이의 2~3 kHz)가 강하면 주기 봉우리가 잔물결로 쪼개져, 진짜 주기보다 조금 앞의 잔봉우리가 먼저 잡힘(1~3반음 높게).
    // 1) 잔물결: 800 Hz 아래에서, 고른 것보다 조금 긴 주기(1.3배까지: 4도 아래와 겹치지 않게) 잔봉우리 중 뚜렷하게(0.06 넘게) 더 높은 것이 있으면 그것을 씀
    {const t0=pk[0];if(sr/t0<800&&pk[1]>=0.6)for(const p of peaks){const q=p[0]/t0;if(q>1&&q<=1.3&&p[1]>pk[1]+0.06)pk=p;}}
    // 2) 비브라토가 섞여 진짜 주기 봉우리가 낮아지면 포먼트 잔봉우리(아주 짧은 주기)가 대신 잡히기도 함. 처음 잡은 높이가 1300~1500 Hz라
    //    노래 음높이일 수 없을 때만, 3.5배 이상 긴 주기의 쓸 만한 봉우리(0.6 이상)를 스펙트럼 배음 6개가 30% 넘게 더 잘 맞으면 그것으로 바꿈.
    //    1500 Hz를 넘으면 원래대로 '소리 없음' 처리. 5도·옥타브 아래는 아래의 옥타브 바로잡기에 맡김
    {const t0=pk[0];if(sr/t0>1300&&sr/t0<=1500&&pk[1]>=0.6){const cand=peaks.filter(p=>p[0]>=3.5*t0&&p[1]>=0.6&&p[1]>=0.6*mx);
      if(cand.length){const bh=this.binHz,hs=f=>{let s=0;for(let h=1;h<=6;h++){const b=Math.round(h*f/bh);if(b+1>=N/2)break;s+=Math.pow(10,Math.max(mag[b-1],mag[b],mag[b+1])/20)/Math.sqrt(h);}return s;};
        const s0=hs(sr/t0)*1.3;let best=s0,bp=null;for(const p of cand){const v=hs(sr/p[0]);if(v>best){best=v;bp=p;}}if(bp)pk=bp;}}}
    const refine=t0=>{let t=Math.round(t0);for(let k=Math.max(2,t-2);k<=Math.min(tMax,t+2);k++)if(ns[k]>ns[t])t=k;
      const a=ns[t-1],b=ns[t],c=ns[t+1],den=a-2*b+c,d=den?(a-c)/(2*den):0;return[t+d,Math.min(0.9999,b-0.25*(a-c)*d)];};
    let [tau,clar]=refine(pk[0]);let f0=sr/tau;
    // 옥타브 튐 바로잡기: 바로 앞 음에서 정확히 한 옥타브 뛰었고, 다른 옥타브에도 강한 주기 증거가 있으면 이어지는 쪽을 택함
    if(this.pf){const jump=1200*Math.log2(f0/this.pf);
      if(Math.abs(jump-1200)<90&&tau*2<=tMax){const [t2,c2]=refine(tau*2);if(c2>0.8*clar){tau=t2;clar=c2;f0=sr/tau;out.octFix=-1;}}
      else if(Math.abs(jump+1200)<90&&tau/2>=tMin){const [t2,c2]=refine(tau/2);if(c2>0.8*clar){tau=t2;clar=c2;f0=sr/tau;out.octFix=1;}}}
    if(clar<0.6||f0<55||f0>1500)return out;
    out.voiced=true;out.f0=f0;out.clarity=clar;out.hnr=10*Math.log10(clar/(1-clar));
    // 배음
    const bh=this.binHz,half=N/2;
    const amp=f=>{const bb=Math.round(f/bh),w=Math.max(1,Math.round(f0*0.2/bh));let v=-200;
      for(let k=Math.max(1,bb-w);k<=Math.min(half-1,bb+w);k++)if(mag[k]>v)v=mag[k];return v;};
    if(f0<700)out.h1h2=amp(f0)-amp(2*f0);
    // 울림대 & 알파비
    let p02=-200,p24=-200,eLo=0,eHi=0;
    for(let k=Math.ceil(50/bh);k<half;k++){const fr=k*bh;if(fr>5000)break;const v=mag[k];const pw=Math.pow(10,v/10);
      if(fr<2000){if(v>p02)p02=v;}else if(fr<4000){if(v>p24)p24=v;}
      if(fr<1000)eLo+=pw;else eHi+=pw;}
    out.ring=p24-p02;out.alpha=10*Math.log10(eHi/(eLo+1e-20)+1e-20);
    if(f0<380){const fm=lpcFormants(x,sr);if(fm){out.F1=fm.F1;out.F2=fm.F2;}}
    out.cpp=this.cpp(f0);
    return out;
  }
  // CPP(켑스트럼 최고점 돌출도): 배음이 얼마나 또렷하게 줄지어 있는지. 바람 섞인 소리·쉰 소리에서 낮아짐 (Hillenbrand 1994)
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
function lpcFormants(x,sr){
  const D=Math.max(1,Math.round(sr/11025)),fs=sr/D,M=Math.floor(x.length/D);const y=new Float64Array(M);
  for(let i=0;i<M;i++){let s=0;for(let k=0;k<D;k++)s+=x[i*D+k];y[i]=s/D;}
  for(let i=M-1;i>0;i--)y[i]-=0.94*y[i-1];
  for(let i=0;i<M;i++)y[i]*=0.54-0.46*Math.cos(2*Math.PI*i/(M-1));
  const p=12,R=new Float64Array(p+1);
  for(let k=0;k<=p;k++){let s=0;for(let i=k;i<M;i++)s+=y[i]*y[i-k];R[k]=s;}
  if(R[0]<=0)return null;R[0]*=1.0001;
  let a=new Float64Array(p+1);a[0]=1;let E=R[0];
  for(let i=1;i<=p;i++){let acc=R[i];for(let j=1;j<i;j++)acc+=a[j]*R[i-j];const k=-acc/E;
    const na=a.slice();na[i]=k;for(let j=1;j<i;j++)na[j]=a[j]+k*a[i-j];a=na;E*=(1-k*k);if(E<=0)return null;}
  const pts=320,fmax=Math.min(4500,fs/2),env=new Float64Array(pts);
  for(let n=0;n<pts;n++){const w=2*Math.PI*(n/pts*fmax)/fs;let r=0,ii=0;
    for(let k=0;k<=p;k++){r+=a[k]*Math.cos(w*k);ii-=a[k]*Math.sin(w*k);}env[n]=-10*Math.log10(r*r+ii*ii);}
  const pk=[];for(let n=1;n<pts-1;n++)if(env[n]>env[n-1]&&env[n]>env[n+1]){const f=n/pts*fmax;if(f>200)pk.push(f);}
  return pk.length>=2?{F1:pk[0],F2:pk[1]}:null;
}

/* =========================================================
   요약: 한 번의 녹음(take) 또는 노래 전체(profile)
   ========================================================= */
// H1−H2 성도 보정 (Iseli & Alwan 방식): 배음이 첫째·둘째 포먼트 근처에 있으면 공명 때문에 세기가 부풀려지므로 그만큼 빼 준다
function formantGainDb(f,F,B){const b=B/2,num=(F*F+b*b)**2,den=((f-F)**2+b*b)*((f+F)**2+b*b);return 10*Math.log10(num/den);}
function h1h2Corr(h,f0,voice,vowel){if(h==null||!f0)return h;const V=VOICES[voice]||VOICES.tenor,vw=VOW[V.female?'f':'m'][vowel||'a'];
  let F1=Math.max(vw[0],f0*1.08),F2=Math.max(vw[1],F1*1.25);const c=f=>formantGainDb(f,F1,90)+formantGainDb(f,F2,110);
  return h-c(f0)+c(2*f0);}
function ringLimits(voice,vowel){const fem=(VOICES[voice]||{}).female,back='ou'.includes(vowel||'a');const off=(fem?5:0)+(back?6:0);return{good:-15-off,bad:-25-off};}
function vibrato(c,hop){
  const n=c.length,W=(Math.round(0.5/hop))|1;if(n<W+12)return null;
  const tr=movAvg(c,W),h=W>>1;let d=[];for(let i=h;i<n-h;i++)d.push(c[i]-tr[i]);
  const ext=Math.sqrt(2*mean(d.map(v=>v*v)));
  d=movAvg(d,3); // 영교차 검출용으로만 살짝 다듬기
  const ups=[];for(let i=1;i<d.length;i++)if(d[i-1]<0&&d[i]>=0)ups.push(i-1+(-d[i-1])/(d[i]-d[i-1]));
  let rate=null,cv=null;
  if(ups.length>=3){const per=[];for(let i=1;i<ups.length;i++)per.push((ups[i]-ups[i-1])*hop);const m=mean(per);rate=1/m;cv=std(per)/m;}
  return {rate,ext,cv,wander:std(tr.slice(h,n-h)),len:d.length};
}
function fillGaps(arr){ // null 보간
  const out=arr.slice();let last=-1;
  for(let i=0;i<out.length;i++){if(out[i]!=null){if(last>=0&&i-last>1){for(let k=last+1;k<i;k++)out[k]=out[last]+(out[i]-out[last])*(k-last)/(i-last);}last=i;}}
  return out;
}
function medOf(fr,key){const v=fr.map(f=>f[key]).filter(v=>v!=null&&isFinite(v));return v.length?median(v):null}

function summarize(frames,opt){
  const hop=opt.hop||0.02;
  const vIdx=[];frames.forEach((f,i)=>{if(f.voiced)vIdx.push(i)});
  if(vIdx.length<15)return {ok:false,reason:'소리(유성음)가 0.3초보다 짧게 잡혔습니다. 조금 더 크게, 길게 불러 주세요.'};
  const first=vIdx[0],last=vIdx[vIdx.length-1];
  const s={ok:true,mode:opt.mode,hop};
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
  if(opt.mode==='take'&&s.h1h2!=null&&opt.vowel){s.h1h2Uncorr=s.h1h2;s.h1h2=h1h2Corr(s.h1h2,s.f0,opt.voice,opt.vowel);}
  s.db=median(sus.map(f=>f.db));
  if(opt.mode==='take'){
    const ref=opt.targetMidi!=null?midiToHz(opt.targetMidi):midiToHz(Math.round(s.midi));
    s.refMidi=opt.targetMidi!=null?opt.targetMidi:Math.round(s.midi);
    const seg=frames.slice(first+Math.round(0.25/hop),last-Math.round(0.15/hop)+1);
    const cents=fillGaps(seg.map(f=>f.voiced?1200*Math.log2(f.f0/ref):null)).filter(v=>v!=null);
    s.cents=median(cents);
    const vb=vibrato(cents,hop);if(vb){s.vibRate=vb.ext>=15?vb.rate:null;s.vibExt=vb.ext;s.vibCV=vb.ext>=15?vb.cv:null;s.wander=vb.wander;}
    // 음량·음정의 시간 변화
    const ts=sus.map((f,i)=>i*hop),dbs=sus.map(f=>f.db);
    s.slope=slope(ts,dbs);
    const qd=Math.floor(dbs.length/4);if(qd>=5)s.levelDrop=mean(dbs.slice(3*qd))-mean(dbs.slice(qd,2*qd));
    const q=Math.floor(cents.length/4);
    if(q>=5){const mid=mean(cents.slice(q,3*q)),end=mean(cents.slice(3*q));s.endDrift=end-mid;}
    // 시작음
    const susDb=s.db;let i0=first,lim=Math.max(0,first-25);
    while(i0>lim&&frames[i0-1].dbShort>susDb-30)i0--;
    // 문턱을 넘는 순간을 프레임 사이에서 선형 보간 → 20ms보다 세밀하게
    const cross=(from,th)=>{for(let k=Math.max(1,from);k<frames.length;k++){if(frames[k].dbShort>=th){const a=frames[k-1].dbShort,b=frames[k].dbShort;return k-1+(b>a?(th-a)/(b-a):1);}}return null};
    const tA=cross(i0,susDb-30),tB=cross(i0,susDb-4);
    const lag=Math.round(0.05/hop); // 음정 검출 창의 지연
    s.onsetRise=tA!=null&&tB!=null?Math.max(0,tB-tA)*hop*1000:null;s.onsetPre=Math.max(0,(first-i0)-lag)*hop*1000;
    const early=frames.slice(first,first+5).map(f=>f.hnr).filter(v=>v!=null);
    s.onsetHnrDrop=early.length&&s.hnr!=null?s.hnr-mean(early):0;
  }else{
    // 노래: 연속 유성 구간(0.6초 이상)마다 비브라토
    const runs=[];let cur=[];
    frames.forEach(f=>{if(f.voiced)cur.push(f);else{if(cur.length)runs.push(cur);cur=[];}});if(cur.length)runs.push(cur);
    let wR=0,sR=0,sE=0,sCV=0,wE=0,straight=0;
    runs.filter(r=>r.length*hop>=0.6).forEach(r=>{
      const base=median(r.map(f=>f.f0));const c=r.map(f=>1200*Math.log2(f.f0/base));
      // 음이 바뀌는 구간 제외: 반음 넘게 변하는 런은 잘라 쓰지 않고 그대로 (이동평균이 흡수)
      const vb=vibrato(c,hop);if(!vb)return;
      wE+=vb.len;sE+=vb.ext*vb.len;
      if(vb.ext>=15&&vb.rate){wR+=vb.len;sR+=vb.rate*vb.len;sCV+=(vb.cv||0)*vb.len;}else straight+=vb.len;});
    s.vibRate=wR?sR/wR:null;s.vibExt=wE?sE/wE:null;s.vibCV=wR?sCV/wR:null;s.straightRatio=wE?straight/wE:null;
    s.voicedSec=vIdx.length*hop;
  }
  return s;
}

/* =========================================================
   진단 규칙 → 선생님 피드백
   ========================================================= */
const EX={
  breath:'【복식 호흡·지지】 ① 누워서 배 위에 책을 올리고 코로 4초 들숨(책이 올라감) – 2초 멈춤 – "스—" 8초 날숨. ② 서서 양손을 아래 갈비뼈 옆구리에 대고, 들숨에 옆·뒤로 넓어지는 것을 확인한 뒤 "쓰—" 15~20초 내쉬는 동안 갈비뼈가 바로 꺼지지 않게 버티기(아포죠). ③ "스·스·스·스" 스타카토로 배꼽 아래가 짧게 튀어나오는지 느끼기. 하루 5분.',
  sovt:'【목 풀기·반폐쇄 발성】 빨대(지름 3~5mm)를 물고 "우—"로 아래→위→아래 사이렌 1분, 이어서 립트릴 "브르르—"로 5음 음계. 저항이 입술·빨대 쪽에서 느껴지면 성대가 눌리지 않고 진동합니다. 직후 같은 느낌으로 "우→오→아".',
  onset:'【균형 잡힌 시작음】 "하(바람 먼저)" → "아(동시에)" → "읍아(성문 터뜨림)" 세 가지를 번갈아 내보며 가운데 "동시 시작"의 감각을 익히세요. 숨을 들이쉰 뒤 멈추지 말고 들숨의 끝에서 곧바로 소리로 이어 갑니다.',
  larynx:'【후두 안정】 하품이 막 시작될 때처럼 목 안쪽을 열고 "호—" 한숨 글리산도(위→아래). 거울을 보며 고음으로 갈 때 목울대와 턱이 올라가지 않는지 확인하고, 혀끝은 아랫니 뒤에 둡니다. 억지로 누르지 말고 "열린 채 두기".',
  dark:'【모음 밝기 되찾기】 혀뿌리로 눌러 만든 어두운 소리입니다. "이—에—아"를 말하듯 가볍게, 혀끝을 아랫니 뒤에 둔 채 미소 짓는 광대 느낌으로 앞쪽에 소리를 둡니다.',
  ring:'【울림(싱어즈 포먼트)】 입을 다물고 "응(ng)" 허밍으로 코·광대 앞쪽의 진동을 느끼고, 그 진동을 유지한 채 "응-아"로 엽니다. 작게 "냐냐냐"(트왱) → 같은 앞쪽 집중으로 둥근 "아". 소리를 크게 미는 것이 아니라 "좁고 밝은 핵"을 찾는 연습입니다.',
  vibrato:'【자연스러운 비브라토】 비브라토는 만드는 것이 아니라 "허락"하는 것입니다. 목과 턱 힘을 빼고 호흡이 일정하게 흐르면 초당 5~6회로 저절로 생깁니다. 감각 익히기: 메트로놈 60에 맞춰 반음 위아래를 한 박에 4번 → 5번 → 6번 천천히 오르내린 뒤 힘을 빼고 한 음을 길게.',
  messa:'【메사 디 보체】 한 음을 여리게→세게→여리게 8~10초. 커질 때 목이 조이지 않고, 작아질 때 음정이 떨어지지 않는지 — 호흡 지지를 가장 정직하게 보여 주는 연습입니다.',
  pitch:'【음정】 목표음을 듣고 먼저 마음속으로 불러 본 뒤 "응" 허밍으로 맞추고 모음을 엽니다. 위로 뜨면 힘(특히 목)을 빼고, 아래로 처지면 들숨을 더 낮게 하고 끝까지 지지를 유지하세요.'
};
const fmtC=c=>(c>0?'+':'')+c.toFixed(0)+' cent';
const f1=v=>v==null?'–':v.toFixed(1);

function diagnose(s,opt){
  const F=[];const add=(o)=>F.push(o);
  const V=VOICES[opt.voice]||VOICES.tenor;const take=s.mode==='take';
  const highFemale=V.female&&s.f0>600;
  const ev={};
  // --- 음정
  if(take&&s.cents!=null){const c=s.cents;
    if(Math.abs(c)<=15)add({key:'pitch',cat:'음정',level:'good',title:'음정이 정확합니다',ev:`목표 ${noteName(s.refMidi)} 대비 ${fmtC(c)}`,why:'목표음의 중심을 잘 잡고 있습니다.'});
    else add({key:'pitch',cat:'음정',level:Math.abs(c)>35?'bad':'warn',title:c>0?'음이 위로 떠 있습니다':'음이 아래로 처져 있습니다',ev:`목표 ${noteName(s.refMidi)} 대비 ${fmtC(c)}`,
      why:c>0?'음이 높게 뜨는 것은 흔히 목에 힘을 주어 "밀어 올릴" 때 나타납니다.':'음이 낮게 처지는 것은 흔히 호흡 에너지(지지)가 부족하거나 소리를 너무 어둡게 누를 때 나타납니다.',fix:EX.pitch,demo:c>0?'pressed':'collapse'});
  }
  // --- 비브라토
  let vibState='none';
  if(s.vibExt!=null){
    if(s.vibExt<15){vibState='straight';add({key:'straight',cat:'비브라토',level:'warn',title:'비브라토가 거의 없는 직선음입니다',ev:`흔들림 폭 ±${s.vibExt.toFixed(0)} cent`,why:'성악적 소리에서는 초당 5~6회의 자연스러운 흔들림이 생깁니다. 없다는 것은 후두·목을 고정하고 있거나 호흡 흐름이 멈춰 있을 수 있다는 신호입니다. (의도한 직선음이라면 무시하세요.)',fix:EX.vibrato,demo:'straight'});}
    else if(s.vibRate!=null){
      const r=s.vibRate,x=s.vibExt;
      if(r>7.2){vibState='bleat';add({key:'bleat',cat:'비브라토',level:'bad',title:'떨림이 너무 빠릅니다 (염소 떨림)',ev:`초당 ${r.toFixed(1)}회, 폭 ±${x.toFixed(0)} cent`,why:'7회를 넘는 빠르고 잘게 떨리는 소리는 목·턱·혀의 긴장이 호흡 대신 소리를 붙잡을 때 생깁니다.',fix:EX.sovt,demo:'bleat'});}
      else if(r<4.6||x>120){vibState='wobble';add({key:'wobble',cat:'비브라토',level:'bad',title:'비브라토가 느리고 넓게 흔들립니다 (워블)',ev:`초당 ${r.toFixed(1)}회, 폭 ±${x.toFixed(0)} cent`,why:'느리고 넓은 흔들림은 호흡 지지가 일정하지 않거나, 반대로 숨을 너무 세게 밀어 성대가 버티지 못할 때 생깁니다.',fix:EX.messa,demo:'wobble'});}
      else if(r>=4.8&&r<=6.8&&x>=30&&x<=110){vibState='good';add({key:'vib',cat:'비브라토',level:'good',title:'비브라토가 자연스럽습니다',ev:`초당 ${r.toFixed(1)}회, 폭 ±${x.toFixed(0)} cent`,why:'세계적인 성악가들의 대표 범위(5~7회, ±0.5~1반음) 안에 있습니다.'});}
      else {vibState='ok';add({key:'vib',cat:'비브라토',level:'warn',title:'비브라토가 기준 범위의 가장자리입니다',ev:`초당 ${r.toFixed(1)}회, 폭 ±${x.toFixed(0)} cent`,why:'크게 나쁘지 않지만 속도 4.8~6.8회, 폭 ±30~110 cent 안으로 들어오면 더 안정적으로 들립니다.',fix:EX.vibrato});}
      if(s.vibCV!=null&&s.vibCV>0.35)add({key:'vibirr',cat:'비브라토',level:'warn',title:'비브라토의 주기가 불규칙합니다',ev:`주기 변동 ${(s.vibCV*100).toFixed(0)}%`,why:'흔들림의 간격이 들쭉날쭉한 것은 호흡 압력이 고르게 유지되지 않는다는 신호입니다.',fix:EX.messa});
    }
  }
  // --- 발성 유형
  let phon='flow';
  if(s.h1h2!=null&&!highFemale){
    if((s.h1h2>10&&(s.hnr==null||s.hnr<25))||s.h1h2>14||(s.cpp!=null&&s.cpp<0.6&&s.h1h2>6)){phon='breathy';add({key:'breathy',cat:'발성',level:'bad',title:'바람이 새는 소리입니다',ev:`H1−H2 ${f1(s.h1h2)} dB, 맑기(HNR) ${f1(s.hnr)} dB${s.cpp!=null?`, 배음 선명도(CPP) ${s.cpp.toFixed(2)}`:''}`,why:'첫 번째 배음만 강하고 배음 사이에 숨소리 잡음이 있습니다. 성대가 끝까지 닫히지 않아 공기가 새는 상태로, 흔히 "숨을 많이 내보내야 한다"는 오해나 지지 없이 숨이 빠져나갈 때 생깁니다.',fix:EX.onset+'\n'+EX.breath,demo:'breathy'});}
    else if(s.h1h2<-2){phon='pressed';add({key:'pressed',cat:'발성',level:'bad',title:'목을 눌러 내는 소리입니다',ev:`H1−H2 ${f1(s.h1h2)} dB (기본음이 둘째 배음보다 약함)`,why:'성대를 세게 눌러 붙여 기본음이 약해지고 고배음만 거칠게 퍼졌습니다. 후두 주변 근육(목)으로 소리를 만드는 대표 흔적입니다.',fix:EX.sovt,demo:'pressed'});}
    else add({key:'phon',cat:'발성',level:'good',title:'성대 접촉이 균형 잡혀 있습니다',ev:`H1−H2 ${f1(s.h1h2)} dB`,why:'누르지도 새지도 않는 "흐르는 발성" 범위입니다.'});
  }
  if(((s.hnr!=null&&s.hnr<9)||(s.cpp!=null&&s.cpp<0.6))&&phon!=='breathy')add({key:'noisy',cat:'발성',level:'warn',title:'소리에 잡음(숨소리·거칠음)이 많습니다',ev:`맑기(HNR) ${f1(s.hnr)} dB`,why:'배음이 깨끗하게 이어지지 않습니다. 성대 접촉이 불안정하거나 목이 피곤할 때도 나타납니다. 방 소음이 크면 이 값이 낮아질 수 있습니다.',fix:EX.onset});
  // --- 울림대
  let ringState='ok';const RL=ringLimits(opt.voice,s.mode==='take'?opt.vowel:'a');
  if(s.ring!=null){
    if(highFemale)add({key:'ringF',cat:'울림',level:'good',title:'고음 소프라노 영역 — 울림대 판정 보류',ev:`기본음 ${s.f0.toFixed(0)} Hz`,why:'이 높이에서는 싱어즈 포먼트 대신 첫 포먼트를 기본음에 맞추는 "포먼트 튜닝"으로 음량을 얻습니다. 입을 조금 더 세로로 열어 모음이 "아" 쪽으로 가는 것은 정상입니다.'});
    else if(s.ring>=RL.good)add({key:'ring',cat:'울림',level:'good',title:'성악적 울림(싱어즈 포먼트)이 살아 있습니다',ev:`2–4 kHz 울림대 ${f1(s.ring)} dB`,why:'오케스트라를 뚫고 나가는 2.5~3.5 kHz의 밝은 핵이 충분합니다.'});
    else{ringState=s.ring<RL.bad?'none':'weak';add({key:'ring',cat:'울림',level:s.ring<RL.bad?'bad':'warn',title:s.ring<RL.bad?'성악적 울림이 거의 없습니다':'울림이 조금 약합니다',ev:`2–4 kHz 울림대 ${f1(s.ring)} dB (이 성부·모음의 목표 ${RL.good} dB 이상)`,why:'소리의 "핵"이 되는 2.5~3.5 kHz 에너지가 부족합니다. 인두(목 안쪽) 공간이 좁거나, 후두가 높거나, 소리를 입 안에 가두었을 때 생깁니다. 마이크가 작은 노트북 내장형이면 낮게 나올 수 있습니다.',fix:EX.ring,demo:'noring'});}
  }
  // --- 모음·후두 (포먼트)
  let larynxHigh=false;
  const vref=VOW[V.female?'f':'m'][opt.vowel||'a'];
  if(s.F1&&s.F2&&s.f0<380&&s.F2<vref[1]*1.6&&s.F2>vref[1]*0.5&&s.F1>s.f0*1.5){ // LPC가 F2를 놓친 경우는 판정 안 함
    const ref=vref;const r1=s.F1/ref[0],r2=s.F2/ref[1];
    if(r1>1.25&&r2>1.15){larynxHigh=true;add({key:'larynx',cat:'후두·모음',level:'warn',title:'후두가 올라갔거나 입이 옆으로 퍼진 소리입니다',ev:`F1 ${s.F1.toFixed(0)} Hz / F2 ${s.F2.toFixed(0)} Hz (모음 기준 ${ref[0]} / ${ref[1]} Hz)`,why:'포먼트가 전체적으로 올라가면 성도(목~입술 길이)가 짧아졌다는 뜻입니다. 후두가 올라가거나 입꼬리를 옆으로 당기면 이렇게 되고, 소리가 얇고 날카로워집니다. (포먼트 추정은 참고용입니다.)',fix:EX.larynx});}
    else if(r2<0.75&&'aei'.includes(opt.vowel||'a'))add({key:'dark',cat:'후두·모음',level:'warn',title:'소리를 지나치게 어둡게 누르고 있습니다',ev:`F2 ${s.F2.toFixed(0)} Hz (기준 ${ref[1]} Hz)`,why:'혀뿌리를 눌러 후두를 억지로 내린 "인위적으로 굵은" 소리일 수 있습니다. 목이 빨리 지칩니다.',fix:EX.dark});
  }
  // --- 시작음
  let hardOnset=false,breathyOnset=false;
  if(take&&s.onsetPre!=null){
    if(s.onsetPre>=80){breathyOnset=true;add({key:'onsetB',cat:'시작음',level:'warn',title:'바람이 먼저 나가고 소리가 시작됩니다',ev:`소리 앞 숨소리 ${s.onsetPre.toFixed(0)} ms`,why:'"하—아"처럼 숨이 먼저 빠져나가면 처음부터 호흡을 낭비하고 성대가 늦게 닫힙니다.',fix:EX.onset,demo:'breathy'});}
    else if(s.onsetRise!=null&&s.onsetRise<=20){hardOnset=true;add({key:'onsetH',cat:'시작음',level:'warn',title:'성문을 터뜨리며 딱딱하게 시작합니다',ev:`시작음 상승 ${s.onsetRise.toFixed(0)} ms`,why:'숨을 막았다가 성대를 "탁" 열며 시작하는 소리(글로탈 어택)입니다. 반복하면 성대에 부담이 되고, 목으로 소리를 시작하는 습관의 신호입니다.',fix:EX.onset,demo:'pressed'});}
    else if(s.onsetRise!=null)add({key:'onset',cat:'시작음',level:'good',title:'시작음이 균형 잡혀 있습니다',ev:`상승 ${s.onsetRise.toFixed(0)} ms`,why:'숨과 성대 닫힘이 동시에 일어나는 좋은 시작입니다.'});
  }
  // --- 종합: 호흡 지지
  if(take){
    const ind=[];
    if(s.dur>1.5&&((s.slope!=null&&s.slope<-2.5)||(s.levelDrop!=null&&s.levelDrop<-4)))ind.push(`음이 끝으로 갈수록 작아짐 (${s.slope.toFixed(1)} dB/초, 끝부분 ${f1(s.levelDrop)} dB)`);
    if(s.endDrift!=null&&s.endDrift<-20)ind.push(`끝에서 음정이 처짐 (${fmtC(s.endDrift)})`);
    if(opt.hold&&s.dur<opt.hold*0.7)ind.push(`목표 ${opt.hold}초 중 ${s.dur.toFixed(1)}초만 유지`);
    if(phon==='breathy'||(s.hnr!=null&&s.hnr<9))ind.push('바람 섞임·잡음');
    if(vibState==='wobble'||(s.vibCV!=null&&s.vibCV>0.35))ind.push('비브라토가 느리게 흔들리거나 불규칙');
    if(s.wander!=null&&s.wander>20)ind.push(`음정이 천천히 흔들림 (±${s.wander.toFixed(0)} cent)`);
    if(s.cents!=null&&s.cents<-30)ind.push('전체적으로 음이 낮음');
    if(breathyOnset)ind.push('시작에서 숨이 먼저 새어 나감');
    ev.support=ind;
    if(ind.length>=2)add({key:'support',cat:'호흡 지지',level:'bad',title:'호흡 지지가 부족합니다 (복식 호흡·횡격막)',ev:ind.join(' · '),why:'이 흔적들이 동시에 나타나는 것은 들숨이 가슴에서 얕게 들어가 횡격막이 충분히 내려가지 않았거나, 내쉬는 동안 갈비뼈와 아랫배의 버팀이 일찍 무너져 숨이 한꺼번에 빠져나갈 때 전형적으로 생기는 패턴입니다. (마이크는 횡격막을 직접 보지 못하므로 소리의 흔적으로 추정한 것입니다.)',fix:EX.breath+'\n'+EX.messa,demo:'collapse'});
    else if(ind.length===1)add({key:'support',cat:'호흡 지지',level:'warn',title:'호흡 지지에 작은 흔들림이 보입니다',ev:ind[0],why:'한 가지 흔적만 보여 아직 확정하기는 어렵습니다. 다음 녹음에서도 반복되는지 지켜보세요.',fix:EX.messa});
    else add({key:'support',cat:'호흡 지지',level:'good',title:'호흡 지지가 안정적입니다',ev:`${s.dur.toFixed(1)}초 동안 음량·음정이 고르게 유지`,why:'음 끝까지 에너지가 유지되는 것은 낮은 들숨과 아포죠(버팀)가 잘 작동한다는 뜻입니다.'});
  }
  // --- 종합: 목 긴장
  {
    const ind=[];
    if(phon==='pressed')ind.push('눌린 발성 (H1−H2 음수)');
    if(hardOnset)ind.push('딱딱한 시작음');
    if(vibState==='bleat')ind.push('빠르고 잘게 떨림');
    if(vibState==='straight')ind.push('비브라토 없음 (후두 고정)');
    if(take&&s.cents!=null&&s.cents>25)ind.push('음정이 위로 뜸');
    if(larynxHigh)ind.push('포먼트 상승 (후두 상승)');
    if(s.alpha!=null&&s.alpha>-6&&ringState!=='ok'&&!highFemale)ind.push('고음역이 거칠게 퍼지지만 울림 핵은 없음');
    ev.throat=ind;
    const strong=ind.filter(x=>!x.startsWith('비브라토 없음')).length;
    if(strong>=2)add({key:'throat',cat:'목 긴장',level:'bad',title:'목으로 소리를 밀고 있습니다',ev:ind.join(' · '),why:'호흡과 공명 대신 후두 주변 근육으로 소리의 크기와 높이를 만들고 있습니다. 오래 하면 목이 쉬고 고음이 막힙니다. 소리를 "크게" 보다 "자유롭게"를 먼저 목표로 하세요.',fix:EX.sovt+'\n'+EX.larynx,demo:'pressed'});
    else if(ind.length>=1)add({key:'throat',cat:'목 긴장',level:'warn',title:'목에 약간의 긴장 흔적이 있습니다',ev:ind.join(' · '),why:'한 가지 흔적만 보입니다. 거울 앞에서 턱·목울대·혀가 굳는지 함께 확인해 보세요.',fix:EX.sovt});
    else add({key:'throat',cat:'목 긴장',level:'good',title:'목의 긴장 흔적이 없습니다',ev:'눌림·딱딱한 시작·떨림 없음',why:'목이 자유로운 상태로 소리를 내고 있습니다.'});
  }
  const bad=F.filter(f=>f.level==='bad').length,warn=F.filter(f=>f.level==='warn').length;
  const score=Math.max(5,Math.min(100,100-bad*14-warn*5));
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

