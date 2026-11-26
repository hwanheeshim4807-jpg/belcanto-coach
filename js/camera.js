/* 벨칸토 코치 — 카메라로 몸 보기 (MediaPipe 자세·얼굴 인식, 모든 처리는 이 기기 안에서)
   재는 것: 들숨 때 어깨 상승(cm), 노래 중 어깨 상승, 턱 들림, 입(턱) 열림, 입꼬리 당김/입술 둥글림 */
import {FilesetResolver,PoseLandmarker,FaceLandmarker} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs";

const WASM="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const POSE_MODEL="https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task";
const FACE_MODEL="https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
const SHOULDER_CM=38;   // 어깨 너비 평균값으로 화면 비율을 cm로 바꿈 (개인차 ±10%)
const $=id=>document.getElementById(id);
const med=a=>{const b=a.filter(v=>v!=null&&isFinite(v)).sort((x,y)=>x-y);return b.length?b[b.length>>1]:null;};

const C={on:false,loading:false,pose:null,face:null,stream:null,raf:0,lastT:-1,hist:[],base:null,take:null,latest:null,faceTick:0};

function metrics(pl,fl,bs,W,H){
  const m={t:performance.now()/1000};
  if(pl){const P=i=>({x:pl[i].x*W,y:pl[i].y*H,v:pl[i].visibility??1});const L=P(11),R=P(12),N=P(0),EL=P(7),ER=P(8);
    if(L.v>0.5&&R.v>0.5){const sw=Math.hypot(L.x-R.x,L.y-R.y);const shY=(L.y+R.y)/2,earY=(EL.y+ER.y)/2;
      m.sw=sw;m.neck=(shY-earY)/sw;m.chin=(earY-N.y)/sw;m.pts={L,R,N,EL,ER};}}
  if(bs){const g=n=>{const c=bs.find(x=>x.categoryName===n);return c?c.score:0;};
    m.jaw=g('jawOpen');m.spread=(g('mouthStretchLeft')+g('mouthStretchRight'))/2+(g('mouthSmileLeft')+g('mouthSmileRight'))/4;
    m.round=Math.max(g('mouthPucker'),g('mouthFunnel'));}
  if(fl){const p=i=>({x:fl[i].x*W,y:fl[i].y*H});m.mouth={a:p(13),b:p(14),l:p(61),r:p(291)};}
  return m;}
function rel(m){const b=C.base;if(!b||m.neck==null)return{};
  return{rise:(b.neck-m.neck)*SHOULDER_CM,chinUp:(m.chin-b.chin)*100};}

function draw(m){const cv=$('camCanvas'),g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);if(!m.pts)return;
  const r=rel(m),bad=r.rise!=null&&r.rise>=1.5,chinBad=r.chinUp!=null&&r.chinUp>=6;const {L,R,N,EL,ER}=m.pts;
  g.lineWidth=4;g.lineCap='round';
  g.strokeStyle=bad?'#F2705F':'#3DD598';g.beginPath();g.moveTo(L.x,L.y);g.lineTo(R.x,R.y);g.stroke();
  if(C.base){const dy=(C.base.neck-m.neck)*m.sw;g.setLineDash([6,6]);g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=2;g.beginPath();g.moveTo(L.x,L.y+dy);g.lineTo(R.x,R.y+dy);g.stroke();g.setLineDash([]);}
  g.lineWidth=3;g.strokeStyle=chinBad?'#F2705F':'rgba(228,180,94,.9)';const ex=(EL.x+ER.x)/2,ey=(EL.y+ER.y)/2;g.beginPath();g.moveTo((L.x+R.x)/2,(L.y+R.y)/2);g.lineTo(ex,ey);g.lineTo(N.x,N.y);g.stroke();
  [L,R,N].forEach(p=>{g.beginPath();g.arc(p.x,p.y,6,0,7);g.fillStyle='#fff';g.fill();});
  if(m.mouth){const {a,b,l,r:rr}=m.mouth;g.strokeStyle='rgba(106,174,255,.9)';g.lineWidth=2.5;g.beginPath();g.ellipse((l.x+rr.x)/2,(a.y+b.y)/2,Math.abs(rr.x-l.x)/2+4,Math.abs(b.y-a.y)/2+4,0,0,7);g.stroke();}}

function chip(k,v,lv){return `<div class="cam-chip ${lv||''}"><div class="k">${k}</div><div class="v">${v}</div></div>`;}
let chipT=0;
function renderChips(m){if(performance.now()-chipT<200)return;chipT=performance.now();const r=rel(m);
  if(!m.pts){$('camChips').innerHTML=chip('상태','상체가 보이게 서 주세요','warn');return;}
  const rise=r.rise,cu=r.chinUp;
  $('camChips').innerHTML=
    chip('어깨 높이',rise==null?'기준 잡는 중':`${rise>=0?'+':''}${rise.toFixed(1)} cm`,rise==null?'':rise>=2.5?'bad':rise>=1.5?'warn':'good')+
    chip('턱 들림',cu==null?'–':`${cu>=0?'+':''}${cu.toFixed(0)}%`,cu==null?'':cu>=10?'bad':cu>=6?'warn':'good')+
    chip('입 열림',m.jaw==null?'–':`${Math.round(m.jaw*100)}%`)+
    chip('입 모양',m.jaw==null?'–':m.spread>m.round+0.15?'옆으로 당김':m.round>0.25?'둥글게':'자연스러움',m.jaw==null?'':m.spread>0.35&&m.spread>m.round+0.15?'warn':'good');}

function loop(){C.raf=requestAnimationFrame(loop);const v=$('camVideo');if(!C.pose||v.readyState<2||v.currentTime===C.lastT)return;C.lastT=v.currentTime;
  const now=performance.now(),W=v.videoWidth,H=v.videoHeight,cv=$('camCanvas');if(cv.width!==W){cv.width=W;cv.height=H;}
  let pl=null,fl=null,bs=null;
  try{const pr=C.pose.detectForVideo(v,now);pl=pr.landmarks&&pr.landmarks[0];}catch(e){}
  if(C.face&&(C.faceTick++%2===0)){try{const fr=C.face.detectForVideo(v,now);fl=fr.faceLandmarks&&fr.faceLandmarks[0];bs=fr.faceBlendshapes&&fr.faceBlendshapes[0]&&fr.faceBlendshapes[0].categories;C.lastFace={fl,bs};}catch(e){}}
  else if(C.lastFace){fl=C.lastFace.fl;bs=C.lastFace.bs;}
  const m=metrics(pl,fl,bs,W,H);C.latest=m;C.hist.push(m);while(C.hist.length&&m.t-C.hist[0].t>12)C.hist.shift();
  if(!C.base&&m.neck!=null){const ok=C.hist.filter(x=>x.neck!=null&&m.t-x.t<2);if(ok.length>=20&&m.t-C.startT>2.2){setBase(ok);}}
  if(C.take)C.take.push(m);
  draw(m);renderChips(m);}
function setBase(frames){C.base={neck:med(frames.map(x=>x.neck)),chin:med(frames.map(x=>x.chin))};$('camStat').textContent='기준 자세를 잡았어요';$('camBase').disabled=false;}

async function start(){if(C.on||C.loading)return;C.loading=true;$('camLabel').textContent='불러오는 중…';
  try{C.stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480}},audio:false});
    const v=$('camVideo');v.srcObject=C.stream;await v.play();$('camEmpty').style.display='none';
    $('camStat').textContent='인식 모델을 불러오는 중… (처음 한 번 약 10MB)';
    if(!C.pose){const fs=await FilesetResolver.forVisionTasks(WASM);
      const mk=async(Cls,model,extra)=>{try{return await Cls.createFromOptions(fs,{baseOptions:{modelAssetPath:model,delegate:'GPU'},runningMode:'VIDEO',...extra});}
        catch(e){return await Cls.createFromOptions(fs,{baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',...extra});}};
      C.pose=await mk(PoseLandmarker,POSE_MODEL,{numPoses:1});
      try{C.face=await mk(FaceLandmarker,FACE_MODEL,{numFaces:1,outputFaceBlendshapes:true});}catch(e){C.face=null;}}
    C.on=true;C.base=null;C.hist=[];C.startT=performance.now()/1000;
    $('camStat').textContent='편하게 선 자세로 2초만 그대로 있어 주세요 (기준 자세)';$('camLabel').textContent='카메라 끄기';loop();
  }catch(e){$('camStat').textContent='';window.toast&&toast('카메라를 켤 수 없습니다. 권한을 허용했는지 확인해 주세요.','bad',5000);stop();}
  C.loading=false;}
function stop(){cancelAnimationFrame(C.raf);if(C.stream)C.stream.getTracks().forEach(t=>t.stop());C.stream=null;C.on=false;C.take=null;
  $('camVideo').srcObject=null;$('camEmpty').style.display='';$('camChips').innerHTML='';$('camLabel').textContent='카메라 켜기';$('camBase').disabled=true;
  const cv=$('camCanvas');cv.getContext('2d').clearRect(0,0,cv.width,cv.height);}

// 녹음 시작·끝에 맞춰 몸 움직임을 요약
function beginTake(){C.take=[];const pre=C.hist.filter(m=>m.t>performance.now()/1000-1.5);C.take.push(...pre);}
function endTake(t0,onset,end){const T=C.take||[];C.take=null;if(!C.base||!T.length)return{ok:false};
  const R=T.map(m=>({...m,...rel(m)}));
  const inh=R.filter(m=>m.rise!=null&&m.t>=t0-1.5&&(onset==null||m.t<=onset+0.1));
  const sing=R.filter(m=>onset!=null&&m.t>=onset+0.3&&m.t<=(end||Infinity));
  const p90=a=>{const b=a.filter(v=>v!=null).sort((x,y)=>x-y);return b.length?b[Math.floor(b.length*0.9)]:null;};
  return{ok:true,inhaleRise:inh.length?Math.max(0,p90(inh.map(m=>m.rise))):null,singRise:sing.length?med(sing.map(m=>m.rise)):null,
    chinUp:sing.length?med(sing.map(m=>m.chinUp)):null,jaw:sing.length?med(sing.map(m=>m.jaw)):null,spread:sing.length?med(sing.map(m=>m.spread)):null,round:sing.length?med(sing.map(m=>m.round)):null};}
function live(){const m=C.latest;if(!m||!C.on)return null;return{...m,...rel(m)};}

window.BodyCam={get on(){return C.on&&!!C.base;},start,stop,beginTake,endTake,live,
  reset(){const ok=C.hist.filter(x=>x.neck!=null&&performance.now()/1000-x.t<1.5);if(ok.length>=10){setBase(ok);window.toast&&toast('기준 자세를 다시 잡았어요','good');}}};
$('camBtn').onclick=()=>C.on?stop():start();
$('camBase').onclick=()=>window.BodyCam.reset();
