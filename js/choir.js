/* 성가대 파트 연습 (시험판) — 4성부 합창 합성 + 부드러운 피아노 + 파트별 채점
   혼자 도는 파일: 본 앱(index.html)의 코드와 섞이지 않게 이름 앞에 CH를 붙임. 나중에 곡 연습 화면에 합칠 때 그대로 옮기면 됨. */
"use strict";
const $=id=>document.getElementById(id);
const PARTS=['S','A','T','B'],PNAME={S:'소프라노',A:'알토',T:'테너',B:'베이스'};
const PCOL={S:'#f2a7b8',A:'#e8c37a',T:'#8fc4e8',B:'#9fd69a'};
const PAN={S:-0.45,A:-0.15,T:0.15,B:0.45};      // 성가대 서는 자리처럼 좌우로 벌림
function toast(m){const t=$('toast');t.textContent=m;t.style.display='block';clearTimeout(t._h);t._h=setTimeout(()=>t.style.display='none',3200);}
function escH(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
const median=a=>{const b=[...a].sort((x,y)=>x-y),n=b.length;return n?(n%2?b[n>>1]:(b[n/2-1]+b[n/2])/2):null;};
const mtof=m=>440*Math.pow(2,(m-69)/12);
const NN=['C','C#','D','E♭','E','F','F#','G','A♭','A','B♭','B'];
const nname=m=>NN[((m%12)+12)%12]+(Math.floor(m/12)-1);
function store(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function load(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}

/* =========================================================
   예제 곡: 송영 (Doxology, "만복의 근원 하나님"의 곡조 OLD HUNDREDTH)
   곡조 루이 부르주아 1551 · 가사 토머스 켄 1674 — 공개 저작물. 4성부 화성은 이 앱이 붙인 것.
   테너는 실제 소리 높이로 적음.
   ========================================================= */
const LY=['Praise God from whom all bless- ings flow','Praise Him all crea- tures here be- low',"Praise Him a- bove ye heav'n- ly host",'Praise Fa- ther Son and Ho- ly Ghost'].map(s=>s.split(' '));
const RH=[2,1,1,1,1,1,1,4];
const DOX={S:['G4 G4 F#4 E4 D4 G4 A4 B4','B4 B4 B4 A4 G4 C5 B4 A4','G4 A4 B4 A4 G4 E4 F#4 G4','D5 B4 G4 A4 C5 B4 A4 G4'],
  A:['D4 E4 D4 B3 B3 E4 F#4 G4','G4 G4 G4 F#4 D4 E4 G4 F#4','D4 D4 G4 F#4 E4 C4 D4 D4','G4 G4 E4 E4 E4 D4 C4 B3'],
  T:['B3 C4 A3 G3 G3 C4 A3 G3','D4 E4 D4 D4 B3 C4 D4 D4','B3 A3 D4 D4 B3 A3 A3 B3','B3 D4 C4 C4 G3 G3 F#3 G3'],
  B:['G3 C3 D3 E3 G2 C3 D3 G2','G3 E3 B2 D3 G3 C3 G2 D3','G3 F#3 G3 D3 E3 A2 D3 G2','G3 G3 C3 A2 C3 D3 D3 G2']};
function doxText(){return PARTS.map(p=>'['+p+'] '+DOX[p].map((ph,k)=>ph.split(' ').map((n,i)=>`${n}:${RH[i]}:${LY[k][i]}`).join(' ')+' ,').join(' ')).join('\n');}
const BUILTIN=[{id:'dox',title:'송영 (만복의 근원 하나님 곡조) · 공개 저작물',bpm:80,meter:4,txt:doxText()}];

/* ---------- 곡 글 해석:  [S] G4:2:가사 ...  ---------- */
function parseLine(txt){const notes=[];let t=0;const re=/^([A-Ga-g])([#b♯♭]?)(-?\d)(?::([\d.]+))?(?::(.*))?$/;
  for(let tok of String(txt).split(/\s+/)){if(!tok||/^\|+$/.test(tok))continue;
    if(tok===','||tok==='/'){if(notes.length)notes[notes.length-1].br=true;continue;}
    const r=tok.match(/^[rR](?::([\d.]+))?$/);if(r){t+=parseFloat(r[1]||1);if(notes.length)notes[notes.length-1].br=true;continue;}
    let br=false;if(tok.length>1&&tok.endsWith(',')){tok=tok.slice(0,-1);br=true;}
    const m=tok.match(re);if(!m)continue;
    const acc=m[2]==='#'||m[2]==='♯'?1:m[2]==='b'||m[2]==='♭'?-1:0;
    const midi=(+m[3]+1)*12+{C:0,D:2,E:4,F:5,G:7,A:9,B:11}[m[1].toUpperCase()]+acc,d=parseFloat(m[4]||1),ly=m[5]&&m[5]!=='_'?m[5]:'';
    const n={m:midi,t,d,ly};if(br)n.br=true;notes.push(n);t+=d;}
  return notes;}
function parseChoir(txt){const out={};const blocks=String(txt).split(/\[([SATB])\]/i);
  for(let i=1;i<blocks.length;i+=2){const p=blocks[i].toUpperCase();out[p]=(out[p]||[]).concat(parseLine(blocks[i+1]));}
  return out;}
function normSong(o){const parts=o.parts||parseChoir(o.txt);const s={...o,parts};
  const S=parts.S||parts[Object.keys(parts)[0]];if(!S||!S.length)throw new Error('음표를 찾지 못했어요');
  // 구절: 소프라노(없으면 첫 파트)의 숨표 기준 → 박 범위
  s.phr=[];let st=S[0].t;S.forEach((n,i)=>{if(n.br||i===S.length-1){s.phr.push([st,n.t+n.d]);const nx=S[i+1];if(nx)st=nx.t;}});
  s.len=Math.max(...Object.values(parts).map(ns=>ns.length?ns[ns.length-1].t+ns[ns.length-1].d:0));
  return s;}

/* ---------- 상태 ---------- */
const ST={songs:[],cur:null,part:load('ch_part','S'),mode:'big',vols:load('ch_vols',{piano:0.55,choir:0.9,rev:0.35}),
  ctx:null,run:null,mic:null,an:null,frames:[],last:null,raf:0};
function loadSongs(){ST.songs=[...BUILTIN,...load('ch_songs',[])].map(o=>{try{return normSong(o);}catch(e){return null;}}).filter(Boolean);}

/* =========================================================
   소리 만들기
   ========================================================= */
function makeIR(ctx,sec,decay){const n=Math.floor(ctx.sampleRate*sec),b=ctx.createBuffer(2,n,ctx.sampleRate);
  for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,decay);}return b;}
function ensureCtx(){if(ST.ctx)return ST.ctx;const ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
  const comp=ctx.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=3;comp.connect(ctx.destination);
  const master=ctx.createGain();master.gain.value=1.7;master.connect(comp);
  const rev=ctx.createConvolver();rev.buffer=makeIR(ctx,3.2,2.6);const revG=ctx.createGain();revG.gain.value=ST.vols.rev;rev.connect(revG);revG.connect(master);
  ST.ctx=ctx;ST.master=master;ST.rev=rev;ST.revG=revG;return ctx;}

// 모음 "아"에 가까운 포먼트 (여성 / 남성)
const FORM={f:[[800,1,80],[1150,0.5,90],[2900,0.25,120],[3900,0.12,130]],m:[[650,1,70],[1080,0.45,80],[2650,0.22,110],[3500,0.1,120]]};
// 파트 한 줄 = 여러 명. 가수마다 음정 조금씩 다르게, 비브라토 빠르기도 다르게, 들어오는 시점도 살짝 다르게
const SINGERS=5;
function buildPartBus(ctx,p,out){const fem=p==='S'||p==='A';
  const inG=ctx.createGain();inG.gain.value=1;
  const sum=ctx.createGain();sum.gain.value=fem?0.55:0.75;
  FORM[fem?'f':'m'].forEach(([f,g,bw])=>{const bp=ctx.createBiquadFilter();bp.type='bandpass';bp.frequency.value=f;bp.Q.value=f/bw;const gg=ctx.createGain();gg.gain.value=g*3.2;inG.connect(bp);bp.connect(gg);gg.connect(sum);});
  const body=ctx.createBiquadFilter();body.type='lowpass';body.frequency.value=fem?1400:900;const bodyG=ctx.createGain();bodyG.gain.value=0.22;inG.connect(body);body.connect(bodyG);bodyG.connect(sum);
  const hs=ctx.createBiquadFilter();hs.type='highshelf';hs.frequency.value=4500;hs.gain.value=-10;sum.connect(hs);
  const vol=ctx.createGain();vol.gain.value=0;const pan=ctx.createStereoPanner?ctx.createStereoPanner():null;
  hs.connect(vol);if(pan){pan.pan.value=PAN[p];vol.connect(pan);pan.connect(out);pan.connect(ST.rev);}else{vol.connect(out);vol.connect(ST.rev);}
  // 가수마다 비브라토 LFO 하나 (음마다 만들지 않고 공유: detune(센트)에 걸면 음높이와 상관없이 같은 폭)
  const lfos=[];for(let k=0;k<SINGERS;k++){const o=ctx.createOscillator();o.frequency.value=4.8+Math.random()*1.4;const g=ctx.createGain();g.gain.value=10+Math.random()*12;o.connect(g);o.start();lfos.push({o,g,det:(k-(SINGERS-1)/2)*5+(Math.random()*6-3),lag:Math.random()*0.045});}
  return {inG,vol,lfos,nodes:[]};}
function singNote(ctx,bus,midi,t0,dur){const f=mtof(midi);
  bus.lfos.forEach(L=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=L.det;L.g.connect(o.detune);
    const g=ctx.createGain(),a=t0+L.lag,e=t0+dur;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(0.11/SINGERS*3,a+0.14);
    g.gain.setValueAtTime(0.11/SINGERS*3,Math.max(a+0.14,e-0.09));g.gain.linearRampToValueAtTime(0,e+0.06);
    o.connect(g);g.connect(bus.inG);o.start(t0);o.stop(e+0.12);bus.nodes.push(o);});}
// 부드러운 피아노: 배음 몇 개 + 빠른 시작, 천천히 사라짐, 높은 소리는 깎음
function pianoNote(ctx,out,midi,t0,dur,vel){const f=mtof(midi),g=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=Math.min(4200,900+f*3);
  const len=Math.max(1.2,Math.min(4,dur+0.6)),pk=0.16*vel;g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(pk,t0+0.012);
  g.gain.exponentialRampToValueAtTime(pk*0.35,t0+0.5);g.gain.setTargetAtTime(0.0001,t0+Math.min(dur,len),0.25);
  const os=[];[[1,1],[2,0.32],[3,0.12],[4,0.05]].forEach(([h,a])=>{const o=ctx.createOscillator();o.type='sine';o.frequency.value=f*h;o.detune.value=h>1?h*1.5:0;const og=ctx.createGain();og.gain.value=a;o.connect(og);og.connect(g);o.start(t0);o.stop(t0+len+1.2);os.push(o);});
  g.connect(lp);lp.connect(out);lp.connect(ST.rev);return os;}

/* ---------- 반주 섞기 ---------- */
function mixFor(p){const me=p===ST.part,c=ST.vols.choir;
  if(ST.mode==='big')return me?1.0*c:0.32*c;
  if(ST.mode==='small')return me?0.4*c:0.75*c;
  return me?0:0.75*c;}
function applyMix(){if(!ST.run)return;PARTS.forEach(p=>{const b=ST.run.bus[p];if(b)b.vol.gain.setTargetAtTime(mixFor(p),ST.ctx.currentTime,0.05);});
  ST.run.pianoG.gain.setTargetAtTime(ST.vols.piano,ST.ctx.currentTime,0.05);ST.revG.gain.setTargetAtTime(ST.vols.rev,ST.ctx.currentTime,0.05);}

/* 연주 계획: 고른 구절의 박 범위 → 초 */
function planOf(){const s=ST.cur,pv=$('phrase').value,[b0,b1]=pv==='all'?[0,s.len]:s.phr[+pv];
  const spb=60/(s.bpm*+$('tempo').value),intro=s.meter*spb;
  const parts={};PARTS.forEach(p=>{const ns=s.parts[p];if(!ns)return;parts[p]=ns.filter(n=>n.t>=b0-1e-6&&n.t<b1-1e-6).map(n=>({...n,x0:intro+(n.t-b0)*spb,x1:intro+(n.t+n.d-b0)*spb}));});
  return {b0,b1,spb,intro,parts,total:intro+(b1-b0)*spb,phrIdx:pv==='all'?null:+pv};}

async function play(withMic){stopAll();const ctx=ensureCtx();await ctx.resume();
  if(withMic&&!(await openMic()))return;
  const P=planOf(),T0=ctx.currentTime+0.25;
  const out=ctx.createGain();out.gain.value=1;out.connect(ST.master);
  const pianoG=ctx.createGain();pianoG.gain.value=ST.vols.piano;pianoG.connect(out);
  const run={P,T0,out,pianoG,bus:{},nodes:[]};ST.run=run;
  PARTS.forEach(p=>{if(!P.parts[p])return;const b=buildPartBus(ctx,p,out);run.bus[p]=b;b.vol.gain.value=mixFor(p);P.parts[p].forEach(n=>singNote(ctx,b,n.m,T0+n.x0,n.x1-n.x0));});
  // 피아노: 첫 마디는 첫 화음을 아르페지오로 깔아 음과 빠르기를 알려 줌, 이후엔 화음이 바뀔 때마다 부드럽게
  const first=PARTS.map(p=>P.parts[p]&&P.parts[p][0]).filter(Boolean).map(n=>n.m).sort((a,b)=>a-b);
  first.forEach((m,i)=>run.nodes.push(...pianoNote(ctx,pianoG,m,T0+i*P.spb*0.5,P.intro-i*P.spb*0.5,0.8)));
  if(first.length)run.nodes.push(...pianoNote(ctx,pianoG,first[0]-12,T0,P.intro,0.6));
  const ons={};PARTS.forEach(p=>(P.parts[p]||[]).forEach(n=>{const k=n.x0.toFixed(3);(ons[k]=ons[k]||[]).push(n);}));
  Object.keys(ons).forEach(k=>{const ns=ons[k],t=+k;ns.forEach((n,i)=>run.nodes.push(...pianoNote(ctx,pianoG,n.m,T0+t+i*0.018,n.x1-n.x0,0.55)));
    const bass=ns.find(n=>P.parts.B&&P.parts.B.includes(n));if(bass)run.nodes.push(...pianoNote(ctx,pianoG,bass.m-12,T0+t,bass.x1-bass.x0,0.4));});
  // 박 세기 (첫 마디만, 작게)
  for(let i=0;i<4&&i*P.spb<P.intro-1e-3;i++){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=i?1000:1500;g.gain.setValueAtTime(0.0001,T0+i*P.spb);g.gain.exponentialRampToValueAtTime(0.12,T0+i*P.spb+0.005);g.gain.exponentialRampToValueAtTime(0.0001,T0+i*P.spb+0.06);o.connect(g);g.connect(out);o.start(T0+i*P.spb);o.stop(T0+i*P.spb+0.08);run.nodes.push(o);}
  ST.frames=[];run.withMic=withMic;
  $('stop').disabled=false;$('listen').disabled=$('sing').disabled=true;$('status').textContent=withMic?`${PNAME[ST.part]}로 부르세요 — 첫 마디는 준비`:'듣는 중';
  $('result').hidden=withMic?true:$('result').hidden;
  const lat=(ctx.outputLatency||0)+(ctx.baseLatency||0);run.lat=lat;
  const tick=()=>{if(ST.run!==run)return;const t=ctx.currentTime-T0;if(withMic)grabFrame(t-lat);draw(t);
    if(t<P.total+0.6)ST.raf=requestAnimationFrame(tick);else finish(run);};
  ST.raf=requestAnimationFrame(tick);}
function stopAll(){cancelAnimationFrame(ST.raf);const r=ST.run;if(!r)return;ST.run=null;const now=ST.ctx.currentTime;
  try{r.out.gain.setTargetAtTime(0,now,0.04);}catch(e){}
  setTimeout(()=>{r.nodes.forEach(o=>{try{o.stop();}catch(e){}});Object.values(r.bus).forEach(b=>{b.nodes.forEach(o=>{try{o.stop();}catch(e){}});b.lfos.forEach(L=>{try{L.o.stop();}catch(e){}});});try{r.out.disconnect();}catch(e){}},200);
  $('stop').disabled=true;$('listen').disabled=$('sing').disabled=false;$('status').textContent='';}
function finish(run){const withMic=run.withMic,frames=ST.frames,P=run.P;stopAll();if(withMic){const R=analyze(P,frames);ST.last={P,R,frames};showResult(P,R);draw(-1);}}

/* =========================================================
   마이크 + 음높이 (YIN)
   ========================================================= */
async function openMic(){if(ST.an)return true;
  try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
    const src=ST.ctx.createMediaStreamSource(st),an=ST.ctx.createAnalyser();an.fftSize=2048;src.connect(an);ST.mic=st;ST.an=an;ST.buf=new Float32Array(an.fftSize);return true;}
  catch(e){toast('마이크를 쓸 수 없어요. 브라우저에서 마이크를 허용해 주세요.');return false;}}
function yin(buf,sr){const W=buf.length>>1,d=new Float32Array(W);let rms=0;for(let i=0;i<buf.length;i++)rms+=buf[i]*buf[i];rms=Math.sqrt(rms/buf.length);
  if(rms<0.008)return{f0:null,rms};
  const tmin=Math.floor(sr/1100),tmax=Math.min(W-1,Math.floor(sr/65));
  for(let t=1;t<=tmax;t++){let s=0;for(let i=0;i<W;i++){const x=buf[i]-buf[i+t];s+=x*x;}d[t]=s;}
  let run=0;d[0]=1;for(let t=1;t<=tmax;t++){run+=d[t];d[t]=d[t]*t/(run||1);}
  let tau=-1;for(let t=tmin;t<=tmax;t++){if(d[t]<0.15){while(t+1<=tmax&&d[t+1]<d[t])t++;tau=t;break;}}
  if(tau<0)return{f0:null,rms};
  const a=d[tau-1],b=d[tau],c=d[tau+1]||b,den=a+c-2*b,sh=den?(a-c)/(2*den):0;return{f0:sr/(tau+sh),rms};}
function grabFrame(t){if(!ST.an)return;const last=ST.frames[ST.frames.length-1];if(last&&t-last.t<0.018)return;ST.an.getFloatTimeDomainData(ST.buf);const r=yin(ST.buf,ST.ctx.sampleRate);
  ST.frames.push({t,f0:r.f0,rms:r.rms,m:r.f0?69+12*Math.log2(r.f0/440):null});}

/* =========================================================
   분석: 틀린 음 · 다른 파트 따라감 · 늦게/먼저 · 점점 밀림 · 쉼표 뒤 입장
   ========================================================= */
const fold=c=>{c=((c%1200)+1200)%1200;return c>600?c-1200:c;};   // 옥타브 실수는 봐줌
function analyze(P,fr){const mine=P.parts[ST.part]||[];const notes=[];
  mine.forEach((n,i)=>{const dur=n.x1-n.x0,a=n.x0+Math.min(0.12,dur*0.25),b=n.x1-Math.min(0.08,dur*0.15);
    const all=fr.filter(f=>f.t>=a&&f.t<=b),vs=all.filter(f=>f.m!=null),vf=all.length?vs.length/all.length:0;
    const o={i,n,vf};notes.push(o);if(vs.length<3||vf<0.3){o.miss=true;o.sc=0;return;}
    const cs=vs.map(f=>fold((f.m-n.m)*100)),med=median(cs);o.c=med;
    const inT=cs.filter(c=>Math.abs(c)<=50).length/cs.length,am=Math.abs(med);
    o.sc=Math.round(100*(0.55*inT+0.45*(am<=20?1:am<=35?0.75:am<=50?0.45:am<=100?0.15:0))*Math.min(1,vf/0.7));
    o.sungM=median(vs.map(f=>f.m));
    if(am>60){o.wrong=true;
      // 그 시각 다른 파트가 내던 음과 같은 음이름이면 "따라감"
      const mid=(n.x0+n.x1)/2;for(const p of PARTS){if(p===ST.part||!P.parts[p])continue;const on=P.parts[p].find(x=>x.x0<=mid&&x.x1>mid);
        if(on&&Math.abs(fold((o.sungM-on.m)*100))<=45){o.follow={p,m:on.m};break;}}}
    // 들어간 시점: 음이 바뀌는 곳·쉼 뒤만 (같은 음 반복은 음높이로 구분이 안 됨)
    const prev=mine[i-1],fresh=!prev||prev.m!==n.m||n.x0-prev.x1>0.15||prev.br;
    if(fresh){const on=fr.find(f=>f.m!=null&&f.t>=n.x0-0.3&&f.t<=n.x0+0.6&&Math.abs(fold((f.m-n.m)*100))<=60);if(on)o.late=on.t-n.x0;}
    o.afterRest=!prev||n.x0-prev.x1>0.3;});
  const timed=notes.filter(o=>o.late!=null);
  let slope=null;if(timed.length>=6){const xs=timed.map(o=>o.n.x0),ys=timed.map(o=>o.late),mx=xs.reduce((a,b)=>a+b)/xs.length,my=ys.reduce((a,b)=>a+b)/ys.length;let nu=0,de=0;xs.forEach((x,k)=>{nu+=(x-mx)*(ys[k]-my);de+=(x-mx)**2;});slope=de?nu/de:0;}
  const restIn=notes.filter(o=>o.afterRest&&o.late!=null).map(o=>o.late);
  const sung=notes.filter(o=>!o.miss),total=notes.length?Math.round(notes.reduce((a,o)=>a+o.sc,0)/notes.length):0;
  return {notes,total,slope,meanLate:timed.length?median(timed.map(o=>o.late)):null,restLate:restIn.length?median(restIn):null,
    wrong:notes.filter(o=>o.wrong),follow:notes.filter(o=>o.follow),miss:notes.filter(o=>o.miss).length,sung:sung.length};}
// 음 위치를 사람 말로: "2구절 · 3번째 음 '찬'"  + 마디·박
function where(o,P){const s=ST.cur,b=o.n.t,ph=s.phr.findIndex(([a,z])=>b>=a-1e-6&&b<z-1e-6),bar=Math.floor(b/s.meter)+1,beat=Math.round((b%s.meter)*100)/100+1;
  return `${ph+1}구절 · ${bar}마디 ${beat}박${o.n.ly?` '${escH(o.n.ly.replace(/-$/,''))}'`:''}`;}
function showResult(P,R){const box=$('resTop');const lateTx=v=>v==null?'—':(v>0?`${v.toFixed(2)}초 늦게`:`${(-v).toFixed(2)}초 먼저`);
  const drag=R.slope==null?null:R.slope*30;
  box.innerHTML=`<div class="stat">점수<b class="${R.total>=80?'good':R.total>=55?'warn':'bad'}">${R.total}</b></div>
    <div class="stat">틀린 음<b>${R.wrong.length}<span class="hint"> / ${R.notes.length}</span></b></div>
    <div class="stat">평균 들어가기<b style="font-size:18px">${lateTx(R.meanLate)}</b></div>
    <div class="stat">박자 흐름<b style="font-size:18px">${drag==null?'—':Math.abs(drag)<0.12?'<span class="good">고르게</span>':drag>0?`<span class="warn">점점 밀림</span>`:`<span class="warn">점점 서두름</span>`}</b></div>`;
  const tips=[];
  if(R.sung<R.notes.length*0.5)tips.push(['bad','소리가 거의 잡히지 않았어요. 마이크 가까이에서, 이어폰을 끼고 다시 해 보세요.']);
  if(R.follow.length)tips.push(['bad',`다른 파트 음을 따라간 곳 ${R.follow.length}군데 — ${[...new Set(R.follow.map(o=>PNAME[o.follow.p]))].join('·')} 소리에 끌려갔어요. "내 파트 크게"로 그 구절만 먼저 익히고, 익숙해지면 "내 파트 빼기"로 버텨 보세요.`]);
  if(drag!=null&&drag>=0.12)tips.push(['warn',`뒤로 갈수록 늦어져요 (30초에 약 ${drag.toFixed(2)}초). 박을 앞에서 잡고, 긴 음을 끝까지 다 채운 뒤 바로 다음 음으로.`]);
  if(drag!=null&&drag<=-0.12)tips.push(['warn','뒤로 갈수록 서둘러요. 긴 음을 박 수만큼 끝까지 채우세요.']);
  if(R.restLate!=null&&R.restLate>0.15)tips.push(['warn',`쉼표·숨 쉰 뒤에 늦게 들어가요 (평균 ${R.restLate.toFixed(2)}초). 앞 구절 끝 박에서 미리 숨을 쉬어 두세요.`]);
  if(R.meanLate!=null&&R.meanLate<-0.12)tips.push(['warn','반주보다 먼저 들어가는 버릇이 있어요. 반주를 듣고 박 위에 정확히.']);
  if(!tips.length)tips.push(['good','음과 박자 모두 안정적이에요. "내 파트 빼기"로 혼자 버티기에 도전해 보세요.']);
  box.insertAdjacentHTML('beforeend','<div style="flex-basis:100%">'+tips.map(([c,t])=>`<p class="${c}" style="margin:4px 0">• ${t}</p>`).join('')+'</div>');
  // 구절별
  const s=ST.cur,rows=[];s.phr.forEach(([a,z],k)=>{const ns=R.notes.filter(o=>o.n.t>=a-1e-6&&o.n.t<z-1e-6);if(!ns.length)return;
    const sc=Math.round(ns.reduce((x,o)=>x+o.sc,0)/ns.length),tags=[];
    ns.forEach(o=>{if(o.follow)tags.push(`<span class="tag bad">${where(o,P)} — ${PNAME[o.follow.p]} 음(${nname(o.follow.m)})을 따라감</span>`);
      else if(o.wrong)tags.push(`<span class="tag bad">${where(o,P)} — ${o.c<0?'낮게':'높게'} ${Math.abs(Math.round(o.c))}센트 (목표 ${nname(o.n.m)})</span>`);
      else if(o.miss)tags.push(`<span class="tag warn">${where(o,P)} — 소리 없음</span>`);
      if(o.late!=null&&Math.abs(o.late)>0.14)tags.push(`<span class="tag warn">${where(o,P)} — ${o.late>0?`${o.late.toFixed(2)}초 늦게`:`${(-o.late).toFixed(2)}초 먼저`}</span>`);});
    rows.push({k,sc,html:`<div class="ph"><h3>${k+1}구절 <span class="${sc>=80?'good':sc>=55?'warn':'bad'}">${sc}점</span></h3>${tags.join('')||'<span class="tag good">좋아요</span>'}</div>`});});
  ST.badPh=rows.filter(r=>r.sc<75).map(r=>r.k);$('retryBad').disabled=!ST.badPh.length;
  $('resPh').innerHTML=rows.map(r=>r.html).join('');$('result').hidden=false;$('status').textContent='채점 끝';}

/* =========================================================
   그림: 4성부 레인 (내 파트 진하게, 나머지 흐리게) + 내 소리 선 + 가사
   ========================================================= */
function draw(t){const cv=$('lane'),g=cv.getContext('2d'),W=cv.width=cv.clientWidth*devicePixelRatio,H=cv.height=300*devicePixelRatio;g.scale(1,1);
  const run=ST.run,P=run?run.P:(ST.last?ST.last.P:planOf()),view=t<0&&ST.last?ST.last:null;
  const all=PARTS.flatMap(p=>P.parts[p]||[]);if(!all.length)return;
  const lo=Math.min(...all.map(n=>n.m))-2,hi=Math.max(...all.map(n=>n.m))+2,y=m=>H-10-(m-lo)/(hi-lo)*(H-20);
  const span=8,tt=t<0?null:t,x0=tt==null?0:Math.max(0,tt-2),x1=tt==null?P.total:x0+span,X=s=>(s-x0)/(x1-x0)*W;
  g.fillStyle='#0f0c0b';g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(255,255,255,.05)';for(let m=Math.ceil(lo);m<=hi;m++){if(m%12===0||m%12===7){g.beginPath();g.moveTo(0,y(m));g.lineTo(W,y(m));g.stroke();}}
  const rh=Math.max(4,(H-20)/(hi-lo)*0.8);
  PARTS.forEach(p=>{if(!P.parts[p])return;const me=p===ST.part;g.fillStyle=PCOL[p];g.globalAlpha=me?0.95:0.22;
    P.parts[p].forEach(n=>{if(n.x1<x0||n.x0>x1)return;g.fillRect(X(n.x0)+1,y(n.m)-rh/2,Math.max(2,X(n.x1)-X(n.x0)-2),rh);});});
  g.globalAlpha=1;
  // 결과 보기: 틀린 음 빨간 테두리
  if(view){view.R.notes.forEach(o=>{if(!o.wrong&&!o.miss)return;g.strokeStyle=o.miss?'#e0a84f':'#e0707a';g.lineWidth=3*devicePixelRatio;g.strokeRect(X(o.n.x0)+1,y(o.n.m)-rh/2-2,X(o.n.x1)-X(o.n.x0)-2,rh+4);});}
  const fr=view?view.frames:ST.frames;g.fillStyle='#ffffff';
  fr.forEach(f=>{if(f.m==null||f.t<x0||f.t>x1)return;let m=f.m;const tg=(P.parts[ST.part]||[]).find(n=>n.x0<=f.t&&n.x1>f.t);if(tg){while(m-tg.m>6)m-=12;while(tg.m-m>6)m+=12;}g.fillRect(X(f.t)-1.5,y(m)-1.5,3,3);});
  if(tt!=null){g.strokeStyle='#d8b26a';g.lineWidth=2*devicePixelRatio;g.beginPath();g.moveTo(X(tt),0);g.lineTo(X(tt),H);g.stroke();
    const mine=P.parts[ST.part]||P.parts.S||[],k=mine.findIndex(n=>n.x0<=tt&&n.x1>tt);
    const ph=mine.length?(()=>{let a=k<0?mine.findIndex(n=>n.x0>tt):k;if(a<0)a=mine.length-1;let s=a;while(s>0&&!mine[s-1].br)s--;let e=a;while(e<mine.length-1&&!mine[e].br)e++;return mine.slice(s,e+1);})():[];
    $('lyric').innerHTML=tt<P.intro?`<span class="hint">준비… 첫 음 ${nname(mine[0]?mine[0].m:60)}</span>`:ph.map(n=>{const w=escH((n.ly||'').replace(/-$/,''));return (n===mine[k]?`<b>${w}</b>`:w)+(/-$/.test(n.ly||'')?'':' ');}).join('');}
  else $('lyric').innerHTML='';}

/* =========================================================
   Claude 악보 읽기 (화면 캡처 여러 장 → 4파트)
   ========================================================= */
const OMR=`이 사진들은 한 곡의 합창 악보를 순서대로 캡처한 것입니다(유튜브 악보 영상의 장면들일 수 있고, 같은 장면이 겹쳐 찍혔을 수 있습니다 — 겹친 마디는 한 번만).
소프라노(S)·알토(A)·테너(T)·베이스(B) 네 파트의 음을 모두 옮겨 적어 주세요. 피아노 반주 보표는 무시합니다.
- 한 보표에 두 파트가 있으면(위: S·A, 아래: T·B) 기둥이 위로 간 음=S/T, 아래로 간 음=A/B. 화음 한 덩이면 위 음=S/T, 아래 음=A/B.
- 적는 법: 음이름옥타브:박:가사 (박은 4분음표=1, 2분음표=2, 8분음표=0.5, 점4분=1.5). 쉼표는 r:박. 마디선 |. 구절이 끝나 숨 쉬는 곳은 그 음 뒤에 " ,".
- 테너는 높은음자리표(밑에 8)로 적혀 있으면 실제 소리인 한 옥타브 아래로 적으세요.
- 조표·임시표를 반영한 실제 음이름(# 또는 b)으로. 가사는 한 음절씩, 이어 부르는 음은 _ .
- 도돌이표는 펼치지 말고 적힌 순서대로.
JSON 하나만 답하세요: {"title":"곡 제목 또는 null","bpm":숫자 또는 null,"meter":한 마디 박 수,"S":"...","A":"...","T":"...","B":"..."}`;
async function fileB64(f){const b=new Uint8Array(await f.arrayBuffer());let s='';for(let i=0;i<b.length;i+=0x8000)s+=String.fromCharCode.apply(null,b.subarray(i,i+0x8000));return btoa(s);}
async function readCaps(){const files=[...$('caps').files];if(!files.length)return toast('캡처한 사진을 먼저 고르세요');
  const key=(load('bc_key','')||localStorage.getItem('bc_key')||'').trim();if(!key)return toast('이 기능은 지금 쓸 수 없어요');
  if(files.length>20)return toast('한 번에 20장까지 넣을 수 있어요');
  $('capRead').disabled=true;$('capInfo').textContent='사진을 보내는 중…';
  try{const content=[];for(const f of files){const d=await fileB64(f);content.push(/pdf/i.test(f.type)?{type:'document',source:{type:'base64',media_type:'application/pdf',data:d}}:{type:'image',source:{type:'base64',media_type:f.type||'image/png',data:d}});}
    content.push({type:'text',text:OMR});$('capInfo').textContent='Claude가 4파트를 옮겨 적는 중… (1~3분)';
    const r=await fetch('https://api.anthropic.com/v1/messages',{method:'POST',headers:{'content-type':'application/json','x-api-key':key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},
      body:JSON.stringify({model:'claude-opus-5-5',max_tokens:32000,messages:[{role:'user',content}]})});
    const j=await r.json();if(!r.ok)throw new Error(j.error&&j.error.message||('오류 '+r.status));
    const txt=(j.content||[]).filter(b=>b.type==='text').map(b=>b.text).join(''),m=txt.match(/\{[\s\S]*\}/);if(!m)throw new Error('악보를 알아보지 못했어요. 더 선명한 캡처로 다시 해 보세요.');
    const o=JSON.parse(m[0]),src=PARTS.filter(p=>o[p]).map(p=>`[${p}] ${o[p]}`).join('\n');
    addSong({title:$('capTitle').value.trim()||o.title||'캡처한 곡',bpm:+o.bpm||72,meter:+o.meter||4,txt:src});
    $('capInfo').textContent='곡을 만들었어요. 음이 틀린 곳은 "② 직접 적어 넣기"에서 고칠 수 있어요.';$('txt').value=src;}
  catch(e){$('capInfo').textContent='실패: '+e.message;}finally{$('capRead').disabled=false;}}
function addSong(o){const s={id:'u'+Date.now(),...o};try{normSong(s);}catch(e){return toast(e.message);}
  const L=load('ch_songs',[]);L.push(s);store('ch_songs',L);loadSongs();fillSongs(s.id);toast(`"${s.title}"을(를) 넣었어요`);}

/* ---------- 화면 묶기 ---------- */
function fillSongs(keep){const sel=$('song');sel.innerHTML=ST.songs.map(s=>`<option value="${s.id}">${escH(s.title)}</option>`).join('');sel.value=keep&&ST.songs.some(s=>s.id===keep)?keep:load('ch_song','dox');if(!sel.value)sel.value=ST.songs[0].id;pick();}
function pick(){ST.cur=ST.songs.find(s=>s.id===$('song').value)||ST.songs[0];store('ch_song',ST.cur.id);ST.last=null;$('result').hidden=true;
  const S=ST.cur.parts.S||ST.cur.parts[Object.keys(ST.cur.parts)[0]];
  $('phrase').innerHTML='<option value="all">전체</option>'+ST.cur.phr.map(([a,z],k)=>`<option value="${k}">${k+1}구절 · ${escH(S.filter(n=>n.t>=a&&n.t<z).map(n=>n.ly).join(' ').replace(/- /g,'').slice(0,24))}</option>`).join('');
  $('parts').innerHTML=PARTS.map(p=>`<button class="part-${p}${p===ST.part?' on':''}" data-p="${p}" ${ST.cur.parts[p]?'':'disabled'}>${PNAME[p]}</button>`).join('');
  $('parts').querySelectorAll('button').forEach(b=>b.onclick=()=>{ST.part=b.dataset.p;store('ch_part',ST.part);ST.last=null;pick();applyMix();});
  $('delSong').disabled=!ST.cur.id.startsWith('u');draw(-1);}
function initUI(){
  $('song').onchange=pick;$('phrase').onchange=()=>{ST.last=null;draw(-1);};
  const tv=()=>$('tempoV').textContent=Math.round(ST.cur?ST.cur.bpm*+$('tempo').value:0)+' BPM';$('tempo').oninput=()=>{tv();ST.last=null;draw(-1);};
  $('modes').querySelectorAll('button').forEach(b=>b.onclick=()=>{ST.mode=b.dataset.m;$('modes').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));applyMix();});
  $('vols').innerHTML=[['piano','피아노'],['choir','합창'],['rev','울림(성당 잔향)']].map(([k,n])=>`<label class="sl">${n}<input type="range" min="0" max="1" step="0.05" value="${ST.vols[k]}" data-v="${k}"></label>`).join('');
  $('vols').querySelectorAll('input').forEach(i=>i.oninput=()=>{ST.vols[i.dataset.v]=+i.value;store('ch_vols',ST.vols);applyMix();});
  $('listen').onclick=()=>play(false);$('sing').onclick=()=>play(true);$('stop').onclick=stopAll;
  $('retryBad').onclick=()=>{if(!ST.badPh||!ST.badPh.length)return;$('phrase').value=String(ST.badPh[0]);ST.last=null;toast(`${ST.badPh[0]+1}구절부터 다시 — "내 파트 크게"로`);ST.mode='big';$('modes').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.m==='big'));play(true);};
  $('ytGo').onclick=()=>{const u=$('ytUrl').value.trim(),m=u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);if(!m)return toast('유튜브 링크를 확인해 주세요');store('ch_yt',u);
    $('ytBox').hidden=false;$('ytBox').innerHTML=`<iframe src="https://www.youtube-nocookie.com/embed/${m[1]}" title="원곡" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe>`;};
  $('ytUrl').value=load('ch_yt','');
  $('capRead').onclick=readCaps;
  $('txtAdd').onclick=()=>{const t=$('txt').value.trim();if(!/\[[SATB]\]/i.test(t))return toast('[S] [A] [T] [B] 로 파트를 나눠 적어 주세요');addSong({title:$('txtTitle').value.trim()||'내 곡',bpm:+$('txtBpm').value||72,meter:4,txt:t});};
  $('delSong').onclick=()=>{if(!ST.cur.id.startsWith('u'))return;if(!confirm(`"${ST.cur.title}"을(를) 지울까요?`))return;store('ch_songs',load('ch_songs',[]).filter(s=>s.id!==ST.cur.id));loadSongs();fillSongs('dox');};
  window.addEventListener('resize',()=>draw(ST.run?ST.ctx.currentTime-ST.run.T0:-1));
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&ST.run){stopAll();toast('화면을 떠나서 멈췄어요');}});
  loadSongs();fillSongs();tv();}
initUI();
window.CH_stopAll=stopAll;   // 소리 지킴이(js/soundguard.js)가 화면·탭이 바뀔 때 불러 반주 예약을 끊음
