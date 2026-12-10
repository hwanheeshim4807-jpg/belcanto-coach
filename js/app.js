/* 벨칸토 코치 — 앱 상태, 화면 이동, 마이크·녹음, 스튜디오 화면, 피드백, 기록, 보정 */
"use strict";
/* =========================================================
   상태 · 공용 도구
   ========================================================= */
const S={ctx:null,master:null,stream:null,analyser:null,buf:null,A:null,timer:null,recording:false,frames:[],live:[],
  mr:null,chunks:[],takeUrl:null,last:null,lastDiag:null,lastOpt:null,gotVoice:false,silentSince:null,recStart:0,playing:0};
const $=id=>document.getElementById(id);
const load=(k,d=null)=>{try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const fmtDb=v=>(v>0?'+':'')+v.toFixed(1);
const ICON=n=>`<svg class="i"><use href="#i-${n}"/></svg>`;
function toast(msg,type='info',ms=3200){const t=document.createElement('div');t.className='toast '+type;
  t.innerHTML=ICON(type==='good'?'check':type==='bad'?'alert':'spark')+'<span></span>';t.querySelector('span').textContent=msg;
  $('toasts').appendChild(t);setTimeout(()=>{t.style.transition='opacity .3s';t.style.opacity='0';setTimeout(()=>t.remove(),300);},ms);}
window.alert=m=>toast(String(m),'info',4200); // 예전 코드의 alert도 토스트로

function ensureCtx(){
  if(!S.ctx){S.ctx=new (window.AudioContext||window.webkitAudioContext)();
    const comp=S.ctx.createDynamicsCompressor();comp.threshold.value=-10;comp.connect(S.ctx.destination);S.master=comp;
    // 예시 목소리용 작은 공연장 잔향
    const c=S.ctx,len=Math.floor(c.sampleRate*1.8),ir=c.createBuffer(2,len,c.sampleRate);
    for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++){const t=i/c.sampleRate;d[i]=(Math.random()*2-1)*Math.exp(-t/0.45)*(t<0.012?t/0.012:1);}}
    const conv=c.createConvolver();conv.buffer=ir;const wet=c.createGain();wet.gain.value=0.22;const bus=c.createGain();
    bus.connect(comp);bus.connect(conv);conv.connect(wet);wet.connect(comp);S.voiceBus=bus;}
  if(S.ctx.state!=='running')S.ctx.resume().catch(()=>{});return S.ctx;
}
async function ctxReady(){const c=ensureCtx();if(c.state!=='running'){try{await c.resume();}catch(e){}}return c;}
// 오디오 시각 → performance.now() 초. getOutputTimestamp는 출력 지연까지 반영된 실제 소리 나는 시각을 줌
function ctxOffset(c){const ts=c.getOutputTimestamp?c.getOutputTimestamp():null;if(ts&&ts.performanceTime>0&&ts.contextTime>0)return ts.performanceTime/1000-ts.contextTime;
  return performance.now()/1000-c.currentTime+(c.outputLatency||0)+(c.baseLatency||0);}
// 1: 한 번에 하나의 연습만 (마이크 프레임 통로 S.sink를 공유하므로)
function runLock(name){if(S.busy&&S.busy!==name){toast(`지금 ‘${S.busy}’ 중이에요. 먼저 멈춰 주세요.`,'warn');return false;}S.busy=name;return true;}
function runFree(name){if(S.busy===name)S.busy=null;}
function curOpt(){return {voice:$('voice').value,vowel:$('vowel').value,midi:+$('note').value,hold:+$('hold').value}}
function play(kind,midi){const c=ensureCtx(),o=curOpt();S.playing=buildTone(c,{midi:midi??o.midi,vowel:o.vowel,voice:o.voice,kind,dur:Math.min(o.hold,4)},c.currentTime+0.05,S.master);}
/* 음 이름은 어디서나 한글과 함께: noteKo(60) → "도 C4", 자리가 좁은 곳은 noteK(60) → "도" */
const NOTE_KO=['도','도#','레','레#','미','파','파#','솔','솔#','라','라#','시'];
function noteK(m){m=Math.round(m);return NOTE_KO[((m%12)+12)%12];}
function noteKo(m){return noteK(m)+' '+noteName(m);}
const noteHTML=m=>`${noteK(m)}<sub>${noteName(m)}</sub>`;

/* =========================================================
   화면 이동
   ========================================================= */
const VIEWS={stage:['발성 연습','연습을 고르고, 예시를 듣고, 따라 부르세요. 몸 속 그림이 같이 움직여요.'],home:['연습 고르기','하고 싶은 것을 하나 누르면 그 연습이 바로 열려요.'],studio:['한 음 자세히','한 음을 길게 부르면 소리와 몸을 자세히 재요.'],breath:['호흡','숨을 낮고 넓게 들이쉬고, 끝까지 고르게 내쉬어요.'],
  routine:['단계별 레슨','쉬운 것부터 차례로. 예시를 듣고 따라 부르면 음마다 듣고 고쳐 줘요.'],song:['노래','악보를 따라 부르면 음마다 맞았는지 알려 줘요.'],masters:['거장의 소리','옛 거장들의 실제 녹음을 듣고, 무엇이 달랐는지 봐요.'],
  lib:['좋아하는 성악가','좋아하는 성악가의 소리를 재고 내 소리와 견줘요.'],coach:['Claude 선생님','측정 결과를 보고 선생님처럼 설명해 줍니다.'],
  mirror:['내 노래 고치기','아는 노래를 30초쯤 부르면, 틀린 곳과 잘한 곳을 내 목소리로 다시 들려줘요.'],
  setup:['음역 · 마이크','내 목소리 높이(음역)를 재고, 마이크를 맞춰요.'],guide:['좋은 소리 듣기','좋은 소리와 고칠 소리를 귀로 구별해 봐요.'],learn:['성악 이야기','성악의 역사와 낱말, 우리가 바라는 소리를 쉽게 풀었어요.'],hist:['내 기록','연습이 쌓일수록 얼마나 늘었는지 보여 줘요.'],notes:['소리 노트','내가 지킬 규칙과 "이 소리가 맞다" 싶은 내 녹음을 모아 둬요.']};
// 기능을 목적별 다섯 묶음으로: 홈(무엇을 할지) · 연습(실력 기르기) · 진단(내 소리 재기) · 배우기(귀와 이해) · 기록(변화)
// 5·60대도 헷갈리지 않게 4칸만: 내 몸(바로 재기) · 연습(따라 하기) · 배우기(듣고 이해) · 기록(변화와 설정). hide는 메뉴에 안 보이지만 코스 등에서 들어가는 화면
const GROUPS={
  stage:{name:'발성',views:['stage','studio','routine'],hide:['studio','routine'],labels:{stage:'발성 연습',studio:'한 음 자세히',routine:'단계별 레슨'}},
  practice:{name:'연습',views:['home','breath','song','mirror'],labels:{home:'연습 고르기',breath:'호흡',song:'노래',mirror:'내 노래 고치기'}},
  tools:{name:'배우기',views:['guide','learn','masters'],labels:{guide:'좋은 소리 듣기',learn:'성악 이야기',masters:'거장의 소리'}},
  hist:{name:'기록',views:['hist','notes','setup'],labels:{hist:'내 기록',notes:'소리 노트',setup:'음역 · 마이크'}}};
const groupOf=v=>Object.keys(GROUPS).find(g=>GROUPS[g].views.includes(v));
const lastInGroup=load('bc_gview',{});
function go(v){if(v==='lib')v='masters';if(!VIEWS[v])return;const g=groupOf(v);
  if(window.SoundGuard&&document.querySelector('.app').dataset.v!==v)SoundGuard.stopAll('view'); // 화면을 옮기면 나던 소리는 멈춤
  if(v!=='studio'&&window.BodyCam&&BodyCam.on){BodyCam.stop();toast('한 음 자세히 화면을 떠나서 카메라를 껐어요','info',2500);}
  document.querySelectorAll('.view').forEach(x=>x.classList.toggle('on',x.dataset.view===v));
  document.querySelectorAll('.nav-b[data-g]').forEach(b=>b.classList.toggle('on',b.dataset.g===g));
  document.querySelector('.app').dataset.v=v;
  const G=GROUPS[g],sn=$('subnav');
  const shown=G.views.filter(x=>!(G.hide||[]).includes(x));
  if(shown.length>1&&!(G.hide||[]).includes(v)){sn.hidden=false;sn.innerHTML=shown.map(x=>`<button class="sub-b${x===v?' on':''}" data-v="${x}"${(window.NEW_MARK||{})[x]?` data-new="${NEW_MARK[x]}"`:''}>${G.labels[x]}</button>`).join('');
    sn.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>go(b.dataset.v));}else{sn.hidden=true;sn.innerHTML='';}
  lastInGroup[g]=v;store('bc_gview',lastInGroup);
  $('viewTitle').textContent=VIEWS[v][0];$('viewSub').textContent=VIEWS[v][1];
  if(v==='hist'){renderHist();window.renderDaily&&renderDaily();}if(v==='routine')fillRoutineNotes(false);if(v==='song'&&window.sgRefresh)requestAnimationFrame(sgRefresh);
  if(v==='stage'&&window.stageNext)stageNext();  if(v==='home'&&window.renderHome)renderHome();if(v==='mirror'&&window.mrFill){mrFill();mrRefresh();}
  store('bc_view',v);const el=document.querySelector(`.view[data-view="${v}"]`);if(el)el.scrollTop=0;window.scrollTo({top:0});}
// 예전 이름으로 부르는 곳(tools·xray·masters)을 위한 연결
function showTab(t){if(t==='xray'){go('studio');const c=$('xrCard');c.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});c.classList.add('find','flash');setTimeout(()=>c.classList.remove('find','flash'),1300);return;}
  go(t==='file'?'setup':t==='lesson'?'studio':t);}
// 큰 메뉴를 누르면 늘 그 칸의 첫 화면으로(어디로 갈지 헷갈리지 않게)
document.querySelectorAll('.nav-b[data-g]').forEach(b=>b.onclick=()=>go(GROUPS[b.dataset.g].views[0]));
function toggleTheme(){const r=document.documentElement,t=r.dataset.theme==='light'?'dark':'light';r.dataset.theme=t;
  try{localStorage.setItem('bc_theme',t)}catch(e){}document.querySelector('meta[name=theme-color]').content=t==='light'?'#F3F1EC':'#090B0E';}
$('themeBtn').onclick=toggleTheme;$('themeBtn2').onclick=toggleTheme;

/* =========================================================
   설정 (성부·음)
   ========================================================= */
function fillVoices(){const v=$('voice');for(const k in VOICES){const o=document.createElement('option');o.value=k;o.textContent=VOICES[k].name;v.appendChild(o);}v.value='tenor';
  const sv=load('bc_voice');if(sv&&VOICES[sv])v.value=sv;fillNotes();}
function fillNotes(){const V=VOICES[$('voice').value],n=$('note');n.innerHTML='';
  for(let m=V.lo;m<=V.hi;m++){const o=document.createElement('option');o.value=m;o.textContent=noteKo(m);n.appendChild(o);}n.value=V.def;updateGaugeTarget();}
$('voice').onchange=()=>{fillNotes();store('bc_voice',$('voice').value);};
$('note').onchange=updateGaugeTarget;

/* =========================================================
   스튜디오: 음정 게이지 · 품질 미터 · 스펙트럼
   ========================================================= */
const GA={cx:120,cy:118,r:98};
function gaugePt(c,r=GA.r){const a=Math.PI*(1-(c+50)/100);return[GA.cx+r*Math.cos(a),GA.cy-r*Math.sin(a)];}
function buildGauge(){let t='';for(let c=-50;c<=50;c+=10){const [x1,y1]=gaugePt(c,GA.r-14),[x2,y2]=gaugePt(c,GA.r-(c%50===0?24:19));t+=`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;}
  $('gTicks').innerHTML=t;const [a1,b1]=gaugePt(-15),[a2,b2]=gaugePt(15);$('gZone').setAttribute('d',`M${a1.toFixed(1)} ${b1.toFixed(1)} A${GA.r} ${GA.r} 0 0 1 ${a2.toFixed(1)} ${b2.toFixed(1)}`);}
function updateGaugeTarget(){const t=$('gTarget');if(t)t.textContent='· 목표 '+noteKo(+$('note').value);}
function setGauge(c){const n=$('needle'),g=$('gCents');if(c==null||!isFinite(c)){n.style.transform='rotate(0deg)';n.style.opacity='.35';g.hidden=true;return;}
  const cc=Math.max(-50,Math.min(50,c));n.style.opacity='1';n.style.transform=`rotate(${cc*0.9}deg)`;
  g.hidden=false;g.textContent=Math.abs(c)<=15?'잘 맞아요':Math.abs(c)<=35?(c>0?'조금 높아요':'조금 낮아요'):(c>0?'많이 높아요':'많이 낮아요');g.className='cents '+(Math.abs(c)<=15?'good':Math.abs(c)<=35?'warn':'bad');}
const METERS=[
  {id:'ring',label:'멀리 가는 울림',min:-40,max:0,good:[-15,0],l:'먹먹함',r:'밝은 울림',fmt:v=>v.toFixed(1)},
  {id:'h1h2',label:'눌림·바람 균형',min:-10,max:20,good:[-2,9],l:'눌림',r:'바람 섞임',fmt:v=>v.toFixed(1)},
  {id:'hnr',label:'소리 맑기',min:0,max:35,good:[12,35],l:'거칢',r:'맑음',fmt:v=>v.toFixed(1)}
];
function buildMeters(){$('meters').innerHTML=METERS.map(m=>{const z0=(m.good[0]-m.min)/(m.max-m.min)*100,z1=(m.good[1]-m.min)/(m.max-m.min)*100;
  return `<div class="meter"><div class="lab"><span>${m.label}</span><b id="mv-${m.id}">–</b></div><div class="bar"><div class="zone" style="left:${z0}%;width:${z1-z0}%"></div><div class="dot" id="md-${m.id}" style="left:50%;opacity:.3"></div></div><div class="ends"><span>${m.l}</span><span>${m.r}</span></div></div>`}).join('');buildGauge();}
function setMeter(id,v){const m=METERS.find(x=>x.id===id);if(!m)return;const d=$('md-'+id);if(v==null||!isFinite(v)){$('mv-'+id).textContent='–';d.style.opacity='.3';return;}
  $('mv-'+id).textContent=m.fmt(v);d.style.opacity='1';const p=Math.max(0,Math.min(100,(v-m.min)/(m.max-m.min)*100));d.style.left=`calc(${p}% - 2px)`;
  $('mv-'+id).style.color=v>=m.good[0]&&v<=m.good[1]?'var(--green)':'var(--text)';}
const STOPS=[[7,9,11],[38,16,74],[118,32,108],[196,64,82],[244,131,52],[252,217,120],[255,250,220]];
function cmap(v){v=Math.max(0,Math.min(1,v))*(STOPS.length-1);const i=Math.floor(v),f=v-i,a=STOPS[i],b=STOPS[Math.min(i+1,STOPS.length-1)];return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f,a[2]+(b[2]-a[2])*f]}
let specImg=null;
function drawSpec(A){const cv=$('spec'),g=cv.getContext('2d'),W=cv.width,H=cv.height;
  g.drawImage(cv,-2,0);if(!specImg)specImg=g.createImageData(2,H);const d=specImg.data;
  for(let y=0;y<H;y++){const fr=(1-y/H)*5000,k=Math.round(fr/A.binHz);const v=A.mag[k]??-140;const [r,gg,b]=cmap((v+95)/75);
    for(let x=0;x<2;x++){const o=(y*2+x)*4;d[o]=r;d[o+1]=gg;d[o+2]=b;d[o+3]=255;}}
  g.putImageData(specImg,W-2,0);
  g.fillStyle='rgba(255,255,255,.4)';[2000,4000].forEach(f=>{const y=Math.round(H*(1-f/5000));g.fillRect(W-2,y,1,1);});}
function initSpec(){const cv=$('spec'),g=cv.getContext('2d');g.fillStyle='#07090B';g.fillRect(0,0,cv.width,cv.height);
  g.fillStyle='rgba(255,255,255,.45)';g.font='600 12px Pretendard Variable, sans-serif';[1000,2000,3000,4000].forEach(f=>g.fillText(f/1000+'k',6,cv.height*(1-f/5000)-3));}
function drawTrace(){const cv=$('trace'),g=cv.getContext('2d'),W=cv.width,H=cv.height;g.fillStyle='#07090B';g.fillRect(0,0,W,H);
  const y=c=>H/2-c/200*(H/2);g.fillStyle='rgba(61,213,152,.14)';g.fillRect(0,y(15),W,y(-15)-y(15));
  g.strokeStyle='rgba(255,255,255,.12)';g.beginPath();g.moveTo(0,H/2);g.lineTo(W,H/2);g.stroke();
  const now=performance.now()/1000,ref=midiToHz(+$('note').value);g.strokeStyle='#E4B45E';g.lineWidth=2.5;g.lineJoin='round';g.beginPath();let pen=false;
  for(const f of S.live){const x=W-(now-f.t)/6*W;if(x<0)continue;if(!f.voiced){pen=false;continue;}
    const c=Math.max(-200,Math.min(200,1200*Math.log2(f.f0/ref)));if(!pen){g.moveTo(x,y(c));pen=true;}else g.lineTo(x,y(c));}
  g.stroke();g.lineWidth=1;}

/* =========================================================
   마이크 & 녹음
   ========================================================= */
function setMicUI(on){$('micBtn').classList.toggle('on',on);$('micLabel').textContent=on?'마이크 켜짐':'마이크 켜기';$('recBtn').disabled=!on;
  $('recTitle').textContent=on?'녹음할 수 있어요':'녹음 준비';$('recHint').textContent=on?'단추를 누르고 목표 음을 길게 부르세요':'위에서 마이크를 켜 주세요';}
async function startMic(){if(S.stream)return true;if(S.micStarting)return S.micStarting;S.micStarting=startMic2().finally(()=>{S.micStarting=null;});return S.micStarting;}
async function startMic2(){let st=null;
  try{const c=ensureCtx();if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)throw Object.assign(new Error('nomedia'),{name:'NoMedia'});
    st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}});S.stream=st;
    const src=c.createMediaStreamSource(S.stream);S.A=new Analyzer(c.sampleRate);S.A.adaptive=true;
    if(CAL.noiseDb!=null)S.A.floor=Math.max(-58,CAL.noiseDb+8);
    S.analyser=c.createAnalyser();S.analyser.fftSize=S.A.N;S.analyser.smoothingTimeConstant=0;src.connect(S.analyser);
    S.buf=new Float32Array(S.A.N);let lat=0.01;try{const st=S.stream.getAudioTracks()[0].getSettings();if(st.latency)lat=st.latency;}catch(e){}
    S.tOff=(S.A.N/4)/c.sampleRate+lat;S.timer=setInterval(tick,20);setMicUI(true);return true;
  }catch(e){if(st)st.getTracks().forEach(t=>t.stop());S.stream=null;clearInterval(S.timer);setMicUI(false);toast(micErrText(e),'bad',7000);return false;}
}
const IS_IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function micErrText(e){const n=e&&e.name;
  if(n==='NoMedia'||!window.isSecureContext)return '이 화면에서는 마이크를 쓸 수 없어요. https:// 로 시작하는 앱 주소로 열어 주세요.';
  if(n==='NotFoundError'||n==='OverconstrainedError')return '마이크를 찾지 못했어요. 이어폰·마이크 연결을 확인해 주세요.';
  if(n==='NotReadableError'||n==='AbortError')return '다른 앱(통화·녹음·화상회의)이 마이크를 쓰고 있어요. 그 앱을 닫고 다시 눌러 주세요.';
  if(IS_IOS)return '마이크가 막혀 있어요. 아이폰 설정에서 사파리(또는 쓰는 인터넷 앱)를 찾아 마이크를 "허용"으로 바꿔 주세요. 주소창의 "가가"를 눌러 웹사이트 설정에서도 마이크를 허용해 주세요.';
  return '마이크가 막혀 있어요. 주소창 왼쪽 자물쇠(또는 설정) 그림을 눌러 마이크를 "허용"으로 바꾸고 다시 눌러 주세요.';}
/* 다른 앱으로 가거나 화면이 꺼지면 마이크를 끔: 멈춘 소리가 채점되거나 배터리가 닳지 않게 */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&S.stream){S.micPaused=true;stopMic();}
  else if(!document.hidden&&S.micPaused){S.micPaused=false;toast(window.F3hid&&F3hid()?'화면을 벗어나서 연습을 멈췄어요. 다시 시작해 주세요.':'화면을 벗어나서 마이크를 껐어요. 다시 하려면 마이크를 켜 주세요.','info',4500);}});
async function ensureMic(){return S.stream?true:await startMic();}
$('micBtn').onclick=()=>{if(S.stream)stopMic();else startMic();};
function stopMic(){S.abort=true;if(S.sinkEnd)S.sinkEnd();if(typeof LZ!=='undefined')LZ.running=false;if(typeof SG!=='undefined')SG.running=false;if(typeof R!=='undefined')R.running=false;if(typeof TR!=='undefined')TR.running=false;
  clearInterval(S.timer);S.stream.getTracks().forEach(t=>t.stop());S.stream=null;setMicUI(false);$('recBtn').style.setProperty('--lvl',0);if(S.recording)stopTake();}
let lvlS=0;
function tick(){
  S.analyser.getFloatTimeDomainData(S.buf);const f=S.A.frame(S.buf);const now=performance.now()/1000;f.t=now-(S.tOff||0);
  drawSpec(S.A);S.live.push(f);while(S.live.length&&now-S.live[0].t>6.5)S.live.shift();drawTrace();
  lvlS=lvlS*0.7+Math.max(0,Math.min(1,(f.db+60)/50))*0.3;$('recBtn').style.setProperty('--lvl',lvlS.toFixed(3));
  const recent=S.live.slice(-6).filter(x=>x.voiced);
  if(f.voiced){const m=hzToMidi(f.f0);$('liveNote').innerHTML=noteHTML(m);$('liveHz').textContent=`1초에 ${f.f0.toFixed(0)}번 떨리는 소리`;}
  else if(!recent.length){$('liveNote').textContent='—';}
  const avg=k=>{const v=recent.map(x=>x[k]).filter(v=>v!=null);return v.length?mean(v):null};
  setGauge(recent.length?mean(recent.map(x=>1200*Math.log2(x.f0/midiToHz(+$('note').value)))):null);
  const o0=curOpt(),cm=CAL.mic||{ring:0,h1h2:0};
  const rgv=avg('ring'),hv=recent.map(x=>x.h1h2==null?null:h1h2Corr(x.h1h2-cm.h1h2,x.f0,o0.voice,o0.vowel)).filter(v=>v!=null);
  setMeter('ring',rgv==null?null:rgv-cm.ring);setMeter('h1h2',hv.length?mean(hv):null);setMeter('hnr',avg('hnr'));
  const win=S.live.slice(-110);if(win.length>60&&win.every(x=>x.voiced)){const base=median(win.map(x=>x.f0));const vb=vibrato(win.map(x=>1200*Math.log2(x.f0/base)),0.02);
    if(vb)$('liveVib').innerHTML=vb.ext<15?'없음<small>떨림 없는 곧은 소리</small>':`${vb.rate?'1초에 '+vb.rate.toFixed(1)+'번':'–'}<small>${vb.ext<30?'폭이 좁아요':vb.ext<=110?'폭이 알맞아요':'폭이 넓어요'}</small>`;}
  if(S.recording){S.frames.push({...f});
    if(f.voiced){S.gotVoice=true;S.silentSince=null;}else if(S.gotVoice){if(S.silentSince==null)S.silentSince=now;else if(now-S.silentSince>1.0)stopTake();}
    if(now-S.recStart>25)stopTake();
    $('recHint').textContent=`${(now-S.recStart).toFixed(1)}초 · 다 부르면 1초 뒤 자동으로 멈춰요`;}
  if(S.sink)S.sink(f,now);
}
$('recBtn').onclick=()=>{if(S.recording)stopTake();else startTake();};
function startTake(){if(S.busy){toast(`지금 ‘${S.busy}’ 중이에요. 먼저 멈춰 주세요.`,'warn');return;}S.frames=[];S.gotVoice=false;S.silentSince=null;S.recording=true;S.recStart=performance.now()/1000;
  $('recBtn').classList.add('live');$('recBtn').setAttribute('aria-label','녹음 멈추기');$('recTitle').textContent='녹음 중';
  if(window.BodyCam&&BodyCam.on)BodyCam.beginTake();
  try{S.chunks=[];S.mr=new MediaRecorder(S.stream);S.mr.ondataavailable=e=>S.chunks.push(e.data);S.mr.onstop=()=>{if(S.takeUrl)URL.revokeObjectURL(S.takeUrl);S.takeUrl=URL.createObjectURL(new Blob(S.chunks,{type:S.mr.mimeType}));};S.mr.start();}catch(e){S.mr=null;}}
function stopTake(){if(!S.recording)return;S.recording=false;$('recBtn').classList.remove('live');$('recBtn').setAttribute('aria-label','녹음 시작');
  $('recTitle').textContent='다 살펴봤어요';$('recHint').textContent='다시 녹음하려면 단추를 누르세요';
  if(S.mr&&S.mr.state!=='inactive')S.mr.stop();
  const ts=S.frames.map(f=>f.t),dts=[];for(let i=1;i<ts.length;i++)dts.push(ts[i]-ts[i-1]);
  const hop=dts.length?Math.max(0.01,Math.min(0.05,median(dts))):0.02;
  const o=curOpt();const opt={mode:'take',targetMidi:o.midi,voice:o.voice,vowel:o.vowel,hold:o.hold,hop,cal:true};
  try{S.lastSpec=$('spec').toDataURL('image/png');}catch(e){}
  let s=summarize(S.frames,opt);
  /* 목표 길이의 40%(적어도 1초)도 안 되는 소리는 점수를 매기지 않는다 — 0.4초만 내도 높은 점수가 나오던 것 */
  if(s.ok&&s.dur<Math.max(1,o.hold*0.4))s={ok:false,reason:`소리가 너무 짧았어요. ${o.hold}초 동안 길게 내 주세요.`};
  if(s.ok&&window.BodyCam&&BodyCam.on){const v=S.frames.filter(f=>f.voiced);s.cam=BodyCam.endTake(S.recStart,v.length?v[0].t:null,v.length?v[v.length-1].t:null);}
  showFeedback(s,opt);markFresh();}

/* =========================================================
   카메라 측정 → 진단에 더하기
   ========================================================= */
function camFindings(cam,opt){const F=[];if(!cam||!cam.ok)return F;const open='aou'.includes(opt.vowel);
  if(cam.inhaleRise!=null){if(cam.inhaleRise>=1.5)F.push({key:'camChest',cat:'자세·호흡',level:cam.inhaleRise>=2.5?'bad':'warn',title:'숨을 들이쉴 때 어깨가 올라가요',ev:`숨을 들이쉴 때 어깨가 ${cam.inhaleRise.toFixed(1)}센티미터 올라갔어요 (카메라로 봤어요)`,
      why:'어깨와 빗장뼈가 올라가면 숨이 가슴 위쪽으로만 들어가고 있다는 뜻이에요. 횡격막이 덜 내려가서 노래할 때 버틸 숨이 모자라요.',fix:EX.breath,demo:'collapse'});
    else F.push({key:'camLow',cat:'자세·호흡',level:'good',title:'어깨를 쓰지 않고 숨을 쉬어요',ev:`숨을 들이쉴 때 어깨가 ${cam.inhaleRise.toFixed(1)}센티미터만 움직였어요`,why:'어깨가 거의 움직이지 않았어요. 숨이 몸 아래쪽으로 잘 들어가고 있어요.'});}
  if(cam.singRise!=null&&cam.singRise>=1.5)F.push({key:'camShoulderSing',cat:'자세·호흡',level:'warn',title:'노래하는 동안 어깨가 올라가 굳어요',ev:`노래하는 동안 어깨가 ${cam.singRise.toFixed(1)}센티미터쯤 올라가 있었어요`,why:'소리를 내는 동안 어깨가 들리면 목 둘레 근육에도 같이 힘이 들어가요. 숨을 위에서 누르지 말고 옆구리로 버티세요.',fix:EX.sovt});
  if(cam.chinUp!=null){if(cam.chinUp>=6)F.push({key:'camChin',cat:'자세·목',level:cam.chinUp>=10?'bad':'warn',title:'노래할 때 턱이 들려요',ev:`처음 자세보다 턱이 ${cam.chinUp.toFixed(0)}% 들렸어요`,
      why:'턱을 들고 목을 내밀면 후두가 따라 올라가서 소리가 얇아지고 목에 힘이 들어가요. 높은 음일수록 턱을 살짝 당겨 목 뒤를 길게 두세요.',fix:EX.larynx,demo:'pressed'});}
  if(cam.jaw!=null&&open){if(cam.jaw<0.12)F.push({key:'camJaw',cat:'입 모양',level:'warn',title:'입이 덜 열려요',ev:`"${VOWEL_KO[opt.vowel]}" 모음에서 턱이 ${(cam.jaw*100).toFixed(0)}%만 열렸어요`,
      why:'입이 작으면 소리가 입 안에 갇혀 울림이 줄고 턱에 힘이 들어가요. 손가락 두 개가 세로로 들어갈 만큼 턱을 아래로 떨어뜨리세요.',fix:EX.ring});
    else F.push({key:'camJawOk',cat:'입 모양',level:'good',title:'입을 알맞게 열어요',ev:`턱이 ${(cam.jaw*100).toFixed(0)}% 열렸어요`,why:'모음에 맞게 턱이 편하게 떨어져 있어요.'});}
  if(cam.spread!=null&&open&&cam.spread>0.35&&cam.spread>cam.round+0.15)F.push({key:'camSpread',cat:'입 모양',level:'warn',title:'입꼬리를 옆으로 당겨요',ev:`입꼬리를 ${(cam.spread*100).toFixed(0)}%쯤 옆으로 당겼어요`,why:'입을 옆으로 벌리면 소리가 납작하고 날카로워져요. 세로로 열고 입술은 살짝 앞으로 둥글게 하세요.',fix:EX.larynx});
  return F;}
function mergeCam(d,s,opt){const C=camFindings(s.cam,opt);if(!C.length)return d;const F=d.F.concat(C);
  const bad=F.filter(f=>f.level==='bad').length,warn=F.filter(f=>f.level==='warn').length;return{...d,F,score:Math.max(5,Math.min(100,100-bad*14-warn*5)),cam:s.cam};}

/* =========================================================
   피드백
   ========================================================= */
const LV={bad:0,warn:1,good:2},LVK={good:'좋음',warn:'주의',bad:'고칠 것'};
function fixHTML(t){return t?t.replace(/【([^】]+)】/g,'<b>$1</b><br>').replace(/\n/g,'<br><br>'):'';}
function findingsHTML(F){return F.map((f,i)=>`<div class="find ${f.level}" id="fd-${i}"><div class="t"><span class="tag ${f.level}">${LVK[f.level]}</span>${f.title}</div>
  <div class="ev">${f.cat} · ${f.ev}</div><div class="why">${f.why}</div>${f.fix?`<details><summary>연습 방법</summary><div class="fix">${fixHTML(f.fix)}</div></details>`:''}</div>`).join('');}
function metricsRows(s){const cT=c=>(c>0?'+':'')+c.toFixed(0)+'센트',sec=ms=>(ms/1000).toFixed(2)+'초';const r=[['길이',s.dur!=null?s.dur.toFixed(1)+'초':'–'],['내가 낸 음',s.f0?noteKo(s.midi):'–'],['목표 음에서 벗어난 정도',s.cents!=null?cT(s.cents):'–'],
  ['떨림',s.vibExt!=null?(s.vibRate?'1초에 '+s.vibRate.toFixed(1)+'번 · ':'')+'폭 ±'+s.vibExt.toFixed(0)+'센트':'–'],['떨림이 고른 정도',s.vibCV!=null?'들쭉날쭉 '+(s.vibCV*100).toFixed(0)+'%':'–'],
  ['눌림·바람 균형',f1(s.h1h2)],['소리 맑기',f1(s.hnr)],['소리 또렷함',s.cpp!=null?s.cpp.toFixed(2):'–'],['멀리 가는 울림',f1(s.ring)],['모음 울림 자리 두 곳',s.F1?`${s.F1.toFixed(0)} / ${s.F2.toFixed(0)}`:'–'],
  ['소리 크기가 바뀐 정도 (1초마다)',s.slope!=null?s.slope.toFixed(2):'–'],['끝에서 음이 바뀐 정도',s.endDrift!=null?cT(s.endDrift):'–'],
  ['소리가 자리 잡는 데 걸린 시간 / 소리보다 먼저 샌 숨',s.onsetPre!=null?`${s.onsetRise!=null?sec(s.onsetRise):'–'} / ${sec(s.onsetPre)}`:'–']];
  if(s.cam&&s.cam.ok)r.push(['카메라: 숨 들이쉴 때 어깨 / 노래할 때 어깨',`${f1(s.cam.inhaleRise)} / ${f1(s.cam.singRise)}센티미터`],['카메라: 턱 들림 / 입 열림',`${s.cam.chinUp!=null?s.cam.chinUp.toFixed(0)+'%':'–'} / ${s.cam.jaw!=null?(s.cam.jaw*100).toFixed(0)+'%':'–'}`]);
  return '<tr><th>무엇</th><th>값</th></tr>'+r.map(x=>`<tr><td>${x[0]}</td><td>${x[1]}</td></tr>`).join('')+'<tr><td colspan=2 class="hint">센트는 반음을 100칸으로 나눈 눈금이에요.</td></tr>';}
const PRIO=['camChest','support','throat','pressed','breathy','camChin','onsetH','onsetB','wobble','bleat','ring','camShoulderSing','larynx','camJaw','camSpread','dark','pitch','straight','vibirr','noisy','vib'];
function scoreLabel(n){return n>=85?'아주 좋아요':n>=70?'좋아요, 조금만 다듬어요':n>=50?'고칠 곳이 보여요':'차근차근 연습해요';}
/* 가장 먼저 고칠 것 하나: 결과 화면·기록 표·레슨 표시가 모두 이 기준을 씀(급한 등급 먼저, 같은 등급이면 PRIO 순서) */
function topFinding(F){return [...F].sort((a,b)=>LV[a.level]-LV[b.level]||PRIO.indexOf(a.key)-PRIO.indexOf(b.key)).find(f=>f.level!=='good');}
function showFeedback(s,opt){
  $('fbEmpty').hidden=true;$('fbCard').hidden=false;
  if(!s.ok){$('score').textContent='–';$('ringVal').style.strokeDashoffset=263.9;$('scoreLabel').textContent='다시 불러 주세요';$('scoreSub').textContent=s.reason||'';
    $('coachText').textContent=s.reason;['topFix','cats','findings','metrics','refBox'].forEach(i=>$(i).innerHTML='');return;}
  const d=mergeCam(diagnose(s,opt),s,opt);S.last=s;S.lastDiag=d;S.lastOpt=opt;
  if(window.markLesson&&opt.mode!=='file')setTimeout(()=>markLesson('take',{vowel:opt.vowel,midi:opt.targetMidi,hold:opt.hold,dur:s.dur,score:d.score,top:(topFinding(d.F)||{}).key}),0);
  $('score').textContent=d.score;const col=d.score>=85?'var(--green)':d.score>=60?'var(--gold)':'var(--rose)';
  const rv=$('ringVal');rv.style.stroke=col;rv.style.strokeDashoffset=263.9;requestAnimationFrame(()=>requestAnimationFrame(()=>rv.style.strokeDashoffset=263.9*(1-d.score/100)));
  $('scoreLabel').textContent=scoreLabel(d.score);
  $('scoreSub').textContent=`${VOICES[opt.voice].name} · ${VOWEL_KO[opt.vowel]} · ${noteKo(opt.targetMidi)} · ${s.dur.toFixed(1)}초${s.cam&&s.cam.ok?' · 카메라도 봤어요':''}`;
  $('coachText').textContent=coachSentence(s,d,opt);
  if(typeof lvZone==='function'&&!VOICES[opt.voice].female&&opt.targetMidi!=null){const z=lvZone();if(opt.targetMidi>=z.p1&&typeof AGG!=='undefined'&&AGG[opt.vowel])
    $('coachText').textContent+=` 지금 부른 ${noteKo(opt.targetMidi)} 음은 ${opt.targetMidi<=z.p2?'소리가 바뀌는 구간':'소리가 바뀌는 구간보다 높은 곳'}에 있어요. 크게 밀지 말고 모음을 ${AGG[opt.vowel]} 좁혀 덮으세요.`;}
  const sorted=[...d.F].sort((a,b)=>LV[a.level]-LV[b.level]||PRIO.indexOf(a.key)-PRIO.indexOf(b.key));
  const top=topFinding(d.F);
  const fixC=top&&window.courseForFinding?courseForFinding(top.key):null;
  $('topFix').innerHTML=top?`<div class="top-fix"><div class="eyebrow">가장 먼저 고칠 것</div><h4>${top.title}</h4><p>${top.why}</p>${top.fix?`<div class="fix">${fixHTML(top.fix)}</div>`:''}${fixC?`<button class="btn sm primary" style="margin-top:10px" onclick="crsStart('${fixC.id}')">이걸 고치는 묶음 연습: ${fixC.name}</button>`:''}</div>`:
    `<div class="top-fix"><div class="eyebrow">오늘의 소리</div><h4>모든 기준을 통과했어요</h4><p>같은 음을 여리게, 세게, 다시 여리게 불러서 숨 받침을 시험해 보세요.</p></div>`;
  const cats={};sorted.forEach(f=>{if(!cats[f.cat]||LV[f.level]<LV[cats[f.cat].level])cats[f.cat]=f;});
  $('cats').innerHTML=Object.values(cats).sort((a,b)=>LV[a.level]-LV[b.level]).map(f=>`<button class="cat ${f.level}" data-k="${f.key}"><i class="d"></i><span style="max-width:none"><b>${f.cat}</b><span>${f.title}</span></span></button>`).join('');
  $('findings').innerHTML=findingsHTML(sorted);$('metrics').innerHTML=metricsRows(s);
  $('cats').querySelectorAll('.cat').forEach(b=>b.onclick=()=>{const i=sorted.findIndex(f=>f.key===b.dataset.k);const el=$('fd-'+i);if(el){el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'});el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash');}});
  const fault=sorted.find(f=>f.level!=='good'&&f.demo);$('playFault').disabled=!fault;$('playFault').dataset.kind=fault?fault.demo:'';
  saveHist(s,d,opt);if(typeof nbAfterTake==='function')nbAfterTake(s,d,opt);if(typeof vmAdd==='function'&&opt.mode==='take')vmAdd(opt.targetMidi,d.score,s.ring,d.F.filter(f=>f.level!=='good').map(f=>f.key),'take');$('xrPreset').value='last';xrRefresh();renderLib();
  if(matchMedia('(max-width:820px),(orientation:portrait) and (max-width:1000px)').matches)$('fbCard').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  else{const c=$('fbCard').closest('.col');if(c)c.scrollTop=0;} /* bc-redesign: 레슨실 화면에선 .col이 없어 가로 화면에서 오류가 났다 */
}
$('playTarget').onclick=()=>play('good');
$('playGood').onclick=()=>play('good',S.lastOpt?S.lastOpt.targetMidi:undefined);
$('playFault').onclick=()=>{const k=$('playFault').dataset.kind;if(k){play(k,S.lastOpt?S.lastOpt.targetMidi:undefined);toast(KINDS[k].name+' — 내 틀린 곳을 일부러 크게 낸 소리예요','info');}};
$('playMine').onclick=()=>{if(!S.takeUrl){toast('들려드릴 녹음이 없어요.','bad');return;}new Audio(S.takeUrl).play();};
$('copyRep').onclick=async()=>{if(!S.last)return;const rep={설정:S.lastOpt,측정:S.last,진단:S.lastDiag.F.map(f=>({분류:f.cat,판정:f.level,제목:f.title,근거:f.ev}))};
  const txt='성악 연습 결과 (벨칸토 코치)\n'+JSON.stringify(rep,(k,v)=>typeof v==='number'?+v.toFixed(2):v,2);
  try{await navigator.clipboard.writeText(txt);toast('결과 글을 베껴 두었어요','good');}catch(e){prompt('아래 글을 베껴 가세요',txt);}};

/* =========================================================
   예시음 · 자가진단 · 파일 분석
   ========================================================= */
function buildKinds(){$('kinds').innerHTML=Object.entries(KINDS).map(([k,v])=>`<div class="kind"><b>${v.name}</b><p>${v.desc}</p><button class="btn sm ${k==='good'?'primary':''}" data-k="${k}">${ICON('play')}듣기</button></div>`).join('');
  $('kinds').querySelectorAll('button').forEach(b=>b.onclick=()=>play(b.dataset.k));}
async function renderKind(kind,o){const sr=48000,oc=new OfflineAudioContext(1,Math.ceil(sr*(o.dur+0.9)),sr);buildTone(oc,{...o,kind},0.1);return await oc.startRendering();}
async function analyzeBuffer(data,sr,progress){const A=new Analyzer(sr),hop=Math.round(sr*0.02),frames=[];let cnt=0;
  for(let end=A.N;end<=data.length;end+=hop){const f=A.frame(data.subarray(end-A.N,end));f.t=end/sr;frames.push(f);
    if(++cnt%150===0){if(progress)progress(end/data.length);await new Promise(r=>setTimeout(r,0));}}
  return frames;}
$('selfTest').onclick=async()=>{const o=curOpt();const rows=['<tr><th>앱이 만든 소리</th><th>일부러 넣은 문제</th><th>점수</th><th>앱이 찾은 문제</th><th>맞았나</th></tr>'];$('selfTable').innerHTML='<tr><td>살펴보는 중…</td></tr>';
  const json={};
  for(const k of Object.keys(KINDS)){const dur=4;const buf=await renderKind(k,{midi:o.midi,vowel:o.vowel,voice:o.voice,dur});
    const fr=await analyzeBuffer(buf.getChannelData(0),buf.sampleRate);const opt={mode:'take',targetMidi:o.midi,voice:o.voice,vowel:o.vowel,hold:dur,hop:0.02};
    const s=summarize(fr,opt);if(!s.ok){rows.push(`<tr><td>${KINDS[k].name}</td><td colspan=4>${s.reason}</td></tr>`);continue;}
    const d=diagnose(s,opt);const bad=d.F.filter(f=>f.level!=='good');const keys=bad.map(f=>f.key);
    const exp=EXPECT[k];const okk=k==='good'?!d.F.some(f=>f.level==='bad'):exp.some(e=>keys.includes(e));
    json[k]={s,keys};
    rows.push(`<tr><td>${KINDS[k].name}</td><td>${k==='good'?'없음':exp.join(', ')}</td><td>${d.score}</td><td>${bad.map(f=>`<span class="tag ${f.level}">${LVK[f.level]}</span>${f.title}`).join('<br>')||'없음'}</td><td>${okk?'맞음':'안 맞음'}</td></tr>`);
    $('selfTable').innerHTML=rows.join('');}
  window.__selftest=json;};
let fileBuf=null,fileName='';
$('fileIn').onchange=async e=>{const f=e.target.files[0];if(!f)return;fileName=f.name;$('fileStat').textContent='불러오는 중…';
  try{const c=ensureCtx();fileBuf=await c.decodeAudioData(await f.arrayBuffer());$('fileStat').textContent=`${fileBuf.duration.toFixed(1)}초`;$('fileGo').disabled=false;}
  catch(err){$('fileStat').textContent='이 파일은 읽을 수 없어요.';}};
$('fileGo').onclick=async()=>{if(!fileBuf)return;const b=fileBuf,n=b.length,mono=new Float32Array(n);
  for(let ch=0;ch<b.numberOfChannels;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)mono[i]+=d[i]/b.numberOfChannels;}
  let pk=0;for(let i=0;i<n;i++)pk=Math.max(pk,Math.abs(mono[i]));if(pk>0)for(let i=0;i<n;i++)mono[i]*=0.5/pk;
  const fr=await analyzeBuffer(mono,b.sampleRate,p=>$('fileStat').textContent=`살펴보는 중 ${(p*100).toFixed(0)}%`);
  const o=curOpt(),mode=$('fileMode').value;const opt={mode,targetMidi:null,voice:o.voice,vowel:o.vowel,hold:null,hop:0.02};
  const s=summarize(fr,opt);$('fileStat').textContent='다 됐어요';$('fileRes').style.display='block';
  if(!s.ok){$('fileCoach').textContent=s.reason;$('fileFind').innerHTML='';$('cmpTable').innerHTML='';return;}
  const d=diagnose(s,opt);window.__fileSum=s;$('fileTitle').textContent=`살펴본 결과 — ${fileName}`;
  $('fileCoach').textContent=(mode==='profile'?`노래 속에서 목소리가 난 ${s.voicedSec.toFixed(1)}초를 살펴봤어요. `:'')+coachSentence(s,d,opt);
  $('fileFind').innerHTML=findingsHTML([...d.F].sort((a,b)=>LV[a.level]-LV[b.level]));renderCmp(s);};
function renderCmp(fs){const me=S.last,pinned=load('bc_pin');
  const rows=[['떨림 빠르기','vibRate',2],['떨림 폭','vibExt',0],['눌림·바람 균형','h1h2',1],['소리 맑기','hnr',1],['울림','ring',1]];
  const v=(o,k,d)=>o&&o[k]!=null?o[k].toFixed(d):'–';
  $('cmpTable').innerHTML=`<tr><th>무엇</th><th>이 파일</th><th>내 마지막 녹음</th>${pinned?`<th>내 목표 소리</th>`:''}</tr>`+
    rows.map(r=>`<tr><td>${r[0]}</td><td>${v(fs,r[1],r[2])}</td><td>${v(me,r[1],r[2])}</td>${pinned?`<td>${v(pinned.s,r[1],r[2])}</td>`:''}</tr>`).join('');}
$('pinRef').onclick=()=>{if(!window.__fileSum)return;store('bc_pin',{name:fileName,s:window.__fileSum});toast('내 목표 소리로 간직했어요','good');renderCmp(window.__fileSum);};

/* =========================================================
   기록 (그래프 + 표)
   ========================================================= */
function saveHist(s,d,opt){const h=load('bc_hist',[]);
  h.unshift({t:new Date().toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}),v:VOICES[opt.voice].name,vw:VOWEL_KO[opt.vowel],n:noteKo(opt.targetMidi),sc:d.score,dur:+s.dur.toFixed(1),c:s.cents!=null?Math.round(s.cents):null,vr:s.vibRate!=null?+s.vibRate.toFixed(1):null,ring:s.ring!=null?+s.ring.toFixed(1):null,h:s.h1h2!=null?+s.h1h2.toFixed(1):null,
    top:(topFinding(d.F)||{title:'—'}).title});
  store('bc_hist',h.slice(0,200));}
const histKind=r=>r.vw==='레슨'?'lesson':r.vw==='곡'?'song':r.vw==='호흡'?'breath':r.vw==='발성'?'vz':(r.vw==='고치기'||r.vw==='거울')?'mirror':'take';
const HIST_NAME={take:'한 음 자세히',lesson:'단계별 레슨',song:'노래',breath:'호흡',vz:'발성 연습',mirror:'내 노래 고치기'};
/* 기록 한 줄의 이름: "무슨 연습 · 무엇을" 한 가지 꼴로. 옛 기록의 'Lv1'·'거울'·잘린 괄호도 여기서 바로잡아 보여 준다 */
function histLabel(r){const k=histKind(r);let n=String(r.n||'').replace(/^Lv\.?\s*(\d+)/i,'$1단계').replace(/\s*\([^)]*\)?\s*$/,'');if(k==='breath')n=n.replace(/^호흡\s*/,'');if(k==='take')n=n+' "'+r.vw+'"';return HIST_NAME[k]+' · '+n;}
function renderHist(){const f=$('histFilter')?$('histFilter').value:'all',h=load('bc_hist',[]).filter(r=>f==='all'||histKind(r)===f);
  const CH=load('bc_course_hist',[]);if($('histCourses')){const cc={};CH.forEach(x=>cc[x.id]=(cc[x.id]||0)+1);$('histCourses').textContent=CH.length?'끝낸 묶음 연습: '+Object.entries(cc).map(([id,n])=>{const c=typeof COURSES!=='undefined'&&COURSES.find(c=>c.id===id);return (c?c.name:id)+' '+n+'번';}).join(' · '):'';}
  $('histTable').innerHTML='<tr><th>때</th><th>무엇을</th><th>점수</th><th>길이</th><th>음정</th><th>떨림</th><th>울림</th><th>먼저 고칠 것</th></tr>'+
   (h.length?h.map(r=>`<tr><td>${r.t}</td><td>${escH(histLabel(r))}<br><span class="muted small">${escH(r.v)}</span></td><td><b style="color:${r.sc>=85?'var(--green)':r.sc>=60?'var(--gold)':'var(--rose)'}">${r.sc}</b></td><td>${r.dur}${histKind(r)==='lesson'?'번':'초'}</td><td>${r.c!=null?(Math.abs(r.c)<=15?'잘 맞음':Math.abs(r.c)<=35?(r.c>0?'조금 높음':'조금 낮음'):(r.c>0?'많이 높음':'많이 낮음')):'–'}</td><td>${r.vr??'–'}</td><td>${r.ring??'–'}</td><td>${escH(r.top)}</td></tr>`).join(''):`<tr><td colspan=8 class="hint">${f==='all'?'아직 기록이 없어요. 연습을 하나 해 보면 여기에 쌓여요.':'아직 '+HIST_NAME[f]+' 기록이 없어요. 위에서 보기를 "전체"로 바꾸면 다른 기록이 보여요.'}</td></tr>`);
  const cv=$('histChart'),g=cv.getContext('2d'),dpr=window.devicePixelRatio||1,W=cv.clientWidth||900,H=cv.clientHeight||200;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);g.setTransform(dpr,0,0,dpr,0,0);const pts=h.slice(0,30).reverse();g.clearRect(0,0,W,H);
  const css=getComputedStyle(document.documentElement),line=css.getPropertyValue('--line').trim(),gold=css.getPropertyValue('--gold').trim(),sub=css.getPropertyValue('--text3').trim();
  g.fillStyle=css.getPropertyValue('--surface2').trim();g.fillRect(0,0,W,H);g.strokeStyle=line;g.fillStyle=sub;g.font='600 12px Pretendard Variable, sans-serif';
  [0,50,100].forEach(v=>{const y=H-16-(v/100)*(H-32);g.beginPath();g.moveTo(34,y);g.lineTo(W-10,y);g.stroke();g.fillText(v,8,y+4);});
  if(pts.length<2){g.fillText('녹음이 두 번 넘게 쌓이면 점수가 어떻게 바뀌는지 그려져요',44,H/2);return;}
  const x=i=>34+i*(W-50)/(pts.length-1),y=v=>H-16-(v/100)*(H-32);
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,gold+'55');gr.addColorStop(1,gold+'00');
  g.beginPath();pts.forEach((p,i)=>i?g.lineTo(x(i),y(p.sc)):g.moveTo(x(i),y(p.sc)));g.lineTo(x(pts.length-1),H-16);g.lineTo(x(0),H-16);g.fillStyle=gr;g.fill();
  g.beginPath();pts.forEach((p,i)=>i?g.lineTo(x(i),y(p.sc)):g.moveTo(x(i),y(p.sc)));g.strokeStyle=gold;g.lineWidth=2.5;g.stroke();g.lineWidth=1;
  pts.forEach((p,i)=>{g.beginPath();g.arc(x(i),y(p.sc),3.5,0,7);g.fillStyle=gold;g.fill();});}
$('histFilter').onchange=renderHist;
$('histClear').onclick=()=>{if(confirm('기록을 모두 지울까요? 지우면 되돌릴 수 없어요.')){try{localStorage.removeItem('bc_hist')}catch(e){}renderHist();toast('기록을 지웠어요','good');}};

/* =========================================================
   녹음 싱크 (루틴·측정이 프레임을 받아 가는 통로)
   ========================================================= */
function capture(endAt,onFrame){if(S.sinkEnd)S.sinkEnd();S.abort=false;return new Promise(res=>{const fr=[],t0=performance.now()/1000;let done=false;
  const end=()=>{if(done)return;done=true;clearTimeout(tm);if(S.sinkEnd===end){S.sink=null;S.sinkEnd=null;}res(fr);};
  const tm=setTimeout(end,Math.max(0,(endAt-performance.now()/1000)*1000)+1500);S.sinkEnd=end;
  S.sink=(f,now)=>{fr.push(f);if(onFrame)onFrame(f,now-t0);if(now>=endAt||S.abort)end();};});}
function captureFor(sec,onFrame){return capture(performance.now()/1000+sec,onFrame);}
/* 재는 일(음역·마이크 맞추기): 재는 동안 다른 재기 단추를 잠그고, 도중에 끊기면(화면을 떠남 등) 결과를 간직하지 않는다 */
const MEAS_IDS=['rgLow','rgHigh','rgSiren','calNoise','calMic','calVoice'];
function measLock(on){MEAS_IDS.forEach(i=>{const b=$(i);if(b)b.disabled=!!on;});}
async function measFor(sec,onFrame){const t0=performance.now();measLock(true);try{const fr=await captureFor(sec,onFrame);return S.abort||performance.now()-t0<sec*1000-250?null:fr;}finally{measLock(false);}}
const MEAS_CUT='끝까지 재지 못했어요. 다시 해 주세요.';
function captureUntil(tEnd){return capture(tEnd);}

/* =========================================================
   보정 (방 소음 · 마이크 색깔 · 기준 소리)
   ========================================================= */
let CAL=load('bc_cal',{});
function calApply(s){if(CAL.mic){if(s.ring!=null){s.ringRaw=s.ring;s.ring-=CAL.mic.ring;}if(s.h1h2!=null){s.h1h2Raw=s.h1h2;s.h1h2-=CAL.mic.h1h2;}}return s;}
function calText(){const p=[];if(CAL.noiseDb!=null)p.push(`방 소음 ${CAL.noiseDb.toFixed(0)}`);
  if(CAL.mic)p.push(`마이크 맞춤(멀리 가는 울림 ${fmtDb(-CAL.mic.ring)}, 눌림·바람 균형 ${fmtDb(-CAL.mic.h1h2)})`);if(CAL.voice)p.push(`기준 소리 ${noteKo(CAL.voice.midi)}`);
  return p.length?'맞춰 둔 것: '+p.join(' · '):'아직 맞추지 않았어요.';}
function refreshCal(){$('calBadge').textContent=CAL.mic||CAL.noiseDb!=null?'마이크 맞춤':'마이크 맞추기 전';$('calState').textContent=calText();if(S.A&&CAL.noiseDb!=null)S.A.floor=Math.max(-58,CAL.noiseDb+8);}
$('calNoise').onclick=async()=>{if(!await ensureMic())return;const r=$('calNoiseRes');r.textContent='3초 동안 조용히 있어 주세요';
  const fr=await measFor(3);if(!fr){r.textContent=MEAS_CUT;return;}const n=median(fr.map(f=>f.db));CAL.noiseDb=n;store('bc_cal',CAL);refreshCal();
  r.innerHTML=n<-60?`<b style="color:var(--good)">${n.toFixed(0)} — 아주 조용해요.</b>`:n<-48?`<b>${n.toFixed(0)} — 괜찮아요.</b>`:`<b style="color:var(--bad)">${n.toFixed(0)} — 시끄러워요. 에어컨·선풍기·창밖 소리를 줄여 주세요.</b>`;};
$('calMic').onclick=async()=>{if(!await ensureMic())return;const r=$('calMicRes'),o=curOpt(),midi=VOICES[o.voice].def;
  r.textContent='기준 소리를 스피커로 틀어요…';const c=ensureCtx();buildTone(c,{midi,vowel:'a',voice:o.voice,kind:'good',dur:3.5},c.currentTime+0.1,S.master);
  await sleep(700);const fr=await measFor(2.6);if(!fr){r.textContent=MEAS_CUT;return;}
  const buf=await renderKind('good',{midi,vowel:'a',voice:o.voice,dur:3.5});const tf=await analyzeBuffer(buf.getChannelData(0),buf.sampleRate);
  const pick=a=>a.filter(f=>f.voiced&&Math.abs(hzToMidi(f.f0)-midi)<1);const m=pick(fr),t=pick(tf.slice(40,-40));
  if(m.length<30){r.innerHTML='<b style="color:var(--bad)">스피커 소리가 마이크에 잘 들어오지 않았어요. 이어폰을 빼고 소리를 키워서 다시 해 주세요.</b>';return;}
  const clip=(v,l)=>Math.max(-l,Math.min(l,v));const dr=clip(medOf(m,'ring')-medOf(t,'ring'),10),dh=clip(medOf(m,'h1h2')-medOf(t,'h1h2'),6);
  CAL.mic={ring:dr,h1h2:dh,date:Date.now()};store('bc_cal',CAL);refreshCal();
  r.innerHTML=`이 기기는 멀리 가는 울림을 ${fmtDb(dr)}만큼, 눌림·바람 균형을 ${fmtDb(dh)}만큼 바꿔서 들어요. 앞으로는 이만큼 빼고 셈해요.`;toast('마이크 맞춤을 간직했어요','good');};
$('calVoice').onclick=async()=>{if(!await ensureMic())return;const r=$('calVoiceRes');
  const fr=await measFor(5,(f,t)=>{r.textContent=`"아—" … ${Math.max(0,5-t).toFixed(1)}초`});if(!fr){r.textContent=MEAS_CUT;return;}const v=fr.filter(f=>f.voiced);
  if(v.length<40){r.textContent='소리가 잘 잡히지 않았어요. 다시 해 주세요.';return;}
  const s={f0:median(v.map(f=>f.f0)),ring:medOf(v,'ring'),h1h2:medOf(v,'h1h2'),hnr:medOf(v,'hnr')};calApply(s);s.midi=hzToMidi(s.f0);
  CAL.voice=s;store('bc_cal',CAL);refreshCal();r.innerHTML=`기준: ${noteKo(s.midi)} · 멀리 가는 울림 ${f1(s.ring)} · 눌림·바람 균형 ${f1(s.h1h2)} · 맑기 ${f1(s.hnr)}`;};
$('calReset').onclick=()=>{CAL={};store('bc_cal',CAL);refreshCal();['calNoiseRes','calMicRes','calVoiceRes'].forEach(i=>$(i).textContent='');toast('맞춘 것을 지웠어요');};

