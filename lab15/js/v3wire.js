/* 벨칸토 코치 v3 — 뮤즈 디자인(v3.html)에 실제 기능을 잇는 파일 (2026-12-11)
   원칙(디자인 전달서): 디자인은 바꾸지 않고 기능·내용만 채운다. 디자인의 데모 함수(draw·startVoice·startSound·startSong …)를
   같은 이름으로 바꿔 끼워, 화면 요소(id)는 그대로 쓰고 숫자·색·글만 실측값으로 바꾼다. 모르는 것은 '모름'으로 적는다.
   필요(먼저 불러옴): engine.js · voice.js · choir-sound.js · soundkit.js · ear.js · xrayfig.js */
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var LS={get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};

/* =========================================================
   1. 소리 바탕: AudioContext · 음량 · 녹음 분석
   ========================================================= */
var S=window.S=window.S||{};
var VOLS={'작게':0.45,'보통':0.8,'크게':1.15};
window.ensureCtx=function(){
  if(!S.ctx){S.ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    var c=S.ctx,comp=c.createDynamicsCompressor();comp.threshold.value=-10;var vol=c.createGain();vol.gain.value=VOLS[LS.get('bc3_vol','보통')]||0.8;
    comp.connect(vol);vol.connect(c.destination);S.master=comp;S.vol=vol;
    var len=Math.floor(c.sampleRate*1.6),ir=c.createBuffer(2,len,c.sampleRate);
    for(var ch=0;ch<2;ch++){var d=ir.getChannelData(ch);for(var i=0;i<len;i++){var t=i/c.sampleRate;d[i]=(Math.random()*2-1)*Math.exp(-t/0.42)*(t<0.012?t/0.012:1);}}
    var conv=c.createConvolver();conv.buffer=ir;var wet=c.createGain();wet.gain.value=0.2;var bus=c.createGain();bus.connect(comp);bus.connect(conv);conv.connect(wet);wet.connect(comp);S.voiceBus=bus;
    /* 고침 12-11 마이크: 오디오가 멈추면(전화·알림·잠금) 마이크를 쓰는 중일 때 바로 다시 깨움 */
    c.addEventListener('statechange',function(){if(c.state!=='running'&&typeof MIC!=='undefined'&&MIC&&MIC.on)setTimeout(function(){if(c.state!=='running')c.resume().catch(function(){});},60);});}
  if(S.ctx.state!=='running')S.ctx.resume().catch(function(){});return S.ctx;};
window.analyzeBuffer=window.analyzeBuffer||async function(data,sr){if(window.humCut)data=humCut(data,sr);/* bc-71: 전기 웅웅거림(50·60 Hz) 빼고 잼 */var A=new Analyzer(sr),hop=Math.round(sr*0.02),fr=[],n=0;
  for(var end=A.N;end<=data.length;end+=hop){var f=A.frame(data.subarray(end-A.N,end));f.t=end/sr;fr.push(f);if(++n%150===0)await new Promise(function(r){setTimeout(r,0);});}return fr;};
/* bc-67: 소리 분석을 화면과 다른 일꾼(js/bc-an-worker.js)에서 — 판정하는 동안 화면이 안 멈춤. 계산은 같은 engine.js라 값이 같음.
   요청마다 번호표를 붙여 제 답만 받음. 못 만들거나 죽거나 4초 넘게 소식이 없으면 그 요청까지 모두 위의 옛 방식으로 다시 재고, 그 뒤로는 옛 방식만 씀.
   js/bc-an-worker.js·bc-cap-worklet.js는 이 파일과 같은 ?v= 를 붙여 부름(오프라인 저장: sw.js) */
var BCV=(function(){try{return (/\?v=[A-Za-z0-9-]+/.exec(document.currentScript.src)||[''])[0];}catch(e){return '';}})();
var BCAn=window.BCAn={w:null,off:!window.Worker,q:{},id:0,iv:0,local:window.analyzeBuffer,
  warm:function(){if(BCAn.w||BCAn.off)return !BCAn.off;
    try{var w=BCAn.w=new Worker('js/bc-an-worker.js'+BCV);
      w.onmessage=function(e){var m=e.data||{},p=BCAn.q[m.i];if(!p)return;for(var k in BCAn.q)BCAn.q[k].quiet=0;if(m.fr){delete BCAn.q[m.i];p.ok(m.fr);}else if(m.err)BCAn.fail(m.err);};
      w.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();BCAn.fail(e&&e.message||'worker');};w.onmessageerror=function(){BCAn.fail('message');};
    }catch(e){BCAn.fail(e);}
    return !BCAn.off;},
  fail:function(why){if(BCAn.off)return;BCAn.off=true;BCAn.why=String(why);console.warn('소리 분석 일꾼을 못 써서 옛 방식으로 재요: '+BCAn.why);
    try{if(BCAn.w)BCAn.w.terminate();}catch(e){}BCAn.w=null;clearInterval(BCAn.iv);BCAn.iv=0;var q=BCAn.q;BCAn.q={};for(var k in q)q[k].redo();},
  /* 소식 없음 세기: 화면이 멈춰 있던 동안은 답도 못 받으므로 시계 대신 1초 박자를 셈(뒤로 간 동안은 안 셈) */
  tick:function(){var any=false;for(var k in BCAn.q){any=true;if(!document.hidden&&++BCAn.q[k].quiet>4){BCAn.fail('4초 넘게 답이 없음');return;}}if(!any){clearInterval(BCAn.iv);BCAn.iv=0;}}};
BCAn.ask=function(m,data,ok,redo){m.i=++BCAn.id;BCAn.q[m.i]={ok:ok,quiet:0,redo:redo};if(!BCAn.iv)BCAn.iv=setInterval(BCAn.tick,1000);
  try{m.d=new Float32Array(data);BCAn.w.postMessage(m,[m.d.buffer]);}catch(e){BCAn.fail(e);}};
window.analyzeBuffer=function(data,sr){if(!BCAn.warm())return BCAn.local(data,sr);if(window.humCut)data=humCut(data,sr);
  return new Promise(function(ok,no){BCAn.ask({sr:sr},data,ok,function(){BCAn.local(data,sr).then(ok,no);});});};
/* 부르는 중 0.05초마다 재는 한 조각도 일꾼이(앞 음을 이어 보는 Analyzer 하나를 key마다 둠). 일꾼이 없으면 A로 바로. 밀리면(6개) 이번 조각은 쉼 */
BCAn.live=function(key,A,buf,cb){if(!BCAn.warm()){cb(A.frame(buf));return;}if((BCAn.lv||0)>5)return;BCAn.lv=(BCAn.lv||0)+1;var d=new Float32Array(buf);
  BCAn.ask({sr:A.sr,live:key},buf,function(f){BCAn.lv--;cb(f);},function(){BCAn.lv--;cb(A.frame(d));});};
/* 앱이 다 뜬 뒤 쉬는 때에 일꾼을 미리 만들어 둠(첫 부르기에서 바늘이 멎지 않게) */
window.addEventListener('load',function(){setTimeout(function(){BCAn.warm();},1500);});
/* bc-67: 마이크 모으기 — AudioWorklet(js/bc-cap-worklet.js)이면 화면이 바빠도 표본이 덮이거나 빠지지 않음. 못 쓰면 옛 방식(ScriptProcessor).
   ready(ctx): 파일을 미리 받아 둠(최대 1.2초 기다림). make(ctx,크기,받는 함수) → {on(src) 잇기, cut(src) 끊기, flush() 남은 조각까지 받기, stop()} */
var BCCap=window.BCCap={off:!window.AudioWorkletNode,
  ready:function(c){if(BCCap.off||!c||!c.audioWorklet)return Promise.resolve(false);if(c._cap===1)return Promise.resolve(true);if(c._cap===-1)return Promise.resolve(false);
    if(!c._capP){try{c._capP=c.audioWorklet.addModule('js/bc-cap-worklet.js'+BCV).then(function(){c._cap=1;return true;},function(e){c._cap=-1;console.warn('마이크 모으기를 옛 방식으로 해요: '+e);return false;});}catch(e){c._cap=-1;return Promise.resolve(false);}}
    if(c._capLate)return Promise.resolve(c._cap===1);
    return Promise.race([c._capP,new Promise(function(r){setTimeout(function(){c._capLate=1;r(c._cap===1);},1200);})]);},
  make:function(c,size,cb){var N=null,g=c.createGain(),srcs=[],seen=0,last=-1,t0=0,bad=0,iv=0,done=false,ends=[],o={ctx:c,kind:'',lost:0};
    g.gain.value=0;g.connect(c.destination);
    function old(){o.kind='sp';var s=c.createScriptProcessor(size,1,1);s.onaudioprocess=function(e){if(!done)cb(new Float32Array(e.inputBuffer.getChannelData(0)));};N=s;}
    function use(n){srcs.forEach(function(x){x.connect(n);});n.connect(g);}
    /* 도중에 죽거나(아이폰에서 앱을 오갈 때) 소식이 없으면 옛 방식으로 갈아 끼움 */
    function swap(why){if(done||o.kind!=='wl')return;console.warn('마이크 모으기를 옛 방식으로 바꿔요: '+why);clearInterval(iv);BCCap.off=true;var n=N;n.port.onmessage=null;n.onprocessorerror=null;
      srcs.forEach(function(x){try{x.disconnect(n);}catch(e){}});try{n.port.postMessage('stop');n.disconnect();}catch(e){}ends.splice(0).forEach(function(f){f();});old();use(N);}
    if(!BCCap.off&&c._cap===1)try{N=new AudioWorkletNode(c,'bc-cap',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],channelCount:1,channelCountMode:'explicit',channelInterpretation:'speakers',processorOptions:{size:size}});o.kind='wl';
      N.port.onmessage=function(e){var m=e.data;if(done)return;if(m.end){ends.splice(0).forEach(function(f){f();});return;}o.lost+=m.n-last-1;last=m.n;seen++;cb(m.d);};
      N.onprocessorerror=function(){swap('처리 오류');};
      iv=setInterval(function(){if(c.state!=='running'||c.currentTime-t0<0.5){t0=c.currentTime;bad=0;return;}t0=c.currentTime;if(seen){seen=0;bad=0;}else if(++bad>1)swap('소리 조각이 안 옴');},700);
    }catch(e){console.warn(e);N=null;}
    if(!N)old();use(N);
    o.on=function(x){if(srcs.indexOf(x)<0){srcs.push(x);x.connect(N);}};
    o.cut=function(x){var i=srcs.indexOf(x);if(i<0)return;srcs.splice(i,1);try{x.disconnect(N);}catch(e){}};
    o.flush=function(){if(done||o.kind!=='wl')return Promise.resolve();return new Promise(function(r){ends.push(r);setTimeout(r,400);clearInterval(iv);try{N.port.postMessage('flush');}catch(e){r();}});};
    o.stop=function(){if(done)return;done=true;clearInterval(iv);ends.splice(0).forEach(function(f){f();});if(o.kind==='wl'){N.port.onmessage=null;try{N.port.postMessage('stop');}catch(e){}}else N.onaudioprocess=null;
      srcs.forEach(function(x){try{x.disconnect(N);}catch(e){}});srcs=[];try{N.disconnect();g.disconnect();}catch(e){}};
    return o;}};

/* =========================================================
   2. 마이크 실시간 분석 (0.05초마다 한 조각, 앱 엔진 Analyzer 그대로)
   ========================================================= */
var MIC={on:false,frames:[],cbs:[],ev:[]};
var HOP=0.05;
/* 고침 12-11 마이크: 공용 MIC 손질
   - MIC.start(opts): getUserMedia 제약을 넘길 수 있음(기본은 지금처럼 셋 다 false). 켜져 있는데 트랙이 죽었거나 다른 제약을 달라면 끄고 다시 켬(콜백은 이어 줌)
   - 오류 이름별 안내(MIC.err 긴 글 · MIC.errShort 짧은 글 · MIC.errName), Overconstrained는 {audio:true}로 한 번 더
   - AudioContext가 멈추면(suspended·interrupted) 다시 깨우고, 1초 넘게 안 깨면 '소리가 멈췄어요 · 화면을 한 번 눌러 주세요'
   - 트랙 끊김(onended)·음소거(onmute) 알림, 화면을 떠나면(hidden·pagehide) 마이크 정리
   - 알림 받기: BCMic.listen(fn) → fn({type:'dead'|'muted'|'unmuted'|'stalled'|'resumed'|'hidden'|'restarted'})
   - 소리 들어옴 점검: BCMic.level() / 화면에 회색 안내 띄우기: BCMic.watch({host|after, onRetry, onChange}) */
var MIC_DEF={echoCancellation:false,noiseSuppression:false,autoGainControl:false};
function micNorm(opts){var o={},k;for(k in MIC_DEF)o[k]=MIC_DEF[k];/* 1차 리뷰 A6: 앱 전체가 마이크 설정 한 벌 — 화면마다 다른 설정(메아리 거르기)으로 다시 열지 않음 */if(window.BC_MIC_EC&&opts&&typeof opts==='object')for(k in opts)if(opts[k]!==undefined)o[k]=opts[k];return o;}
function micKey(o){return JSON.stringify(o);}
function micLive(){var t=MIC.stream&&MIC.stream.getAudioTracks&&MIC.stream.getAudioTracks()[0];return !!(t&&t.readyState==='live'&&!t.muted);}
function micEmit(type,x){MIC.ev.slice().forEach(function(fn){try{fn({type:type,x:x});}catch(e){console.warn(e);}});}
MIC.listen=function(fn){MIC.ev.push(fn);return function(){var i=MIC.ev.indexOf(fn);if(i>=0)MIC.ev.splice(i,1);};};
var MIC_ERR={
  denied:['마이크를 쓰도록 허락해 주세요.','마이크 허락이 필요해요'],
  busy:['다른 앱이 마이크를 쓰고 있어요. 통화·녹음 앱을 닫고 다시 눌러 주세요.','다른 앱이 마이크를 써요'],
  none:['마이크를 찾지 못했어요. 이어폰이나 휴대폰 마이크가 연결돼 있는지 봐 주세요.','마이크를 찾지 못했어요'],
  insecure:['안전한 주소(https)에서만 마이크를 쓸 수 있어요.','안전한 주소가 아니에요'],
  other:['마이크를 켜지 못했어요. 다시 눌러 주세요.','마이크를 켜지 못했어요']};
function micErrKind(nm){if(!window.isSecureContext||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return 'insecure';
  return (nm==='NotAllowedError'||nm==='SecurityError'||nm==='PermissionDeniedError')?'denied':(nm==='NotReadableError'||nm==='AbortError'||nm==='TrackStartError')?'busy':(nm==='NotFoundError'||nm==='DevicesNotFoundError')?'none':'other';}
MIC.gen=0;MIC.nst=0;MIC.start=function(opts){var want=micNorm(opts);MIC.nst++;/* bc-68: 켜 달라고 부른 횟수(bc-nav mfAsk가 봄) */
  /* 3차 리뷰 E5: 한 번 거부하면 연습을 시작할 때마다 다시 묻지 않음 — 위 띠의 '다시 켜기'(MIC.userAsk)나 화면의 '다시 켜기'(MIC.restart)를 누를 때만 다시 요청 */
  if(MIC.denied&&!MIC.on&&!MIC.pending&&!MIC.userAsk&&!window.BC_MIC_REASK)return Promise.resolve(false);
  if(MIC.on){if(micLive()&&(!opts||micKey(want)===MIC.optKey))return Promise.resolve(true);
    /* 트랙이 끊겼거나 다른 제약(예: 노래방 echoCancellation)을 원함: 끄고 다시 켬. 듣던 콜백은 그대로 이어 줌 */
    var keep=MIC.cbs.slice();MIC.stop();return MIC.start(opts).then(function(ok){if(ok)keep.forEach(function(cb){if(MIC.cbs.indexOf(cb)<0)MIC.cbs.push(cb);});return ok;});}
  if(MIC.pending){if(MIC.pgen===MIC.gen)return MIC.pending;/* 켜는 중에 멈췄다가 다시 켬: 앞 요청이 끝난 뒤 새로 켬 */var g1=MIC.gen;return MIC.pending.then(function(){return g1===MIC.gen?MIC.start(opts):false;});/* bc-70: 기다리는 사이 또 멈췄으면(화면을 떠남) 켜지 않음 — 마이크가 켜진 채 남던 것 */}
  MIC.pgen=MIC.gen;MIC.pending=MIC._start(opts).then(function(r){MIC.pending=null;return r;},function(e){MIC.pending=null;console.warn(e);return false;});return MIC.pending;};
/* 고침 12-22: 분석 연결(소스·분석기·원본 모으기)을 한 곳에서 만듦 — 켤 때(_start)와 오디오를 새로 만들었을 때(regraph) 같이 씀 */
function micGraph(c){if(MIC.sp){MIC.sp.stop();try{MIC.src.disconnect();}catch(e){}}
  MIC.ctx=c;MIC.src=c.createMediaStreamSource(MIC.stream);MIC.A=new Analyzer(c.sampleRate);MIC.gk=(MIC.gk||0)+1;MIC.an=c.createAnalyser();MIC.an.fftSize=MIC.A.N;MIC.an.smoothingTimeConstant=0;
  MIC.humN=[];MIC.humC=0;MIC.humT=0;MIC.src.connect(MIC.an);MIC.buf=new Float32Array(MIC.A.N);
  /* 판정용 원본: 최근 2.5초를 그대로 모음(앱 자체 점검과 같은 0.02초 분석을 하려고) */
  MIC.sr=c.sampleRate;MIC.ring=new Float32Array(Math.round(c.sampleRate*2.5));MIC.rw=0;MIC.rn=0;
  MIC.sp=BCCap.make(c,2048,function(d){var R=MIC.ring,L=R.length;for(var i=0;i<d.length;i++){R[MIC.rw]=d[i];MIC.rw=(MIC.rw+1)%L;}MIC.rn=Math.min(L,MIC.rn+d.length);});MIC.sp.on(MIC.src);BCCap.ready(c);}
/* bc-71(12-26): 실시간 음높이도 전기 웅웅거림에 끌려가지 않게 — 1초마다 최근 2초 원본에서 50·60 Hz 선을 찾아(engine humCut), 두 번 잇달아 있으면
   음높이 재는 길(src → an)에만 그 자리 폭 2 Hz짜리 좁은 거르개를 끼움. 네 번 잇달아 없으면 뺌. 선이 없으면 연결은 전과 똑같음. 원본 모으기(ring)·녹음은 손대지 않음 */
function micHumWire(L){try{MIC.src.disconnect(MIC.an);}catch(e){}(MIC.humN||[]).forEach(function(q){try{MIC.src.disconnect(q);}catch(e){}try{q.disconnect();}catch(e){}});
  var last=MIC.src;MIC.humN=L.slice(0,8).map(function(f){var b=MIC.ctx.createBiquadFilter();b.type='notch';b.frequency.value=f;b.Q.value=f/2;last.connect(b);last=b;return b;});last.connect(MIC.an);MIC.humF=L.map(Math.round).join();}
function micHum(){if(!window.humCut||!MIC.on)return;var d=MIC.raw(2);if(!d||d.length<MIC.sr*1.5)return;var S={},L=[];
  humCut(d,MIC.sr,{lines:true}).forEach(function(q){var k=Math.round(q.f);if(!S[k]){S[k]=1;L.push(q.f);}});L.sort(function(a,b){return a-b;});var on=MIC.humN&&MIC.humN.length;
  if(!L.length){MIC.humC=Math.min(0,MIC.humC)-1;if(on&&MIC.humC<=-4)micHumWire([]);return;}
  MIC.humC=Math.max(0,MIC.humC)+1;if(MIC.humC>=2&&(!on||L.some(function(f){return (','+MIC.humF+',').indexOf(','+Math.round(f)+',')<0;})))micHumWire(L);}
/* 고침 12-22: AudioContext를 새로 만든 뒤(v13audiofix rebuild) 스트림·콜백·시각은 그대로 두고 연결만 새 것으로 옮김 */
MIC.regraph=function(){if(!MIC.on||!MIC.stream)return false;try{micGraph(ensureCtx());}catch(e){console.warn(e);return false;}micEmit('restarted');if(!micLive())MIC.reacquire();return true;};
MIC._start=async function(opts){var c=ensureCtx(),g0=MIC.gen,want=micNorm(opts),st=null,err=null;
  try{if(navigator.audioSession&&navigator.audioSession.type!=='play-and-record')navigator.audioSession.type='play-and-record';}catch(e){}/* 아이폰(17.4~): 녹음과 재생을 함께 */
  /* 12-13 마이크 고정: 앱이 켜져 있는 동안은 스트림 하나를 계속 씀 — 앞 화면에서 쓰던 스트림(MIC.warm)이 살아 있고 제약이 같으면 새로 묻지 않고 그대로 씀 */
  var W0=MIC.warm,fresh=false;MIC.warm=null;
  if(W0&&W0.key===micKey(want)&&micStLive(W0.stream)){st=W0.stream;try{st.getAudioTracks()[0].enabled=true;}catch(e){}}
  else{if(W0)micStKill(W0.stream);
    try{st=await navigator.mediaDevices.getUserMedia({audio:want});fresh=true;}catch(e){err=e;}
    if(!st&&err&&(err.name==='OverconstrainedError'||err.name==='ConstraintNotSatisfiedError')){try{st=await navigator.mediaDevices.getUserMedia({audio:true});err=null;fresh=true;}catch(e2){err=e2;}}}
  if(fresh){try{LS.set('bc3_mic_ok',true);}catch(e){}micIosHint();}
  if(!st){var nm=(err&&err.name)||'',kd=micErrKind(nm);MIC.errName=nm||kd;MIC.denied=kd==='denied';MIC.err=MIC_ERR[kd][0];MIC.errShort=MIC_ERR[kd][1];
    if(MIC.denied){try{LS.set('bc3_mic_ok',false);}catch(e){}}
    if(MIC.denied)setTimeout(function(){if(window.BCMicGate&&BCMicGate.autoSheet)BCMicGate.autoSheet();},0);/* 더함(디자인 11차 D30): 거부되면 기기별 안내 + 다시 켜기 시트 */
    return false;}
  MIC.denied=false;MIC.err=null;MIC.errShort=null;MIC.errName=null;
  /* getUserMedia 뒤에 오디오가 멈춰 있으면(아이폰에서 흔함) 여기서 깨움 */
  if(c.state!=='running'){try{await Promise.race([c.resume(),new Promise(function(r){setTimeout(r,800);})]);}catch(e){}}
  BCAn.warm();try{await BCCap.ready(c);}catch(e){}
  if(g0!==MIC.gen){st.getTracks().forEach(function(t){t.stop();});MIC.err='멈췄어요.';return false;}/* 켜는 동안 멈춤을 눌렀으면 바로 끔 */
  if(c!==S.ctx)c=ensureCtx();/* bc-67: 기다리는 사이 오디오를 새로 만들었으면 새 것에 이음 */
  MIC.stream=st;MIC.optKey=micKey(want);MIC.optsIn=opts||null;
  var tr=micTrackSet(st);
  micGraph(c);MIC.frames=[];MIC.on=true;MIC.t0=performance.now()/1000;MIC.stall0=0;MIC.stallShown=false;
  MIC.iv=setInterval(function(){if(!MIC.on)return;var c=MIC.ctx;/* 고침 12-22: 오디오를 새로 만들면(regraph) 새 것을 봄 */
    if(c.state!=='running'){micStall(c);return;}/* 멈춘 AnalyserNode의 옛 버퍼를 새 소리로 넣지 않음 */
    if(MIC.stall0){MIC.stall0=0;MIC.stale=false;if(MIC.stallShown){MIC.stallShown=false;micToast(false);}micEmit('resumed');}
    if(performance.now()-(MIC.humT||0)>1000){MIC.humT=performance.now();try{micHum();}catch(eH){}}MIC.an.getFloatTimeDomainData(MIC.buf);var t=performance.now()/1000-MIC.t0,g=MIC.gen,A=MIC.A;
    var pk=0;for(var i=MIC.buf.length-2048;i<MIC.buf.length;i++)pk=Math.max(pk,Math.abs(MIC.buf[i]));
    /* bc-67: 재기는 일꾼이 하고 답은 온 차례대로. 그 사이 껐다 켰거나 오디오가 바뀌었으면 버림 */
    BCAn.live(g+'/'+MIC.gk,A,MIC.buf,function(f){if(!MIC.on||g!==MIC.gen||A!==MIC.A)return;f.t=t;f.pk=pk;
    if(f.voiced&&f.f0&&f.f0<70){f.voiced=false;f.low=true;}/* 고침 12-11 마이크: 70 Hz 아래(전기 웅웅·바람 소리)는 목소리로 세지 않음 */
    MIC.frames.push(f);if(MIC.frames.length>400)MIC.frames.shift();MIC.cbs.forEach(function(cb){try{cb(f);}catch(e){console.warn(e);}});});},HOP*1000);
  wake(true);if(document.visibilityState==='hidden'){MIC.away=false;micAway();}/* bc-68: 켜지는 사이 앱을 가렸으면 바로 소리를 막음(돌아오면 이어짐) */return true;};
/* 오디오가 멈춤: 0.4초마다 깨워 보고, 1초 넘으면 '화면을 한 번 눌러 주세요' */
function micStall(c){var now=performance.now();if(!MIC.stall0){MIC.stall0=now;MIC.stale=true;}
  if(now-(MIC.lastRes||0)>400){MIC.lastRes=now;try{c.resume().catch(function(){});}catch(e){}}
  if(now-MIC.stall0>1000&&!MIC.stallShown){MIC.stallShown=true;micToast(true);micEmit('stalled');}}
var MIC_TOAST=null;
function micToast(on){if(on&&!MIC_TOAST){var st=document.createElement('style');st.textContent='.bcmic-toast{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 14px);transform:translateX(-50%);z-index:9999;max-width:calc(100vw - 32px);box-sizing:border-box;padding:12px 18px;border:0;border-radius:999px;background:#333D4B;color:#fff;font:600 15px/1.35 Pretendard Variable,sans-serif;box-shadow:0 6px 18px rgba(0,0,0,.18);cursor:pointer;display:none;text-align:center}.bcmic-toast.on{display:block}';document.head.appendChild(st);
    MIC_TOAST=document.createElement('button');MIC_TOAST.type='button';MIC_TOAST.className='bcmic-toast';MIC_TOAST.textContent='소리가 멈췄어요 · 화면을 한 번 눌러 주세요';document.body.appendChild(MIC_TOAST);}
  if(!MIC_TOAST)return;MIC_TOAST.classList.toggle('on',!!on);
  if(on)document.addEventListener('pointerdown',micWakeTap,true);else document.removeEventListener('pointerdown',micWakeTap,true);}
function micWakeTap(){document.removeEventListener('pointerdown',micWakeTap,true);if(S.ctx&&S.ctx.state!=='running'){try{S.ctx.resume().catch(function(){});}catch(e){}}
  setTimeout(function(){if(MIC.stallShown&&S.ctx&&S.ctx.state!=='running')document.addEventListener('pointerdown',micWakeTap,true);},300);}
MIC.stop=function(){MIC.gen++;if(window.BCVib&&BCVib._on&&BCVib._on())BCVib.stop();if(!MIC.on)return;MIC.on=false;clearInterval(MIC.iv);try{MIC.sp.stop();MIC.src.disconnect();}catch(e){}
  /* 12-13 마이크 고정: 화면을 옮길 때마다 껐다 켜지 않음 — 분석(위 연결·콜백·최근 소리)은 모두 끊고 지우되, 살아 있는 스트림은 소리를 막아 둔 채(enabled=false) 다음 화면이 다시 씀.
     트랙이 끊겼거나 화면이 숨겨졌으면(또는 MIC.release) 진짜로 끔 */
  var st0=MIC.stream;MIC.stream=null;MIC.track=null;MIC.cbs=[];MIC.stall0=0;MIC.away=false;clearTimeout(MIC.awayT);micBand(false);
  try{if(MIC.ring)MIC.ring.fill(0);}catch(e){}MIC.rn=0;MIC.rw=0;
  if(st0){if(!MIC.hard&&!MIC.dead&&micStLive(st0)&&document.visibilityState!=='hidden'){try{st0.getAudioTracks()[0].enabled=false;}catch(e){}MIC.warm={stream:st0,key:MIC.optKey};}else micStKill(st0);}
  if(MIC.stallShown){MIC.stallShown=false;micToast(false);}wake(false);};
/* 스트림까지 완전히 끔(남겨 둔 것 포함) */
MIC.release=function(){MIC.hard=true;try{if(MIC.on||MIC.pending)MIC.stop();}finally{MIC.hard=false;}if(MIC.warm){micStKill(MIC.warm.stream);MIC.warm=null;}};
function micStLive(st){var t=st&&st.getAudioTracks&&st.getAudioTracks()[0];return !!(t&&t.readyState==='live'&&!t.muted);}
function micStKill(st){try{st.getTracks().forEach(function(t){t.onended=t.onmute=t.onunmute=null;t.stop();});}catch(e){}}
/* 트랙 알림 달기(처음 켤 때·조용히 다시 얻을 때 같이 씀). 끊기면 먼저 조용히 다시 얻어 보고, 안 되면 '마이크 다시 켜기' 띠 */
function micTrackSet(st){var tr=st.getAudioTracks()[0];MIC.track=tr||null;MIC.dead=false;MIC.muted=!!(tr&&tr.muted);
  if(tr){tr.onended=function(){if(MIC.track!==tr||!MIC.on)return;if(MIC.away||document.visibilityState==='hidden')return;/* 숨겨진 동안 끊김: 돌아올 때 다시 얻음 */MIC.reacquire();};
    tr.onmute=function(){if(MIC.track!==tr)return;MIC.muted=true;micEmit('muted');};
    tr.onunmute=function(){if(MIC.track!==tr)return;MIC.muted=false;micEmit('unmuted');};}
  return tr;}
/* 한 번 허용했는지: 브라우저 권한이 'granted'이거나(물어볼 수 있는 브라우저), 앱이 저장해 둔 '허용함' 표시가 있으면 true */
MIC.remembered=function(){try{return LS.get('bc3_mic_ok',false)===true;}catch(e){return false;}};
MIC.granted=async function(){if(MIC.on||(MIC.warm&&micStLive(MIC.warm.stream)))return true;
  try{var q=await navigator.permissions.query({name:'microphone'});if(q.state==='granted')return true;if(q.state==='denied')return false;}catch(e){}return MIC.remembered();};
/* 조용히 다시 얻기: 듣던 콜백·분석기는 그대로 두고 스트림만 새로 받아 끼움(연습은 끊긴 자리에서 이어짐). 브라우저가 터치를 요구해 안 되면 '마이크 다시 켜기' 띠 */
MIC.reacquire=function(){if(MIC.reacq)return MIC.reacq;if(!MIC.on)return Promise.resolve(false);var g0=MIC.gen,c=ensureCtx(),want=micNorm(MIC.optsIn);
  var fin=function(ok){MIC.reacq=null;if(g0===MIC.gen&&MIC.on)micBand(!ok);return ok;};
  MIC.reacq=navigator.mediaDevices.getUserMedia({audio:want}).catch(function(){return navigator.mediaDevices.getUserMedia({audio:true});}).then(function(st){
    if(g0!==MIC.gen||!MIC.on){micStKill(st);return false;}c=MIC.ctx;/* bc-67: 기다리는 사이 오디오를 새로 만들었을 수 있음(regraph) */
    var old=MIC.stream;MIC.sp.cut(MIC.src);try{MIC.src.disconnect();}catch(e){}MIC.track=null;if(old)micStKill(old);
    MIC.stream=st;micTrackSet(st);MIC.src=c.createMediaStreamSource(st);MIC.humN=[];MIC.humC=0;MIC.src.connect(MIC.an);MIC.sp.on(MIC.src);
    MIC.err=null;MIC.errShort=null;micEmit('restarted');return true;}).then(fin,function(){return fin(false);});
  return MIC.reacq;};
/* '마이크 다시 켜기' 띠: 자동으로 못 켰을 때만. 누르면(사용자 터치) 다시 얻고, 그래도 안 되면 예전처럼 '끊김'을 알림 */
var MIC_BAND=null;
function micBand(on){if(!on&&!MIC_BAND)return;if(!MIC_BAND){micToast(false);if(!MIC_TOAST){micToast(true);micToast(false);}
    MIC_BAND=document.createElement('button');MIC_BAND.type='button';MIC_BAND.className='bcmic-toast';MIC_BAND.textContent='마이크가 끊겼어요 · 눌러서 다시 켜기';document.body.appendChild(MIC_BAND);
    MIC_BAND.addEventListener('click',function(){MIC_BAND.classList.remove('on');try{if(S.ctx&&S.ctx.state!=='running')S.ctx.resume().catch(function(){});}catch(e){}
      MIC.reacquire().then(function(ok){if(ok||!MIC.on)return;micBand(false);MIC.dead=true;MIC.err='마이크가 끊겼어요. 다시 켜 주세요.';MIC.errShort='마이크가 끊겼어요';micEmit('dead');MIC.stop();});});}
  MIC_BAND.classList.toggle('on',!!on);}
/* 아이폰·아이패드: 브라우저가 매번 다시 물을 수 있음(우리가 못 막음) → 고정하는 방법 한 줄. 처음 한 번만 띄우고 '나' 탭에도 둠 */
var MIC_IOS=/iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(/Macintosh/.test(navigator.userAgent||'')&&navigator.maxTouchPoints>1);
var MIC_IOS_TXT='마이크를 매번 묻나요? 아이폰 설정 > Safari > 마이크 > ‘허용’으로 바꾸면 한 번만 허락해도 돼요.';
function micIosHint(){return;/* bc-59(사용자): '허용' 안내 문구는 띄우지 않음 — 앱을 열 때 한 번 묻고 그대로 씀(js/bc-nav.js) */if(!MIC_IOS)return;try{if(LS.get('bc3_mic_ioshint',false))return;LS.set('bc3_mic_ioshint',true);}catch(e){return;}
  if(!MIC_TOAST){micToast(true);micToast(false);}
  var b=document.createElement('button');b.type='button';b.className='bcmic-toast on';b.style.borderRadius='16px';b.textContent=MIC_IOS_TXT;document.body.appendChild(b);
  var off=function(){if(b.parentNode)b.parentNode.removeChild(b);};b.addEventListener('click',off);setTimeout(off,9000);}
function micIosMe(){return;/* bc-59(사용자): 설정 탭의 '허용' 안내도 없앰 */if(!MIC_IOS)return;var v=document.getElementById('view-me');if(!v||document.getElementById('bcMicIosTip'))return;
  var p=document.createElement('p');p.id='bcMicIosTip';p.style.cssText='margin:16px 4px 0;padding:12px 14px;border-radius:12px;background:#F2F4F6;color:#4E5968;font:500 14px/1.5 Pretendard Variable,Pretendard,sans-serif';p.textContent=MIC_IOS_TXT;v.appendChild(p);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',micIosMe);else micIosMe();
MIC.iosTip='';/* bc-59: 안내 문구 없음 */
/* 다시 켜기: 듣던 콜백은 그대로 두고 마이크만 새로 엶(새 MIC.src는 'restarted' 알림으로 알려 줌) */
MIC.restart=function(){var keep=MIC.cbs.slice(),o=MIC.optsIn;MIC.release();MIC.userAsk=true;setTimeout(function(){MIC.userAsk=false;},0);/* 사용자가 '다시 켜기'를 눌렀을 때: 남겨 둔 스트림도 버리고 새로 받음 */
  return MIC.start(o).then(function(ok){if(ok){keep.forEach(function(cb){if(MIC.cbs.indexOf(cb)<0)MIC.cbs.push(cb);});micEmit('restarted');}return ok;});};
MIC.raw=function(sec){var n=Math.min(MIC.rn||0,Math.round((MIC.sr||48000)*sec));if(!n)return null;var R=MIC.ring,L=R.length,o=new Float32Array(n);for(var i=0;i<n;i++)o[i]=R[(MIC.rw-n+i+L)%L];return o;};
MIC.recent=function(sec){var t=MIC.frames.length?MIC.frames[MIC.frames.length-1].t:0;return MIC.frames.filter(function(f){return t-f.t<=sec;});};
/* 소리 들어옴 점검(공용): 최근 win초(기본 3.5초)를 봄. 켠 뒤 after초(기본 3초)가 지나야 '안 들어옴'을 말함
   state: 'ok'(목소리 있음) · 'wait'(아직 모름) · 'silent'(소리가 아예 안 들어옴, -80 dB 아래 또는 트랙 음소거) · 'noise'(소리는 있는데 목소리로 안 읽힘)
          · 'stalled'(오디오 멈춤) · 'dead'(트랙 끊김) · 'off'(마이크 꺼짐) */
MIC.SILENT_DB=-80;
MIC.level=function(o){o=o||{};var W=o.win||3.5,after=o.after!=null?o.after:3;
  if(!MIC.on)return MIC.dead?{state:'dead',text:'마이크가 끊겼어요',sub:'다시 켜 주세요',act:'다시 켜기'}:{state:'off',text:'',sub:''};
  if(MIC.stall0&&MIC.stallShown)return{state:'stalled',text:'소리가 멈췄어요',sub:'화면을 한 번 눌러 주세요'};
  var F=MIC.frames;if(!F.length)return{state:'wait',text:'',sub:''};
  var tl=F[F.length-1].t,mx=-999,nv=0,n=0;for(var i=F.length-1;i>=0&&tl-F[i].t<=W;i--){n++;var d=F[i].db;if(isFinite(d)&&d>mx)mx=d;if(F[i].voiced)nv++;}
  if(nv>=2)return{state:'ok',db:mx,voiced:nv,n:n,text:'',sub:''};
  if(tl<after)return{state:'wait',db:mx,voiced:nv,n:n,text:'',sub:''};
  if(MIC.muted||mx<MIC.SILENT_DB)return{state:'silent',db:mx,voiced:nv,n:n,text:'마이크에 소리가 안 들어와요',sub:'다시 켜기를 눌러 주세요',act:'다시 켜기'};
  return{state:'noise',db:mx,voiced:nv,n:n,text:'소리는 들려요',sub:'한 음을 길게 내 주세요'};};
/* 회색 안내 줄: o.host(그 안 끝에) 또는 o.after(그 바로 뒤에) 붙임. o.wait(켠 뒤 기다릴 초, 기본 3) · o.win(볼 초, 기본 3.5). 0.25초마다 level을 보고 silent·noise·dead·stalled일 때만 보임
   o.onRetry: '다시 켜기'를 누르면 부를 일(없으면 BCMic.restart) · o.onChange(L): 상태가 바뀔 때 · 돌려받은 것.stop()으로 치움 */
var MIC_HCSS=false;
MIC.watch=function(o){o=o||{};if(!MIC_HCSS){MIC_HCSS=true;var st=document.createElement('style');st.textContent='.bcmic-hint{display:none;align-items:center;gap:10px;margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#F2F4F6;color:#4E5968;font:600 14px/1.4 Pretendard Variable,sans-serif;text-align:left;box-sizing:border-box;max-width:100%}.bcmic-hint.on{display:flex}.bcmic-hint span{flex:1 1 auto;min-width:0}.bcmic-hint button{flex:0 0 auto;min-height:36px;padding:0 14px;border-radius:999px;border:1.5px solid #09131F;background:#fff;color:#09131F;font:700 14px Pretendard Variable,sans-serif;cursor:pointer;white-space:nowrap}';document.head.appendChild(st);}
  var el=document.createElement('div');el.className='bcmic-hint';el.setAttribute('role','status');el.innerHTML='<span></span><button type="button">다시 켜기</button>';
  if(o.host)o.host.appendChild(el);else if(o.after&&o.after.parentNode)o.after.parentNode.insertBefore(el,o.after.nextSibling);
  var sp=el.firstChild,bt=el.lastChild,last='',W={el:el,L:null};
  bt.addEventListener('click',function(e){e.stopPropagation();if(window.buzz)try{buzz();}catch(x){}bt.disabled=true;sp.textContent='마이크를 다시 켜는 중이에요';
    Promise.resolve(o.onRetry?o.onRetry():MIC.restart()).then(function(){bt.disabled=false;},function(){bt.disabled=false;});});
  function tick(){var L=MIC.level({win:o.win,after:o.wait});W.L=L;var show=L.state==='silent'||L.state==='noise'||L.state==='dead'||L.state==='stalled';
    if(L.state!==last){last=L.state;if(o.onChange)try{o.onChange(L);}catch(e){console.warn(e);}}
    el.setAttribute('data-st',L.state);/* 3차 리뷰 E6 */el.classList.toggle('on',show);if(show){var t=L.text+(L.sub&&!L.act?' · '+L.sub:'');if(!bt.disabled&&sp.textContent!==t)sp.textContent=t;bt.style.display=L.act?'':'none';}}
  W.iv=setInterval(tick,250);W.stop=function(){clearInterval(W.iv);if(el.parentNode)el.parentNode.removeChild(el);};W.tick=tick;return W;};
/* 화면을 떠나면(잠금·앱 전환) 마이크 정리, 돌아오면 오디오 깨움 */
/* 12-13 마이크 고정: 앱을 나갔다 들어와도 끊기지 않게.
   - 숨겨짐: 연습은 그대로 두고 마이크 소리만 막음(트랙 enabled=false — 숨겨진 동안 녹음·분석 없음). 쓰지 않던 스트림(warm)은 바로 끔.
     MIC.GRACE(90초) 넘게 안 돌아오거나 페이지를 떠나면(pagehide) 예전처럼 연습을 끝내고 마이크를 완전히 끔
   - 돌아옴(visibilitychange·pageshow·focus): 오디오를 깨우고, 트랙이 끝났거나 음소거로 남았으면 조용히 다시 얻음(MIC.reacquire) → 연습은 끊긴 자리에서 이어짐.
     자동으로 안 되면 '마이크 다시 켜기' 띠 */
MIC.GRACE=90000;
function micHidden(){if(!(MIC.on||MIC.pending))return;MIC.away=false;clearTimeout(MIC.awayT);micEmit('hidden');
  try{if(V3.real&&voicePlaying&&V3.ready&&!V3.analyzing)window.finishSinging();else if(V3.real)window.stopVoice();}catch(e){console.warn(e);}
  try{if(typeof soundPlaying!=='undefined'&&soundPlaying)window.stopSound();}catch(e){console.warn(e);}
  MIC.release();}
function micAway(){if(MIC.warm&&window.BC_MIC_DROP)MIC.release();/* 1차 리뷰 A6: 쉬고 있는 연결은 화면을 가려도 끊지 않음(돌아와서 다시 묻지 않게) */if(!(MIC.on||MIC.pending)||MIC.away)return;MIC.away=true;MIC.hidAt=Date.now();
  try{if(MIC.track)MIC.track.enabled=false;}catch(e){}
  clearTimeout(MIC.awayT);MIC.awayT=setTimeout(function(){if(MIC.away&&document.visibilityState==='hidden')micHidden();},MIC.GRACE);}
function micBack(){if(document.visibilityState==='hidden')return;if(S.ctx&&S.ctx.state!=='running')ensureCtx();
  if(!MIC.away)return;clearTimeout(MIC.awayT);
  if(Date.now()-(MIC.hidAt||0)>MIC.GRACE){micHidden();return;}/* 숨겨진 동안 타이머가 멈춰 있었을 때 */
  MIC.away=false;try{if(MIC.track)MIC.track.enabled=true;}catch(e){}
  var g=MIC.gen,chk=function(){if(g!==MIC.gen||!MIC.on||MIC.away)return;if(S.ctx&&S.ctx.state!=='running')ensureCtx();if(!micLive())MIC.reacquire();};
  if(MIC.track&&MIC.track.readyState!=='live')chk();else{setTimeout(chk,500);setTimeout(chk,1800);}}
/* bc-65: 소리 내기 중 화면을 떠난 시간만큼 박자를 뒤로 미룸(예전엔 돌아오면 남은 음이 모두 '소리 없음') */
function srAway(){try{if(soundPlaying&&SR.real&&!SR.hid)SR.hid={p:performance.now(),d:Date.now()};}catch(e){}}
function srBackTo(){try{var h=SR.hid;SR.hid=null;if(!h||!soundPlaying)return;var dP=performance.now()-h.p,dD=Date.now()-h.d;
  if(SR.tempo){if(SR.r0!=null)SR.r0+=dP;SR.t0+=dP;if(SR.muteAt)SR.muteAt+=dP;SR.rpUntil=performance.now()+120;}else SR.t0+=dD;
  if(SR.nm0!=null)SR.nm0+=dP;if(soundRestUntil)soundRestUntil+=dD;if(SR.stA){SR.stA+=dD;SR.stP+=dP;}}catch(e){}}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')srAway();else srBackTo();});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){micAway();try{if(SRX2.tok)srExStop();}catch(e){}/* 고침 12-22: 예시 소리 예약도 끔 */}else micBack();});
window.addEventListener('pageshow',micBack);window.addEventListener('focus',micBack);
window.addEventListener('pagehide',function(){if(MIC.on||MIC.pending)micHidden();else MIC.release();});
window.BCMic=MIC;

/* 성부: 노래 연습에서 고른 파트를 따르고, 없으면 부른 높이로 짐작 */
var PART_V={'소프라노':'soprano','메조소프라노':'mezzo','알토':'alto','테너':'tenor','바리톤':'baritone','베이스':'bass'};/* 더함(디자인 11차 D8): 메조소프라노 → mezzo */
/* 최종리뷰 12-13: 파트를 고르기 전(첫 화면 소리 진단)에는 고른 성별로 임시 성부를 정함 — 남자: 미4(329.6 Hz) 이상 테너·아니면 바리톤, 여자: 미4 위 소프라노·아니면 알토.
   예전엔 음높이만 봐서 남자가 미4 위로 부르면 여자 기준, 알토의 낮은 음은 남자 기준으로 판정됐음 */
function sexHint(){try{var o=window.BCOnboard13&&BCOnboard13.state&&BCOnboard13.state();if(o&&(o.sex==='m'||o.sex==='f'))return o.sex;}catch(e){}return '';}
function voiceGuess(f0){var p=LS.get('bc3_part',null);if(p&&PART_V[p])return PART_V[p];var sx=sexHint();
  if(sx==='m')return f0&&f0>=329?'tenor':f0?'baritone':'tenor';if(sx==='f')return f0&&f0>330?'soprano':'alto';
  if(!f0)return 'tenor';return f0>330?'soprano':f0>230?'alto':f0>150?'tenor':'baritone';}
function median(a){if(!a.length)return null;var b=a.slice().sort(function(x,y){return x-y;}),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2;}

/* 최근 소리를 앱 엔진으로 판정 — BCSound.analyze(앱 자체 점검 121/126과 같은 길) → {q:'good'|'warn'|'bad'|'none', kind, s, F}
   data를 주면 그 소리를, 없으면 마이크 최근 sec초를 판정 */
/* 목 조임 판정 공통(실시간·녹음 같은 기준):
   - pressGuard·H1−H2 근거: 여성 고음(hiZone 또는 C5 위)에서는 좋은 소리에도 걸려 빼고 봄(이 구간 눌림은 엔진이 원래 잘 못 잡음 — 모름에 가까움)
   - 목 힘(throat): '나쁨'이면 조임, '주의'면 곧은 소리·음 조금 높음(목표음 없을 때) 말고 다른 근거가 하나라도 있을 때만 조임 */
/* 최종리뷰 12-13: 약한 근거 하나로 빨강이 뜨지 않게 연습 화면(v3drills engRead)과 같은 근거 규칙으로.
   bcPressLevel → 2 조임(빨강) · 1 조금 조임(노랑, 참고) · 0 없음. bcPressed는 2일 때만 true(예전 이름 그대로 둠)
   - 빨강: 눌림(pressed)·pressGuard(여성 고음 빼고)·목 힘 '나쁨'(엔진이 강한 근거 둘 이상일 때), 또는 목 힘 '주의'에서
     '고음역이 거칠게 퍼지지만 울림 핵은 없음' + '비브라토 없음'이 함께일 때, 또는 맑게 눌린 흔적(pressSoft)에 다른 근거가 겹칠 때
   - 노랑: pressSoft 혼자, 염소 떨림 혼자, 음 끝 눌림 혼자, 남성의 '고음역 거칢' 혼자
   - 없음: 여성의 '고음역 거칢' 혼자(알토 가슴 소리 헛경보), 포먼트 상승·딱딱한 시작음·비브라토 없음·음 높음 혼자 */
window.bcPressLevel=function(F,female,midi,free,f0,voice,alpha){var hi=female&&((typeof hiZone==='function'&&f0&&hiZone(f0,'a',voice))||(midi!=null&&midi>=71.5));
  var soft=false,lv=0,i,f;
  for(i=0;i<F.length;i++){f=F[i];if(f.hold||f.level==='good')continue;if(f.key==='pressSoft'&&!hi)soft=true;}
  for(i=0;i<F.length;i++){f=F[i];if(f.hold||f.level==='good')continue;
    if(f.key==='pressed')return 2;
    if(f.key==='pressGuard'&&!hi)return 2;
    if(f.key==='throat'){if(f.level==='bad')return 2;
      var ev=String(f.ev||'').split(' · '),has=function(p){return ev.some(function(x){return x.indexOf(p)===0;});};
      var rough=has('고음역이 거칠게')&&!hi,str=has('비브라토 없음'),bl=has('빠르고 잘게 떨림'),endP=has('음 끝에서 눌림'),
          oth=(has('포먼트 상승')?1:0)+(has('딱딱한 시작음')?1:0)+(!free&&has('음정이 위로 뜸')?1:0);
      var n=(rough?1:0)+(bl?1:0)+(endP?1:0)+oth+(soft?1:0);
      if(rough&&str)return 2;if(soft&&n>=2)return 2;if(rough&&!female&&alpha!=null&&alpha>-2)return 2;/* 남성: 높은 배음이 낮은 쪽과 거의 같은 세기(알파비 −2 dB 위)로 퍼지고 울림 핵은 없음 — 밀어 올린 고음 */if(n>=2&&(rough||bl||endP))return 2;
      /* 고침 12-13 깐깐하게: 초보도 전문가 기준 — 근거 둘이면 종류 상관없이 빨강, 포먼트 상승·딱딱한 시작음·음 뜸 하나도 노랑 */
      if(n>=2)return 2;
      if(bl||endP||(rough&&!female)||oth>=1)lv=1;
      /* 전문가는 한 단계 더: 여성 고음역 거칢 혼자·곧은 소리(비브라토 없음)에 다른 근거 하나만 있어도 노랑→빨강 */
      if(bcExpert()||true){if(rough&&female)lv=1;if(str&&n>=1)return 2;if(str)lv=1;}/* bc-64(사용자 12-15 '너무 후해짐'): 전문가 기준을 모두에게 — 곧은 소리(비브라토 없음, 후두 고정)는 노랑, 근거 하나 더면 빨강 */}}
  if(soft)lv=Math.max(lv,1);/* 최종리뷰 12-13: 전문가의 '맑게 눌린 흔적 혼자 = 빨강'은 한 단계 풂(노랑) — 성악가 녹음(테너·알토)에서 빨강이 7→10·8→10/29로 늘어서 */
  return lv;};
/* 고침 12-13: 수준(전문가)을 읽음 — 판정을 더 깐깐하게 할 때만 씀 */
function bcExpert(){try{return String(localStorage.getItem('bc3_level')||'').indexOf('expert')>=0;}catch(e){return false;}}
window.bcPressed=function(F,female,midi,free,f0,voice,alpha){return window.bcPressLevel(F,female,midi,free,f0,voice,alpha)===2;}/* 고침 12-22: 알파비도 넘김 */;
var PRESS_K=['pressed','pressGuard','throat'],BREATH_K=['breathy','noisy','onsetB'],PITCH_K=['wobble','bleat'];
/* 고침 12-11 마이크: 무음과 소리 시작이 섞인 창을 그대로 분석하면 깨끗한 '아—'도 시작마다 '목이 조여요'가 뜸.
   유성 비율이 0.6 아래면(총괄 절충: 틈 0.25초까지 이음, 앞 0.15초 뺌), 그 안에서 0.45초 넘게 이어진 가장 긴 유성 구간만 잘라 분석하고, 그런 구간이 없으면 none(partial)을 돌려줌(앞 판정 유지는 부르는 쪽에서) */
function voicedRun(all,sec){var best=null,cur=null;for(var i=0;i<all.length;i++){var f=all[i];
    if(f.voiced){if(cur&&f.t-cur.b<=0.25)cur.b=f.t;/* 총괄 절충 12-11: 가사 자음으로 끊긴 틈 0.25초까지 이어 붙임 */else{cur={a:f.t,b:f.t};}if(!best||cur.b-cur.a>best.b-best.a)best={a:cur.a,b:cur.b};}}
  return best;}
async function judgeRecent(sec,targetMidi,data,sr,vo){var own=!data;data=data||MIC.raw(sec);sr=sr||MIC.sr;if(!data||!window.BCSound)return{q:'none'};
  var pk=0;for(var i=0;i<data.length;i+=4)pk=Math.max(pk,Math.abs(data[i]));if(pk<0.004)return{q:'none'};
  if(own){var all=MIC.recent(sec),nv=all.filter(function(f){return f.voiced;}).length;
    /* 유성 비율 0.6 미만: 가장 긴 유성 구간만(없으면 none). 0.6 이상이어도 무성(무음·소리 시작) 조각이 섞였으면 같은 방법으로 잘라 냄(못 자르면 창 전체) */
    var lowV=nv/all.length<0.6;
    if(all.length>=6&&nv<all.length){var run=voicedRun(all,sec),tl=all[all.length-1].t,cutOk=!!(run&&run.b-run.a>=0.45);
      if(!cutOk&&lowV)return{q:'none',partial:nv>0};
      var i0=cutOk?Math.max(0,Math.round(data.length-(tl-run.a+0.05)*sr)):0,i1=cutOk?Math.min(data.length,Math.round(data.length-(tl-run.b)*sr)):data.length;
      if(cutOk)i0+=Math.round(sr*0.15);if(i1-i0<sr*0.4){if(lowV)return{q:'none',partial:true};i0=0;i1=data.length;}/* 총괄 절충 12-11: 소리 시작 0.15초는 빼고 분석(시작마다 '목이 조여요' 오판 막기) */data=data.subarray(i0,i1);}}
  var fr=own?MIC.recent(sec).filter(function(f){return f.voiced;}):[],f0g=fr.length?median(fr.map(function(f){return f.f0;})):null,voice=vo||voiceGuess(f0g);/* bc-64: 녹음 조각(data)을 줄 때는 마이크의 지난 조각을 섞지 않음 */
  var a,pt=!!(own&&fr.length);/* 유성 조각이 있는데 분석이 못 하면 partial(소리는 들어옴) */try{a=await BCSound.analyze(data,sr,{voice:voice,midi:targetMidi!=null?targetMidi:undefined,free:targetMidi==null});}catch(e){return{q:'none',partial:pt};}
  if(!a||!a.ok)return{q:'none',partial:pt};var s=a.s,bad=a.bad||[],has=function(K){return bad.some(function(k){return K.indexOf(k)>=0;});};
  if(!f0g&&!vo&&s.f0){var v2=voiceGuess(s.f0);/* 소리를 직접 받은 길(마이크 조각 없음): 잰 높이로 성부가 달라지면 그 성부 기준으로 다시 판정 */
    if(v2!==voice){voice=v2;try{var a2=await BCSound.analyze(data,sr,{voice:voice,midi:targetMidi!=null?targetMidi:undefined,free:targetMidi==null});if(a2&&a2.ok){a=a2;s=a.s;bad=a.bad||[];}}catch(e){}}}
  var kind='good';
  /* 순서: 확실한 눌림(pressed·pressGuard) → 숨 섞임 → 목 힘(throat, 숨 섞인 소리에도 함께 붙는 경우가 있어 뒤로) */
  /* 최종리뷰 12-13: 조임은 두 단계 — 근거가 확실하면 빨강(q 'bad'), 약한 근거 하나면 노랑(q 'warn', weak:true) */
  var fem=!!(VOICES[voice]&&VOICES[voice].female),lv=bcPressLevel(a.F||[],fem,s.midi,targetMidi==null,s.f0,voice,s.alpha),pr=lv===2,weak=false;
  if(a.phon==='pressed'||(pr&&(a.F||[]).some(function(f){return (f.key==='pressed'||f.key==='pressGuard')&&f.level!=='good'&&!f.hold;})))kind='throat';
  else if(a.phon==='breathy'||has(BREATH_K))kind='breath';
  else if(pr)kind='throat';
  else if(a.vib==='wobble'||has(['wobble']))kind='pitch';
  else if(lv===1){kind='throat';weak=true;}
  else if(a.vib==='bleat'||has(PITCH_K))kind='pitch';
  return{q:kind==='good'?'good':kind==='throat'&&!weak?'bad':'warn',kind:kind,weak:weak,s:s,F:a.F,voice:voice,f0:s.f0,vj:a.vib,bad:bad};}

/* =========================================================
   3. 해부도 — 배포본 그림(BCFig.XRay)으로 바꿈
   ========================================================= */
var FIG={};
function figInit(){if(!window.BCFig)return;
  [['lesson','fb'],['voice','fb2']].forEach(function(p){var svg=$(p[1]);if(!svg)return;var wrap=svg.parentNode;
    var host=document.createElement('div');host.className='xr-host';host.setAttribute('aria-label','몸 속 해부 그림');wrap.insertBefore(host,svg);
    svg.style.display='none';var xr=new BCFig.XRay(host);/* 최종 디자인: 검은 바탕 없이 그림만(흰 화면 위) */host.classList.add('xr-light');var bgs=host.querySelectorAll('svg > rect');for(var b=0;b<2&&b<bgs.length;b++)bgs[b].remove();FIG[p[0]]={host:host,x:xr,svg:svg,cap:null};
    var cap=document.createElement('p');cap.className='xr-cap';wrap.appendChild(cap);FIG[p[0]].cap=cap;});
  var st=document.createElement('style');st.textContent='.anat-wrap:has(.xr-host){flex-direction:column;align-items:center}.xr-host{width:min(100%,calc(48vh * 0.63));margin:0 auto}@media (orientation:landscape){.xr-host{width:min(100%,300px)}}.xr-host svg{width:100%;height:auto;display:block;border-radius:16px}.xr-cap{align-self:stretch;margin:10px 2px 0;font-size:calc(14px + var(--ts-d,0px));line-height:1.45;color:#4E5968;min-height:2.9em}'+
    '.anat-wrap .xr-host+svg{display:none}'+'.xr-light svg{border-radius:0}.xr-light text{fill:#4E5968}.xr-light [fill="#dfe7ee"]{fill:#8B95A1}.xr-light line[stroke^="rgba(223,231,238"]{stroke:rgba(78,89,104,.45)}.xr-light .body{fill:rgba(226,181,150,.18);stroke:#D4B49A}.xr-light .organs{stroke:rgba(160,70,60,.35)}';document.head.appendChild(st);
  /* 속보기/겉보기: 속보기 = 배포본 해부도, 겉보기 = 디자인의 겉모습 그림 */
  $('segIn').addEventListener('click',function(){var F=FIG.lesson;if(!F)return;F.host.style.display='';F.svg.style.display='none';});
  $('segOut').addEventListener('click',function(){var F=FIG.lesson;if(!F)return;F.host.style.display='none';F.svg.style.display='';});
  draw(0,'');draw2(0,'');}

/* 숨쉬기 그림 매개변수: 들숨(폐 부풂·횡격막 내려감·기류 안으로) · 버팀(갈비뼈 열린 채 멈춤, 성대 열림) · 날숨(appoggio: 갈비뼈 열린 상태 유지 + 횡격막 천천히 상승, 기류 밖으로) */
function breathParams(p,mode,t){var B=BCFig.bodyParams,G=BCFig.GOOD_ST;
  if(mode==='in'){var P=B(G,'inhale',p);P.gap=14;return P;}
  if(mode==='hold'){var H=B(G,'set',1);H.gap=8;H.air=0;H.amp=0;H.wave=0;return H;}
  if(mode==='out'){var u=1-p,O=B(G,'phon',u);O.dd=Math.max(0,1-0.85*u);O.r=Math.max(0.55,1-0.35*u);O.b=O.dd*0.9;O.amp=0;O.wave=0;O.ring=0;O.gap=6;O.air=0.9;O.th=0;O.leak=0;return O;}
  return B(G,'rest',1);}
var CAP={in:'들숨: 횡격막이 내려가고 아래 갈비뼈가 옆으로 벌어져요. 어깨는 그대로예요.',
  hold:'머물기: 들숨 넓이 그대로, 목은 열린 채로 잠깐 머물러요.',/* 더함(디자인 11차 D5): 참기 → 머물기 */
  out:'날숨(아포지오): 들숨 자세를 유지하며 천천히 내쉬어요. 갈비뼈는 열린 채, 횡격막만 천천히 올라가요.'};
var _drawOrig=window.draw;
window.draw=function(p,mode){var F=FIG.lesson;if(!F){if(_drawOrig)_drawOrig(p,mode);return;}
  if(_drawOrig&&F.svg.style.display!=='none')_drawOrig(p,mode);/* 겉보기 그림도 함께 움직임 — bc-67: 숨어 있을 때는 안 그림(매 장 앱 전체 모양을 다시 계산하게 만들었음) */
  var t=performance.now()/1000;F.x.update(breathParams(p,mode,t),t);
  var c=mode?CAP[mode]:'숨 쉬기를 시작하면 몸 속이 함께 움직여요. 왼쪽 위 작은 그림은 위에서 본 성대예요.';if(F.cap.textContent!==c)F.cap.textContent=c;};
window.draw2=function(p,mode){var F=FIG.voice;if(!F)return;var t=performance.now()/1000,st=VOICE_ST||null,P;
  if(!mode||!st)P=BCFig.bodyParams(BCFig.GOOD_ST,'rest',1);
  else{var ph=BCFig.phaseAt(t)[0]==='phon'?'phon':'phon';P=BCFig.bodyParams(st,'phon',0.3+0.2*Math.sin(t*0.7));}
  d2Ease(P,t);
  var fx=vfFx();if(fx)P.fx=fx;/* 고침 12-12 fb6: 예전처럼 문제 부위를 빨갛게(목 조임 → 후두, 숨 섞임 → 성대, 음 흔들림 → 횡격막) */
  F.x.update(P,t);if(fx)vfFxPaint(F,fx);};
var VOICE_ST=null;
/* bc-67: 상태가 바뀔 때 횡격막·갈비뼈·어깨·후두가 한 번에 튀지 않고 약 0.4초에 이어서 옮겨 감.
   색·성대 모양을 정하는 값(gap·amp·th·leak·air)은 섞지 않고 바로. 처음 그릴 때·0.5초 넘게 쉰 뒤·움직임 줄이기·다른 화면에서는 바로 끝 값 */
var D2={p:null,t:0,go:false},D2K=['dd','r','b','sh','lo','pw','ten','wave','ring'];
function d2Still(){try{return document.documentElement.getAttribute('data-reduced')==='1'||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
function d2Ease(P,t){var L=D2.p,dt=t-D2.t,k,i,n,d,N={},go=false,jump=!L||!VF.on||dt<0||dt>0.5||d2Still();k=1-Math.exp(-Math.min(dt,0.07)/0.14);/* 판정 계산으로 한 번 늦어도 그만큼 건너뛰지 않음 */
  for(i=0;i<D2K.length;i++){n=D2K[i];if(!jump){d=P[n]-L[n];if(Math.abs(d)>(n==='lo'||n==='pw'?0.2:0.01)){P[n]=L[n]+d*k;go=true;}}N[n]=P[n];}
  D2.p=N;D2.t=t;D2.go=go;}
/* bc-67: 부르기·듣기가 끝나면 문제 그림(빨간 목 등)을 남기지 않고 쉬는 그림으로. 옮겨 가는 동안은 vfLoop가 마저 그림 */
function vfRest(){VOICE_ST=null;try{window.draw2(0,'');}catch(e){}}
function stFor(kind){var X=BCFig.XPRESETS,G=BCFig.GOOD_ST;return kind==='throat'?X.pressed.st:kind==='breath'?X.breathy.st:kind==='pitch'?Object.assign({},G,{support:'weak'}):G;}

/* =========================================================
   4. 숨쉬기 레슨 — 화면 꺼짐 방지·기록·안내 소리
   ========================================================= */
var wakeLock=null,wakeWant=false,wakeReq=false;
/* bc-65: 원하는 상태를 따로 기억 — 요청 중에 또 부르지 않고, 받은 순간 필요 없으면 바로 놓음(예전엔 두 번 걸려 연습 뒤에도 화면이 안 꺼짐) */
function wake(on){if(!LS.get('bc3_awake',true))on=false;wakeWant=!!on;try{
  if(!on){var w0=wakeLock;wakeLock=null;if(w0)w0.release().catch(function(){});return;}
  if(wakeLock||wakeReq||!navigator.wakeLock)return;wakeReq=true;
  navigator.wakeLock.request('screen').then(function(w){wakeReq=false;if(!wakeWant){w.release().catch(function(){});return;}wakeLock=w;w.addEventListener('release',function(){if(wakeLock===w)wakeLock=null;});},function(){wakeReq=false;});}catch(e){wakeReq=false;}}
/* bc-68: 돌아오면 화면 켜 두기를 다시 요청(가려질 때 브라우저가 풀어 버림) */
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'||!wakeWant)return;if(wakeLock&&wakeLock.released)wakeLock=null;wake(true);});
window.BCWake=wake;/* bc-68: 마이크 없이 부르는 노래방도 씀 */
/* bc-68: 기록 읽기 — 배열이 아니거나 빈 칸(null)이 섞여 있어도 멈추지 않게 걸러 냄 */
var LOG_MAX=5000;
function logGet(){var L=LS.get('bc3_log',[]);return Array.isArray(L)?L.filter(function(x){return x&&typeof x==='object'&&typeof x.t==='number'&&isFinite(x.t);}):[];}
/* bc-68: 500개에서 자르면 하루 10번씩 할 때 연속 일수가 50일에서 멈춰 5000개로. 저장 공간이 차면 옛 기록의 자세한 내용만 비우고(날짜는 남음), 그래도 안 되면 예전처럼 최근 500개 */
function logSave(L){if(L.length>LOG_MAX)L.splice(0,L.length-LOG_MAX);
  function put(a){try{localStorage.setItem('bc3_log',JSON.stringify(a));return true;}catch(e){return false;}}
  if(put(L))return true;return put(L.map(function(x,i){return i<L.length-500&&x.d?{t:x.t,k:x.k,d:null}:x;}))||put(L.slice(-500));}
(function(){var L=LS.get('bc3_log',null),G;if(L==null)return;G=logGet();if(!Array.isArray(L)||G.length!==L.length)logSave(G);})();/* 다른 파일도 바로 읽으므로 시작할 때 한 번 고쳐 둠 */
function logPractice(kind,detail){var L=logGet();L.push({t:Date.now(),k:kind,d:detail||null});logSave(L);renderMe();}
var _beginRun=window.beginRun,_finishRun=window.finishRun,_stopLesson=window.stopLesson,_tick=window.tick;
var lastPhase='';
window.beginRun=function(){wake(true);ensureCtx();lastPhase='';return _beginRun.apply(this,arguments);};
window.tick=function(){_tick.apply(this,arguments);var w=$('phaseWord').textContent;if(w!==lastPhase){lastPhase=w;cue(w);}};
function cue(word){if(!LS.get('bc3_cue',true))return;var m=word==='들이쉬어요'?72:(word==='참고 있어요'||word==='머물러요')?67:/내쉬어요$/.test(word)?64:null;if(m==null||!window.BCSound)return;
  try{BCSound.piano.note(m,{dur:0.5,vel:0.25});}catch(e){}}
window.finishRun=function(){wake(false);logPractice('breath',{rounds:3});return _finishRun.apply(this,arguments);};
window.stopLesson=function(){wake(false);return _stopLesson.apply(this,arguments);};

/* =========================================================
   5. 부르면서 확인하기 — 실제 마이크 판정 + 녹음 → 구간 코드화 → 다시 듣기(최종 디자인 2026-12-11)
   디자인 흐름(idle → singing → ready → review → done)은 그대로 두고, 데모 자리만 실제 값으로 바꿈
   ========================================================= */
var NOTE_KO=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'],NOTE_EN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
function noteOf(f){var m=Math.round(69+12*Math.log2(f/440));return{m:m,f:440*Math.pow(2,(m-69)/12),n:NOTE_KO[(m%12+12)%12]+' '+NOTE_EN[(m%12+12)%12]+(Math.floor(m/12)-1)};}
function tracePath(fr,targetF){var d='',n=fr.length;if(!n)return 'M0 17 L300 17';
  fr.forEach(function(f,i){var x=(i/(Math.max(1,n-1)))*300,y=17;if(f.voiced&&f.f0&&targetF){var c=1200*Math.log2(f.f0/targetF);y=17-Math.max(-14,Math.min(14,c/100*14));}
    d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)+' ';});return d;}
var V3={gen:0,real:false,busy:false,last:0,cnt:{good:0,warn:0,bad:0},take:null,analyzing:false};
var _dStartVoice=window.startVoice,_dStopVoice=window.stopVoice,_dVoiceTick=window.voiceTick,_dFinishSinging=window.finishSinging,
    _dBuildSegments=window.buildSegments,_dReviewTone=window.reviewTone,_dStopReviewTone=window.stopReviewTone,_dSegMs=window.segMs,_dVoiceHzDraw=window.voiceHzDraw;
window.startVoice=function(issue){
  if(issue){/* '들어 보기' 단추: 디자인 예시 화면 + 그 소리를 실제로 들려줌 */
    window.stopVoice();V3.real=false;_dStartVoice(issue);VOICE_ST=stFor(issue);
    var k={throat:'pressed',breath:'breathy',pitch:'wobble'}[issue];if(window.BCSound){BCSound.stop();BCSound.voice.compare(voiceGuess(null),k,{dur:1.8});}
    return;}
  if(window.BCTake&&BCTake.recording())BCTake.finish();
  _dStartVoice(null);V3.real=true;V3.ready=false;V3.cnt={good:0,warn:0,bad:0};V3.take=null;
  voiceSay('마이크를 켜는 중이에요.');setQuality('none','마이크 켜는 중','잠깐만요',false);
  var gen0=V3.gen;MIC.start().then(function(ok){if(gen0!==V3.gen||!V3.real||!voicePlaying)return;/* bc-65: 켜는 사이 멈추고 다시 시작한 것은 새 쪽만 */

    if(!ok){window.stopVoice();voiceMicFail();return;}/* 고침 12-11 마이크: stopVoice가 '아직 안 불렀어요'로 덮으므로, 끈 다음에 이유를 다시 씀 */
    BCTake.start().then(function(){});V3.ready=true;voiceStart=Date.now();wake(true);V3.lastJ=null;V3.gap=0.5;
    voiceSay('듣고 있어요. 편하게 불러 보세요.');MIC.cbs.push(voiceFrame);voiceWatch(true);});};
function voiceMicFail(){if(MIC.denied){try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(true);}catch(e){}/* 1차 리뷰 A7: 거부 안내는 한 줄 · 3차 리뷰 E5: 그 한 줄은 다른 화면과 같은 위 띠 */setQuality('none','','',false);return;}setQuality('bad','마이크가 안 켜졌어요',MIC.errShort||'마이크를 확인해 주세요',false);voiceSay(MIC.err||'마이크를 쓸 수 없어요.');}
/* 고침 12-11 마이크: 공용 점검(BCMic.watch) — 소리가 아예 안 들어오면 회색 '마이크에 소리가 안 들어와요 · 다시 켜기', 소리는 있는데 목소리가 아니면 '한 음을 길게' */
function voiceWatch(on){if(V3.watch){V3.watch.stop();V3.watch=null;}if(!on)return;var qc=$('voiceChipTxt');qc=qc&&qc.parentNode;
  V3.watch=MIC.watch({after:qc,onRetry:function(){return MIC.restart().then(function(ok){if(!ok&&V3.real){window.stopVoice();voiceMicFail();}return ok;});},
    onChange:function(L){if(!V3.real||!voicePlaying||V3.analyzing)return;if(L.state==='ok'&&V3.lvlSaid){V3.lvlSaid=false;setQuality('none','듣고 있어요','소리를 듣는 중이에요',false);voiceSay('듣고 있어요. 편하게 불러 보세요.');return;}
      if(L.state==='silent'||L.state==='noise'||L.state==='stalled'){V3.lvlSaid=true;/* 2차 리뷰 C11: 무음 안내는 위 띠 한 줄만(본문에 같은 말을 또 쓰지 않음) */setQuality('none',L.state==='stalled'?'':L.text,'',false);/* 3차 리뷰 E6: 무음·잡음은 본문 한 줄만(위 띠는 CSS로 숨김), 멈춤은 띠만 */voiceSay(L.state==='silent'?'마이크에 소리가 안 들어와요. 다시 켜기를 누르거나 휴대폰 마이크를 막지 않았는지 봐 주세요.':L.state==='noise'?'소리는 들려요. 한 음을 길게 “아—” 해 보세요.':'소리가 멈췄어요. 화면을 한 번 눌러 주세요.');}}});}
MIC.listen(function(e){if(!V3.real||!voicePlaying)return;
  if(e.type==='dead'){if(V3.ready&&!V3.analyzing&&BCTake.recording()){window.finishSinging();}else{window.stopVoice();voiceMicFail();}}});
/* 디자인 데모 tick 대신: 실시간일 때는 마이크 콜백이 화면을 바꿈 */
/* 2차 리뷰 C10 · 뮤즈 2차 D1: '들어 보기'(예시)에서는 가짜 칭찬(좋은 소리예요 → 문제 → 좋아졌어요)과 가짜 음정 숫자를 보여 주지 않음.
   고른 문제의 색·글만 보여 줌(해부도와 바탕이 같은 색). 원래 함수는 그대로 두고 호출만 바꿈 */
var _dVoiceStateAt=window.voiceStateAt;
if(typeof _dVoiceStateAt==='function')window.voiceStateAt=function(t){if(!V3.real&&typeof voiceIssue!=='undefined'&&voiceIssue&&!window.BC_VOICE_DEMO){if(t<1.2)return _dVoiceStateAt(t);var r=_dVoiceStateAt(6);r.hz='wait';return r;}return _dVoiceStateAt.apply(this,arguments);};

window.voiceTick=function(){if(!V3.real){var r=_dVoiceTick.apply(this,arguments);try{if(typeof voiceIssue!=='undefined'&&voiceIssue&&!window.BC_VOICE_DEMO){var l=$('voiceHzLive');if(l)l.classList.remove('on');}}catch(e){}return r;}};
function voiceFrame(f){if(!V3.real||!voicePlaying||V3.analyzing)return;var now=performance.now()/1000;
  if(!VF.on){/* bc-67: 이 화면에서 숨겨 둔 파형 막대·'듣는 중'·Hz 파형은 부르는 동안 고치지 않음 */
  for(var i=0;i<waveBars.length;i++)waveBars[i].style.height=(8+Math.min(1,f.pk*3*(0.6+0.4*Math.abs(Math.sin(now*3+i*0.8))))*22)+'px';
  var live=$('voiceHzLive');if(live){live.classList.add('on');if(live.textContent!=='듣는 중')live.innerHTML='<i></i>듣는 중';/* bc-67: 매번 새로 끼우면 앱 전체 모양을 다시 계산함 */}}
  var rec=MIC.recent(0.2).filter(function(x){return x.voiced;});
  if(rec.length){var f0=median(rec.map(function(x){return x.f0;})),nn=noteOf(f0);voiceGauge.set(f0,nn.f,nn.n);
    if(!VF.on){$('voiceHzNote').textContent='기준 '+nn.n+' '+nn.f.toFixed(1)+' Hz 근처';
    var p=$('voiceHzPath');if(p){p.setAttribute('d',tracePath(MIC.recent(3),nn.f));p.classList.add('on');}}}
  else voiceGauge.idle();
  var jt=V3.gen+'/'+MIC.gen;/* bc-67: 번호표 — 멈췄다 다시 부르면 앞 녹음의 답은 버리고, 앞 판정을 기다리지도 않음 */
  if(now-V3.last<(V3.gap||0.5)||V3.busy===jt)return;V3.last=now;V3.busy=jt;var t0=performance.now(),k=BCAn.off?3:1.5;/* 일꾼이 따로 재면 화면이 안 멈추므로 간격을 덜 벌림(느림 없는 컴퓨터의 0.55~0.65초에 맞춤) */
  judgeRecent(2.0,null).then(function(J){if(V3.busy!==jt)return;V3.busy=false;V3.gap=Math.max(BCAn.off?0.5:0.55,k*(performance.now()-t0)/1000);/* 고침 12-11 마이크: 느린 폰은 분석 간격을 걸린 시간의 3배로 */
    if(jt===V3.gen+'/'+MIC.gen&&V3.real&&voicePlaying&&!V3.analyzing)voiceJudged(J);},function(){if(V3.busy===jt)V3.busy=false;});}
/* bc-67: 판정 전 회색 글 두 가지('듣고 있어요' ↔ '소리가 잘 들어와요')는 한번 뜨면 0.8초는 그대로(0.09초 만에 번쩍 바뀌던 것). 판정·무음 안내는 바로 */
function grayQ(w,c){var e=$('voiceStatus'),now=performance.now();if(V3.gw&&e.textContent===V3.gw&&w!==V3.gw&&now-V3.gt<800)return;
  if(e.textContent!==w)V3.gt=now;V3.gw=w;setQuality('none',w,c,false);}
function voiceJudged(J){
  if(J.q==='none'){/* 고침 12-11 마이크: 소리 시작·끝이 섞인 창(partial)은 앞 판정을 3초까지 유지. 소리가 안 들어오면 공용 안내 */
    if(J.partial&&V3.lastJ&&performance.now()-V3.lastJ<3000)return;
    var L=MIC.level();if(L.state==='silent'||L.state==='noise'||L.state==='stalled')setQuality('none',L.text,L.sub,false);else if(J.partial)grayQ('소리가 잘 들어와요','계속 불러요');/* 총괄 절충 12-11: 소리는 들어오는데 아직 판정 전 — 마이크가 듣고 있다는 걸 보여 줌 */else grayQ('듣고 있어요','소리를 듣는 중이에요');
    VOICE_ST=null;tlPush('');draw2(0,'');return;}
  V3.lastJ=performance.now();
  var I=ISSUES[J.kind];
  /* 고침 12-12 fb6: 작은 줄은 '고칠 점' 한 줄만(색·그림이 이미 말하는 '목에 힘이 들어가요' 같은 말은 되풀이하지 않음) */
  if(J.kind==='good'){setQuality('good','좋은 소리예요','이대로 계속 불러요',false);voiceSay('좋아요. 이대로 계속 불러요.');V3.cnt.good++;}
  else if(J.kind==='throat'){/* 최종리뷰 12-13: 조임의 고칠 말은 '소리를 반으로 줄여요'. 약한 근거 하나면 노랑 '조금 조여요' */
    if(J.weak){setQuality('warn','목이 조금 조여요','소리를 반으로 줄여요.',false);voiceSay('목이 조금 조이는 듯해요. 소리를 반으로 줄여 봐요.');V3.cnt.warn++;}
    else{setQuality('bad',I.word,'소리를 반으로 줄여요.',true);voiceSay('목에 힘이 들어가요. 소리를 반으로 줄여 봐요.');V3.cnt.bad++;}}
  else{setQuality(I.q,I.word,I.fix||I.chip,false);voiceSay(I.say);V3.cnt[I.q]++;}
  VOICE_ST=stFor(J.kind);draw2(0.6,'out');
  tlPush(J.q==='good'?'g':J.q==='bad'?'b':'w');
  var s=J.s;txtSet('voiceVib1',s.vibRate!=null&&s.vibExt!=null&&s.vibExt>=20?'비브라토 1초에 '+s.vibRate.toFixed(1)+'번':'비브라토 거의 없음');/* 더함(디자인 11차 D2): Hz·¢ 대신 쉬운 말 */
  txtSet('voiceVib2',J.kind==='pitch'?'중심음이 흔들려요':J.kind==='throat'?'파형이 거칠어요':J.kind==='breath'?'파형이 얇고 흐려요':'파형이 고르고 규칙적이에요');}
/* 그만 부르기 → 녹음을 2초 창으로 판정해 구간을 만든 뒤 디자인의 다시 듣기 화면을 띄움 */
function toDesignSeg(g){var I=ISSUES[g.kind]||ISSUES.pitch;return{from:g.a,to:g.b,q:g.q,hz:g.kind,f0:g.f0||null,
  title:g.title||(g.kind==='good'?'좋았던 점':(g.q==='warn'?'애매한 소리 · ':'고칠 점 · ')+I.word),desc:g.fb,marks:g.marks||null};}/* bc-64b: 구간이 제목(종류)·이유를 가지고 오면 그대로 */
/* ---------- bc-64(사용자 12-15): 녹음 구간 판정을 실시간과 같은 깐깐한 기준으로 ----------
   예전 BCTake.analyze는 '확실한 조임'만 잡고(약한 조임 = 노랑을 버림) 2초 창 + 한 창 섬 흡수라, 목 조임 4초도 '좋은 소리'로 묻혔음.
   이제 1.5초 창을 0.5초씩 밀며 judgeRecent(실시간 판정과 같은 함수)로 재고, 창 가운데 0.5초에 그 색을 칠해 잘게 나눔. 섬 흡수 없음 */
var SEG_FB={good:['목에 힘 없이 소리가 열렸어요. 이 느낌을 기억해요.','숨이 고르게 이어졌어요. 이대로 가요.'],
  breath:['숨이 새어 소리가 흐려졌어요. "응" 하듯 성대를 살짝 붙이고 다시 내 봐요.','숨소리가 섞였어요. 소리를 반만 크게, 대신 또렷하게 내 봐요.'],
  pitch:['음이 흔들렸어요. 한 음을 짧게 끊어 내 봐요.','중심음이 출렁였어요. 숨을 고르게, 천천히 내보내요.'],
  throat:['목이 조였어요. 어깨를 내리고 하품 시작처럼 목 안을 열어요.','소리를 눌러 냈어요. 크기를 줄이고 "하" 하듯 가볍게 시작해요.'],
  throatW:['목이 조금 조였어요. 소리를 반으로 줄여 봐요.','목에 힘이 살짝 들어갔어요. 더 가볍게 시작해요.']};
/* bc-64b(사용자 12-15 '애매한 이유·나쁜 이유가 정확하게'): 숫자는 휴대폰으로 믿을 수 있는 것(음정 센트·떨림 속도·폭)만 보여 주고, 배음 차이·선명도·울림대는 절대 기준이 없어(사용자 조사 자료 12-14) 관찰하는 말로만.
   창마다 판정의 근거(F 항목)를 쉬운 말 + 잰 값으로 옮겨 구간 설명에 붙임.
   종류: 음 이탈(음이 갑자기 7반음 넘게 튐) · 목 조임 · 숨 섞임 · 음 흔들림(떨림이 느리고 넓음) · 숨 받침(횡격막이 풀려 소리·음이 처짐) · 울림 부족 · 좋은 소리.
   색: 근거 중 '나쁨' 등급이 있거나 확실한 조임·음 이탈이면 빨강, '주의' 등급이면 노랑, 모두 좋으면 초록 */
var SEG_KIND={crack:['음 이탈','pitch'],throat:['목 조임','throat'],breath:['숨 섞임','breath'],pitch:['음 흔들림','pitch'],support:['숨 받침(횡격막)','pitch'],ring:['울림 부족','good'],good:['좋은 소리','good']};
var SEG_FIX={crack:'음이 갑자기 뒤집혔어요. 그 음 앞에서 갈비뼈 넓이를 지키고, 소리를 키우지 말고 가볍게 넘어가요.',
  throat:'목에 힘이 들어갔어요. 소리를 반으로 줄이고, 하품 시작처럼 목 안을 열어요.',
  breath:'숨이 새어 흐려졌어요. "응" 하듯 성대를 살짝 붙이고 또렷하게 내요.',
  /* bc-68: 까닭과 처방이 어긋나지 않게(염소 떨림·폭만 넓은 떨림에 '느려'라고 하지 않음). 까닭이 섞이면 어느 쪽에도 맞는 글 */
  pitch:function(why){var t=(why||[]).join('|'),b=t.indexOf('염소')>=0,w=t.indexOf('떨림 폭이')>=0,s=t.indexOf('느리고')>=0;
    if(b+w+s>1)return '떨림이 고르지 않았어요. 목·턱 힘을 빼고, 숨을 고르게 내보내요.';
    return b?'떨림이 너무 빨랐어요. 목·턱 힘을 빼고, 숨을 편하게 흘려요.':w?'떨림 폭이 너무 넓었어요. 소리를 조금 작게, 숨을 고르게 내보내요.':'떨림이 크고 느려 음이 출렁였어요. 숨을 고르게, 천천히 내보내요.';},
  support:'숨 받침이 풀렸어요. 갈비뼈를 넓게 둔 채 숨을 가늘고 고르게 내보내요.',
  ring:'소리가 앞으로 울리지 않아요. 입천장을 들고 "이"처럼 앞쪽에 소리를 모아요.',
  good:'고르고 편한 소리예요. 이 느낌을 기억해요.'};
function num(ev,re){var m=String(ev||'').match(re);return m?m[1]:null;}
function whyOf(f){var ev=String(f.ev||''),k=f.key,x;
  if(k==='pressed'||k==='pressGuard')return '성대를 세게 눌러 닫았어요';
  if(k==='pressSoft')return '성대를 눌러 닫는 소리 쪽으로 기울었어요(낮은 배음이 약하고 높은 배음이 셈)';
  if(k==='throat')return ev.split(' · ').map(function(e){
    if(e.indexOf('비브라토 없음')===0)return '떨림(비브라토)이 없어요 — 후두가 굳어 있어요';
    if(e.indexOf('고음역이 거칠게')===0)return '높은 배음이 거칠어요(목으로 밀어 올림)';
    if(e.indexOf('빠르고 잘게 떨림')===0)return '목이 잘게 떨려요';
    if(e.indexOf('음 끝에서 눌림')===0)return '음 끝에서 목을 눌러요';
    if(e.indexOf('포먼트 상승')===0)return '후두가 올라갔어요(울림 자리가 높아짐)';
    if(e.indexOf('딱딱한 시작음')===0)return '소리 시작을 세게 쳤어요';
    if(e.indexOf('음정이 위로 뜸')===0)return '음이 위로 떠요';
    return e.replace(/ cent/g,'센트');}).join(' · ');
  if(k==='straight')return '떨림이 거의 없는 곧은 소리예요(폭 ±'+(num(ev,/±([\d.]+)/)||'?')+'센트 · 성악 떨림은 1초에 5~6번쯤이 보통)';
  if(k==='breathy'||k==='noisy'||k==='onsetB'){x=num(ev,/CPP\) ([\d.]+)/);return '숨소리가 섞여 소리가 흐려요(배음이 잡음에 묻힘)';}
  if(k==='wobble'){var r=num(ev,/초당 ([\d.]+)회/),w=num(ev,/±([\d.]+)/);
    if(+r>=4.5&&+w>=130)return '떨림 폭이 너무 넓어요(1초에 '+r+'번, 폭 ±'+w+'센트 · 성악 떨림은 폭이 반음 안팎까지가 보통)';/* bc-68: 엔진이 폭(±130센트 넘음)만으로 잡은 것 — 빠르기는 정상 */
    return '떨림이 느리고 넓어요(1초에 '+(r||'?')+'번, 폭 ±'+(w||'?')+'센트 · 성악 떨림은 1초에 5~6번쯤이 보통)';}
  if(k==='bleat')return '떨림이 너무 빠르고 잘아요(염소 소리)';
  if(k==='support')return '숨 받침이 풀렸어요 — '+ev.replace(/ cent/g,'센트');
  if(k==='ring')return '앞쪽 울림(2~3 kHz)이 약해요';
  if(k==='pitch')return '목표 음과 '+(num(ev,/([+-][\d.]+) cent/)||'?')+'센트 어긋났어요';
  return ev.replace(/ cent/g,'센트');}
var SEG_KEYS={throat:['pressed','pressGuard','pressSoft','throat','straight'],breath:['breathy','noisy','onsetB'],pitch:['wobble','bleat'],support:['support'],ring:['ring']};
function crackIn(fr,a,b){var v=fr.filter(function(f){return f.t>a-0.6&&f.t<=b+0.1&&f.voiced&&f.f0>=70;});/* 고침 12-22: 구간 경계 앞뒤 조각도 보고, 튄 시각이 이 구간 안인 것만 셈 */
  for(var i=1;i<v.length-2;i++){if(v[i].t<=a||v[i].t>b)continue;if(v[i].t-v[i-1].t>0.15)continue;/* 음 이탈은 아주 짧게 끊겼다 튀기도 함 */var j=1200*Math.log2(v[i].f0/v[i-1].f0);if(Math.abs(j)<700||Math.abs(j)>1500)continue;/* 15반음 넘게는 음 찾기 실수로 봄 */
    var ok=true;for(var q=i+1;q<i+3;q++)if(Math.abs(1200*Math.log2(v[q].f0/v[i].f0))>150||v[q].t-v[q-1].t>0.045)ok=false;
    /* bc-68: 튀기 앞 0.26초가 한 음(±3반음)으로 0.18초 넘게 이어졌을 때만 음 이탈 — 소리 시작에서 음을 잘못 읽은 조각을 음 이탈로 부르지 않게. 옮겨 가는 조각 몇 개(30%)는 봐줌 */
    var okT=ok,P=[],h;for(h=i-1;h>=0&&v[i].t-v[h].t<=0.26&&v[h+1].t-v[h].t<=0.15;h--)P.push(v[h].f0);if(h+1>i-1||v[i-1].t-v[h+1].t<0.18)ok=false;
    else{var pm=P.slice().sort(function(x,y){return x-y;})[P.length>>1];if(P.filter(function(x){return Math.abs(1200*Math.log2(x/pm))<=300;}).length<P.length*0.7||Math.abs(1200*Math.log2(v[i].f0/pm))<600)ok=false;}
    if(!ok&&okT){for(h=i-1,q=0;h>=0&&v[i].t-v[h].t<=0.6;h--)if(Math.abs(1200*Math.log2(v[h].f0/v[i].f0))<=300)q++;ok=q>=9;}/* 잠깐(0.18초 아래) 뒤집혔다 제 음으로 돌아온 것도 셈: 앞 0.6초에 같은 음이 0.18초 넘게 있었을 때 */
    if(ok)return{t:v[i].t,c:Math.round(j)};}return null;}
function classify(J,cr,edge){var F=(J.F||[]).filter(function(f){return f.level!=='good'&&!f.hold;}),lvOf=function(K){var L=0;F.forEach(function(f){if(K.indexOf(f.key)>=0)L=Math.max(L,f.level==='bad'?2:1);});return L;},
    why=function(K){var o=[];F.forEach(function(f){if(K.indexOf(f.key)<0)return;var w=whyOf(f);o=o.concat(f.key==='throat'?w.split(' · '):[w]);});return o;};/* 고침 12-22: 목 힘은 근거마다 한 줄(합칠 때 새 근거가 버려지지 않게) */
  if(cr)return{k:'crack',q:'bad',why:['음이 갑자기 '+Math.abs(cr.c/100).toFixed(0)+'반음 '+(cr.c>0?'위로':'아래로')+' 튀었어요(음 이탈)']};
  var k=J.kind;
  if(k==='throat')return{k:'throat',q:J.weak?'warn':'bad',why:why(SEG_KEYS.throat)};
  if(k==='breath')return{k:'breath',q:lvOf(SEG_KEYS.breath)===2?'bad':'warn',why:why(SEG_KEYS.breath)};
  if(k==='pitch'){var pw=lvOf(SEG_KEYS.pitch);if(pw)return{k:'pitch',q:pw===2?'bad':'warn',why:why(SEG_KEYS.pitch)};
    /* 고침 12-22: 숨 받침 근거가 있을 때만 숨 받침으로. 프레이즈 끝(edge)은 아래로 내려가 예외를 받고, 아니면 잰 떨림을 이유로 씀 */
    var sp=lvOf(SEG_KEYS.support);if(!edge){if(sp)return{k:'support',q:sp===2?'bad':'warn',why:why(SEG_KEYS.support)};
      var vs=J.s||{};return{k:'pitch',q:'warn',why:[J.vj==='bleat'?whyOf({key:'bleat'}):whyOf({key:'wobble',ev:vs.vibRate!=null&&vs.vibExt!=null?'초당 '+vs.vibRate.toFixed(1)+'회 ±'+Math.round(vs.vibExt):''})]};}}
  if(edge&&(k==='good'||k==='pitch'&&!lvOf(SEG_KEYS.pitch)))return{k:'good',q:'good',why:['목 열림 · 고른 떨림 · 숨 받침 모두 기준 안이에요']};/* 프레이즈 끝·시작이 걸친 창: 소리가 자연히 줄고 끝나는 것은 숨 받침 탓으로 치지 않음 */
  var s2=lvOf(SEG_KEYS.support);if(s2)return{k:'support',q:s2===2?'bad':'warn',why:why(SEG_KEYS.support)};
  if(lvOf(SEG_KEYS.ring))return{k:'ring',q:'warn',why:why(SEG_KEYS.ring)};
  return{k:'good',q:'good',why:['목 열림 · 고른 떨림 · 숨 받침 모두 기준 안이에요']};}
async function strictSegs(take,o){o=o||{};var voice,W=o.win||2,H=o.hop||0.5,sr=take.sr,dd=take.data,L=segLvl(dd,sr),pk=L.pk,i;
  if(!pk)return[];var y=new Float32Array(dd.length);for(i=0;i<dd.length;i++)y[i]=dd[i]*0.5/pk;if(L.G)for(i=0;i<dd.length;i++)y[i]*=segG(L,i);
  var fr=[];try{fr=await window.analyzeBuffer(y,sr);}catch(e){fr=[];}
  /* 고침 12-22: 성부를 안 골랐으면 녹음 전체의 가운데 높이로 짐작(예전엔 늘 테너) */
  var vf0=fr.filter(function(f){return f.voiced&&f.f0>=70;}).map(function(f){return f.f0;});voice=o.voice||voiceGuess(vf0.length?median(vf0):null);
  var T=[],last=Math.max(0,take.dur-W);
  for(var a=0;a<=last+0.001;a+=H){var i0=Math.floor(a*sr),i1=Math.min(y.length,Math.floor((a+W)*sr)),sl=y.subarray(i0,i1),e=0;
    for(i=0;i<sl.length;i+=16)e+=sl[i]*sl[i];e=Math.sqrt(e/Math.max(1,sl.length/16));
    var J=e<0.02?{q:'none'}:await judgeRecent(W,o.midi!=null?o.midi:null,sl,sr,voice);
    var c0=a===0?0:a+(W-H)/2,c1=a+H>last+0.001?take.dur:a+(W+H)/2;
    var wf=fr.filter(function(f){return f.t>a&&f.t<=a+W;}),edge=wf.length?wf.filter(function(f){return f.voiced&&f.f0>=70;}).length/wf.length<0.9:false;
    var C=J.q==='none'?null:classify(J,crackIn(fr,c0,c1),edge);
    T.push({a:c0,b:c1,c:C,f0:J.f0||null});
    if(T.length%4===0)await new Promise(function(z){setTimeout(z,0);});}
  /* bc-65(사용자 12-22): 0.5초마다 색이 바뀔 때 자르지 않고 프레이즈로 묶음(js/bc-seg.js). 창마다 판정하는 기준은 그대로 */
  var seg=window.BCSeg.group(T,fr,SEG_FIX,SEG_KIND);
  take.segs=seg;return seg;}
/* bc-67(사용자 허락 12-23): 조용한 노래에 큰 '툭' 한 번이 섞이면 최댓값이 '툭'이라 노래가 통째로 '소리가 안 들려요'가 되던 것.
   0.05초마다 가장 큰 값을 재고, 0.2초 넘게 이어진 크기(앞뒤 네 칸이 모두 넘긴 값) 가운데 합쳐서 0.8초 넘게 나온 크기를 '이어진 소리'로 봄.
   최댓값이 이어진 소리의 3배(SEG_POP) 안이면 전과 똑같이 최댓값에 맞춤(진짜 노래 20곡은 모두 여기).
   3배가 넘으면 이어진 소리의 1.2배에 맞추고, 그보다 큰 짧은 칸만 그 크기로 낮춤(파형을 자르지 않고 볼륨만 부드럽게).
   이어진 소리가 0.01보다 작으면(냉장고 웅웅거림이 노래로 보일 수 있음) 키우지 않고 전처럼 둠 → {pk, w: 한 칸 길이, G: 칸마다 볼륨 또는 null} */
var SEG_POP=3;
function segLvl(d,sr){var pk=0,w=Math.max(8,Math.round(sr*0.05)),P=[],S=[],i,j,a,m,t;
  for(a=0;a<d.length;a+=w){m=0;for(i=a+(8-a%8)%8;i<Math.min(d.length,a+w);i+=8)m=Math.max(m,Math.abs(d[i]));P.push(m);pk=Math.max(pk,m);}
  for(i=0;i+4<=P.length;i++){m=Math.min(P[i],P[i+1],P[i+2],P[i+3]);for(j=0;j<4;j++)S[i+j]=Math.max(S[i+j]||0,m);}
  if(S.length<=16)return{pk:pk,w:w,G:null};t=S.slice().sort(function(x,y){return y-x;})[16];
  if(t<0.01||pk<=t*SEG_POP)return{pk:pk,w:w,G:null};pk=t*1.2;
  return{pk:pk,w:w,G:P.map(function(p,n){return pk/Math.max(pk,p,n?P[n-1]:0,n+1<P.length?P[n+1]:0);})};}
function segG(L,i){var x=i/L.w-0.5,n=Math.floor(x),a=L.G[Math.max(0,n)],b=L.G[Math.min(L.G.length-1,n+1)];return a+(b-a)*(x-n);}
window.bcStrictSegs=strictSegs;
window.finishSinging=function(){
  if(!V3.real){/* 1차 리뷰 A1: 진짜 소리 기록이 없으면 꾸민 결과(잘한 소리 등)를 보여 주지 않고 한 줄만 */try{window.stopVoice();}catch(e){}try{setQuality('none','소리가 안 들려요','',false);voiceSay('소리가 안 들려요');}catch(e2){}return;}
  if(V3.analyzing)return;V3.analyzing=true;var gen=V3.gen;
  if(voiceFallback){clearInterval(voiceFallback);voiceFallback=null;}if(voiceTimer)cancelAnimationFrame(voiceTimer);voiceTimer=null;
  setQuality('none','녹음을 나누는 중이에요','잘한 곳·고칠 곳을 찾고 있어요',false);voiceSay('잠깐만요. 녹음을 2초씩 들어 보고 있어요.');
  ctaBtn.classList.add('weak');
  voiceWatch(false);vfRest();
  /* bc-67: 아직 오는 중인 마지막 소리까지 받은 뒤(보통 0.05초 안) 마이크를 끔 */
  BCTake.finishAll().then(function(take){if(gen!==V3.gen)return;MIC.stop();wake(false);
  /* 고침 12-11 마이크: stopVoice가 '아직 안 불렀어요'로 덮으므로, 끈 다음에 진짜 이유를 큰 글로 다시 씀 */
  function fail(msg,chip){if(gen!==V3.gen)return;V3.analyzing=false;V3.real=false;window.stopVoice();setQuality('warn','다시 불러 주세요',chip||'녹음을 쓰지 못했어요',false);voiceSay(msg);}
  if(!take||take.dur<2.5){fail('녹음이 너무 짧아요. 3초 넘게 불러 주세요.','녹음이 너무 짧아요');return;}
  /* bc-67: 나누는 동안 결과 판의 가로줄이 실제로 잰 만큼 참. strictSegs가 창마다 midi 설정을 한 번 읽는 것으로 셈(값은 전처럼 없음) */
  vrCut(true);var nW=vrWins(take),iW=0,opt={};
  Object.defineProperty(opt,'midi',{get:function(){iW++;if(gen===V3.gen&&V3.analyzing)$('voiceReviewBar').style.transform='scaleX('+Math.min(1,iW/nW).toFixed(3)+')';return null;}});
  strictSegs(take,opt).then(function(seg){if(gen!==V3.gen)return;vrCut(false);
    var unk=!seg.length;
    V3.take=take;V3.segs=unk?[{from:0,to:Math.round(take.dur*10)/10,q:'none',hz:'none',f0:null,title:'판정 모름',desc:'소리를 또렷하게 잡지 못했어요. 녹음은 다시 들을 수 있어요.'}]:seg.map(toDesignSeg);/* 고침 12-11 마이크: 구간이 0개여도 녹음은 버리지 않고 '판정 모름' 한 구간으로 다시 듣게 함 */
    if((V3.cnt.good+V3.cnt.warn+V3.cnt.bad)>=4)logPractice('voice',V3.cnt);
    BCTake.save(take).catch(function(){});
    voiceStart=Date.now()-take.dur*1000;V3.analyzing=false;
    if(unk){/* 1차 리뷰 A1: 목소리를 못 잡았으면 결과 화면 대신 한 줄 */V3.real=false;try{window.stopVoice();}catch(e){}setQuality('none','소리가 안 들려요','',false);voiceSay('소리가 안 들려요');return;}
    _dFinishSinging();vrPaint();try{$('voiceReview').scrollTop=0;}catch(e){}/* 3차: 앞 결과에서 밀어 둔 자리가 남지 않게 맨 위부터 */
    if(unk){setQuality('none','판정 모름','녹음은 다시 들을 수 있어요',false);voiceSay('소리를 또렷하게 잡지 못해 판정은 모름이에요. 확인 시작하기로 녹음을 들어 보세요. 다음엔 휴대폰을 입 가까이 두고, 한 음을 길게 불러 보세요.');return;}
    var G={good:0,warn:0,bad:0,none:0};voiceSegments.forEach(function(x){G[x.q]=(G[x.q]||0)+1;});voiceSay('수고했어요. 좋은 소리 '+G.good+'곳, 애매한 소리 '+G.warn+'곳, 나쁜 소리 '+G.bad+'곳이에요.');
  },function(){fail('녹음을 나누지 못했어요. 다시 불러 주세요.');});});};
/* 12-27(사용자): 지난 녹음을 결과 화면 그대로 다시 엶 — 저장해 둔 구간을 쓰고 다시 판정하지 않음(연습 기록에도 더하지 않음). bc-past.js가 부름 */
window.bcOpenTake=function(take,when){if(!take||!take.data||!take.data.length)return false;
  if(current!=='voice')show('voice');window.stopVoice();
  var seg=take.segs||[];V3.real=true;V3.take=take;V3.cnt={good:0,warn:0,bad:0};
  V3.segs=seg.length?seg.map(toDesignSeg):[{from:0,to:Math.round(take.dur*10)/10,q:'none',hz:'none',f0:null,title:'판정 모름',desc:'소리를 또렷하게 잡지 못했어요. 녹음은 다시 들을 수 있어요.'}];
  voiceStart=Date.now()-take.dur*1000;_dFinishSinging();vrPaint();try{$('voiceReview').scrollTop=0;}catch(e){}
  setQuality('none',when||'지난 녹음','지난 녹음이에요',false);voiceSay('지난 녹음이에요. 그때 소리를 색깔별로 다시 들어 봐요.');return true;};
window.buildSegments=function(el){return V3.real&&V3.segs?V3.segs.map(function(g){return Object.assign({},g);})/* bc-65: 묶기는 bc-seg.js가 이미 함(mergeSegments는 이유 표시를 버림) */:_dBuildSegments.apply(this,arguments);};/* 같은 색이 이어지면 하나로(디자인 mergeSegments) */
/* bc-65: 쭉 듣기는 다음 구간 시작까지를 한 구간으로(사이 숨도 그대로 이어 들림), 나머지는 앞 0.15초·뒤 0.25초를 더 들려줌 */
var RV_PRE=0.15,RV_POST=0.25;
function rvSpan(g){var a=Math.max(0,g.from-RV_PRE),b=Math.min(V3.take.dur,g.to+RV_POST);/* 이어 듣기에서 맞닿은 구간은 겹쳐 들리지 않게 앞 구간이 끝난 데서 */
  var k=(reviewMode==='group'||reviewMode==='queue')?reviewQueue.indexOf(voiceSegments.indexOf(g)):-1,p=k>0?voiceSegments[reviewQueue[k-1]]:null;if(p&&g.from>=p.to-0.01&&g.from-p.to<RV_PRE+RV_POST)a=Math.min(g.to,p.to+RV_POST);return{a:a,b:Math.max(a+0.05,b)};}
window.segMs=function(g){if(!(V3.real&&V3.take))return _dSegMs.apply(this,arguments);
  if(reviewMode==='all'){var n=voiceSegments[voiceSegments.indexOf(g)+1];return Math.max(400,((n?n.from:g.to)-g.from)*1000);}
  var s=rvSpan(g);return Math.max(400,(s.b-s.a)*1000);};
window.reviewTone=function(hz){if(!(V3.real&&V3.take))return _dReviewTone.apply(this,arguments);var g=voiceSegments[reviewCurrent];if(!g)return;
  VOICE_ST=stFor(g.hz);
  if(reviewMode==='all'){/* bc-65: 처음부터 쭉 = 녹음을 한 번에 틀고, 구간이 바뀌어도 소리는 다시 시작하지 않음 */
    if(!(reviewQueuePos>0&&V3.allOn)){BCTake.playSeg(V3.take,{a:g.from,b:voiceSegments[voiceSegments.length-1].to});V3.allOn=true;}}
  else{V3.allOn=false;var sp=rvSpan(g);BCTake.playSeg(V3.take,sp);/* 뚝 끊기지 않게 앞뒤를 부드럽게 */
    try{var rg=window.BCReplay&&BCReplay.last&&BCReplay.last.g;if(rg){var rt=rg.context.currentTime+0.05,rv=rg.gain.value,re=rt+sp.b-sp.a;rg.gain.setValueAtTime(0.0001,rt);rg.gain.linearRampToValueAtTime(rv,rt+0.06);rg.gain.setValueAtTime(rv,Math.max(rt+0.07,re-0.15));rg.gain.linearRampToValueAtTime(0.0001,re);}}catch(e){}}
  if(g.f0){var nn=noteOf(g.f0);voiceGauge.set(g.f0,nn.f,nn.n,true);$('voiceHzNote').textContent='기준 '+nn.n+' '+nn.f.toFixed(1)+' Hz 근처';}};
/* ---------- bc-67: 결과 판의 가로줄 = 녹음 전체를 구절 색으로 칠한 띠 + 지금 듣는 자리 ----------
   색은 구절 카드 왼쪽 띠와 같음(css/v13voice.css). 자리는 고른 구절만 들어도 녹음 안의 실제 시각. transform만 움직임 */
var VRC={good:'#0E9F57',warn:'#E08A00',bad:'#D92D33',none:'#B0B8C1'};
function vrTot(){var n=voiceSegments.length;return n?voiceSegments[n-1].to:0;}
function vrPaint(){var tot=vrTot(),b=$('voiceReview'),e='rgba(255,255,255,.28)',at=0,o=[];if(!b)return;if(!(tot>0)){b.style.removeProperty('--vrseg');return;}
  function pc(x){return (Math.max(0,Math.min(1,x/tot))*100).toFixed(2)+'%';}
  voiceSegments.forEach(function(g){if(g.from>at+0.01)o.push(e+' '+pc(at)+' '+pc(g.from));o.push((VRC[g.q]||VRC.none)+' '+pc(g.from)+' '+pc(g.to));at=g.to;});
  b.style.setProperty('--vrseg','linear-gradient(90deg,'+o.join(',')+')');}
function vrHead(){var bar=$('voiceReviewBar');if(!bar||!(V3.real&&V3.take))return;var g=voiceSegments[reviewCurrent],tot=vrTot();
  if(voicePhase!=='review'||!g||!(tot>0)){bar.style.transform='scaleX(0)';return;}
  var a=reviewMode==='all'?g.from:rvSpan(g).a,t=reviewGapUntil?g.to:a+(Date.now()-reviewSegStart)/1000;
  bar.style.transform='translateX('+(Math.max(0,Math.min(1,t/tot))*100).toFixed(2)+'%)';}
/* 나누기에서 실제로 재는 창 수: strictSegs처럼 2초 창을 0.5초씩 밀며, 조용해서 건너뛰는 창(크기 0.02 미만)은 빼고 셈. 0이면 1 */
function vrWins(take){var d=take.data,sr=take.sr,L=segLvl(d,sr),pk=L.pk,n=0,i,a,i0,i1,e,v,last=Math.max(0,take.dur-2);if(!pk)return 1;
  for(a=0;a<=last+0.001;a+=0.5){i0=Math.floor(a*sr);i1=Math.min(d.length,Math.floor((a+2)*sr));e=0;for(i=i0;i<i1;i+=16){v=L.G?d[i]*segG(L,i):d[i];e+=v*v;}if(Math.sqrt(e/Math.max(1,(i1-i0)/16))*0.5/pk>=0.02)n++;}
  return Math.max(1,n);}
function vrCut(on){var v=$('view-voice');if(!v)return;if(on)$('voiceReviewBar').style.transform='scaleX(0)';v.classList.toggle('bc67-cut',!!on);}
var _dReviewTick=window.reviewTick,_dFinishReview=window.finishReview,_dStopSeg=window.stopSegmentPlayback;
if(typeof _dReviewTick==='function')window.reviewTick=function(){var r=_dReviewTick.apply(this,arguments);vrHead();return r;};
if(typeof _dFinishReview==='function')window.finishReview=function(){var r=_dFinishReview.apply(this,arguments);vrHead();vfRest();return r;};
if(typeof _dStopSeg==='function')window.stopSegmentPlayback=function(){var r=_dStopSeg.apply(this,arguments);vrHead();vfRest();return r;};
window.stopReviewTone=function(){if(V3.real&&V3.take){if(BCTake._src&&BCTake._src.length)BCTake.stop();return;}return _dStopReviewTone.apply(this,arguments);};
window.voiceHzDraw=function(el,mode){if(V3.real&&V3.take)return;return _dVoiceHzDraw.apply(this,arguments);};
/* 고침 12-11 마이크: '판정 모름' 묶음(회색) — 구간이 0개일 때 녹음을 버리지 않고 여기 하나로 보여 줌 */
(function(){if(typeof VR_GROUPS!=='undefined'&&VR_GROUPS.push&&!VR_GROUPS.some(function(g){return g.q==='none';}))VR_GROUPS.push({q:'none',title:'판정 모름',desc:'소리를 또렷하게 잡지 못했어요. 다시 들어 봐요.'});
  var st=document.createElement('style');st.textContent='.vr-group.none .vr-group-dot{background:#B0B8C1}.vr-group.none .vr-group-play{color:#4E5968}.vr-moment.none{background:#F2F4F6}.vr-moment.none.on{background:#F2F4F6;box-shadow:inset 0 0 0 2.5px #B0B8C1}';document.head.appendChild(st);})();
window.stopVoice=function(){if(BCTake.recording())BCTake.finish();if(V3.take&&BCTake._src&&BCTake._src.length)BCTake.stop();
  V3.gen++;vrCut(false);voiceWatch(false);if(MIC.on||MIC.pending)MIC.stop();wake(false);V3.real=false;V3.take=null;V3.segs=null;V3.analyzing=false;VOICE_ST=null;
  return _dStopVoice.apply(this,arguments);};
/* ---------- 고침 12-12 fb6: 예전 '그냥 부르기'(bc-46, 커밋 921b3f0) 모양으로 되돌림 ----------
   - 화면 전체 바탕 = 판정 색. 빨강 #E5484D → 노랑 #F5A400 → 초록 #16B364(13차 판정색), 판정 없으면 회색 #C4CBD3
     예전처럼 부르는 동안은 앞 색과 섞어 넘어감(새 판정 65%: 두 번 이어지면 거의 그 색, 목 조임은 바로 빨강), 다시 듣기·미리 듣기는 바로 그 색. 바뀜은 css 0.45초
   - 해부도 문제 부위 빨갛게: 목 조임 → 후두(빨간 빛·목 근육), 숨 섞임 → 성대(빨간 안개·빨간 이름표), 음 흔들림 → 횡격막(숨 받침)
   - 모양은 css/v13voice.css(.phone.fb6v). 판정은 그대로 judgeRecent */
var VF={s:null,raf:0,on:false,last:0,obs:null};
var VF_C=[[229,72,77],[245,164,0],[22,179,100]];
function vfMix(x){var i=x<0.5?0:1,k=x<0.5?x/0.5:(x-0.5)/0.5,a=VF_C[i],b=VF_C[i+1];return 'rgb('+a.map(function(v,j){return Math.round(v+(b[j]-v)*k);}).join(',')+')';}
function vfPhone(){return document.querySelector('.phone');}
function vfQ(){var p=vfPhone();return p?(p.getAttribute('data-q')||''):'';}
function vfPaint(){var ph=vfPhone();if(!ph||!VF.on)return;var q=vfQ(),t=q==='good'?1:q==='warn'?0.5:q==='bad'?0:null;
  if(t==null){VF.s=null;ph.style.setProperty('--vf','#C4CBD3');if(ph.getAttribute('data-vf')!=='none')ph.setAttribute('data-vf','none');return;}
  var live=V3.real&&voicePlaying&&!V3.analyzing;VF.s=t;/* bc-64(사용자 12-15): 색을 섞지 않고 판정 색 그대로(초록·노랑·빨강이 또렷하게) *//* 목 조임(빨강)은 섞지 않고 바로 */
  ph.style.setProperty('--vf',vfMix(VF.s));if(ph.getAttribute('data-vf')!==q)ph.setAttribute('data-vf',q);}
function vfFx(){if(!VOICE_ST||!window.BCFig)return null;var q=vfQ();if(q!=='bad'&&q!=='warn')return null;var X=BCFig.XPRESETS;
  if(VOICE_ST===X.pressed.st)return{neck:1};if(VOICE_ST===X.breathy.st)return{breathy:1};if(VOICE_ST.support==='weak')return{dia:1};return null;}
/* 그림 속 문제 이름표: 작은 빨간 받침(11 단위 글씨, 화면에서 8px쯤)은 숨기고, 그 자리 이름표(성대·횡격막, 화면 14px)를 빨간 한 낱말로 바꿈(예전 '목이 눌려요' 빨간 이름표처럼).
   문제가 사라지면 그림(tag)이 원래 이름·색으로 되돌림. 지시선 빨강은 css(:has) */
var VF_TAG={neck:['lar','목 조임'],breathy:['lar','숨 섞임'],dia:['dia','숨 받침']};
/* 고침 12-13 fb6b: 그림 속 글 이름표는 부위 이름표(vfLabel) 하나로 합침 — 여기서는 작은 빨간 받침만 숨김(글 바꾸기 안 함) */
function vfFxPaint(F,fx){var E=F.x&&F.x.el;if(!E)return;for(var k in fx){var m=VF_TAG[k];if(!m||!fx[k])continue;var R=E['tg-'+m[0]];
  if(R)R.setAttribute('opacity','0');}}
function vfInitFig(){var F=FIG.voice;if(!F||F.vfInit)return;F.vfInit=1;
  /* 숨 섞임 안개를 이 그림에서만 빨갛게(예전 파랑 → 문제 부위 빨강) */
  var g=F.host.querySelector('radialGradient[id$="mistg"]');if(g)[].forEach.call(g.querySelectorAll('stop'),function(s){s.setAttribute('stop-color','#ff4b3e');});
  /* 위아래를 조금 잘라 머리~횡격막을 크게(예전 그림처럼) */
  var svg=F.host.querySelector('svg');if(svg){svg.setAttribute('viewBox','14 9 308 390');svg.style.overflow='visible';}/* bc-65(사용자 12-22): 둘레 빈 곳을 잘라 몸을 더 크게(이름표 자리 x17~310은 그대로 보임) */}
function vfLoop(){VF.raf=0;if(!VF.on)return;var now=performance.now();
  if(V3.real&&voicePlaying&&!V3.analyzing&&now-VF.last>33){VF.last=now;draw2(0.6,VOICE_ST?'out':'');}
  else if(D2.go&&!voicePlaying&&voicePhase!=='review'&&now-VF.last>33){VF.last=now;draw2(0,'');}/* bc-67: 쉬는 그림으로 옮겨 가는 동안만 */
  else if(D2.go&&V3.analyzing&&now-VF.last>33){VF.last=now;draw2(0,'');}
  {var lk=vfKind();if(lk!==VF.lk){VF.lk=lk;VF.lk0=now;}
    /* bc-67: 이름표 자리 재기는 화면 배치를 다시 계산하게 해서 비쌈. 종류가 바뀐 뒤 0.8초(그림이 옮겨 가는 동안)만 자주, 그 뒤로 후두·성대는 안 움직이므로 1초마다, 횡격막만 0.1초마다 */
    if(now-(VF.lt||0)>(now-VF.lk0<800?50:lk==='pitch'?100:1000)){VF.lt=now;try{vfLabel();}catch(e){console.warn(e);}}}
  VF.raf=requestAnimationFrame(vfLoop);}
/* ---------- 고침 12-13 fb6b: 부위 이름표(해부도 공통 규칙) ----------
   지금 판정과 관계있는 부위 하나만 빛나게 + 짧은 지시선 + 이름표 칩(흰 바탕·네이비 15px/700) + 상태 한 줄(14px).
   그 동안 그림 속 다른 이름표는 숨김(하나만). 부를 때·다시 들을 때만. 공용 BCPartLabel이 생기면 이 함수만 바꾸면 됨.
   [칩, 한 줄, 빛낼 요소, 지시선 끝 요소, 색] */
var VF_PART={throat:['후두','목이 조여요','lar','lar','#E5484D'],breath:['성대','틈으로 숨이 새요','vf','vf','#E5484D'],
  pitch:['횡격막','숨 받침이 흔들려요','diaph','ldd-dia','#E5484D'],good:['성대','고르게 닫혀요','vf','vf','#16B364']};
function vfKind(){if(!(voicePlaying||voicePhase==='review'))return '';var q=vfQ();if(q==='good')return 'good';
  if((q!=='bad'&&q!=='warn')||!VOICE_ST||!window.BCFig)return '';var X=BCFig.XPRESETS;
  if(VOICE_ST===X.pressed.st)return 'throat';if(VOICE_ST===X.breathy.st)return 'breath';if(VOICE_ST.support==='weak')return 'pitch';return '';}
/* ---------- 고침 12-13 anat: 뮤즈 새 해부도 그림(수채 옆얼굴 단면)으로 ----------
   기본 oral_side_basic 크게. 목 조임 → oral_side_larynx_wrong + 후두 빨간 빛. 숨 섞임 → 작은 원에 vocal_folds_open(성대 빨강).
   좋은 소리 → 작은 원에 vocal_folds_closed(초록). 음 흔들림 → 작은 원에 breath_front_exhale(횡격막 빨강).
   그림은 한 svg 안 <image>(처음에 다 불러 둠 → 처음 바뀔 때도 안 깜빡임), 바뀔 때 0.4초 교차 페이드(css/v13voice.css .fa-*).
   빛은 그림 위 층(그림 좌표), 이름표 칩·지시선은 예전 vfLabel 층(.fb6-pl) 그대로. 옛 xrayfig 그림은 그대로 움직이되 안 보이게 */
var VA={svg:null,k:'-'};
/* 원본 그림 1440×960, 보이는 곳 x190~750·y110~819(칸 비율 340/430, 해부 단면이 크게 — 얼굴·머리는 그림에서 흐리게 처리됨). 작은 원: 머리카락 자리(왼쪽 위) */
var VA_R=[330,252,128];
/* b 바탕 그림 · i 작은 원 그림 · g 빛(cx,cy,rx,ry — 작은 원이면 원 중심 기준·반지름 128 기준 크기) · c 칩 자리(x,y,'r' 오른쪽 맞춤, 작은 원이면 원 바로 아래 왼쪽 맞춤) · 그림 좌표 */
var VA_PART={throat:{b:'wrong',i:'',g:[538,552,50,62],c:[740,650,'r']},
  breath:{b:'basic',i:'open',g:[0,3,62,96],c:null},
  good:{b:'basic',i:'closed',g:[0,3,62,96],c:null},
  pitch:{b:'basic',i:'dia',g:[0,0,96,40],c:null}};
function vaG(m){var r=VA_R,k=r[2]/128;return m.i?[r[0]+m.g[0]*k,r[1]+m.g[1]*k,m.g[2]*k,m.g[3]*k]:m.g;}
function vaC(m){var r=VA_R;return m.c||[r[0]-r[2],r[1]+r[2]+14,'l'];}
var VA_OFF=true;/* bc-58(사용자): 이론 밖 화면은 코드로 그린 해부도(xrayfig) — 수채화 덧그림 끔 */
function vaBuild(F){var h=F&&F.host;if(!h)return null;if(VA_OFF)return null;if(VA.svg&&VA.svg.parentNode===h)return VA.svg;
  var s=document.createElementNS('http://www.w3.org/2000/svg','svg'),r=VA_R,vs=2.3*r[2],vx=r[0]-vs/2,vy=r[1]-vs/2,bs=2*r[2]/900,P='img/anat/';
  s.setAttribute('class','fa-an');s.setAttribute('viewBox','190 110 560 709');s.setAttribute('aria-hidden','true');
  function im(k,f,x,y,w,hh,bg){return '<g class="fa-im" data-k="'+k+'">'+(bg?'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'" fill="#fff"/>':'')+'<image href="'+P+f+'.webp" x="'+x+'" y="'+y+'" width="'+w+'" height="'+hh+'"/></g>';}
  s.innerHTML='<defs><filter id="faBlur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="11"/></filter>'+
    '<clipPath id="faClip"><circle cx="'+r[0]+'" cy="'+r[1]+'" r="'+r[2]+'"/></clipPath></defs>'+
    '<rect x="0" y="0" width="1440" height="960" fill="#fff"/>'+
    '<image href="'+P+'oral_side_basic.webp" x="0" y="0" width="1440" height="960"/>'+
    im('wrong','oral_side_larynx_wrong',0,0,1440,960,1)+
    '<ellipse class="fa-glow fa-gb" filter="url(#faBlur)"/>'+
    '<g class="fa-in"><line class="fa-con" x1="'+(r[0]+r[2]*0.61)+'" y1="'+(r[1]+r[2]*0.79)+'" x2="522" y2="582"/><circle class="fa-cdot" cx="522" cy="582" r="9"/>'+
      '<circle cx="'+r[0]+'" cy="'+r[1]+'" r="'+r[2]+'" fill="#fff"/><g clip-path="url(#faClip)">'+
      im('open','vocal_folds_open',vx,vy,vs,vs)+im('closed','vocal_folds_closed',vx,vy,vs,vs)+
      im('dia','breath_front_exhale',r[0]-540*bs,r[1]-1175*bs,1080*bs,1440*bs)+
      '<ellipse class="fa-glow fa-gi" filter="url(#faBlur)"/></g>'+
      '<circle class="fa-ring" cx="'+r[0]+'" cy="'+r[1]+'" r="'+(r[2]+3)+'"/></g>';
  h.appendChild(s);h.classList.add('fa-on');VA.svg=s;VA.k='-';return s;}
function vaShow(k){var s=VA.svg;if(!s||VA.k===k)return;VA.k=k;var m=k?VA_PART[k]:null,b=m?m.b:'basic',i=m?m.i:'';
  [].forEach.call(s.querySelectorAll('.fa-im'),function(g){var dk=g.getAttribute('data-k');g.classList.toggle('on',dk===b||dk===i);});
  var inn=s.querySelector('.fa-in');inn.classList.toggle('on',!!i);inn.classList.toggle('vf',i==='open'||i==='closed');
  var gb=s.querySelector('.fa-gb'),gi=s.querySelector('.fa-gi'),col=m&&k==='good'?'#16B364':'#E5484D';
  gb.classList.toggle('on',!!m&&!i);gi.classList.toggle('on',!!i&&k!=='good');gi.classList.toggle('g',k==='good');
  inn.classList.toggle('good',k==='good');inn.classList.toggle('bad',!!i&&k!=='good');/* 좋은 소리는 색 안개 대신 초록 테(성대 그림이 흐려지지 않게) */
  if(m){var e=i?gi:gb,g=vaG(m);e.setAttribute('cx',g[0]);e.setAttribute('cy',g[1]);e.setAttribute('rx',g[2]);e.setAttribute('ry',g[3]);e.setAttribute('fill',col);}}
function vaPt(s,x,y){var c=s.getScreenCTM();if(!c)return null;var p=s.createSVGPoint();p.x=x;p.y=y;return p.matrixTransform(c);}
function vaLabel(F,k,d,wrap){var s=vaBuild(F);if(!s)return false;vaShow(k);d.classList.add('fa');if(!k)return true;
  var m=VA_PART[k],G=vaG(m),C=vaC(m),w=wrap.getBoundingClientRect(),a=vaPt(s,G[0],G[1]),c=vaPt(s,C[0],C[1]);if(!a||!c||!(w.width>0))return true;
  var bx=d.lastChild,bh=bx.offsetHeight||52,bw=bx.offsetWidth||140,ax=a.x-w.left,ay=a.y-w.top,cx=c.x-w.left,cy=c.y-w.top;
  var left=C[2]==='r'?cx-bw:cx;left=Math.max(6,Math.min(w.width-bw-6,left));var top=Math.max(6,Math.min(w.height-bh-6,cy));
  bx.style.left=left.toFixed(1)+'px';bx.style.right='auto';bx.style.top=top.toFixed(1)+'px';
  var ex,ey;if(C[2]==='r'){ex=left;ey=top+bh/2;}else{ex=Math.max(left+14,Math.min(left+bw-14,ax));ey=top;}
  /* 작은 원 안 빛은 원 아래 끝에서 지시선 시작(성대 그림을 가리지 않게) */
  if(m.i){var e=vaPt(s,VA_R[0],VA_R[1]+VA_R[2]);if(e){ax=e.x-w.left;ay=e.y-w.top;}}
  var ln=d.childNodes[1].firstChild,dot=d.childNodes[1].lastChild;
  ln.setAttribute('x1',ax.toFixed(1));ln.setAttribute('y1',ay.toFixed(1));ln.setAttribute('x2',ex.toFixed(1));ln.setAttribute('y2',ey.toFixed(1));
  dot.setAttribute('cx',ax.toFixed(1));dot.setAttribute('cy',ay.toFixed(1));return true;}
function vfLabel(){var F=FIG.voice;if(!F||!F.x)return;var wrap=F.host.parentNode,k=vfKind();
  if(!VF.pl){var d=document.createElement('div');d.className='fb6-pl';d.setAttribute('aria-hidden','true');
    d.innerHTML='<i class="fb6-pl-glow"></i><svg class="fb6-pl-ln"><line/><circle r="4"/></svg><div class="fb6-pl-box"><b></b><span></span></div>';
    wrap.appendChild(d);VF.pl=d;}
  var d=VF.pl;F.host.classList.toggle('fb6-one',!!k);d.classList.toggle('on',!!k);
  if(k&&VF.pk!==k){VF.pk=k;d.style.setProperty('--pc',VF_PART[k][4]);d.querySelector('b').textContent=VF_PART[k][0];d.querySelector('span').textContent=VF_PART[k][1];}
  if(!k)VF.pk='';
  if(vaLabel(F,k,d,wrap))return;/* 고침 12-13 anat: 새 그림이면 여기서 끝(아래는 옛 xrayfig 길) */
  if(!k)return;
  var m=VF_PART[k],s=F.host.querySelector('svg'),E=F.x.el,ge=E[m[2]]||s.querySelector('.'+m[2]),ae=E[m[3]]||s.querySelector('.'+m[3]);if(!ge||!ae)return;
  var w=wrap.getBoundingClientRect(),g=ge.getBoundingClientRect(),a=ae.getBoundingClientRect();if(!(w.width>0))return;
  if(VF.pk!==k){VF.pk=k;d.style.setProperty('--pc',m[4]);d.querySelector('b').textContent=m[0];d.querySelector('span').textContent=m[1];}
  /* 빛: 부위 크기 + 여유(얇은 성대 줄은 최소 크기) */
  var gw=Math.max(34,g.width+18),gh=Math.max(26,g.height+16),gx=g.left-w.left+g.width/2,gy=g.top-w.top+g.height/2,gl=d.firstChild;
  gl.style.cssText='left:'+(gx-gw/2).toFixed(1)+'px;top:'+(gy-gh/2).toFixed(1)+'px;width:'+gw.toFixed(1)+'px;height:'+gh.toFixed(1)+'px';
  /* 이름표 판: 오른쪽 끝, 지시선 끝 높이에 맞춤(판 밖으로 안 나가게) */
  var ax=a.left-w.left+a.width/2,ay=a.top-w.top+a.height/2,bx=d.lastChild,bh=bx.offsetHeight||52,bw=bx.offsetWidth||140,top=Math.max(6,Math.min(w.height-bh-6,ay-bh/2));
  bx.style.top=top.toFixed(1)+'px';var ln=d.childNodes[1].firstChild,dot=d.childNodes[1].lastChild,ex=w.width-8-bw;
  ln.setAttribute('x1',ax.toFixed(1));ln.setAttribute('y1',ay.toFixed(1));ln.setAttribute('x2',ex.toFixed(1));ln.setAttribute('y2',(top+bh/2).toFixed(1));
  dot.setAttribute('cx',ax.toFixed(1));dot.setAttribute('cy',ay.toFixed(1));}
function vfSet(on){var ph=vfPhone();if(!ph)return;on=!!on;if(on===VF.on)return;VF.on=on;VF.lk0=performance.now();ph.classList.toggle('fb6v',on);
  if(on){vfInitFig();VF.s=null;vfPaint();if(!VF.obs&&window.MutationObserver){VF.obs=new MutationObserver(vfPaint);VF.obs.observe(ph,{attributes:true,attributeFilter:['data-q']});}if(!VF.raf)VF.raf=requestAnimationFrame(vfLoop);}
  else{ph.style.removeProperty('--vf');ph.removeAttribute('data-vf');if(VF.raf){cancelAnimationFrame(VF.raf);VF.raf=0;}if(VF.pl){VF.pl.classList.remove('on');VF.pk='';}}}
window.addEventListener('resize',function(){VF.lk0=performance.now();});/* 화면을 돌리면 이름표 자리를 바로 다시 잼 */
function vfSync(){vfSet(typeof current!=='undefined'&&current==='voice');}
var _fbShow=window.show;if(typeof _fbShow==='function')window.show=function(){var r=_fbShow.apply(this,arguments);try{vfSync();}catch(e){console.warn(e);}return r;};
setInterval(function(){if(document.hidden&&!voicePlaying&&!V3.analyzing)return;/* bc-67: 앱이 뒤로 가면 쉼(부르는 중·나누는 중에는 그대로) */vfSync();},400);

/* =========================================================
   6. 소리 내기 — 디자인 패턴(롱톤·5도 스케일·아르페지오·음역대 이어 부르기) 그대로, 소리는 녹음 그랜드 피아노, 판정은 실제 마이크
   한 음마다: 피아노가 음을 줌 → 0.9초 뒤부터 듣기 → 맞게(±20¢) 일정 시간 유지하면 다음 음, 너무 오래 못 맞추면 '연습할 음'으로 남기고 넘어감
   ========================================================= */
var SR={real:false,idx:-1,t0:0,hold:0,res:[],lt:0,lastJ:0,busy:false,offT:0,fixed:false};
var _dStartSound=window.startSound,_dStopSound=window.stopSound,_dFinishSound=window.finishSound,_dSoundTick=window.soundTick,
    _dPlayPianoTone=window.playPianoTone,_dStartSustain=window.startSustainTone,_dStopSustain=window.stopSustainTone;
/* 고침 fb7 12-12: 소리 내기 피아노는 늘 녹음 그랜드 피아노(audio/piano, choir-sound.js). 예전엔 이 화면에서 음원을 불러오지 않아(BCSound.piano.ready를 아무도 안 부름)
   첫 소리들이 합성 대체음으로 났고, 롱톤 꾹 누르기는 디자인의 사인·삼각파 지속음(soundAudio, 다른 AudioContext)을 같이 깔아 '예전 소리'가 섞였음.
   → 화면에 들어오면 음원을 미리 불러오고, 누르는 동안 이어지는 소리도 피아노만(손 떼면 0.3초에 걸쳐 줄어듦). 음원이 1.5초 안에 안 오면 그때만 대체음 */
var SRP={ready:false,wait:null,c:null};
function srPiano(){if(!window.BCSound)return Promise.resolve(false);ensureCtx();if(BCSound.piano.isReady&&BCSound.piano.isReady()){SRP.ready=true;return Promise.resolve(true);}
  if(SRP.c!==S.ctx){SRP.c=S.ctx;SRP.wait=null;}/* 고침 12-22: 오디오를 새로 만들었으면 음원도 다시 불러옴 */
  if(!SRP.wait)SRP.wait=BCSound.piano.ready().then(function(){SRP.ready=true;return true;},function(){SRP.wait=null;return false;});return SRP.wait;}
function srWhenPiano(fn,maxMs){if(window.BCSound&&BCSound.piano.isReady&&BCSound.piano.isReady())return fn();var done=false,t=setTimeout(function(){if(!done){done=true;fn();}},maxMs||1500);
  srPiano().then(function(){if(!done){done=true;clearTimeout(t);fn();}});}
window.playPianoTone=function(midi){if(window.BCSound){srWhenPiano(function(){try{BCSound.piano.note(midi,{dur:1.2,vel:0.75});}catch(e){}});return;}return _dPlayPianoTone.apply(this,arguments);};
/* 음 이름을 시작음에 맞게: 반음 올리고 내리면 아래 칩·큰 글자도 실제 음(도♯·레…)으로 바뀜(디자인은 도레미 고정이었음) */
function srSol(){var keys=Object.keys(SOUND_PATTERNS);for(var i=0;i<keys.length;i++){var p=SOUND_PATTERNS[keys[i]];p.sol=p.notes.map(function(n){var m=soundStartMidi+n;return ABS_SOL[((m%12)+12)%12];});}}
var _dRenderSound=window.renderSoundSetup;window.renderSoundSetup=function(){srSol();srAfterShow(false);return _dRenderSound.apply(this,arguments);};/* 고침 12-11 스케일 끝까지: 다시 그리면 끝난 뒤 단추는 숨김 */
/* 고침 fb7 12-12: 미리 듣기 — 반음을 바꾸거나 연습을 고르면 불러야 할 음들을 피아노로 바로 들려주고, 소리에 맞춰 건반이 하나씩 초록으로 눌림(한 음 길게는 그 음 하나) */
var _dGuidePrev=window.playGuidePreview;window.playGuidePreview=function(){srSol();if(soundPlaying)return;srExStop();/* 고침 12-22 */srPrevStop();srClearKeys();
  var ms=patternMidis(),long=soundPattern==='long',gap=Math.round(SOUND_PATTERNS[soundPattern].sec*1000),i=0,tok={};/* 사용자 결정 12-13: 시범·들려주기·카운트다운·부르기 모두 패턴 sec 한 값(스케일 1.3초, 아르페지오 1.45초) */SR.prev=tok;/* bc-59(사용자): 시범 빠르기 예전(bc-56)대로 *//* 고침 12-13: 미리 듣기·들려주기·부르기 같은 박(패턴 sec) */
  srWhenPiano(function(){if(SR.prev!==tok)return;
    (function step(){if(SR.prev!==tok)return;if(i>=ms.length){SR.prevT=setTimeout(function(){if(SR.prev!==tok)return;SR.prev=null;markPiano(null);},long?1100:gap);return;}
      markPiano(ms[i]);try{BCSound.piano.note(ms[i],{dur:long?1.1:gap/1000*0.95,vel:0.72});}catch(e){}i++;SR.prevT=setTimeout(step,long?0:gap);})();});};
function srPrevStop(){SR.prev=null;clearTimeout(SR.prevT);}
var _dStopGuide=window.stopGuidePreview;window.stopGuidePreview=function(){srPrevStop();return _dStopGuide.apply(this,arguments);};
/* 고침 fb7 12-12: 꾹 누르는 동안 이어지는 소리 = 녹음 피아노 한 음(자연 감쇠, 14초까지), 떼면 0.3초에 걸쳐 줄어듦. 디자인의 사인 지속음은 더 깔지 않음 */
var SRH=null;
window.startSustainTone=function(midi){window.stopSustainTone();if(!window.BCSound)return;var c=ensureCtx(),g=c.createGain();g.gain.value=1;g.connect(S.master||c.destination);var h={g:g,on:true};SRH=h;
  srWhenPiano(function(){if(!h.on)return;try{BCSound.piano.note(midi,{dur:14,vel:0.62,dest:g});}catch(e){}});};
window.stopSustainTone=function(){try{_dStopSustain();}catch(e){}var h=SRH;SRH=null;if(!h)return;h.on=false;
  try{var t=S.ctx.currentTime;h.g.gain.cancelScheduledValues(t);h.g.gain.setValueAtTime(h.g.gain.value,t);h.g.gain.linearRampToValueAtTime(0,t+0.3);}catch(e){}
  setTimeout(function(){try{h.g.disconnect();}catch(e){}},600);};
window.startSound=function(){SR.sid=(SR.sid||0)+1;SR.hid=null;srPrevStop();srExStop();srClearKeys();_dStartSound();srChainReset();SR.real=false;SR.idx=-1;SR.res=[];SR.tempo=srIsTempo();SR.rres=[];SR.nf={};SR.lastFt=-1;SR.muteAt=0;SR.rpUntil=0;SR.r0=null;srAfterShow(false);/* 고침 12-11 스케일 끝까지 */
  srRun(true);srPiano();try{srScrollPiano();}catch(e){}/* 고침 fb7: 한 화면 그대로(건반을 숨기지 않음), 피아노 음원 준비. fb7b: 시작하면 부를 건반이 보이게 옮김 */
  $('soundSay').textContent='마이크를 켜는 중이에요.';$('toneStatus').textContent='마이크를 켜는 중이에요';$('toneFix').textContent='';
  SR.noMic=false;SR.nm0=null;
  var sid0=SR.sid;MIC.start(srIsTempo()?{echoCancellation:true}:undefined).then(function(ok){if(sid0!==SR.sid||!soundPlaying)return;/* bc-65 */if(!ok&&MIC.denied&&!window.BC_SOUND_DENY_STOP){SR.noMic=true;srBandOn(true);srIntro();return;}/* 3차 리뷰 E9 */if(!ok){window.stopSound();soundMicFail();return;}/* 고침 12-13: 피아노가 계속 깔리니 메아리 거르기 *//* 고침 12-11 마이크: stopSound가 원래 글로 되돌리므로 끈 다음에 이유를 씀 */
    soundWatch(true);srIntro();});};
/* 3차 리뷰 E8: 음 바늘은 소리가 들어올 때만 또렷하게 — 입력이 없으면 회색(CSS #soundBarDot:not(.bc-live)) */
(function(){try{var _gs=soundGauge.set,d=$('soundBarDot'),tm=null;if(!d||window.BC_NEEDLE_OLD)return;soundGauge.set=function(){d.classList.add('bc-live');clearTimeout(tm);tm=setTimeout(function(){d.classList.remove('bc-live');},700);return _gs.apply(this,arguments);};}catch(e){}})();
function srBandOn(keep){try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(true,keep);}catch(e){}}
/* 3차 리뷰 E9: 마이크 없이 — 피아노가 한 음씩 짚어 주고 판정은 안 함. 끝나면 처음 화면으로 */
function srNoMicTick(){var pat=SOUND_PATTERNS[soundPattern],pn=performance.now(),sec=(soundPattern==='long'?4:pat.sec)*1000;
  if(SR.nm0==null){SR.nm0=pn;SR.nmI=-1;}
  var idx=Math.floor((pn-SR.nm0)/sec);if(idx>=pat.notes.length){SR.real=false;window.stopSound();markPiano(null);srBandOn();return;}
  if(idx>SR.nmI){SR.nmI=idx;var m=startMidi()+pat.notes[idx];$('noteBig').textContent=pat.sol[idx];$('soundPos').textContent=(idx+1)+' / '+pat.notes.length;
    for(var c=0;c<scaleChips.length;c++)scaleChips[c].className=c<idx?'done':(c===idx?'now':'');markPiano(m);
    try{BCSound.piano.note(m,{dur:sec/1000*0.95,vel:0.72});}catch(e){}}}
function soundMicFail(msg,short){if(MIC.denied&&!msg){try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(false);}catch(e){}/* 1차 리뷰 A7: 거부 안내는 한 줄 */$('soundSay').textContent='';$('toneCard').className='tone-card q-none';$('toneStatus').textContent='마이크가 꺼져 있어요';$('toneFix').textContent='';return;}$('soundSay').textContent=msg||MIC.err||'마이크를 쓸 수 없어요.';$('toneCard').className='tone-card q-bad';
  $('toneStatus').textContent='마이크가 안 켜졌어요';$('toneFix').textContent=short||MIC.errShort||'마이크를 확인해 주세요.';}
/* 고침 12-11 마이크: 공용 점검 — 소리가 안 들어오면 회색 안내 줄(다시 켜기) */
function soundWatch(on){if(SR.watch){SR.watch.stop();SR.watch=null;}if(!on)return;
  SR.watch=MIC.watch({after:$('toneFix'),onRetry:function(){return MIC.restart().then(function(ok){if(!ok&&soundPlaying){window.stopSound();soundMicFail();}return ok;});}});}
MIC.listen(function(e){if(e.type==='dead'&&typeof soundPlaying!=='undefined'&&soundPlaying&&(SR.real||SR.intro)){window.stopSound();soundMicFail(MIC.err,MIC.errShort);}});
/* 시작하면 먼저 불러야 할 음을 피아노로 한 번 들려줌(마이크는 아직 판정 안 함) → '이제 따라 불러요' → 한 음씩 */
function bcCountThen(o,fn){if(window.BCCount&&BCCount.run)return BCCount.run(o,fn);fn();}
function srIntro(){srSol();var pat=SOUND_PATTERNS[soundPattern],ms=patternMidis(),i=0,gap=soundPattern==='long'?1600:Math.round(pat.sec*1000);/* bc-59(사용자): 들려주기 빠르기 예전(bc-56)대로 */SR.intro=true;wake(true);
  $('soundSay').textContent='먼저 불러야 할 음을 들어요. 시작음은 '+absName(startMidi())+'예요.';$('toneStatus').textContent='먼저 피아노를 들어요';$('toneFix').textContent='';
  srWhenPiano(function(){(function step(){if(!soundPlaying||!SR.intro)return;if(i>=ms.length){SR.introT=setTimeout(function(){if(!soundPlaying||!SR.intro)return;/* bc-59(사용자): 부르기 전 3·2·1(첫 음 미리 듣기) → 그 뒤부터 판정 */bcCountThen({midi:ms[0],beat:soundPattern==='long'?1:pat.sec,alive:function(){return soundPlaying&&SR.intro;}},function(){SR.intro=false;markPiano(null);
      $('soundSay').textContent='이제 따라 불러요. 피아노가 한 음씩 짚어 줘요.';SR.real=true;SR.idx=-1;SR.lt=Date.now();
      $('toneStatus').textContent=soundPattern==='long'?'이제 같은 음을 길게 불러요':'이제 끝까지 이어 불러요';});},700);return;}/* 고침 fb7: 안내는 한 줄(toneStatus)로 */
    $('noteBig').textContent=pat.sol[i];$('soundPos').textContent='듣기 '+(i+1)+' / '+ms.length;
    for(var c=0;c<scaleChips.length;c++)scaleChips[c].className=c<i?'done':(c===i?'now':'');markPiano(ms[i]);
    try{BCSound.piano.note(ms[i],{dur:soundPattern==='long'?1.5:gap/1000*0.95,vel:0.75});}catch(e){}i++;SR.introT=setTimeout(step,gap);})();},2500);}
/* 지금 불러야 할 음 다시 듣기(더한 단추) — 듣는 동안은 판정을 잠깐 쉼 */
(function(){var b=document.getElementById('soundReplay');if(b)b.addEventListener('click',function(){buzz();srReplay();});})();
/* ---------- bc-64(사용자 12-15): 피아노 예시 · 성악가 예시 ----------
   '피아노 예시' = 불러야 할 음을 피아노로(미리 듣기와 같음). '성악가 예시' = 피아노가 먼저 치고, 이어서 성악 목소리(앱이 만든 내 파트 목소리, "아")가 같은 음을 같은 박으로 따라 불러요. 부르는 중에는 안 됨 */
var SRX2={tok:null,src:[]};
function srExStop(){if(!SRX2)return;SRX2.tok=null;SRX2.src.forEach(function(x){try{x.stop();}catch(e){}});SRX2.src=[];}
function srSingerEx(){if(soundPlaying||!window.BCSound)return;srPrevStop();srExStop();srSol();ensureCtx();
  var ms=patternMidis(),long=soundPattern==='long',pat=SOUND_PATTERNS[soundPattern],gap=long?2.4:pat.sec,tok={},v=voiceGuess(null),V=(typeof VOICES!=='undefined'&&VOICES[v])||null;SRX2.tok=tok;
  /* 성부 음역에 맞게 옥타브 맞춤(남성 파트는 한 옥타브 아래로 들리지 않게 그대로, 음역 밖이면 옥타브 옮김) */
  var sh=0;if(V){var mid=(ms[0]+Math.max.apply(null,ms))/2;while(mid+sh>V.hi)sh-=12;while(mid+sh<V.lo)sh+=12;}/* bc-68: 음역 안(맨 아래·맨 위 음 포함)인데도 2반음 여유 때문에 성악가만 한 옥타브 위·아래로 부르던 것 */
  $('soundSay').textContent='피아노를 먼저 듣고, 성악가 목소리가 같은 음을 따라 불러요.';
  srWhenPiano(function(){if(SRX2.tok!==tok)return;var c=BCSound.ctx(),t0=c.currentTime+0.1,i;
    for(i=0;i<ms.length;i++)(function(i){setTimeout(function(){if(SRX2.tok!==tok)return;markPiano(ms[i]);try{BCSound.piano.note(ms[i],{dur:gap*0.95,vel:0.72});}catch(e){}},i*gap*1000);})(i);
    var t1=ms.length*gap+0.8;
    setTimeout(function(){if(SRX2.tok!==tok)return;markPiano(null);$('soundSay').textContent='이제 성악가 목소리예요. 앱이 만든 '+((V&&V.name)||'성악')+' 목소리로 "아—" 하고 이어 불러요.';},t1*1000-300);
    for(i=0;i<ms.length;i++){var r;try{r=BCSound.voice.sing(v,{midi:ms[i]+sh,dur:gap*(long?1:1.08),vowel:'a',sr:c.sampleRate});}catch(e){r=null;}if(!r)continue;
      var d=r.data.subarray(r.pre||0),b=c.createBuffer(1,d.length,r.sr);b.copyToChannel(d,0);var src=c.createBufferSource();src.buffer=b;var g=c.createGain();g.gain.value=0.6;src.connect(g);g.connect(BCSound.out());
      src.start(t0+t1+i*gap);SRX2.src.push(src);
      (function(i){setTimeout(function(){if(SRX2.tok!==tok)return;markPiano(ms[i]);for(var q=0;q<scaleChips.length;q++)scaleChips[q].className=q<i?'done':(q===i?'now':'');},(t1+i*gap)*1000);})(i);}
    setTimeout(function(){if(SRX2.tok!==tok)return;markPiano(null);for(var q=0;q<scaleChips.length;q++)scaleChips[q].className='';$('soundSay').textContent='이제 따라 불러 보세요.';SRX2.tok=null;},(t1+ms.length*gap+0.6)*1000);});}
(function(){var anc=document.getElementById('soundReplay');if(!anc)return;var row=document.createElement('div');row.className='sr-exrow';
  row.innerHTML='<button type="button" class="press" id="srExPiano">피아노 예시 듣기</button><button type="button" class="press" id="srExSinger">성악가 예시 듣기</button>';
  var host=document.getElementById('soundChain');host=host&&host.parentNode;(host&&host.parentNode?host.parentNode:anc.parentNode).insertBefore(row,(host&&host.parentNode)?host.nextSibling:anc.nextSibling);
  var st=document.createElement('style');st.textContent='.sr-exrow{display:flex;gap:8px;margin:10px 0 4px}.sr-exrow button{flex:1 1 0;min-width:0;min-height:44px;border-radius:999px;border:1.5px solid #09131F;background:#fff;color:#09131F;font:700 15px Pretendard Variable,sans-serif;cursor:pointer;white-space:nowrap}.sr-exrow #srExSinger{background:transparent;color:#fff;border-color:#fff}.phone.sr-run .sr-exrow{opacity:.4;pointer-events:none}';document.head.appendChild(st);
  row.querySelector('#srExPiano').addEventListener('click',function(){buzz();if(soundPlaying)return;srExStop();window.playGuidePreview();});
  row.querySelector('#srExSinger').addEventListener('click',function(){buzz();srSingerEx();});})();
function srReplay(){ensureCtx();srSol();var pat=SOUND_PATTERNS[soundPattern];
  if(soundPlaying&&(soundRestUntil||SR.idx>=pat.notes.length))return;
  if(soundPlaying&&SR.real&&SR.idx>=0&&SR.tempo){var m2=startMidi()+pat.notes[SR.idx],pn=performance.now();try{BCSound.piano.note(m2,{dur:TP.piano,vel:0.7});}catch(e){}
    SR.muteAt=pn+srCut()*1000;SR.rpUntil=pn+(srCut()+0.12)*1000;return;}/* 고침 12-11 스케일 끝까지: 박자는 그대로, 다시 듣는 동안의 소리는 판정에서 뺌 */
  if(soundPlaying&&SR.real&&SR.idx>=0){var m=startMidi()+pat.notes[SR.idx];SR.muted=false;try{BCSound.piano.note(m,{dur:1.0,vel:0.75});}catch(e){}SR.t0=Date.now();SR.hold=0;SR.cents=[];
    $('toneStatus').textContent='피아노 음을 듣고 같은 음을 내요';return;}
  if(!soundPlaying)window.playGuidePreview();}
function srNext(now){var pat=SOUND_PATTERNS[soundPattern];SR.idx++;
  if(SR.idx>=pat.notes.length){
    if(soundPattern==='range'&&soundStartMidi<maxStartMidi()){soundNextStart=soundStartMidi+1;soundRestUntil=now+2000;stopSustainTone();
      for(var c=0;c<scaleChips.length;c++)scaleChips[c].className='done';$('toneStatus').textContent='2초 쉬어요';
      $('toneFix').textContent='다음은 반음 올려서 '+absName(soundNextStart)+'부터 불러요.';$('soundPos').textContent='쉬는 중';markPiano(soundNextStart);buzz();return;}
    window.finishSound();return;}
  var idx=SR.idx,midi=startMidi()+pat.notes[idx];SR.t0=now;SR.muted=false;SR.hold=0;SR.cents=[];SR.offT=0;SR.fixed=false;soundIdx=idx;SR.qShown='none';SR.qCand=null;SR.quietT=0;
  $('noteBig').textContent=pat.sol[idx];
  $('soundPos').textContent=soundPattern==='range'?'+'+transposeSemi+'반음 · '+(idx+1)+' / '+pat.notes.length:(idx+1)+' / '+pat.notes.length;
  for(var i=0;i<scaleChips.length;i++)scaleChips[i].className=i<idx?'done':(i===idx?'now':'');
  markPiano(midi);try{BCSound.piano.note(midi,{dur:1.0,vel:0.75});}catch(e){playPianoTone(midi);}
  $('toneCard').className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');
  $('toneStatus').textContent='피아노 음을 듣고 같은 음을 내요';$('toneFix').textContent='';
  txtSet('soundTarget','목표 '+pat.sol[idx]+' '+midiFreq(midi).toFixed(1)+' Hz');}
/* ---------- 고침 12-11 스케일 끝까지 ----------
   롱톤(한 음)만 '맞아야 다음 음'. 5도 스케일·아르페지오·음역대 이어 부르기는 박자(패턴의 sec: 스케일 1.7초, 아르페지오 1.9초)대로
   맞든 틀리든 다음 음으로 넘어가고, 피아노도 그 박자에 한 음씩 짚어 줌. 부르는 동안은 음마다 판정만 모으고(칩은 지금 음만 'now'),
   한 바퀴 끝나면 칩마다 색(초록 맞음·노랑 조금·빨강 많이·회색 소리 없음) + 한 줄 요약 + '다시 부르기'·'다음 높이로'.
   판정 기준은 기존과 같음: 한 옥타브 아래·위로 불러도 같은 음, ±20¢ 맞음, ±50¢ 넘으면 많이, 15¢ 넘으면 연습할 음.
   음마다 그 음 구간에서 음이 바뀌는 첫 0.12초와, 피아노가 울리는 동안(+0.12초, 스피커 소리를 노래로 잘못 듣지 않게)을 빼고
   가운데 안정된 부분의 가운데값(중앙값)으로 봄. 끝 0.05초도 뺌. */
var TP={piano:0.38,cut:0.45,skip:0.12,tail:0.05,minF:4,good:15,big:40};/* 고침 12-13 깐깐하게: 초보도 ±15¢(예전 ±20), 많이 어긋남 40¢. 전문가는 srTol()에서 ±10¢·30¢ */
/* 고침 12-22: 한 음이 0.85초로 짧아졌으니 피아노 끄는 때도 한 음 길이에 비례(예전 1.3초에서 0.45초 = 35%). 판정 구간이 0.23초 → 0.38초, 최소 조각은 구간의 40%(3개 이상) */
function srCut(){return Math.min(TP.cut,SOUND_PATTERNS[soundPattern].sec*0.35);}
function srMinF(){var sec=SOUND_PATTERNS[soundPattern].sec;return Math.max(3,Math.min(TP.minF,Math.round((sec-TP.tail-srCut()-0.12)/HOP*0.4)));}
function srTol(){return bcExpert()?{good:10,big:30}:{good:TP.good,big:TP.big};}
window.srTol=srTol;window.srCenter=srCenter;/* bc-68: 중심음도 함께 *//* 2차 리뷰 C8: 턱 열기·노래방도 같은 기준을 쓰게 전역으로 */
function srIsTempo(){return typeof soundPattern!=='undefined'&&soundPattern!=='long';}
/* 끝난 뒤 단추: '다시 부르기'(같은 높이) · '다음 높이로'(반음 올려 다음 판). 칩 색 CSS도 여기서 */
var SRA=null;
(function(){var st=document.createElement('style');st.textContent='#view-sound .scale-row{flex-wrap:nowrap}#view-sound .scale-row span{min-width:0}';document.head.appendChild(st);})();/* 고침 12-11 스케일 끝까지: 가로 화면에서 9음 칩이 두 줄로 갈라지지 않게 */
function srAfterMake(){if(SRA)return SRA;var row=$('scaleRow');if(!row)return null;
  var st=document.createElement('style');st.textContent='#view-sound .scale-row span.sr-good{background:var(--good,#16B364);color:#fff}#view-sound .scale-row span.sr-warn{background:var(--warn,#F5A400);color:#fff}'+
    '#view-sound .scale-row span.sr-bad{background:var(--bad,#E5484D);color:#fff}#view-sound .scale-row span.sr-none{background:#B0B8C1;color:#fff}'+
    '.sr-after{display:none;gap:8px;margin-top:10px;flex-wrap:wrap}.sr-after.on{display:flex}.sr-after button{flex:1 1 0;min-width:0;min-height:44px;padding:0 12px;border-radius:999px;font:700 15px Pretendard Variable,sans-serif;cursor:pointer;white-space:nowrap}'+
    '.sr-after .sr-again{border:1.5px solid #09131F;background:#fff;color:#09131F}.sr-after .sr-up{border:1.5px solid #09131F;background:#09131F;color:#fff}.sr-after button:disabled{opacity:.45;cursor:default}';
  document.head.appendChild(st);
  var d=document.createElement('div');d.className='sr-after';d.id='srAfter';
  d.innerHTML='<button type="button" class="sr-again press" id="srAgain">다시 부르기</button><button type="button" class="sr-up press" id="srUp">다음 높이로</button>';
  row.parentNode.insertBefore(d,row.nextSibling);
  d.querySelector('#srAgain').addEventListener('click',function(){buzz();if(soundPlaying)return;window.startSound();});
  d.querySelector('#srUp').addEventListener('click',function(){buzz();if(soundPlaying||soundStartMidi>=maxStartMidi())return;
    soundStartMidi=soundStartMidi+1;transposeSemi=soundStartMidi-soundBaseMidi;soundRangeDone=false;window.startSound();});
  SRA=d;return d;}
function srAfterShow(on){var d=on?srAfterMake():SRA;if(!d)return;d.classList.toggle('on',!!on);if(!on)return;
  var up=d.querySelector('#srUp'),top=soundStartMidi>=maxStartMidi();up.style.display=soundPattern==='range'?'none':'';up.disabled=top;
  up.textContent=top?'가장 높은 음이에요':'다음 높이로';d.querySelector('#srAgain').textContent=soundPattern==='range'?'처음부터 다시':'다시 부르기';}
function srPull(){var F=MIC.frames;if(!F||!F.length||SR.r0==null)return;if(SR.mt0!==MIC.t0){SR.mt0=MIC.t0;SR.lastFt=-1;}/* 고침 12-22: 마이크를 다시 켜면 조각 시각이 0부터 다시 셈 */var i=F.length-1;while(i>=0&&F[i].t>SR.lastFt)i--;
  var secMs=SOUND_PATTERNS[soundPattern].sec*1000;
  for(var j=i+1;j<F.length;j++){var f=F[j];SR.lastFt=f.t;var ft=(MIC.t0+f.t)*1000;if(ft<SR.r0)continue;if(SR.rpUntil&&ft<SR.rpUntil)continue;
    var k=Math.floor((ft-SR.r0)/secMs),rt=(ft-SR.r0-k*secMs)/1000;(SR.nf[k]=SR.nf[k]||[]).push({rt:rt,v:!!f.voiced,f0:f.f0});}}
/* bc-68: 음높이의 가운데(중심음). 비브라토는 위·아래 끝에 오래 머물러서, 0.05초 조각 8개쯤의 가운데값(median)은 한쪽 끝으로 쏠림(±60센트 떨림에서 최대 42센트) → 바르게 부른 음이 노랑·빨강이 됐음.
   초당 4~8번 떨림이 실제로 보일 때만(가운데를 2번 넘게 오르내림) 사인 곡선을 맞춰 그 중심을 쓰고, 너무 넓거나 조각이 모자라면 위·아래 끝의 한가운데를 함께 씀.
   곧은 소리·미끄러지는 소리·조각이 적을 때는 예전처럼 가운데값. 맞음 폭(srTol)은 그대로. fs: [{t:초, f0:Hz}] → Hz */
function srCenter(fs){var md=median(fs.map(function(x){return x.f0;}));if(md==null)return null;
  var P=fs.map(function(x){return{t:x.t,c:1200*Math.log2(x.f0/md)};}).filter(function(p){return Math.abs(p.c)<=250;}),n=P.length;if(n<4)return md;
  var hi=-1e9,lo=1e9,mu=0,st=0,i,j,k;for(i=0;i<n;i++){hi=Math.max(hi,P[i].c);lo=Math.min(lo,P[i].c);mu+=P[i].c/n;}for(i=0;i<n;i++)st+=(P[i].c-mu)*(P[i].c-mu);
  var mid=(hi+lo)/2,wide=hi-lo,sg=0,cr=0;for(i=0;i<n;i++){var d=P[i].c-mid;if(Math.abs(d)<wide*0.15)continue;var s=d>0?1:-1;if(sg&&s!==sg)cr++;sg=s;}
  if(wide<20||cr<2)return md;
  /* 한 조각만 튄 것은 떨림이 아님: 어느 한 조각을 빼면 폭이 확 줄면 예전처럼 가운데값(튄 조각 하나로 틀린 음이 맞음이 되지 않게) */
  for(i=0;i<n;i++){var h2=-1e9,l2=1e9;for(j=0;j<n;j++)if(j!==i){h2=Math.max(h2,P[j].c);l2=Math.min(l2,P[j].c);}if(h2-l2<Math.max(25,wide*0.4))return md;}
  var T=P[n-1].t-P[0].t,B=null;
  if(n>=6)for(var f=4;f<=8;f+=0.25){if(T*f<1.1)continue;var A=[[0,0,0,0],[0,0,0,0],[0,0,0,0]],w=2*Math.PI*f,R=[];
    for(i=0;i<n;i++){var r=[1,Math.sin(w*(P[i].t-P[0].t)),Math.cos(w*(P[i].t-P[0].t)),P[i].c];R.push(r);for(j=0;j<3;j++)for(k=0;k<4;k++)A[j][k]+=r[j]*r[k];}
    for(j=0;j<3;j++)for(i=0;i<3;i++)if(i!==j){var q=A[i][j]/A[j][j];for(k=j;k<4;k++)A[i][k]-=q*A[j][k];}
    var x0=A[0][3]/A[0][0],x1=A[1][3]/A[1][1],x2=A[2][3]/A[2][2],e=0;for(i=0;i<n;i++){var g=R[i][3]-x0-x1*R[i][1]-x2*R[i][2];e+=g*g;}
    if(isFinite(e)&&(!B||e<B.e))B={e:e,c:x0,a:Math.sqrt(x1*x1+x2*x2)};}
  var ok=B&&B.a>=12&&B.a<=250&&B.e<=0.2*st&&Math.abs(B.c)<=B.a,c=ok?(wide>130?(B.c+mid)/2:B.c):(wide>=60?mid:0);
  return md*Math.pow(2,c/1200);}
function srJudge(idx){var pat=SOUND_PATTERNS[soundPattern],sec=pat.sec,midi=startMidi()+pat.notes[idx],tf=midiFreq(midi),lo=Math.max(TP.skip,srCut()+0.12),hi=sec-TP.tail;
  var fs=(SR.nf[idx]||[]).filter(function(x){return x.v&&x.f0&&x.rt>=lo&&x.rt<=hi;}).map(function(x){return{t:x.rt,f0:x.f0};});
  var r={n:pat.sol[idx],midi:midi,c:null,q:'none'};
  var pk=pat.notes.indexOf(Math.max.apply(null,pat.notes));if(pat.notes.indexOf(pat.notes[idx])!==pat.notes.lastIndexOf(pat.notes[idx]))r.dir=idx<pk?'올라갈 때':'내려올 때';/* 고침 fb7: 같은 음을 두 번 부르면 어디서 어긋났는지(올라갈 때·내려올 때) 한 줄에 */
  if(fs.length>=srMinF()){var f0=srCenter(fs)/* bc-68 */,k=Math.round(Math.log2(f0/tf)),c=1200*Math.log2(f0/(tf*Math.pow(2,k)));r.c=Math.round(c);
    var tl=srTol();r.q=Math.abs(c)<=tl.good?'good':Math.abs(c)<=tl.big?'warn':'bad';}
  delete SR.nf[idx];return r;}
function srBeat(idx,pnow){var pat=SOUND_PATTERNS[soundPattern],midi=startMidi()+pat.notes[idx];SR.idx=idx;soundIdx=idx;SR.t0=pnow;
  if(idx===0)srClearKeys();/* 고침 fb7: 새 판을 시작하면 앞 판 결과 색을 지움 */
  $('noteBig').textContent=pat.sol[idx];
  $('soundPos').textContent=soundPattern==='range'?'+'+transposeSemi+'반음 · '+(idx+1)+' / '+pat.notes.length:(idx+1)+' / '+pat.notes.length;
  for(var i=0;i<scaleChips.length;i++)scaleChips[i].className=i===idx?'now':'';/* 부르는 동안은 지금 음만 표시 — 맞고 틀림은 끝나고 */
  markPiano(midi);if(window.BCSound){try{if(idx===0)BCSound.stop();BCSound.piano.note(midi,{dur:pat.sec*0.95,vel:0.5});}catch(e){playPianoTone(midi);}}else playPianoTone(midi);/* 고침 12-13: 매 박 끊지 않고 이어지게(배경처럼 작게), 박은 미리 듣기와 같음 */
  SR.muteAt=pnow+srCut()*1000;
  $('toneCard').className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');
  $('toneStatus').textContent='박자대로 쭉 불러요';$('toneFix').textContent='어긋나도 박자대로 이어요. 끝나고 알려 줄게요.';/* 고침 최종리뷰 12-13(알토 3): '멈추지 말고'로 밀지 않음 */
  $('soundTarget').textContent='목표 '+pat.sol[idx]+' '+midiFreq(midi).toFixed(1)+' Hz';$('soundHzNote').textContent='끝나고 음마다 알려 줄게요';}
function srPaint(list){for(var i=0;i<scaleChips.length;i++){var r=list[i];scaleChips[i].className=r?'sr-'+r.q:'';
  if(r)scaleChips[i].setAttribute('title',r.n+' '+SR_QW[r.q]);}
  srPaintKeys(list);}
/* 고침 fb7 12-12: 끝난 뒤 결과는 피아노 건반 위에 — 초록 맞음 · 노랑 조금 · 빨강 많이 · 회색 소리 없음. 같은 건반을 두 번 부르면(올라갈 때·내려올 때) 더 어긋난 쪽 색. 어긋난 건반엔 ↑(높음)·↓(낮음) */
var SR_RANK={good:0,none:1,warn:2,bad:3};
function srPaintKeys(list){srClearKeys();if(typeof pianoKeysByMidi==='undefined')return;markPiano(null);var W={};
  (list||[]).forEach(function(r){if(!r||r.midi==null)return;var o=W[r.midi];if(!o||SR_RANK[r.q]>SR_RANK[o.q])W[r.midi]=r;});
  Object.keys(W).forEach(function(m){var el=pianoKeysByMidi[m],r=W[m];if(!el)return;el.classList.add('r-'+r.q);var off=(r.q==='warn'||r.q==='bad')&&r.c!=null;
    var mk=el.querySelector('.kmark');if(mk)mk.textContent=off?(r.c<0?'↓':'↑'):'';
    if(!el.getAttribute('data-al'))el.setAttribute('data-al',el.getAttribute('aria-label')||'');el.setAttribute('aria-label',absName(+m)+' · '+SR_QW[r.q]+(off?(r.c<0?', 낮았어요':', 높았어요'):''));});}
function srClearKeys(){if(typeof pianoKeysByMidi==='undefined')return;for(var m in pianoKeysByMidi){var el=pianoKeysByMidi[m];if(!el.className.match(/\br-/))continue;
  el.classList.remove('r-good','r-warn','r-bad','r-none');var mk=el.querySelector('.kmark');if(mk)mk.textContent='';if(el.getAttribute('data-al'))el.setAttribute('aria-label',el.getAttribute('data-al'));}}
window.srClearKeys=srClearKeys;
var SR_QW={good:'맞음',warn:'조금 어긋남',bad:'많이 어긋남',none:'소리 없음'};
function srBase(n){return String(n||'').replace('♯','');}
function srJosa(w,a,b){var c=srBase(w),ch=c.charCodeAt(c.length-1)-0xAC00;return ch>=0&&ch<11172&&ch%28?a:b;}
function srNames(arr){var u=[];arr.forEach(function(n){if(u.indexOf(n)<0)u.push(n);});if(u.length===2)return u[0]+srJosa(u[0],'과','와')+' '+u[1];return u.length>3?u.slice(0,3).join(', ')+' 등':u.join(', ');}
/* 한 줄 요약: '9음 중 7음 맞았어요 · 파와 솔이 조금 낮았어요' */
function srSummary(res){var n=res.length,ok=res.filter(function(r){return r.q==='good';}).length;
  if(!n)return{line:'소리가 안 들렸어요',tip:'휴대폰을 입 가까이 두고 다시 불러요.',ok:0,n:0};
  var G={},order=[];res.forEach(function(r){if(r.q==='good')return;var key=r.q==='none'?'none':(r.q==='bad'?'많이 ':'조금 ')+(r.c<0?'낮':'높');
    if(!G[key]){G[key]=[];order.push(key);}G[key].push(r.dir?r.dir+' '+r.n:r.n);});
  var parts=order.slice(0,2).map(function(key){var nm=srNames(G[key]),last=G[key][G[key].length-1];
    if(key==='none')return nm+'에서 소리가 안 들렸어요';return nm+srJosa(nm,'이','가')+' '+key+'았어요';});
  var line=ok===n?n+'음 모두 맞았어요':(ok===0&&!res.some(function(r){return r.c!=null;}))?'소리가 안 들렸어요':n+'음 중 '+ok+'음 맞았어요';/* bc-65: 어긋난 음은 아래 줄에 짧게 */
  var brief=order.slice(0,2).map(function(key){return (key==='none'?'소리 없음 ':key.replace('낮','낮음').replace('높','높음')+' ')+srNames(G[key].map(function(x){return x.split(' ').pop();}));}).join(' · ');
  var low=res.filter(function(r){return r.c!=null&&r.q!=='good'&&r.c<0;}).length,high=res.filter(function(r){return r.c!=null&&r.q!=='good'&&r.c>0;}).length,none=res.filter(function(r){return r.q==='none';}).length;
  /* 기존 낮음·높음 문구 그대로 */
  var tip=ok===n?'좋아요. 반음 올려서 더 해 봐요.':low>high?'낮은 음이 많아요. 피아노를 다시 듣고, 작게 맞춰 봐요.':high>low?'높은 음이 많아요. 힘을 빼고, 숨을 천천히 내보내요.':(low||high)?'피아노 음을 한 번 더 듣고 가운데에 맞춰 불러요.':none?'휴대폰을 입 가까이 두고, 끊지 말고 이어 불러요.':'';
  if(brief&&ok<n&&line!=='소리가 안 들렸어요')tip=brief+(low>high?' → 피아노를 다시 듣고, 작게 맞춰 봐요':high>low?' → 힘을 빼요':'');
  return{line:line,tip:tip,ok:ok,n:n,brief:brief};}
function srRoundEnd(now){if(soundRestUntil)return;/* 고침 fb7b 12-13: 쉬는 중에 판 끝 처리가 또 불리면 반음을 한 번 더 올리지 않음(한 판 = 반음 하나) */var R=SR.rres;srPaint(R);SR.idx=SOUND_PATTERNS[soundPattern].notes.length;if(window.BCSound)BCSound.stop();
  /* 고침 최종리뷰 12-13(알토 3): 이어 부르기는 결과를 보고 감 —
     ① 이번 판에 소리가 절반 넘게 없었거나, 목 조임 판정이 여러 음에서 나왔거나, 절반 넘게 소리가 없거나 많이 벗어났으면 거기서 멈추고 '여기까지 좋아요'
     ② 맨 위 판까지 갔으면 2반음씩 내려오는 판을 3개까지 부르고 마침(맨 위에서 뚝 끝나지 않게)
     ③ 목이 뻐근한 날(BCDay.light)에는 이어 부르기를 쓰지 않음(srChainOn) */
  if(soundPattern==='range'||srChainOn()){var S1=srSummary(R),n=R.length||1,none=R.filter(function(r){return r.q==='none';}).length,bad=R.filter(function(r){return r.q==='bad';}).length,
      thr=(SRX.thr||0)+(n<7&&SRX.thr?(SRX.thrP||0):0)/* 음이 적은 판(도미솔)은 앞 판과 이어서 셈 */,fail=none*2>n?'none':(thr>=2?'throat':((none+bad)*2>n?'off':'')),lo=rangeForPart().lo,rest=function(next,txt){soundNextStart=next;soundRestUntil=now+2600;
        $('toneStatus').textContent=S1.line;$('toneFix').textContent=(S1.ok<S1.n&&S1.brief?S1.brief+' · ':'')+txt;$('soundPos').textContent='쉬는 중';$('toneCard').className='tone-card '+(S1.ok===S1.n?'q-good':'q-warn');markPiano(null);buzz();};
    SRX.thrP=SRX.thr||0;SRX.thr=0;SRX.buf=[];SRX.rn=(SRX.rn||0)+1;
    if(fail){SRX.end=fail;}
    else if(SRX.dir===-1){if(SRX.downLeft>0&&soundStartMidi-2>=lo){SRX.downLeft--;rest(soundStartMidi-2,'쉬어요. 이제 내려와요. 다음은 '+absName(soundStartMidi-2)+'부터 불러요.');return;}SRX.end='done';}
    else if(soundStartMidi<maxStartMidi()){rest(Math.min(maxStartMidi(),soundStartMidi+1),'쉬어요. 다음은 반음 올려서 '+absName(Math.min(maxStartMidi(),soundStartMidi+1))+'부터 불러요.');return;}/* 고침 fb7: '이어 부르기'를 켜면 도레미파솔·도미솔도 한 판마다 반음씩 올라감 */
    else if(SRX.rn>1&&soundStartMidi-2>=lo){SRX.dir=-1;SRX.downLeft=2;rest(soundStartMidi-2,'맨 위까지 왔어요. 쉬고, 이제 내려와요. 다음은 '+absName(soundStartMidi-2)+'부터 불러요.');return;}
    else SRX.end='done';
    var end=SRX.end,at=absName(soundStartMidi);window.finishSound();srChainEndText(end,at);return;}
  window.finishSound();}
/* 이어 부르기가 끝난 까닭을 한 줄로: 멈춘 판이면 '여기까지 좋아요' */
function srChainEndText(end,at){var st=$('toneStatus'),fx=$('toneFix'),card=$('toneCard');if(!st||!fx)return;
  if(end==='done'){st.textContent='끝까지 잘 이었어요';fx.textContent='올라갔다 내려오며 마쳤어요. 물 한 모금 마시고 쉬어요.';return;}
  st.textContent=end==='none'&&(SRX.rn||0)<=1?'소리가 안 들렸어요':'여기까지 좋아요';/* 첫 판부터 소리가 없었으면 그대로 말함 */if(card)card.className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');
  fx.textContent=end==='throat'?'목이 조였어요. 오늘은 '+at+' 판까지만 해요. 쉬었다가 소리를 반으로 줄여 다시 해요.':end==='none'?'소리가 잘 안 들렸어요. 쉬었다가 편한 높이에서 다시 해요.':'음이 많이 벗어났어요. 쉬었다가 반음 내려서 다시 해요.';}
function srThrAdd(d){if(!d||!d.length)return;var sr=MIC.sr,B=SRX.buf||(SRX.buf=[]),n=0,i;B.push(d);for(i=0;i<B.length;i++)n+=B[i].length;
  if(n<sr*1.1||SR.busy===SR.sid)return;var y=new Float32Array(n),o=0,fd=Math.round(sr*0.008),j;SRX.buf=[];
  B.forEach(function(x){for(j=0;j<x.length;j++)y[o+j]=x[j]*Math.min(1,j/fd,(x.length-1-j)/fd);o+=x.length;});
  var rn0=SRX.rn||0,sid=SR.sid;SR.busy=sid;SR.thrP=judgeRecent(n/sr,null,y,sr).then(function(J){if(SR.busy===sid)SR.busy=false;if(!soundPlaying||SR.sid!==sid||(SRX.rn||0)!==rn0)return;if(srThrHard(J))SRX.thr=(SRX.thr||0)+1;},function(){if(SR.busy===sid)SR.busy=false;});}
/* 이어 붙인 짧은 소리에서는 비브라토·시작음·음 끝 근거를 믿을 수 없어, 눌림(pressed·pressGuard·pressSoft)이나 빨강의 '고음역 거칢' 근거가 있을 때만 셈(합성 시험: 눌린 소리 16/24, 다른 소리 0/72) */
function srThrHard(J){if(!J||J.kind!=='throat')return false;var hi=!!(J.s&&J.s.midi>=71.5&&VOICES[J.voice]&&VOICES[J.voice].female);return (J.F||[]).some(function(f){if(f.hold||f.level==='good')return false;if(f.key==='pressed')return true;if(hi)return false;return f.key==='pressGuard'||f.key==='pressSoft'||(!J.weak&&f.key==='throat'&&String(f.ev||'').indexOf('고음역이 거칠게')>=0);});}
function srTempoTick(){var pat=SOUND_PATTERNS[soundPattern],now=Date.now(),pn=performance.now();srPull();
  if(SR.muteAt&&pn>=SR.muteAt){SR.muteAt=0;if(window.BCSound)BCSound.stop();}/* 피아노는 박자 앞부분만 — 스피커 소리를 노래로 잘못 듣지 않게 */
  if(soundRestUntil){if(now>=soundRestUntil){soundRestUntil=0;soundStartMidi=soundNextStart;transposeSemi=soundStartMidi-soundBaseMidi;SR.idx=-1;renderSoundSetup();srScrollPiano();
      $('soundSay').textContent=(SRX.dir===-1?'내려와서 ':'반음 올려서 ')+absName(soundStartMidi)+'부터 다시 불러요.';}
    else{$('soundPos').textContent=Math.max(1,Math.ceil((soundRestUntil-now)/1000))+'초 쉬어요';return;}}
  if(SR.idx<0){SR.r0=pn;SR.rres=[];SR.nf={};srBeat(0,pn);return;}
  if(SR.idx>=pat.notes.length)return;
  var secMs=pat.sec*1000,idx=Math.floor((pn-SR.r0)/secMs);
  if(idx>SR.idx){/* 앞 음 판정을 모아 둠(멈춘 탭 등으로 건너뛴 음은 소리 없음) */
    for(var j=SR.idx;j<idx&&j<pat.notes.length;j++){var r=srJudge(j);SR.rres.push(r);SR.res.push(r);}
    if(idx>=pat.notes.length){
      /* bc-67: 마지막 음의 목 조임 판정이 아직 오는 중이면 그 답을 이 판에 넣고 끝냄(최대 0.7초. 전에는 재는 동안 화면이 멈춰 저절로 기다렸음) */
      if(SR.busy===SR.sid&&SR.thrP){var sd=SR.sid,rn=SRX.rn||0,go=function(){if(rn===-1)return;var ok=soundPlaying&&SR.real&&SR.sid===sd&&(SRX.rn||0)===rn;rn=-1;if(ok)srRoundEnd(Date.now());};SR.idx=pat.notes.length;SR.thrP.then(go);setTimeout(go,700);return;}
      srRoundEnd(now);return;}
    srBeat(idx,SR.r0+idx*secMs);}
  var el=(pn-SR.t0)/1000,midi=startMidi()+pat.notes[SR.idx],tf=midiFreq(midi);
  var live=$('soundHzLive');if(live){live.classList.add('on');if(live.textContent!=='듣는 중')live.innerHTML='<i></i>듣는 중';/* bc-67: 매번 새로 끼우면 앱 전체 모양을 다시 계산함 */}
  if(el<srCut()+0.12)return;/* 피아노가 울리는 동안은 게이지도 쉼 */
  var rec=MIC.recent(0.2).filter(function(x){return x.voiced;});if(!rec.length)return;
  var f0=median(rec.map(function(x){return x.f0;})),k=Math.round(Math.log2(f0/tf)),T=tf*Math.pow(2,k);
  /* 고침 최종리뷰 12-13(알토 3): 이어 부르기 — 음마다 끝 무렵 한 번, 피아노가 꺼진 뒤의 소리로 목 조임을 봄(판 끝에 srRoundEnd가 셈) */
  /* 고침 12-22: 한 음이 짧아 음 하나로는 못 재므로, 피아노가 꺼진 뒤의 소리를 음마다 모아 1.1초가 넘으면 한 번 판정. 확실한 조임만 셈 */
  if((soundPattern==='range'||srChainOn())&&SR.thrIdx!==SR.idx&&el>=pat.sec-0.1){SR.thrIdx=SR.idx;srThrAdd(MIC.raw(el-srCut()-0.12));}
  soundGauge.set(f0,T,absName(midi+12*k));/* 음높이 게이지는 그대로 */
  var p=$('soundHzPath');if(p){p.setAttribute('d',tracePath(MIC.recent(3),T));p.classList.add('on');}}
/* bc-67 2차 리뷰: 한 음 길게가 4초를 못 채우고 시간이 다 됐을 때 — 끝나는 순간 조용해도 그때까지 들은 소리로 결과를 냄.
   '불렀다'로 치는 최소 길이: 피아노가 꺼진 뒤 한 번에 이어 낸 소리 1초(0.05초 조각 20개). 0.2초 넘게 끊기거나 조각 사이가 반음 넘게 뛰면 다른 소리로 봄 → 잡음 조각은 여러 번 나도 1초가 안 됨. 값은 가장 길게 이어 낸 소리의 가운데값 */
function srLongEnd(n,midi){var tf=midiFreq(midi),best=[],run=[],all=0,lt=-9,lc=0,fold=function(x){return x-1200*Math.round(x/1200);};
  MIC.recent((Date.now()-SR.t0)/1000-1.25).forEach(function(x){if(!x.voiced||!x.f0)return;var c=fold(1200*Math.log2(x.f0/tf));all++;
    if(x.t-lt>0.2||Math.abs(fold(c-lc))>100)run=[];run.push(c);if(run.length>best.length)best=run;lt=x.t;lc=c;});
  srLongEnd.short=all*HOP<4&&SR.hold>=all*HOP*0.6;/* 음은 맞았는데 짧기만 한 것(js/v13today.js가 글을 고를 때 봄) */
  return best.length*HOP<1?{n:n,c:null}:{n:n,c:Math.round(median(best)),miss:true};}
window.srLongEnd=srLongEnd;
window.soundTick=function(){
  if(!soundPlaying)return;if(!SR.real||SR.hid)return;
  if(SR.noMic){srNoMicTick();return;}
  /* 고침 12-11 마이크: 오디오가 멈춘 동안은 굳은 옛 소리로 판정하지 않음(롱톤이 혼자 '끝까지 냈어요'가 되던 것) */
  if(MIC.stall0){SR.lt=Date.now();if(!SR.stA){SR.stA=Date.now();SR.stP=performance.now();}if(MIC.stallShown){var ts=$('toneStatus');if(ts.textContent!=='소리가 멈췄어요'){ts.textContent='소리가 멈췄어요';$('toneFix').textContent='화면을 한 번 눌러 주세요.';}}return;}
  if(SR.stA){/* 멈췄던 시간만큼 박자·시간을 뒤로 미룸 */var dP=performance.now()-SR.stP,dD=Date.now()-SR.stA;SR.stA=0;
    if(SR.tempo){if(SR.r0!=null)SR.r0+=dP;SR.t0+=dP;if(SR.muteAt)SR.muteAt+=dP;}else{SR.t0+=dD;SR.qShown='stall';SR.qCand=null;}}
  if(SR.tempo){srTempoTick();return;}/* 고침 12-11 스케일 끝까지: 롱톤만 아래 '맞아야 다음 음' 흐름 */
  var pat=SOUND_PATTERNS[soundPattern],now=Date.now(),dt=Math.min(0.2,(now-SR.lt)/1000);SR.lt=now;
  if(soundRestUntil){if(now>=soundRestUntil){soundRestUntil=0;soundStartMidi=soundNextStart;transposeSemi=soundStartMidi-soundBaseMidi;SR.idx=-1;renderSoundSetup();
      $('soundSay').textContent='반음 올려서 '+absName(soundStartMidi)+'부터 다시 불러요.';}
    else{$('toneStatus').textContent=Math.max(1,Math.ceil((soundRestUntil-now)/1000))+'초 쉬어요';return;}}
  if(SR.idx<0){srNext(now);return;}
  /* 고침 fb7 12-12: 한 음 길게는 부르는 중에도 건반을 눌러 연습할 음을 바꿈 — 누르고 있는 동안(피아노 소리)은 판정을 쉬고, 뗀 뒤 0.65초부터 다시 들음 */
  if(soundHeldMidi!=null){SR.t0=now-600;SR.muted=true;SR.hold=0;SR.cents=[];SR.quietT=0;return;}
  var idx=SR.idx,midi=startMidi()+pat.notes[idx],tf=midiFreq(midi),el=(now-SR.t0)/1000;
  var need=soundPattern==='long'?4:0.7,maxT=soundPattern==='long'?14:6;
  if(el>=1.0&&!SR.muted){SR.muted=true;_dStopSustain();if(window.BCSound)BCSound.stop();markPiano(null);}/* 피아노를 1초 들려준 뒤 끔 — 스피커 잔향을 노래로 잘못 듣지 않게 */
  if(el<1.25)return;/* 듣기 시작하면 가이드 음을 끔 — 스피커 소리를 노래로 잘못 듣지 않게 */
  var live=$('soundHzLive');if(live){live.classList.add('on');if(live.textContent!=='듣는 중')live.innerHTML='<i></i>듣는 중';/* bc-67: 매번 새로 끼우면 앱 전체 모양을 다시 계산함 */}
  /* 고침 12-11 마이크: 판정 창 0.45초(비브라토 한 주기보다 길게), 유성 조각 3개 이상일 때만. 소리가 끊기면 0.4초 뒤 회색, 2초 넘으면 안내 */
  var rec=MIC.recent(0.45).filter(function(x){return x.voiced;});
  if(rec.length<3){if(!SR.quietT)SR.quietT=now;var qd=(now-SR.quietT)/1000;
    if(qd>=0.4&&SR.qShown!=='none'){SR.qShown='none';SR.qCand=null;$('toneCard').className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');
      $('toneStatus').textContent='피아노 음을 듣고 같은 음을 내요';$('toneFix').textContent='';}
    if(qd>=2&&SR.qShown==='none'){var L=MIC.level({after:0,win:2});
      if(L.state==='silent'||L.state==='stalled'){$('toneStatus').textContent=L.text;$('toneFix').textContent=L.state==='silent'?'':L.sub;/* 3차 리뷰 E6: 무음은 한 줄만 */}
      else{$('toneStatus').textContent=L.state==='noise'?'목소리가 안 들려요':'소리가 안 들려요';$('toneFix').textContent='더 크게, 입 가까이에서 불러요.';}}
    if(el>maxT){SR.res.push(srLongEnd(pat.sol[idx],midi));srNext(now);}return;}
  SR.quietT=0;
  var f0=srCenter(rec)/* bc-68: 떨림의 중심 */,k=Math.round(Math.log2(f0/tf)),T=tf*Math.pow(2,k),c=1200*Math.log2(f0/T);/* 남성이 한 옥타브 아래로 불러도 같은 음으로 봄 */
  soundGauge.set(f0,T,absName(midi+12*k));SR.cents.push(c);
  $('soundTarget').textContent='목표 '+pat.sol[idx]+' '+T.toFixed(1)+' Hz';
  var p=$('soundHzPath');if(p){p.setAttribute('d',tracePath(MIC.recent(3),T));p.classList.add('on');}
  txtSet('soundHzNote',Math.abs(c)<=srTol().good?'목표에 가깝게 유지 중이에요':'목표보다 '+(Math.abs(c)<=50?'조금 ':'많이 ')+(c<0?'낮아요':'높아요'));/* 더함(디자인 11차 D2) */
  var _tl=srTol(),ok=Math.abs(c)<=_tl.good,big=Math.abs(c)>_tl.big;/* 고침 12-13 깐깐하게(한 음 길게도 같은 폭) */
  if(ok)SR.hold+=dt;else{SR.hold=Math.max(0,SR.hold-dt*0.5);SR.offT+=dt;if(SR.offT>0.6)SR.fixed=true;}
  /* 고침 12-11 마이크: 색·글은 같은 판정이 0.4초 이어져야 바뀜(넓은 비브라토로 0.5초마다 깜빡이지 않게) */
  var qk=ok?'good':(big?'bad':'warn')+(c<0?'L':'H');
  if(qk===SR.qShown)SR.qCand=null;else if(SR.qCand!==qk){SR.qCand=qk;SR.qCandT=now;}else if(now-SR.qCandT>=400){SR.qShown=qk;SR.qCand=null;
    if(ok){$('toneCard').className='tone-card q-good';document.querySelector('.phone').setAttribute('data-q','good');
      $('toneStatus').textContent=SR.fixed?'좋아졌어요. 이제 맞아요.':'음이 맞아요';$('toneFix').textContent=soundPattern==='long'?'그대로 길게 이어요.':'좋아요. 다음 음으로 가요.';}
    else{$('toneCard').className='tone-card '+(big?'q-bad':'q-warn');document.querySelector('.phone').setAttribute('data-q',big?'bad':'warn');
      $('toneStatus').textContent=c<0?(big?'많이 낮아요':'조금 낮아요'):(big?'많이 높아요':'조금 높아요');
      $('toneFix').textContent=c<0?'피아노를 다시 듣고, 작게 맞춰 봐요.':'힘을 빼고, 숨을 천천히 내보내요.';}}
  var jw=Math.min(2.4,el-1.35);/* 가이드 피아노를 끈 뒤의 소리만 판정 */
  if(jw>=1&&now/1000-SR.lastJ>1&&SR.busy!==SR.sid){SR.lastJ=now/1000;var i0=idx,sd=SR.sid,qs=SR.qShown;SR.busy=sd;judgeRecent(jw,midi+12*k).then(function(J){if(SR.busy===sd)SR.busy=false;if(!soundPlaying||SR.sid!==sd||SR.idx!==i0||SR.qShown!==qs)return;/* bc-67: 재는 사이 멈췄거나 음 판정이 바뀌었으면 옛 답은 버림 */
    if(J.s&&jw>=1.5)$('soundVib1').textContent=J.s.vibRate!=null&&J.s.vibExt>=20?'비브라토 1초에 '+J.s.vibRate.toFixed(1)+'번':'비브라토 거의 없음';
    if(J.kind==='throat'&&ok){$('toneCard').className='tone-card q-warn';$('toneStatus').textContent='음은 맞는데 목이 조여요';$('toneFix').textContent='어깨를 내리고, 하품하듯 목 안을 열어요.';}
    else if(J.kind==='breath'&&ok)$('toneFix').textContent='음은 맞아요. 숨 소리가 섞이니 성대를 살짝 더 붙여요("응" 하듯).';},function(){if(SR.busy===sd)SR.busy=false;});}
  if(SR.hold>=need){SR.res.push({n:pat.sol[idx],c:Math.round(median(SR.cents.slice(-30)))});buzz();srNext(now);}
  else if(el>maxT){SR.res.push(srLongEnd(pat.sol[idx],midi));srNext(now);}};
window.finishSound=function(){var real=SR.real;SR.real=false;SR.intro=false;clearTimeout(SR.introT);soundWatch(false);MIC.stop();wake(false);srRun(false);_dFinishSound.apply(this,arguments);if(!real)return;
  if(SR.tempo){/* 고침 12-11 스케일 끝까지: 한 바퀴 다 들은 뒤 피드백 */
    if(window.BCSound)BCSound.stop();srPaint(SR.rres);var Sm=srSummary(SR.res),allOk=Sm.n&&Sm.ok===Sm.n;
    $('toneCard').className='tone-card '+(allOk?'q-good':'q-warn');document.querySelector('.phone').setAttribute('data-q',allOk?'good':'warn');
    $('toneStatus').textContent=Sm.line;$('toneFix').textContent=Sm.tip;
    $('soundSay').textContent=soundPattern==='range'?'음역대 끝까지 이어 불렀어요. 색은 마지막 높이예요. 초록 맞음 · 노랑 조금 · 빨강 많이 · 회색 소리 없음.':'초록 맞음 · 노랑 조금 어긋남 · 빨강 많이 어긋남 · 회색 소리 없음';
    $('soundVib1').textContent='비브라토 —';$('soundHzNote').textContent='끝났어요';var lv=$('soundHzLive');if(lv){lv.classList.remove('on');lv.innerHTML='<i></i>대기 중';}
    var got2=SR.res.filter(function(r){return r.q==='good';});
    logPractice('sound',{ok:got2.length,n:SR.res.length,pat:soundPattern,res:SR.res.map(function(r){return r.c==null?null:r.c;})});
    srAfterShow(true);if(ctaBtn){ctaBtn.textContent='다시 부르기';ctaBtn.classList.remove('weak');}return;}
  /* 고침 fb7 12-12: 한 음 길게도 결과를 그 건반 위 색으로 + 한 줄 */
  var L0=SR.res[SR.res.length-1],lm=startMidi();
  if(L0){var lq=L0.c==null?'none':(!L0.miss?'good':(Math.abs(L0.c)>50?'bad':'warn'));srPaintKeys([{midi:lm,q:lq,c:L0.c}]);markPiano(null);
    $('toneStatus').textContent=lq==='good'?'좋아요. '+absName(lm)+' 음을 고르게 이었어요':lq==='none'?'소리가 안 들렸어요':absName(lm)+' 음이 '+(Math.abs(L0.c)<=15?'흔들렸어요':(lq==='bad'?'많이 ':'조금 ')+(L0.c>0?'높았어요':'낮았어요'));}
  if(ctaBtn){ctaBtn.textContent='다시 부르기';ctaBtn.classList.remove('weak');}
  var got=SR.res.filter(function(r){return r.c!=null&&!r.miss;}),off=SR.res.filter(function(r){return r.c!=null&&(r.miss||Math.abs(r.c)>15);}),none=SR.res.filter(function(r){return r.c==null;});
  /* 고침 12-11 마이크: 소리가 하나도 안 들렸으면 칭찬하지 않음 */
  if(!SR.res.length||(!got.length&&!off.length)){$('toneCard').className='tone-card q-warn';document.querySelector('.phone').setAttribute('data-q','warn');
    $('toneStatus').textContent='소리가 안 들렸어요';$('toneFix').textContent='마이크가 켜져 있는지 보고, 입 가까이에서 다시 불러요.';
    try{soundGauge.reset();if(typeof hzReset==='function')hzReset('sound');}catch(e){}
    $('soundSay').textContent='소리가 안 들려서 판정하지 못했어요.';$('soundVib1').textContent='비브라토 —';$('soundHzNote').textContent='끝났어요';
    logPractice('sound',{ok:0,n:SR.res.length,pat:soundPattern,none:none.length});return;}
  $('toneCard').className='tone-card '+(off.length||none.length?'q-warn':'q-good');document.querySelector('.phone').setAttribute('data-q',off.length||none.length?'warn':'good');
  $('toneFix').textContent=off.length?'더 연습할 음: '+off.slice(0,6).map(function(r){return r.n+'('+(r.miss&&Math.abs(r.c)<=15?'흔들려요':(Math.abs(r.c)>50?'많이 ':'조금 ')+(r.c>0?'높아요':'낮아요'))+')';}).join(', '):(none.length?'소리가 안 들린 음이 있어요: '+none.slice(0,6).map(function(r){return r.n;}).join(', '):(soundPattern==='long'?'4초 넘게 고르게 냈어요. 다른 건반도 눌러 해 봐요.':'모든 음을 거의 맞게 불렀어요.'));/* 더함(디자인 11차 D2): ¢ 대신 쉬운 말 */
  $('soundSay').textContent=SR.res.length+'음 중 '+got.length+'음을 맞췄어요.';$('soundVib1').textContent='비브라토 —';
  $('soundHzNote').textContent='끝났어요';logPractice('sound',{ok:got.length,n:SR.res.length,pat:soundPattern});};
window.stopSound=function(){srExStop();/* 고침 12-22: 예시 소리도 같이 멈춤 */if(SR.noMic){SR.noMic=false;srBandOn();}SR.real=false;SR.intro=false;clearTimeout(SR.introT);soundWatch(false);MIC.stop();wake(false);srRun(false);srPrevStop();if(window.BCSound)BCSound.stop();return _dStopSound.apply(this,arguments);};
/* ---------- 고침 fb7 12-12: 소리 내기 한 화면 ----------
   - 부르는 중(sr-run)에도 피아노·게이지·결과 줄이 같은 자리에 그대로(예전엔 v13 무대가 건반을 숨겨 다른 화면처럼 바뀜). 연습 고르기·반음·이어 부르기는 부르는 동안 잠깐 흐리게
   - '이어 부르기'(도레미파솔·도미솔): 켜면 한 판 끝날 때마다 2.6초 쉬고 반음씩 올라가며 파트 음역 꼭대기까지. 한 음 길게에는 넣지 않음(건반을 직접 눌러 음을 바꾸는 연습이라)
   - 예전 '음역대' 메뉴(range)는 도레미파솔 + 이어 부르기 켬으로 바꿔 줌
   - 들어올 때 피아노 음원을 미리 불러오고, 시작음이 보이게 건반을 옮김(세로 화면은 건반이 넓어 옆으로 밀림) */
var SRX={chain:!!LS.get('bc3_sound_chain',false)};
function srRun(on){var v=$('view-sound');if(v)v.classList.toggle('sr-run',!!on);}
/* 고침 최종리뷰 12-13(알토 3): '목이 뻐근해요'를 고른 날에는 이어 부르기를 숨기고 끔(저장된 켬은 그대로 두어 다른 날 되살아남) */
function srLight(){try{return !!(window.BCDay&&BCDay.light&&BCDay.light());}catch(e){return false;}}
function srChainOn(){return !!SRX.chain&&!srLight();}
function srChainReset(){SRX.dir=1;SRX.downLeft=0;SRX.thr=0;SRX.thrP=0;SRX.buf=[];SRX.rn=0;SRX.end='';SR.thrIdx=-1;}
function srChainSync(){var b=$('soundChain');if(!b)return;var on=srChainOn();b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('on',on);b.style.display=srLight()?'none':'';}
function srFromRange(){if(typeof soundPattern!=='undefined'&&soundPattern==='range'){soundPattern='scale';SRX.chain=true;srChainSync();}}
function srIdle(){if(typeof soundPlaying==='undefined'||soundPlaying)return;var top=maxStartMidi();
  srChainSync();var ch=srChainOn();
  $('toneStatus').textContent=soundPattern==='long'?'건반을 누르고, 같은 음을 길게 불러요':(ch?'한 번 끝날 때마다 반음씩 올라가요':'');
  $('toneFix').textContent=soundPattern!=='long'&&ch?absName(top)+' 판까지 갔다가 내려오며 마쳐요. 힘들면 거기서 멈춰요.':'';}
function srScrollPiano(){var w=$('pianoWrap');if(!w||typeof pianoKeysByMidi==='undefined')return;var a=pianoKeysByMidi[startMidi()],ms=patternMidis(),b=pianoKeysByMidi[Math.max.apply(null,ms)]||a;if(!a||w.scrollWidth<=w.clientWidth+2)return;
  var x0=a.offsetLeft,x1=b.offsetLeft+b.offsetWidth,want=Math.max(0,Math.round((x0+x1)/2-w.clientWidth/2));if(x0>=w.scrollLeft&&x1<=w.scrollLeft+w.clientWidth)want=w.scrollLeft;
  /* 고침 fb7b 12-13: 흰 건반 경계에 딱 맞춰 멈춤(양 끝에 반쪽 건반이 보이지 않게) */var nW=$('pianoKeys').querySelectorAll('.pkey:not(.black)').length||1,kw=w.scrollWidth/nW;want=Math.min(w.scrollWidth-w.clientWidth,Math.round(want/kw)*kw);if(Math.abs(want-w.scrollLeft)<1)return;
  try{w.scrollTo({left:want,behavior:(typeof REDUCED!=='undefined'&&REDUCED)?'auto':'smooth'});}catch(e){w.scrollLeft=want;}}
(function(){var b=$('soundChain');if(!b)return;srChainSync();
  b.addEventListener('click',function(){buzz();if(soundPlaying)return;SRX.chain=!SRX.chain;LS.set('bc3_sound_chain',SRX.chain);srChainSync();srClearKeys();srIdle();});})();
srFromRange();SOUND_PATTERNS.long.name='한 음 길게';SOUND_PATTERNS.long.done='한 음 길게, 끝까지 냈어요';SOUND_PATTERNS.scale.name='도레미파솔';SOUND_PATTERNS.arp.name='도미솔';
var _srRender=window.renderSoundSetup;window.renderSoundSetup=function(){srFromRange();var r=_srRender.apply(this,arguments);try{srIdle();var k=startMidi()+':'+soundPattern;if(SRX.lastK!==k){SRX.lastK=k;if(!(window._bcKeyTapT&&Date.now()-window._bcKeyTapT<900))requestAnimationFrame(srScrollPiano);/* 3차 리뷰 E11 */}}catch(e){console.warn(e);}return r;};
var _srShow=window.show;window.show=function(name){var r=_srShow.apply(this,arguments);if(name==='sound'){try{srPiano();srFromRange();if(!soundPlaying){window.renderSoundSetup();}SRX.lastK='';requestAnimationFrame(srScrollPiano);}catch(e){console.warn(e);}}return r;};
window.srRetarget=function(){srSol();SR.hold=0;SR.cents=[];SR.offT=0;SR.fixed=false;SR.qShown='none';SR.qCand=null;$('toneCard').className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');};
/* =========================================================
   7. 노래 연습 — 악보(MusicXML) 읽기 · 피아노 반주 · 내 파트 목소리 · 마스터 팁 · 곡 전체 피드백
   ========================================================= */
var SONG={score:null,on:false};
var BUILTIN=[['arietta1_F.musicxml','아리에타 1 · Dolce sera'],['arietta2_G.musicxml','아리에타 2 · Bella luna'],['scala_C.musicxml','연습곡 · 음계 노래'],['beethoven_ehre_gottes.musicxml','베토벤 · 자연에서 기리는 하느님의 영광'],['arne_blow_blow.musicxml','안 · Blow, blow, thou winter wind']];
var STEP={C:0,D:2,E:4,F:5,G:7,A:9,B:11},DYN={pppp:0.2,ppp:0.25,pp:0.32,p:0.42,mp:0.52,mf:0.62,f:0.74,ff:0.86,fff:0.95};
function parseXML(txt,name){var x=new DOMParser().parseFromString(txt,'application/xml');if(x.querySelector('parsererror'))throw new Error('악보 파일(MusicXML)을 읽지 못했어요');
  var bpm=null,beats=4,title=((x.querySelector('work-title')||x.querySelector('movement-title')||{}).textContent||name.replace(/\.[^.]+$/,'')).trim();
  var names={};x.querySelectorAll('score-part').forEach(function(sp){names[sp.getAttribute('id')]=((sp.querySelector('part-name')||{}).textContent||'').trim();});
  var tracks=[],dyns=[];
  x.querySelectorAll('part').forEach(function(part){var pid=part.getAttribute('id'),pname=names[pid]||'',div=1,beat=0,tr=0,by={},last={},meas=0;
    part.querySelectorAll(':scope > measure').forEach(function(me){meas++;var mStart=beat;
      Array.prototype.forEach.call(me.children,function(el){var tg=el.tagName;
        if(tg==='attributes'){var dv=el.querySelector('divisions');if(dv)div=+dv.textContent||1;var bt=el.querySelector('time > beats');if(bt)beats=parseInt(bt.textContent)||4;
          var tp=el.querySelector('transpose chromatic');if(tp)tr=+tp.textContent||0;}
        else if(tg==='direction'){var snd=el.querySelector('sound[tempo]');if(snd&&!bpm)bpm=+snd.getAttribute('tempo');
          var dy=el.querySelector('dynamics > *');if(dy&&DYN[dy.tagName]!=null)dyns.push({b:beat,k:dy.tagName,meas:meas});
          var w=el.querySelector('wedge');if(w)dyns.push({b:beat,k:w.getAttribute('type')==='crescendo'?'cresc':w.getAttribute('type')==='diminuendo'?'dim':'',meas:meas});}
        else if(tg==='sound'&&el.getAttribute('tempo')&&!bpm)bpm=+el.getAttribute('tempo');
        else if(tg==='backup')beat-=(+el.querySelector('duration').textContent)/div;
        else if(tg==='forward')beat+=(+el.querySelector('duration').textContent)/div;
        else if(tg==='note'){var du=el.querySelector('duration'),d=du?(+du.textContent)/div:0,chord=!!el.querySelector('chord'),v=((el.querySelector('voice')||{}).textContent||'1')+'|'+((el.querySelector('staff')||{}).textContent||'1');
          var st=chord?(last[v]||beat):beat;
          if(!el.querySelector('rest')&&!el.querySelector('grace')){var pt=el.querySelector('pitch');if(pt){var m=(+pt.querySelector('octave').textContent+1)*12+STEP[pt.querySelector('step').textContent.trim()]+(+((pt.querySelector('alter')||{}).textContent||0))+tr;
            var tie=el.querySelector('tie[type="stop"]'),lyr=el.querySelector('lyric text');var key=pid+'#'+v;(by[key]=by[key]||[]);var arr=by[key];
            if(tie&&arr.length&&arr[arr.length-1].m===m&&Math.abs(arr[arr.length-1].b+arr[arr.length-1].d-st)<0.01)arr[arr.length-1].d+=d;
            else arr.push({m:m,b:st,d:d,lyr:lyr?lyr.textContent:'',meas:meas,chord:chord});}}
          if(!chord){last[v]=beat;beat+=d;}}});
      if(beat<mStart)beat=mStart;});
    Object.keys(by).forEach(function(k){var a=by[k];if(!a.length)return;var avg=a.reduce(function(s,n){return s+n.m;},0)/a.length;
      tracks.push({id:k,name:pname,notes:a,avg:avg,piano:/piano|pianoforte|klavier|organ|keyboard|harpsichord|cembalo|clavecin|하프시코드|피아노|반주/i.test(pname),lyr:a.some(function(n){return n.lyr;})});});});
  if(!tracks.length)throw new Error('악보에 음표가 없어요');
  var vocal=tracks.filter(function(t){return !t.piano;}).sort(function(a,b){return b.avg-a.avg;});
  var parts={};
  if(vocal.length>=4){parts['소프라노']=vocal[0];parts['알토']=vocal[1];parts['테너']=vocal[2];parts['베이스']=vocal[3];parts['바리톤']=vocal[3];}
  else vocal.forEach(function(t){var lab=t.avg>=64?(parts['소프라노']?'알토':'소프라노'):t.avg>=57?(parts['알토']?'테너':'알토'):t.avg>=50?(parts['테너']?'바리톤':'테너'):'베이스';if(!parts[lab])parts[lab]=t;});
  if(vocal.length===1){['소프라노','알토','테너','바리톤','베이스'].forEach(function(p){parts[p]=vocal[0];});}
  if(!parts['메조소프라노']&&(parts['알토']||parts['소프라노']))parts['메조소프라노']=parts['알토']||parts['소프라노'];/* 더함(디자인 11차 D8): 메조는 합창 악보에서 알토 줄(없으면 소프라노 줄)을 부름 */
  var end=0;tracks.forEach(function(t){t.notes.forEach(function(n){end=Math.max(end,n.b+n.d);});});
  return{title:title,bpm:bpm||80,beats:beats,tracks:tracks,parts:parts,dyns:dyns,end:end,hasPiano:tracks.some(function(t){return t.piano;})};}

/* 마스터 팁: 악보에서 읽은 것(셈여림·가장 높은 음·긴 음·큰 도약)으로 부분마다 — 거장 녹음은 쓰지 않음(저작권) */
/* bc-70: 노래 줄이 하나뿐인 곡인가(몇 음짜리 덧음·Ossia 줄은 세지 않음 — v3karaoke parse와 같게) */
function oneVoice(sc){var v=sc.tracks.filter(function(t){return !t.piano&&!/ossia/i.test(t.name);}),mx=v.reduce(function(a,t){return Math.max(a,t.notes.length);},0);return v.filter(function(t){return t.notes.length>=mx*0.3;}).length===1;}
function sectionsOf(sc,partName){var tr=sc.parts[partName]||sc.tracks[0],per=sc.beats*4,n=Math.max(1,Math.ceil(sc.end/per)),out=[];
  var hi=Math.max.apply(null,tr.notes.map(function(x){return x.m;}));
  for(var i=0;i<n;i++){var a=i*per,b=a+per,ns=tr.notes.filter(function(x){return x.b>=a&&x.b<b;}),dy=sc.dyns.filter(function(d){return d.b>=a&&d.b<b;}).map(function(d){return d.k;});
    var tips=[];
    if(dy.indexOf('ff')>=0||dy.indexOf('fff')>=0)tips.push('포르테시모예요. 감정을 실어 크게 — 목이 아니라 숨을 더 써서 키워요.');
    else if(dy.indexOf('f')>=0)tips.push('포르테. 소리를 키우되 모음은 세로로 열어 둬요.');
    if(dy.indexOf('pp')>=0||dy.indexOf('ppp')>=0)tips.push('피아니시모예요. 작게 하되 숨은 끊지 말고 길게 이어요.');
    else if(dy.indexOf('p')>=0)tips.push('피아노(여리게). 작게 불러도 울림은 앞에 둬요.');
    if(dy.indexOf('cresc')>=0)tips.push('크레셴도. 숨을 아끼다가 끝으로 갈수록 키워요.');
    if(dy.indexOf('dim')>=0)tips.push('디미누엔도. 소리를 줄여도 음정이 처지지 않게 받쳐요.');
    if(ns.some(function(x){return x.m===hi;}))tips.push('이 곡에서 가장 높은 음('+noteOf(440*Math.pow(2,(hi-69)/12)).n+')이 나와요. 미리 숨을 채우고, 턱은 내리고 입은 세로로 열어요.');
    for(var k=1;k<ns.length;k++)if(Math.abs(ns[k].m-ns[k-1].m)>=7){tips.push('큰 도약이 있어요. 위 음을 "올려 잡지" 말고, 위에서 내려 받듯 가볍게 짚어요.');break;}
    var spb=60/sc.bpm;if(ns.some(function(x){return x.d*spb>=2.5;}))tips.push('길게 끄는 음이 있어요. 들숨 자세를 유지하며 천천히 내쉬어요.');
    if(!tips.length)tips.push(i===0?'첫 음은 숨을 먼저 채운 뒤 부드럽게 시작해요.':'가사를 또박또박, 입을 충분히 벌려요.');
    out.push({name:(i+1)+'번째 줄 ('+(i*4+1)+'–'+(i*4+4)+'마디)',a:a,b:b,tip:tips.slice(0,2).join(' '),notes:ns});}
  return out;}

function loadScoreText(txt,name){var sc=parseXML(txt,name);SONG.score=sc;
  $('scoreBtn').classList.add('loaded');$('scoreTitle').textContent=sc.title.slice(0,40);
  var pn=Object.keys(sc.parts).filter(function(k,i,a){return a.indexOf(k)===i;});
  $('scoreDesc').textContent=(sc.hasPiano?'피아노 반주 있음':'반주는 다른 파트 음으로')+' · '+Math.round(sc.end/sc.beats)+'마디 · 빠르기 '+sc.bpm;
  var tot=Math.round(sc.end*60/sc.bpm);/* F26(리뷰 12-11): 노래방과 같은 길이 — 도돌이표를 펼친 박 수(BCKaraoke.parse의 total)로 */
  try{if(window.BCKaraoke&&BCKaraoke.parse){var KM=BCKaraoke.parse(txt,'');if(KM&&KM.total>0&&KM.bpm>0)tot=Math.round(KM.total*60/KM.bpm);}}catch(e){}
  $('songTime').textContent='0:00 / '+Math.floor(tot/60)+':'+('0'+(tot%60)).slice(-2);$('songSection').textContent='처음';
  $('songSay').textContent=partVal+' 파트로 불러요. 반주를 시작하면 부분마다 팁을 알려 줘요.';buzz();}
window.BCSongLoad=loadScoreText;
function pickScore(){
  var chips=BUILTIN.map(function(b){return '<button type="button" class="fb-chip press" data-sc="'+b[0]+'" style="width:100%;text-align:left;border:0;cursor:pointer"><span class="fb-tag">들어 있는 곡</span><span>'+b[1]+'</span></button>';}).join('')+
    '<button type="button" class="fb-chip press" id="scFile" style="width:100%;text-align:left;border:0;cursor:pointer"><span class="fb-tag">내 파일</span><span>내 악보 파일 넣기</span></button>';
  openSheet('악보 넣기','들어 있는 곡을 고르거나 내 악보 파일을 넣어요. 사진 악보는 아직 앱에서 바로 읽지 못해요.',chips,'닫기',function(){});
  var sc=$('sheetChips');sc.style.flexDirection='column';
  sc.querySelectorAll('[data-sc]').forEach(function(b){b.onclick=function(){var f=b.getAttribute('data-sc');closeSheet();$('scoreDesc').textContent='악보를 읽는 중…';
    fetch('audio/scores/'+f).then(function(r){if(!r.ok)throw new Error('악보를 못 불러왔어요');return r.text();}).then(function(t){loadScoreText(t,f);}).catch(function(e){$('scoreDesc').textContent=e.message;});};});
  $('scFile').onclick=function(){var inp=document.createElement('input');inp.type='file';inp.accept='.musicxml,.xml,application/vnd.recordare.musicxml+xml,text/xml';
    inp.onchange=function(){var f=inp.files[0];if(!f)return;closeSheet();f.text().then(function(t){try{loadScoreText(t,f.name);}catch(e){$('scoreDesc').textContent=e.message;}});};inp.click();};}
/* 디자인의 악보 단추(데모)를 실제 고르기로 바꿈: 같은 단추를 새로 만들어 바꿔 끼움 */
(function(){var b=$('scoreBtn'),nb=b.cloneNode(true);b.parentNode.replaceChild(nb,b);nb.addEventListener('click',function(){buzz();pickScore();});})();
document.querySelectorAll('.part-btn').forEach(function(b){b.addEventListener('click',function(){LS.set('bc3_part',b.getAttribute('data-part'));});});

var _startSongDemo=window.startSong,_stopSong=window.stopSong;
window.startSong=function(){if(!SONG.score){pickScore();return;}window.stopSong();resetSongFeedback();
  var sc=SONG.score,mine=sc.parts[partVal]||sc.tracks[0],voice=PART_V[partVal]||'tenor',spb=60/sc.bpm,secs=sectionsOf(sc,partVal);
  SONG.on=true;SONG.oct8={'테너':1,'바리톤':1,'베이스':1}[partVal]?(mine.avg>=57?-12:0):(mine.avg<57&&oneVoice(sc)?12:0);/* bc-70: 여자 파트의 남자 독창곡은 한 옥타브 위(v3karaoke pickPart와 같은 규칙) */var tok=SONG.tok=(SONG.tok||0)+1;SONG.secs=secs;SONG.mine=mine;SONG.idx=-1;SONG.hits=secs.map(function(){return{n:0,ok:0,press:0};});SONG.tot=sc.end*spb;
  ctaBtn.textContent='반주 멈추기';ctaBtn.classList.add('weak');$('songSay').textContent=partVal+' 파트를 따라 불러요. 팁을 보면서요.';
  var c=ensureCtx(),go=function(){if(!SONG.on||tok!==SONG.tok)return;/* 불러오는 사이 멈췄거나 다시 시작했으면 무시 */clearInterval(SONG.iv);var t0=c.currentTime+0.4;SONG.t0=t0;SONG.ctxT0=t0;
    /* 반주: 피아노 파트가 있으면 그것, 없으면 내 파트를 뺀 다른 파트 — 내 파트는 피아노로 작게 + 원하면 목소리 */
    var acc=sc.tracks.filter(function(t){return sc.hasPiano?t.piano:t!==mine;});
    SONG.sched=[];acc.forEach(function(t){t.notes.forEach(function(n){SONG.sched.push({t:t0+n.b*spb,m:n.m,d:Math.max(0.15,n.d*spb*0.95),v:0.42});});});
    mine.notes.forEach(function(n){SONG.sched.push({t:t0+n.b*spb,m:n.m,d:Math.max(0.15,n.d*spb*0.95),v:0.62,mine:true});});
    SONG.sched.sort(function(a,b){return a.t-b.t;});SONG.si=0;SONG.voiceOn=LS.get('bc3_partvoice',true);
    SONG.iv=setInterval(function(){var now=c.currentTime;while(SONG.si<SONG.sched.length&&SONG.sched[SONG.si].t<now+0.6){var e=SONG.sched[SONG.si++];
        if(e.mine&&SONG.voiceOn&&e.d>=0.25)BCSound.voice.example(voice,{midi:e.m,dur:Math.min(e.d,2.6),at:e.t,gain:0.32});else BCSound.piano.note(e.m,{at:e.t,dur:e.d,vel:e.v});}},120);
    SONG.raf=requestAnimationFrame(songFrame);};
  BCSound.piano.ready(function(d,t){$('masterTip').textContent='피아노 소리를 불러오는 중… '+d+'/'+t;}).then(go,function(){go();});
  MIC.start().then(function(ok){SONG.mic=ok;});};
function songFrame(){if(!SONG.on)return;var c=S.ctx,el=c.currentTime-SONG.t0,sc=SONG.score,spb=60/sc.bpm;
  if(el>=SONG.tot+0.5){songEnd();return;}
  if(el>=0){var beat=el/spb,i=SONG.secs.findIndex(function(s){return beat>=s.a&&beat<s.b;});if(i<0)i=SONG.secs.length-1;
    if(i!==SONG.idx){SONG.idx=i;$('songSection').textContent=SONG.secs[i].name;$('masterTip').textContent=SONG.secs[i].tip;}
    $('songBar').style.transform='scaleX('+Math.min(1,el/SONG.tot)+')';$('songTime').textContent=Math.floor(el)+'초 / '+Math.round(SONG.tot)+'초';
    /* 내 파트 음과 부른 음 견주기 */
    if(SONG.mic&&MIC.on){var n=SONG.mine.notes.find(function(x){return beat>=x.b+0.15&&beat<x.b+x.d-0.05;});var f=MIC.frames[MIC.frames.length-1];
      if(n&&f&&f.voiced&&(!SONG.lastF||SONG.lastF!==f)){SONG.lastF=f;
        /* 리뷰 F3(노래방과 같게, 12-11): 옥타브를 접지 않음. 내 파트가 실제로 부를 높이(남자 파트가 높은음자리로 적혀 있으면 한 옥타브 아래)와의 실제 반음 차이.
           ±0.5반음 = 맞음, ±3반음 넘으면(옥타브 위·아래 포함) '다른 음'으로 따로 세어 높다·낮다 평균에서 뺌 */
        var d=69+12*Math.log2(f.f0/440)-(n.m+(SONG.oct8||0)),H=SONG.hits[i];H.n++;if(Math.abs(d)<=0.5)H.ok++;
        if(Math.abs(d)>3)H.far=(H.far||0)+1;else{H.near=(H.near||0)+1;H.dev=(H.dev||0)+d;}}}}
  SONG.raf=requestAnimationFrame(songFrame);}
function songEnd(){var sc=SONG.score;SONG.on=false;clearInterval(SONG.iv);cancelAnimationFrame(SONG.raf);var mic=SONG.mic;MIC.stop();
  $('songBar').style.transform='scaleX(1)';$('songTime').textContent=Math.round(SONG.tot)+'초 / '+Math.round(SONG.tot)+'초';ctaBtn.textContent='반주 시작하기';ctaBtn.classList.remove('weak');buzz();
  var box=$('songFeedback');box.classList.add('done');$('songFbState').textContent='방금 끝난 곡';var ov=$('songOverall');ov.classList.remove('empty');
  var H=SONG.hits,tot=H.reduce(function(a,h){return a+h.n;},0),ok=H.reduce(function(a,h){return a+h.ok;},0);
  var chips=[],good='',fix='';
  if(mic&&tot>=20){var pct=Math.round(ok/tot*100);ov.textContent=partVal+' 파트 음을 '+pct+'% 맞게 불렀어요(거의 맞은 음).';/* 더함(디자인 11차 D2) */
    var worst=H.map(function(h,i){return{i:i,r:h.n>=8?h.ok/h.n:1};}).sort(function(a,b){return a.r-b.r;}).filter(function(x){return x.r<0.7;}).slice(0,3);
    worst.forEach(function(w){var h=H[w.i],avg=h.near?h.dev/h.near:0;chips.push(SONG.secs[w.i].name+' · '+((h.far||0)>(h.near||0)?'다른 음을 불렀어요':avg<-0.25?'음이 낮아요':avg>0.25?'음이 높아요':'음이 흔들려요'));});var best=H.map(function(h,i){return{i:i,r:h.n>=8?h.ok/h.n:0};}).sort(function(a,b){return b.r-a.r;})[0];
    good=best&&best.r>0?SONG.secs[best.i].name+'에서 음이 가장 잘 맞았어요':'끝까지 불렀어요';fix=chips[0]||'지금처럼 계속';}
  else{ov.textContent=mic?'소리가 거의 잡히지 않아 곡 전체 평가는 모름이에요. 휴대폰을 가까이 두고 다시 불러 보세요.':'마이크가 꺼져 있어 반주만 들었어요. 곡 전체 평가는 모름이에요.';}
  $('songFbBody').innerHTML=chips.length?'<p class="sf-fix-label">고칠 점</p><div class="sf-chips">'+chips.map(function(c){return '<span class="sf-chip">'+c+'</span>';}).join('')+'</div>':'<p class="sf-empty">고칠 점이 따로 잡히지 않았어요.</p>';
  logPractice('song',{title:sc.title,part:partVal,acc:tot?ok/tot:null});
  openSheet('한 곡 다 불렀어요',partVal+' 파트로 끝까지 불렀어요.',good?'<div class="fb-chip good"><span class="fb-tag">좋았던 점</span><span>'+good+'</span></div><div class="fb-chip fix"><span class="fb-tag">고칠 점</span><span>'+fix+'</span></div>':'','연습으로 돌아가기',function(){show('practice');});}
window.stopSong=function(){var was=SONG.on;SONG.on=false;clearInterval(SONG.iv);cancelAnimationFrame(SONG.raf);if(window.BCSound)BCSound.stop();MIC.stop();
  if(was){$('songBar').style.transform='scaleX(0)';$('masterTip').textContent='반주를 시작하면, 부분마다 부르는 법을 알려줘요.';resetSongFeedback();}
  if(current==='song'){ctaBtn.textContent='반주 시작하기';ctaBtn.classList.remove('weak');}};
CTA.song.act=function(){if(SONG.on)window.stopSong();else window.startSong();};

/* 화면을 떠나면 모두 멈춤(디자인 stopAll에 소리 멈춤을 더함) */
var _stopAll=window.stopAll;window.stopAll=function(){_stopAll.apply(this,arguments);if(window.BCSound)BCSound.stop();MIC.stop();};

/* =========================================================
   8. 이론 글 (성악 발성 연구 요약 — 출처를 함께 적고, 모르는 것은 '모름')
   ========================================================= */
var TH_TEXT=[
 [['핵심','바른 발성은 "성대가 끝까지 부드럽게 닫히고, 숨이 고르게 흐르는" 소리예요. 눌린 소리는 성대를 세게 눌러 닫혀 있는 시간이 길고, 숨 섞인 소리는 끝까지 닫히지 않아 공기가 새요. 그 사이의 "흐르는 발성(flow phonation)"이 노래에 가장 좋다고 봐요.','Sundberg, The Science of the Singing Voice(1987) · Gauffin & Sundberg(1989) J Speech Hear Res 32:556'],
  ['몸에서','성대가 열렸다 닫히는 한 번 한 번이 소리의 바탕이에요. 눌리면 기본음이 약해지고 높은 배음이 거칠게 퍼지며(H1−H2 낮음), 새면 기본음만 남고 "스—" 하는 숨소리가 섞여요. 훈련된 성악가는 2.5–3.5 kHz에 소리를 모아(싱어즈 포먼트) 반주를 뚫고 나가요.','Sundberg(1974) 싱어즈 포먼트 · Titze, Principles of Voice Production(1994)'],
  ['연습에서','"부르면서 확인하기"에서 초록이 오래 이어지면 흐르는 발성이에요. 빨강(목 조임)이 뜨면 소리를 반으로 줄이고 "하" 하듯 가볍게 시작해 보세요. 이 앱의 판정은 코치 영상 474구간으로 맞춘 참고값이라 틀릴 수 있어요.','앱 판정 기준: 코치 영상 117개·474구간(2026-12-10)']],
 [['핵심','노래의 숨은 "많이 들이쉬기"보다 "내쉬는 속도를 조절하기"가 핵심이에요. 아포지오(appoggio)는 들숨 자세 — 아래 갈비뼈가 벌어진 상태 — 를 유지하며 천천히 내쉬는 방법이에요.','Miller, The Structure of Singing(1986) · Hixon, Respiratory Function in Speech and Song(1987)'],
  ['몸에서','횡격막은 들숨 근육이라, 내쉴 때 "횡격막으로 민다"는 말은 맞지 않아요. 날숨은 배·갈비뼈 사이 근육이 맡고, 성악가는 갈비뼈를 열어 둔 채 횡격막이 천천히 올라오게 해서 숨의 압력을 고르게 유지해요.','Hixon & Hoit(2005) · Watson & Hixon(1985) 성악가 호흡 측정'],
  ['연습에서','숨 쉬기 레슨(4초 들숨·3초 머묾·8초 날숨)에서 날숨 동안 그림의 갈비뼈가 열린 채로 있는지 보세요. 어깨가 올라가면 가슴으로만 쉬는 거예요. 4-7-8은 긴장을 푸는 일반 이완 호흡이에요. 성악에 더 좋다는 연구는 찾지 못했어요 — 천천히 내쉬는 연습으로만 써요.','4-7-8 호흡의 성악 효과 연구: 찾지 못함(2026-12 확인)']],
 [['핵심','후두(목울대)는 노래할 때 너무 올라가지도, 억지로 내리지도 않는 "편한 중간"이 좋아요. 고음에서 후두가 쑥 올라가면 소리가 좁고 날카로워져요.','Shipp & Izdebski(1975) 후두 높이 · Sundberg & Askenfelt(1983)'],
  ['몸에서','후두가 낮고 안정되면 성도(목에서 입술까지 관)가 길어져 소리가 어둡고 둥글어지고, 포먼트(울림 주파수)가 내려가요. 후두가 오르면 포먼트가 올라 소리가 밝고 얇아져요. 억지로 누르면 혀뿌리에 힘이 들어가 오히려 막혀요.','Titze(1994) · Sundberg(1987)'],
  ['연습에서','"소리 내기"에서 음을 올릴 때 하품 시작처럼 목 안을 열고, 턱을 들지 마세요. 거울을 보며 목울대가 크게 오르내리지 않는지 확인해요. 앱은 소리(포먼트)로만 짐작해서, 후두 높이를 정확히 재지는 못해요.','앱의 후두 판정: 참고(직접 측정 아님)']],
 [['핵심','"세로로 열어라"는 입을 옆으로 벌리지 말고 위아래로 — 턱을 편하게 내리고 입천장 뒤(연구개)를 들라는 지시예요. 모음이 둥글고 깊어져요.','Miller(1986) · 성악 교수법 관용 지시'],
  ['몸에서','입을 세로로 열면 첫째 포먼트(F1)가 올라가 높은 음에서 기본음과 맞추기 쉬워져요(포먼트 맞추기, 특히 소프라노). 옆으로 벌리면 둘째 포먼트가 올라 소리가 납작하고 밝아져요.','Sundberg & Skoog(1997) 턱 열기 · Joliveau 외(2004) 소프라노 공명'],
  ['연습에서','"아"를 부를 때 처음엔 손가락 하나, 음이 오를수록 둘까지 턱을 내려 보세요. "부르면서 확인하기"에서 소리가 덜 거칠어지는지 봐요. 세로로 연 정도를 앱이 직접 재지는 못해요(모름).','입 모양 측정: 앱에 없음']],
 [['핵심','좋은 비브라토는 음높이가 초당 5~7번, 위아래 반음 안팎(±30~110 cent)으로 고르게 흔들리는 거예요. 일부러 만드는 게 아니라, 숨과 성대가 자유로울 때 저절로 생겨요.','Seashore(1932) · Prame(1994) 빠르기 · Prame(1997) 폭 · Sundberg(1994)'],
  ['몸에서','너무 느리면(초당 약 5번 아래) 늘어지는 워블로, 너무 빠르면(초당 약 8번 넘음) 떨리는 염소 소리로 들려요. 숨 받침이 고르지 않거나 목·턱이 굳을 때 흔히 생겨요. 전혀 없으면 후두를 고정하고 있을 수 있어요.','Lester-Smith 외(2021) 비브라토 정리 · 앱 판정 기준은 코치 영상으로 따로 맞춘 값'],
  ['연습에서','"소리 내기"에서 한 음을 길게 끌면 비브라토 속도가 숫자로 나와요. 이론 확인용으로 "부르면서 확인하기"의 "음이 흔들리는 소리 들어 보기"를 눌러 좋은 소리와 견줘 보세요.','—']],
 [['핵심','목은 쓰는 만큼 쉬어야 해요. 물을 자주 마시고, 헛기침·속삭임·소리 지르기를 줄이는 게 기본이에요. 헛기침은 성대를 세게 부딪치게 해요.','Sivasankar & Leydon(2010) 수분과 성대 · 음성 위생 지침(ASHA)'],
  ['몸에서','성대 겉면은 얇은 점막이라 마르면 진동하기 어려워지고, 세게 부딪치면 붓거나 굳은살(결절)이 생길 수 있어요. 속삭이면 오히려 목을 더 조이는 사람이 많아요(한 연구에서 100명 중 69명). 모두 그런 건 아니에요.','Rubin 외(2006) J Voice 20:121 속삭임 · Titze(1994)'],
  ['연습에서','목이 답답하면 헛기침 대신 물 한 모금을 삼키거나 가볍게 침을 삼켜요. "노래" 화면에서 목 상태를 매일 고르면 "설정"에서 달라지는 걸 볼 수 있어요. 목이 4주 넘게 쉬어 있으면 이비인후과(후두 내시경)에 가 보세요. 숨이 차거나 피가 섞이면 바로 가세요.','Stachler 외(2018) 미국 이비인후과학회 쉰 목소리 진료 지침']]
];
function fillTheory(i){/* 더함(디자인 11차 D2): TH_TEXT 순서(발성·숨·후두·세로·비브라토·목)가 디자인 THEORY 순서(숨·성구·발성·울림·후두·모음)와 달라, '정직하게 덧붙일 것' 칸에 다른 이론 글(H1−H2·F1 같은 어려운 말 포함)이 들어가던 것을 멈춤 — 디자인 THEORY의 honest/recap을 그대로 보여 줌 */if(!fillTheory.on)return;var T=TH_TEXT[i];if(!T)return;document.querySelectorAll('.th-step').forEach(function(st,k){var box=st.querySelector('.slot-note')||st.querySelector('.th-fill');if(!box)return;
  var div=document.createElement('div');div.className='th-fill';div.innerHTML='<p class="body-txt" style="margin:0 0 10px">'+T[k][1]+'</p><p class="sub" style="margin:0;font-size:calc(13px + var(--ts-d,0px))">근거: '+T[k][2]+'</p>';
  box.parentNode.replaceChild(div,box);});}
document.querySelectorAll('.th-card').forEach(function(c){c.addEventListener('click',function(){fillTheory(+c.getAttribute('data-th'));});});

/* =========================================================
   9. 목 관리 — 자세 내용 보강 · 습관 체크 저장
   ========================================================= */
/* 옛 자세 안내 줄·습관 저장은 최종 디자인에서 v3final.js가 맡음 */

/* =========================================================
   10. 오늘 · 나 · 설정 — 저장과 실제 동작
   ========================================================= */
var DAYS=['일','월','화','수','목','금','토'];
function dayKey(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
document.querySelectorAll('.neck-btn').forEach(function(b){b.addEventListener('click',function(){var M=LS.get('bc3_neck',{});M[dayKey()]=b.getAttribute('data-neck');LS.set('bc3_neck',M);renderMe();});});
(function(){var M=LS.get('bc3_neck',{}),v=M[dayKey()];if(v){var b=document.querySelector('.neck-btn[data-neck="'+v+'"]');if(b)b.click();}})();
function renderMe(){var L=logGet(),now=new Date(),mon=new Date(now);mon.setHours(0,0,0,0);mon.setDate(mon.getDate()-((mon.getDay()+6)%7));
  var wk=L.filter(function(x){return x.t>=mon.getTime();}),days=[];wk.forEach(function(x){var d=DAYS[new Date(x.t).getDay()]+'요일';if(days.indexOf(d)<0)days.push(d);});
  var lines=document.querySelectorAll('#view-me .me-line');if(!lines.length)return;
  lines[0].textContent=days.length?days.join(', ')+'. '+wk.length+'번 연습했어요.':'이번 주에는 아직 연습하지 않았어요.';
  var lastBreath=L.filter(function(x){return x.k==='breath';}).pop(),today=new Date().toDateString();
  lines[1].textContent=!lastBreath||new Date(lastBreath.t).toDateString()!==today?'오늘, 숨 쉬기부터 시작해요.':'내일, 숨 쉬기부터 시작해요. 오늘은 소리 내기를 해 봐도 좋아요.';
  /* 고침 재리뷰 design1: '다음 연습'도 오늘 세션의 다음 항목(v3final.js BCToday.next)을 따름 */
  try{if(window.BCToday&&BCToday.nextLine)lines[1].textContent=BCToday.nextLine();}catch(e){}}
renderMe();
/* F10(리뷰 12-11): 노래방 등 다른 길로 기록이 쌓여도 '나' 탭을 열 때마다 새로 — 이번 주·이어서 연습 중 */
var _showMe=window.show;window.show=function(v){var r=_showMe.apply(this,arguments);if(v==='me'){try{renderMe();}catch(e){}if(window.BCStreak)BCStreak.update();}return r;};
window.BCWire={log:logPractice,renderMe:renderMe,logs:logGet,saveLogs:logSave};
/* 수준 저장 */
['lvB','lvB2','lvB3'].forEach(function(id){$(id).addEventListener('click',function(){LS.set('bc3_level','beginner');});});
['lvE','lvE2','lvE3'].forEach(function(id){$(id).addEventListener('click',function(){LS.set('bc3_level','expert');});});
if(LS.get('bc3_level','beginner')==='expert')setLevel('expert');
/* 진동 */
$('setVibrate').checked=LS.get('bc3_vib',true);vibrateOn=$('setVibrate').checked;$('setVibrate').addEventListener('change',function(){LS.set('bc3_vib',this.checked);});
/* 화면 꺼짐 방지 */
$('setAwake').checked=LS.get('bc3_awake',true);$('setAwake').addEventListener('change',function(){LS.set('bc3_awake',this.checked);if(!this.checked)wake(false);});
/* 안내 음량 */
document.querySelectorAll('#volSeg [data-vol]').forEach(function(b){if(b.getAttribute('data-vol')===LS.get('bc3_vol','보통')){document.querySelectorAll('#volSeg [data-vol]').forEach(function(x){x.classList.remove('sel');});b.classList.add('sel');}
  b.addEventListener('click',function(){var v=b.getAttribute('data-vol');LS.set('bc3_vol',v);if(S.vol)S.vol.gain.setTargetAtTime(VOLS[v],S.ctx.currentTime,0.05);if(window.BCSound)BCSound.piano.note(67,{dur:0.5,vel:0.5});});});
/* 글자 크기 저장(디자인 tsRender 그대로) */
(function(){var v=LS.get('bc3_ts',0);if(v&&typeof tsRender==='function'){window.tsVal=v;try{tsVal=v;}catch(e){}tsRender();}
  ['tsDown','tsUp'].forEach(function(id){$(id).addEventListener('click',function(){setTimeout(function(){try{LS.set('bc3_ts',tsVal);}catch(e){}},0);});});})();
/* 연습 알림: 브라우저 알림 — 앱(탭)이 열려 있을 때만 정해진 시각에 울림(닫힌 앱에서 알림은 서버가 있어야 해서 아직 못 함) */
(function(){var on=LS.get('bc3_remind',false);$('setRemind').checked=on;$('remindTimeRow').classList.toggle('off',!on);
  $('setRemind').addEventListener('change',function(){var c=this.checked;LS.set('bc3_remind',c);if(c&&window.Notification&&Notification.permission==='default')Notification.requestPermission();});
  var rv=LS.get('bc3_remindT',null);if(rv)$('rtVal').textContent=rv;
  ['rtPrev','rtNext'].forEach(function(id){$(id).addEventListener('click',function(){setTimeout(function(){LS.set('bc3_remindT',$('rtVal').textContent);},0);});});
  setInterval(function(){if(!LS.get('bc3_remind',false))return;var t=$('rtVal').textContent,m=t.match(/(오전|오후)\s*(\d+):(\d+)/);if(!m)return;var h=+m[2]%12+(m[1]==='오후'?12:0),now=new Date();
    var key='bc3_reminded_'+now.toDateString();if(now.getHours()===h&&now.getMinutes()===+m[3]&&!LS.get(key,false)){

      if(window.Notification&&Notification.permission==='granted'){/* bc-65: 안드로이드 크롬은 서비스 워커로만 알림을 띄움. 띄운 뒤에만 '오늘 울림'으로 적음 */
        var nb={body:'연습할 시간이에요. '+((window.BCToday&&BCToday.next)?BCToday.next().t+'부터 시작해요.':'오늘 세션부터 시작해요.'),tag:'bc3-remind'},
          plain=function(){try{new Notification('Cantate',nb);LS.set(key,true);}catch(e){}};
        if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(function(r){if(r&&r.active&&r.showNotification)return r.showNotification('Cantate',nb).then(function(){LS.set(key,true);});plain();}).catch(plain);else plain();}/* 고침 재리뷰 design1 */}},30000);})();
/* 연습 기록 초기화 — 이 앱(v3) 기록만 지움 */
/* 고침 12-11 재리뷰: 확인 창의 '지우기'를 누른 뒤에만 지움(v3.html 확인 콜백이 부름) */window.BCResetAll=function(){var ks=[];try{ks=Object.keys(localStorage);}catch(e){}/* bc-68: 저장소가 막힌 브라우저 */ks.filter(function(k){return k==='bc3_log'||k==='bc3_neck'||k==='bc3_warm'||k==='bc3_warmlog'||k==='bc3_br_fb'||k.indexOf('bc3_checks_')===0||/* bc-68: 몸 풀기·숨 재기·오늘 체크도 */k.indexOf('bc3_habits')===0||k.indexOf('bc3_reminded_')===0||k==='bc_ear2';}).forEach(function(k){localStorage.removeItem(k);});if(window.BCGuard&&BCGuard.wipe){try{BCGuard.wipe();}catch(e){}}renderMe();try{if(window.BCStreak&&BCStreak.update)BCStreak.update();}catch(e){}};/* 더함 12-11: 사용자 결정 — 초기화 때 내 녹음도 지움 */
/* 앱 정보 */
(function(){var rows=document.querySelectorAll('#view-me .set-row');rows.forEach(function(r){var st=r.querySelector('.st');if(st&&st.textContent==='앱 정보'){var sd=r.querySelector('.sd');sd.textContent='Cantate · 눌러서 자세히 봐요';/* 고침 재리뷰 D4: 음원·파일 형식 표기는 앱 정보 안으로 */
  r.setAttribute('role','button');r.tabIndex=0;r.style.cursor='pointer';var openInfo=function(){if(typeof openSheet==='function')openSheet('앱 정보','Cantate · 버전 1.0.0\n피아노 소리: Salamander Grand Piano (Alexander Holm, CC-BY 3.0)\n내 악보 파일: MusicXML(.musicxml · .xml)\n소리 판정은 참고용이에요.','','닫기',function(){});};
  r.addEventListener('click',openInfo);r.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openInfo();}});}});})();

/* 진동: 사람이 한 번도 누르지 않았으면 부르지 않음(브라우저가 막고 콘솔 오류를 냄) */
var _buzz=window.buzz;window.buzz=function(){var ua=navigator.userActivation;if(ua&&!ua.hasBeenActive)return;return _buzz.apply(this,arguments);};

/* 시작 */
/* 이론 글은 최종 디자인에 최종안(theory_v3_80)으로 들어 있어 덮어쓰지 않음 */
if($('scoreDesc'))$('scoreDesc').textContent='들어 있는 곡이나 내 악보 파일을 넣으면 반주가 준비돼요';/* 고침 재리뷰 D4 */
try{figInit();}catch(e){console.warn('해부도 준비 실패',e);}
window.BCV3={MIC:MIC,judgeRecent:judgeRecent,parseXML:parseXML,sectionsOf:sectionsOf,loadScoreText:loadScoreText,SONG:SONG,SR:SR,V3:V3,TH_TEXT:TH_TEXT};
})();
