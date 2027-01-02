 
"use strict";


 
 


 
const REF_TUNE={soprano:{cluster:1.5,fs:1.04},mezzo:{cluster:1.5,fs:1.0},alto:{cluster:1.3,fs:0.96},tenor:{fs:1.06},baritone:{fs:0.98},bass:{fs:0.94}};
const GOODV={oq:0.66,cq:0.32,asp:0.018,vibR:6.0,vibE:50,jit:0.004,shim:0.025,cluster:1,lar:1,att:0.12,scoop:30,tilt:0,b1:0};
const KINDS={
  good:{name:'좋은 성악 소리',desc:'성대가 부드럽게 끝까지 닫히는 흐르는 발성, 2.5–3.5 kHz에 모인 울림(싱어즈 포먼트), 초당 5.6회 비브라토, 균형 잡힌 시작.',p:{...GOODV}},
  pressed:{name:'목을 누른 소리',desc:'성대를 세게 눌러 짧게 열리고 "탁" 닫힘. 후두가 올라가 소리가 좁고 거칠며, 딱딱한 시작에 비브라토가 거의 없음.',p:{...GOODV,oq:0.34,cq:0.1,asp:0.006,vibR:7.2,vibE:8,jit:0.009,shim:0.05,cluster:0.3,lar:1.1,att:0.004,scoop:0,sharp:12}},
  breathy:{name:'바람 새는 소리',desc:'성대가 덜 닫혀 숨이 새는 흐린 소리. 바람이 먼저 나가고 소리가 뒤따라옴.',p:{...GOODV,oq:0.88,cq:0.5,asp:0.42,vibR:5.3,vibE:35,jit:0.006,shim:0.06,cluster:0.1,att:0.14,pre:0.17,tilt:2200,b1:70,scoop:0}},
  collapse:{name:'호흡 지지가 무너지는 소리',desc:'처음엔 괜찮다가 뒤로 갈수록 작아지고 음정이 처지며 숨소리가 늘어남 (얕은 들숨·버팀 부족).',p:{...GOODV,vibR:5,vibE:70,collapse:1}},
  wobble:{name:'워블 (느리고 넓은 흔들림)',desc:'초당 4회 미만, ±150 cent로 출렁이는 비브라토.',p:{...GOODV,vibR:3.8,vibE:150,cluster:0.7}},
  bleat:{name:'염소 떨림 (빠른 떨림)',desc:'초당 8회의 잘고 빠른 떨림 — 목·턱 긴장.',p:{...GOODV,oq:0.45,cq:0.2,vibR:8.2,vibE:28,cluster:0.55,jit:0.007}},
  noring:{name:'울림 없는 소리',desc:'발성은 무난하지만 2.5–3.5 kHz 울림이 흩어져 소리가 멀고 먹먹함.',p:{...GOODV,cluster:0,spread:1,tilt:2600,lar:1.04}},
  straight:{name:'직선음 (비브라토 없음)',desc:'후두를 고정해 흔들림이 전혀 없는 소리.',p:{...GOODV,vibE:0,jit:0.002}}
};


function singSm(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
var SING_OUT={vr:0,gl:0,sw:1}; 
function singShape(SG,ts,dur){var o=SING_OUT,vd=SG.vibD||0.2,vg=SG.vibG||0.45,u;
  o.vr=(ts<=vd?0:ts>=vd+vg?1:singSm((ts-vd)/vg))*(dur>=0.78?1:0.35+dur/1.2); 
  o.gl=SG.glide&&ts<0.09?SG.glide*(1-singSm(ts/0.09)):0;
  if(SG.swell&&dur>=0.8){u=ts<=0?0:ts>=dur?1:ts/dur;o.sw=1-SG.swell*(1-4*u*(1-u));}else o.sw=1; 
  return o;}
function renderVoice(o,sr){
  const SG=o.sing||null;
  const V=VOICES[o.voice],P={...KINDS[o.kind].p,...(o.pmod||{})},RT=REF_TUNE[o.voice],_rt=RT&&RT.cluster&&P.cluster&&!(o.pmod&&'cluster' in o.pmod)?(P.cluster*=RT.cluster):0,f0=midiToHz(o.midi),fem=V.female,pre=SG?(SG.breath||0):(P.pre||0),dur=o.dur;
  if(SG){if(SG.att!=null)P.att=SG.att;if(SG.glide)P.scoop=0;}
  const N=Math.ceil(sr*(pre+dur+0.35)),out=new Float32Array(N);
  let seed=(o.midi*7919+o.kind.length*104729+(o.vowel.charCodeAt(0)*31))>>>0||1;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed+0.5)/4294967296;};
  const gauss=()=>Math.sqrt(-2*Math.log(rnd()))*Math.cos(6.283185307*rnd());
   
  const fsc=(RT&&RT.fs)||V.fs||1,vw=VOW[fem?'f':'m'][o.vowel].map(f=>f*fsc),c=Math.min(1,(P.cluster||0)*(fem?0.6:1)) ,sf=V.sf;
  const spread=[vw[2],vw[2]+(fem?900:950),vw[2]+(fem?1700:1650)],clus=[sf-220,sf,sf+220];
  let F=[vw[0],vw[1],...spread.map((s,i)=>s*(1-c)+clus[i]*c)].map(f=>f*(P.lar||1));
  let B=[75+(P.b1||0),90,140*(1-c)+48*c,240*(1-c)+52*c,300*(1-c)+68*c];
  if(F[0]<f0*1.08)F[0]=f0*1.08; if(F[1]<F[0]*1.25)F[1]=F[0]*1.25;  
  for(let i=2;i<5;i++)if(F[i]<F[i-1]+120)F[i]=F[i-1]+120;
  const R=F.map((f,i)=>{const bw=B[i],C=-Math.exp(-2*Math.PI*bw/sr),Bc=2*Math.exp(-Math.PI*bw/sr)*Math.cos(2*Math.PI*f/sr);return{A:1-Bc-C,B:Bc,C,y1:0,y2:0};});
  const tiltA=P.tilt?Math.exp(-2*Math.PI*P.tilt/sr):0;
   
  const pkG=10*c,pA=Math.pow(10,pkG/40),pw=2*Math.PI*sf/sr,pal=Math.sin(pw)/(2*1.6);
  const pb0=1+pal*pA,pb1=-2*Math.cos(pw),pb2=1-pal*pA,pa0=1+pal/pA,pa2=1-pal/pA;
  let px1=0,px2=0,py1=0,py2=0;
  let ph=0,jf=1,amp=1,drift=0,aDr=0,vibPh=rnd()*6.28,vibR=P.vibR,lastFlow=0,tiltY=0,prevN=0;
  const Tp=P.oq*(1-P.cq),Tn=P.oq*P.cq;
  for(let n=0;n<N;n++){const ts=n/sr-pre;
     
    let env;
    if(ts<0)env=0;else if(ts<P.att)env=P.att<0.01?ts/P.att:0.5-0.5*Math.cos(Math.PI*ts/P.att);else env=1;
    var sg=SG?singShape(SG,ts,dur):null;if(sg)env*=sg.sw;
    if(ts>dur)env*=Math.max(0,1-(ts-dur)/0.18);
    let col=0;if(P.collapse&&ts>dur*0.45)col=Math.min(1,(ts-dur*0.45)/(dur*0.55));
    env*=1-0.7*col;
     
     
    const cm=o.contour?o.contour(Math.max(0,ts)):null;
    const vr=cm?cm.vib:sg?sg.vr:(ts<0.08?0:Math.min(1,(ts-0.08)/0.25));
    vibPh+=2*Math.PI*vibR/sr;
    let cents=P.vibE*vr*Math.sin(vibPh)+drift+(P.sharp||0)-50*col+(cm?(cm.midi-o.midi)*100:0);
    if(cm)env*=cm.gain;
     
    env*=(1+0.04*vr*Math.sin(vibPh))*(1+aDr);
    if(P.scoop)cents-=P.scoop*Math.exp(-Math.max(0,ts)/0.07);
    if(sg&&sg.gl)cents+=sg.gl;
    const f=f0*Math.pow(2,cents/1200)*jf;
    ph+=f/sr;
    if(ph>=1){ph-=1;jf=1+gauss()*P.jit;amp=1+gauss()*P.shim;drift=drift*0.985+gauss()*0.7;aDr=Math.max(-0.06,Math.min(0.06,aDr*0.992+gauss()*0.004));vibR=vibR*0.97+P.vibR*0.03+gauss()*0.04;}
     
    const flow=ph<Tp?0.5*(1-Math.cos(Math.PI*ph/Tp)):ph<Tp+Tn?Math.cos(Math.PI*(ph-Tp)/(2*Tn)):0;
    const src=(flow-lastFlow)*sr/f0*0.05;lastFlow=flow;
     
    const wn=gauss(),hn=wn-prevN*0.85;prevN=wn;
    let aspAmt=(P.asp+col*0.12)*(0.3+0.7*flow);
    if(SG&&SG.attN&&ts>=0&&ts<P.att*1.5)aspAmt+=SG.attN*(1-ts/(P.att*1.5));  
    let x=(src*amp+hn*aspAmt*0.35)*env;
    if(SG){if(SG.bAmp&&pre&&ts<0.07){var bp=ts<0?Math.sin(0.5*Math.PI*Math.min(1,(ts+pre)/pre)):1-ts/0.07;x+=hn*SG.bAmp*bp*bp;}}  
    else if(ts<0&&pre)x+=hn*P.asp*0.9*Math.min(1,(ts+pre)/0.05);  
    if(tiltA){tiltY=(1-tiltA)*x+tiltA*tiltY;x=tiltY*1.6;}
    for(const r of R){const y=r.A*x+r.B*r.y1+r.C*r.y2;r.y2=r.y1;r.y1=y;x=y;}
    if(pkG){const y=(pb0*x+pb1*px1+pb2*px2-pb1*py1-pa2*py2)/pa0;px2=px1;px1=x;py2=py1;py1=y;x=y;}
    out[n]=x;}
  let pk=0;for(let n=0;n<N;n++)pk=Math.max(pk,Math.abs(out[n]));const g=pk?0.9/pk:1;for(let n=0;n<N;n++)out[n]*=g;
  return{data:out,pre};
}
const VCACHE=new Map();
const EXPECT={good:['—'],pressed:['pressed','throat'],breathy:['breathy','onsetB'],collapse:['support'],wobble:['wobble'],bleat:['bleat'],noring:['ring'],straight:['straight']};

function noiseBuffer(ctx,sec){const n=Math.ceil(ctx.sampleRate*sec),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0);let seed=12345;for(let i=0;i<n;i++){seed=(seed*1103515245+12345)&0x7fffffff;d[i]=seed/0x3fffffff-1;}return b}
function voiceBuffer(ctx,o){const key=[o.kind,o.midi,o.vowel,o.voice,o.dur,ctx.sampleRate,o.pk||''].join('|');let b=VCACHE.get(key);if(b)return b;
  const {data}=renderVoice(o,ctx.sampleRate);b=ctx.createBuffer(1,data.length,ctx.sampleRate);b.copyToChannel(data,0);
  if(VCACHE.size>40)VCACHE.clear();VCACHE.set(key,b);return b;}
function buildTone(ctx,o,t0,dest){
  const buf=voiceBuffer(ctx,o),src=ctx.createBufferSource();src.buffer=buf;const g=ctx.createGain();g.gain.value=0.55;src.connect(g);
  if(dest&&dest===S.master&&S.voiceBus)g.connect(S.voiceBus);else g.connect(dest||ctx.destination);
  src.start(t0);return t0+buf.duration;
}

