

(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var LS={get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};



var S=window.S=window.S||{};
var VOLS={'작게':0.45,'보통':0.8,'크게':1.15};
window.ensureCtx=function(){
  if(!S.ctx){S.ctx=new (window.AudioContext||window.webkitAudioContext)({latencyHint:'interactive'});
    var c=S.ctx,comp=c.createDynamicsCompressor();comp.threshold.value=-10;var vol=c.createGain();vol.gain.value=VOLS[LS.get('bc3_vol','보통')]||0.8;
    comp.connect(vol);vol.connect(c.destination);S.master=comp;S.vol=vol;
    var len=Math.floor(c.sampleRate*1.6),ir=c.createBuffer(2,len,c.sampleRate);
    for(var ch=0;ch<2;ch++){var d=ir.getChannelData(ch);for(var i=0;i<len;i++){var t=i/c.sampleRate;d[i]=(Math.random()*2-1)*Math.exp(-t/0.42)*(t<0.012?t/0.012:1);}}
    var conv=c.createConvolver();conv.buffer=ir;var wet=c.createGain();wet.gain.value=0.2;var bus=c.createGain();bus.connect(comp);bus.connect(conv);conv.connect(wet);wet.connect(comp);S.voiceBus=bus;
     
    c.addEventListener('statechange',function(){if(c.state!=='running'&&typeof MIC!=='undefined'&&MIC&&MIC.on)setTimeout(function(){if(c.state!=='running')c.resume().catch(function(){});},60);});}
  if(S.ctx.state!=='running')S.ctx.resume().catch(function(){});return S.ctx;};
window.analyzeBuffer=window.analyzeBuffer||async function(data,sr){if(window.humRun){ var H=humRun(data,sr),h=H.next();while(!h.done){await new Promise(function(r){setTimeout(r,0);});h=H.next();}data=h.value;}else if(window.humCut)data=humCut(data,sr);var A=new Analyzer(sr),hop=Math.round(sr*0.02),fr=[],n=0;
  for(var end=A.N;end<=data.length;end+=hop){var f=A.frame(data.subarray(end-A.N,end));f.t=end/sr;fr.push(f);if(++n%(window.BCAn&&BCAn.off?40:150)===0)await new Promise(function(r){setTimeout(r,0);});}return fr;};


var BCV=(function(){try{return (/\?v=[A-Za-z0-9-]+/.exec(document.currentScript.src)||[''])[0];}catch(e){return '';}})();
var BCAn=window.BCAn={w:null,off:!window.Worker,q:{},id:0,iv:0,local:window.analyzeBuffer,
  warm:function(){if(BCAn.w||BCAn.off)return !BCAn.off;
    try{var w=BCAn.w=new Worker('js/bc-an-worker.js'+BCV);
      w.onmessage=function(e){var m=e.data||{},p=BCAn.q[m.i];if(!p)return;for(var k in BCAn.q)BCAn.q[k].quiet=0;if(m.fr){delete BCAn.q[m.i];p.ok(m.fr);}else if(m.err)BCAn.fail(m.err);else BCAn.drop(m.i);};
      w.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();BCAn.fail(e&&e.message||'worker');};w.onmessageerror=function(){BCAn.fail('message');};
    }catch(e){BCAn.fail(e);}
    return !BCAn.off;},
  fail:function(why){if(BCAn.off)return;BCAn.off=true;BCAn.why=String(why);console.warn('소리 분석 일꾼을 못 써서 옛 방식으로 재요: '+BCAn.why);
    try{if(BCAn.w)BCAn.w.terminate();}catch(e){}BCAn.w=null;clearInterval(BCAn.iv);BCAn.iv=0;var q=BCAn.q;BCAn.q={};for(var k in q)q[k].redo();},
   
  tick:function(){var any=false;for(var k in BCAn.q){any=true;if(!document.hidden&&++BCAn.q[k].quiet>4){BCAn.fail('4초 넘게 답이 없음');return;}}if(!any){clearInterval(BCAn.iv);BCAn.iv=0;}}};
BCAn.drop=function(i){var p=BCAn.q[i];if(!p||!p.dead||!p.dead())return;delete BCAn.q[i];try{BCAn.w.postMessage({cancel:+i});}catch(e){}}; 
BCAn.ask=function(m,data,ok,redo,dead){if(BCAn.off||!BCAn.w){redo();return;} m.i=++BCAn.id;BCAn.q[m.i]={ok:ok,quiet:0,redo:redo,dead:dead};if(!BCAn.iv)BCAn.iv=setInterval(BCAn.tick,1000);
  try{m.d=new Float32Array(data);BCAn.w.postMessage(m,[m.d.buffer]);}catch(e){BCAn.fail(e);}};
 
 
window.analyzeBuffer=function(data,sr,stop){if(!BCAn.warm())return BCAn.local(data,sr);var X=stop?null:BCAn.pick();
  return new Promise(function(ok,no){if(X){BCAn.lend(X,data,sr,ok,no);return;}BCAn.ask({sr:sr,hum:1},data,ok,function(){BCAn.local(data,sr).then(ok,no);},stop&&function(){if(!stop())return false;no(new Error('cancel'));return true;});});};


BCAn.X=[];BCAn.use=0;
BCAn.more=function(){BCAn.use++;var c=navigator.hardwareConcurrency||2,n=c>=6?2:c>=4?1:0;if(!BCAn.warm())return 1;
  while(BCAn.X.length<n&&!BCAn.xoff)try{BCAn.X.push(BCAn.helper());}catch(e){BCAn.xoff=1;}return BCAn.X.length+1;};
BCAn.less=function(){if(--BCAn.use>0)return;BCAn.use=0;BCAn.X.splice(0).forEach(function(x){x.end();});};
BCAn.helper=function(){var x={w:new Worker('js/bc-an-worker.js'+BCV),q:{},n:0,quiet:0};
  x.end=function(){clearInterval(x.iv);try{x.w.terminate();}catch(e){}var q=x.q;x.q={};x.n=0;for(var k in q)q[k].redo();};
  function out(why){BCAn.xoff=1;console.warn('도우미 일꾼을 못 써서 하나로 재요: '+why);var i=BCAn.X.indexOf(x);if(i>=0)BCAn.X.splice(i,1);x.end();}
  x.w.onmessage=function(e){var m=e.data||{},p=x.q[m.i];x.quiet=0;if(!p)return;if(m.fr){delete x.q[m.i];x.n--;p.ok(m.fr);}else if(m.err)out(m.err);};
  x.w.onerror=function(e){if(e&&e.preventDefault)e.preventDefault();out(e&&e.message||'worker');};
  x.iv=setInterval(function(){if(!x.n)x.quiet=0;else if(!document.hidden&&++x.quiet>4)out('4초 넘게 답이 없음');},1000);return x;};
BCAn.pick=function(){if(!BCAn.use||!BCAn.X.length)return null;var m=0,b=null,k;for(k in BCAn.q)m++;BCAn.X.forEach(function(x){if(x.n<m){m=x.n;b=x;}});return b;};
BCAn.lend=function(x,data,sr,ok,no){var i=++BCAn.id,d=new Float32Array(data),redo=function(){BCAn.ask({sr:sr,hum:1},data,ok,function(){BCAn.local(data,sr).then(ok,no);});};x.q[i]={ok:ok,redo:redo};x.n++;
  try{x.w.postMessage({i:i,sr:sr,hum:1,d:d},[d.buffer]);}catch(e){delete x.q[i];x.n--;redo();}};
 
BCAn.live=function(key,A,buf,cb){if(!BCAn.warm()){cb(A.frame(buf));return;}if((BCAn.lv||0)>5)return;BCAn.lv=(BCAn.lv||0)+1;var d=new Float32Array(buf);
  BCAn.ask({sr:A.sr,live:key},buf,function(f){BCAn.lv--;cb(f);},function(){BCAn.lv--;cb(A.frame(d));});};
 
window.addEventListener('load',function(){setTimeout(function(){BCAn.warm();},1500);});


var BCCap=window.BCCap={off:!window.AudioWorkletNode,
  ready:function(c){if(BCCap.off||!c||!c.audioWorklet)return Promise.resolve(false);if(c._cap===1)return Promise.resolve(true);if(c._cap===-1)return Promise.resolve(false);
    if(!c._capP){try{c._capP=c.audioWorklet.addModule('js/bc-cap-worklet.js'+BCV).then(function(){c._cap=1;return true;},function(e){c._cap=-1;console.warn('마이크 모으기를 옛 방식으로 해요: '+e);return false;});}catch(e){c._cap=-1;return Promise.resolve(false);}}
    if(c._capLate)return Promise.resolve(c._cap===1);
    return Promise.race([c._capP,new Promise(function(r){setTimeout(function(){c._capLate=1;r(c._cap===1);},1200);})]);},
  make:function(c,size,cb){var N=null,g=c.createGain(),srcs=[],seen=0,last=-1,t0=0,bad=0,iv=0,done=false,ends=[],o={ctx:c,kind:'',lost:0};
    g.gain.value=0;g.connect(c.destination);
    function old(){o.kind='sp';var s=c.createScriptProcessor(size,1,1);s.onaudioprocess=function(e){if(!done)cb(new Float32Array(e.inputBuffer.getChannelData(0)));};N=s;}
    function use(n){srcs.forEach(function(x){x.connect(n);});n.connect(g);}
     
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



var MIC={on:false,frames:[],cbs:[],ev:[]};
var HOP=0.05;


var MIC_DEF={echoCancellation:false,noiseSuppression:false,autoGainControl:false};
function micNorm(opts){var o={},k;for(k in MIC_DEF)o[k]=MIC_DEF[k]; if(window.BC_MIC_EC&&opts&&typeof opts==='object')for(k in opts)if(opts[k]!==undefined)o[k]=opts[k];return o;}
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
MIC.gen=0;MIC.nst=0;MIC.start=function(opts){var want=micNorm(opts);MIC.nst++; 
   
  if(MIC.denied&&!MIC.on&&!MIC.pending&&!MIC.userAsk&&!window.BC_MIC_REASK)return Promise.resolve(false);
  if(MIC.on){if(micLive()&&(!opts||micKey(want)===MIC.optKey))return Promise.resolve(true);
     
    var keep=MIC.cbs.slice();MIC.stop();return MIC.start(opts).then(function(ok){if(ok)keep.forEach(function(cb){if(MIC.cbs.indexOf(cb)<0)MIC.cbs.push(cb);});return ok;});}
  if(MIC.pending){if(MIC.pgen===MIC.gen)return MIC.pending; var g1=MIC.gen;return MIC.pending.then(function(){return g1===MIC.gen?MIC.start(opts):false;}); }
  MIC.pgen=MIC.gen;MIC.pending=MIC._start(opts).then(function(r){MIC.pending=null;return r;},function(e){MIC.pending=null;console.warn(e);return false;});return MIC.pending;};
 
function micGraph(c){if(MIC.sp){MIC.sp.stop();try{MIC.src.disconnect();}catch(e){}}
  MIC.ctx=c;MIC.src=c.createMediaStreamSource(MIC.stream);MIC.A=new Analyzer(c.sampleRate);MIC.gk=(MIC.gk||0)+1;MIC.an=c.createAnalyser();MIC.an.fftSize=MIC.A.N;MIC.an.smoothingTimeConstant=0;
  MIC.humN=[];MIC.humC=0;MIC.humT=0;MIC.src.connect(MIC.an);MIC.buf=new Float32Array(MIC.A.N);
   
  MIC.sr=c.sampleRate;MIC.ring=new Float32Array(Math.round(c.sampleRate*2.5));MIC.rw=0;MIC.rn=0;
  MIC.sp=BCCap.make(c,2048,function(d){var R=MIC.ring,L=R.length;for(var i=0;i<d.length;i++){R[MIC.rw]=d[i];MIC.rw=(MIC.rw+1)%L;}MIC.rn=Math.min(L,MIC.rn+d.length);});MIC.sp.on(MIC.src);BCCap.ready(c);}


function micHumWire(L){try{MIC.src.disconnect(MIC.an);}catch(e){}(MIC.humN||[]).forEach(function(q){try{MIC.src.disconnect(q);}catch(e){}try{q.disconnect();}catch(e){}});
  var last=MIC.src;MIC.humN=L.slice(0,8).map(function(f){var b=MIC.ctx.createBiquadFilter();b.type='notch';b.frequency.value=f;b.Q.value=f/2;last.connect(b);last=b;return b;});last.connect(MIC.an);MIC.humF=L.map(Math.round).join();}
function micHum(){if(!window.humCut||!MIC.on)return;var d=MIC.raw(2);if(!d||d.length<MIC.sr*1.5)return;var S={},L=[];
  humCut(d,MIC.sr,{lines:true}).forEach(function(q){var k=Math.round(q.f);if(!S[k]){S[k]=1;L.push(q.f);}});L.sort(function(a,b){return a-b;});var on=MIC.humN&&MIC.humN.length;
  if(!L.length){MIC.humC=Math.min(0,MIC.humC)-1;if(on&&MIC.humC<=-4)micHumWire([]);return;}
  MIC.humC=Math.max(0,MIC.humC)+1;if(MIC.humC>=2&&(!on||L.some(function(f){return (','+MIC.humF+',').indexOf(','+Math.round(f)+',')<0;})))micHumWire(L);}
 
MIC.regraph=function(){if(!MIC.on||!MIC.stream)return false;try{micGraph(ensureCtx());}catch(e){console.warn(e);return false;}micEmit('restarted');if(!micLive())MIC.reacquire();return true;};
MIC._start=async function(opts){var c=ensureCtx(),g0=MIC.gen,want=micNorm(opts),st=null,err=null;
  try{if(navigator.audioSession&&navigator.audioSession.type!=='play-and-record')navigator.audioSession.type='play-and-record';}catch(e){} 
   
  var W0=MIC.warm,fresh=false;MIC.warm=null;
  if(W0&&W0.key===micKey(want)&&micStLive(W0.stream)){st=W0.stream;try{st.getAudioTracks()[0].enabled=true;}catch(e){}}
  else{if(W0)micStKill(W0.stream);
    try{st=await navigator.mediaDevices.getUserMedia({audio:want});fresh=true;}catch(e){err=e;}
    if(!st&&err&&(err.name==='OverconstrainedError'||err.name==='ConstraintNotSatisfiedError')){try{st=await navigator.mediaDevices.getUserMedia({audio:true});err=null;fresh=true;}catch(e2){err=e2;}}}
  if(fresh){try{LS.set('bc3_mic_ok',true);}catch(e){}micIosHint();}
  if(!st){var nm=(err&&err.name)||'',kd=micErrKind(nm);MIC.errName=nm||kd;MIC.denied=kd==='denied';MIC.err=MIC_ERR[kd][0];MIC.errShort=MIC_ERR[kd][1];
    if(MIC.denied){try{LS.set('bc3_mic_ok',false);}catch(e){}}
    if(MIC.denied)setTimeout(function(){if(window.BCMicGate&&BCMicGate.autoSheet)BCMicGate.autoSheet();},0); 
    return false;}
  MIC.denied=false;MIC.err=null;MIC.errShort=null;MIC.errName=null;
   
  if(c.state!=='running'){try{await Promise.race([c.resume(),new Promise(function(r){setTimeout(r,800);})]);}catch(e){}}
  BCAn.warm();try{await BCCap.ready(c);}catch(e){}
  if(g0!==MIC.gen){st.getTracks().forEach(function(t){t.stop();});MIC.err='멈췄어요.';return false;} 
  if(c!==S.ctx)c=ensureCtx(); 
  MIC.stream=st;MIC.optKey=micKey(want);MIC.optsIn=opts||null;
  var tr=micTrackSet(st);
  micGraph(c);MIC.frames=[];MIC.on=true;MIC.t0=performance.now()/1000;MIC.stall0=0;MIC.stallShown=false;
  MIC.iv=setInterval(function(){if(!MIC.on)return;var c=MIC.ctx; 
    if(c.state!=='running'){micStall(c);return;} 
    if(MIC.stall0){MIC.stall0=0;MIC.stale=false;if(MIC.stallShown){MIC.stallShown=false;micToast(false);}micEmit('resumed');}
    if(performance.now()-(MIC.humT||0)>1000){MIC.humT=performance.now();try{micHum();}catch(eH){}}MIC.an.getFloatTimeDomainData(MIC.buf);var t=performance.now()/1000-MIC.t0,g=MIC.gen,A=MIC.A;
    var pk=0;for(var i=MIC.buf.length-2048;i<MIC.buf.length;i++)pk=Math.max(pk,Math.abs(MIC.buf[i]));
     
    BCAn.live(g+'/'+MIC.gk,A,MIC.buf,function(f){if(!MIC.on||g!==MIC.gen||A!==MIC.A)return;f.t=t;f.pk=pk;
    if(f.voiced&&f.f0&&f.f0<70){f.voiced=false;f.low=true;} 
    MIC.frames.push(f);if(MIC.frames.length>400)MIC.frames.shift();MIC.cbs.forEach(function(cb){try{cb(f);}catch(e){console.warn(e);}});});},HOP*1000);
  wake(true);if(document.visibilityState==='hidden'){MIC.away=false;micAway();} return true;};
 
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
  

  var st0=MIC.stream;MIC.stream=null;MIC.track=null;MIC.cbs=[];MIC.stall0=0;MIC.away=false;clearTimeout(MIC.awayT);micBand(false);
  try{if(MIC.ring)MIC.ring.fill(0);}catch(e){}MIC.rn=0;MIC.rw=0;
  if(st0){if(!MIC.hard&&!MIC.dead&&micStLive(st0)&&document.visibilityState!=='hidden'){try{st0.getAudioTracks()[0].enabled=false;}catch(e){}MIC.warm={stream:st0,key:MIC.optKey};}else micStKill(st0);}
  if(MIC.stallShown){MIC.stallShown=false;micToast(false);}wake(false);};
 
MIC.release=function(){MIC.hard=true;try{if(MIC.on||MIC.pending)MIC.stop();}finally{MIC.hard=false;}if(MIC.warm){micStKill(MIC.warm.stream);MIC.warm=null;}};
function micStLive(st){var t=st&&st.getAudioTracks&&st.getAudioTracks()[0];return !!(t&&t.readyState==='live'&&!t.muted);}
function micStKill(st){try{st.getTracks().forEach(function(t){t.onended=t.onmute=t.onunmute=null;t.stop();});}catch(e){}}
 
function micTrackSet(st){var tr=st.getAudioTracks()[0];MIC.track=tr||null;MIC.dead=false;MIC.muted=!!(tr&&tr.muted);
  if(tr){tr.onended=function(){if(MIC.track!==tr||!MIC.on)return;if(MIC.away||document.visibilityState==='hidden')return; MIC.reacquire();};
    tr.onmute=function(){if(MIC.track!==tr)return;MIC.muted=true;micEmit('muted');};
    tr.onunmute=function(){if(MIC.track!==tr)return;MIC.muted=false;micEmit('unmuted');};}
  return tr;}
 
MIC.remembered=function(){try{return LS.get('bc3_mic_ok',false)===true;}catch(e){return false;}};
MIC.granted=async function(){if(MIC.on||(MIC.warm&&micStLive(MIC.warm.stream)))return true;
  try{var q=await navigator.permissions.query({name:'microphone'});if(q.state==='granted')return true;if(q.state==='denied')return false;}catch(e){}return MIC.remembered();};
 
MIC.reacquire=function(){if(MIC.reacq)return MIC.reacq;if(!MIC.on)return Promise.resolve(false);var g0=MIC.gen,c=ensureCtx(),want=micNorm(MIC.optsIn);
  var fin=function(ok){MIC.reacq=null;if(g0===MIC.gen&&MIC.on){micBand(!ok);if(!ok)micEmit('lost'); }return ok;};
  MIC.reacq=navigator.mediaDevices.getUserMedia({audio:want}).catch(function(){return navigator.mediaDevices.getUserMedia({audio:true});}).then(function(st){
    if(g0!==MIC.gen||!MIC.on){micStKill(st);return false;}c=MIC.ctx; 
    var old=MIC.stream;MIC.sp.cut(MIC.src);try{MIC.src.disconnect();}catch(e){}MIC.track=null;if(old)micStKill(old);
    MIC.stream=st;micTrackSet(st);MIC.src=c.createMediaStreamSource(st);MIC.humN=[];MIC.humC=0;MIC.src.connect(MIC.an);MIC.sp.on(MIC.src);
    MIC.err=null;MIC.errShort=null;micEmit('restarted');return true;}).then(fin,function(){return fin(false);});
  return MIC.reacq;};
 
var MIC_BAND=null;
function micBand(on){if(!on&&!MIC_BAND)return;if(!MIC_BAND){micToast(false);if(!MIC_TOAST){micToast(true);micToast(false);}
    MIC_BAND=document.createElement('button');MIC_BAND.type='button';MIC_BAND.className='bcmic-toast';MIC_BAND.textContent='마이크가 끊겼어요 · 눌러서 다시 켜기';document.body.appendChild(MIC_BAND);
    MIC_BAND.addEventListener('click',function(){MIC_BAND.classList.remove('on');try{if(S.ctx&&S.ctx.state!=='running')S.ctx.resume().catch(function(){});}catch(e){}
      MIC.reacquire().then(function(ok){if(ok||!MIC.on)return;micBand(false);MIC.dead=true;MIC.err='마이크가 끊겼어요. 다시 켜 주세요.';MIC.errShort='마이크가 끊겼어요';micEmit('dead');MIC.stop();});});}
  MIC_BAND.classList.toggle('on',!!on);}
 
var MIC_IOS=/iPhone|iPad|iPod/i.test(navigator.userAgent||'')||(/Macintosh/.test(navigator.userAgent||'')&&navigator.maxTouchPoints>1);
var MIC_IOS_TXT='마이크를 매번 묻나요? 아이폰 설정 > Safari > 마이크 > ‘허용’으로 바꾸면 한 번만 허락해도 돼요.';
function micIosHint(){return; if(!MIC_IOS)return;try{if(LS.get('bc3_mic_ioshint',false))return;LS.set('bc3_mic_ioshint',true);}catch(e){return;}
  if(!MIC_TOAST){micToast(true);micToast(false);}
  var b=document.createElement('button');b.type='button';b.className='bcmic-toast on';b.style.borderRadius='16px';b.textContent=MIC_IOS_TXT;document.body.appendChild(b);
  var off=function(){if(b.parentNode)b.parentNode.removeChild(b);};b.addEventListener('click',off);setTimeout(off,9000);}
function micIosMe(){return; if(!MIC_IOS)return;var v=document.getElementById('view-me');if(!v||document.getElementById('bcMicIosTip'))return;
  var p=document.createElement('p');p.id='bcMicIosTip';p.style.cssText='margin:16px 4px 0;padding:12px 14px;border-radius:12px;background:#F2F4F6;color:#4E5968;font:500 14px/1.5 Pretendard Variable,Pretendard,sans-serif';p.textContent=MIC_IOS_TXT;v.appendChild(p);}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',micIosMe);else micIosMe();
MIC.iosTip=''; 
 
MIC.restart=function(){var keep=MIC.cbs.slice(),o=MIC.optsIn;MIC.release();MIC.userAsk=true;setTimeout(function(){MIC.userAsk=false;},0); 
  return MIC.start(o).then(function(ok){if(ok){keep.forEach(function(cb){if(MIC.cbs.indexOf(cb)<0)MIC.cbs.push(cb);});micEmit('restarted');}else if(MIC.denied&&window.BCMicGate&&BCMicGate.help)BCMicGate.help(); return ok;});};
MIC.raw=function(sec){var n=Math.min(MIC.rn||0,Math.round((MIC.sr||48000)*sec));if(!n)return null;var R=MIC.ring,L=R.length,o=new Float32Array(n);for(var i=0;i<n;i++)o[i]=R[(MIC.rw-n+i+L)%L];return o;};
MIC.recent=function(sec){var t=MIC.frames.length?MIC.frames[MIC.frames.length-1].t:0;return MIC.frames.filter(function(f){return t-f.t<=sec;});};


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


var MIC_HCSS=false;
MIC.watch=function(o){o=o||{};if(!MIC_HCSS){MIC_HCSS=true;var st=document.createElement('style');st.textContent='.bcmic-hint{display:none;align-items:center;gap:10px;margin:10px 0 0;padding:10px 12px;border-radius:12px;background:#F2F4F6;color:#4E5968;font:600 14px/1.4 Pretendard Variable,sans-serif;text-align:left;box-sizing:border-box;max-width:100%}.bcmic-hint.on{display:flex}.bcmic-hint span{flex:1 1 auto;min-width:0}.bcmic-hint button{flex:0 0 auto;min-height:36px;padding:0 14px;border-radius:999px;border:1.5px solid #09131F;background:#fff;color:#09131F;font:700 14px Pretendard Variable,sans-serif;cursor:pointer;white-space:nowrap}';document.head.appendChild(st);}
  var el=document.createElement('div');el.className='bcmic-hint';el.setAttribute('role','status');el.innerHTML='<span></span><button type="button">다시 켜기</button>';
  if(o.host)o.host.appendChild(el);else if(o.after&&o.after.parentNode)o.after.parentNode.insertBefore(el,o.after.nextSibling);
  var sp=el.firstChild,bt=el.lastChild,last='',W={el:el,L:null};
  bt.addEventListener('click',function(e){e.stopPropagation();if(window.buzz)try{buzz();}catch(x){}bt.disabled=true;sp.textContent='마이크를 다시 켜는 중이에요';
    Promise.resolve(o.onRetry?o.onRetry():MIC.restart()).then(function(){bt.disabled=false;},function(){bt.disabled=false;});});
  function tick(){var L=MIC.level({win:o.win,after:o.wait});W.L=L;var show=L.state==='silent'||L.state==='noise'||L.state==='dead'||L.state==='stalled';
    if(L.state!==last){last=L.state;if(o.onChange)try{o.onChange(L);}catch(e){console.warn(e);}}
    el.setAttribute('data-st',L.state); el.classList.toggle('on',show);if(show){var t=L.text+(L.sub&&!L.act?' · '+L.sub:'');if(!bt.disabled&&sp.textContent!==t)sp.textContent=t;bt.style.display=L.act?'':'none';}}
  W.iv=setInterval(tick,250);W.stop=function(){clearInterval(W.iv);if(el.parentNode)el.parentNode.removeChild(el);};W.tick=tick;return W;};
 


MIC.GRACE=90000;
function micHidden(){if(!(MIC.on||MIC.pending))return;MIC.away=false;clearTimeout(MIC.awayT);micEmit('hidden');
  try{if(V3.real&&voicePlaying&&V3.ready&&!V3.analyzing)window.finishSinging();else if(V3.real)window.stopVoice();}catch(e){console.warn(e);}
  try{if(typeof soundPlaying!=='undefined'&&soundPlaying)window.stopSound();}catch(e){console.warn(e);}
  MIC.release();}
function micAway(){if(MIC.warm&&window.BC_MIC_DROP)MIC.release();clearTimeout(MIC.warmT);if(MIC.warm)MIC.warmT=setTimeout(function(){if(document.visibilityState==='hidden'&&MIC.warm&&!MIC.on&&!MIC.pending)MIC.release();},MIC.GRACE);  if(!(MIC.on||MIC.pending)||MIC.away)return;MIC.away=true;MIC.hidAt=Date.now();
  try{if(MIC.track)MIC.track.enabled=false;}catch(e){}
  clearTimeout(MIC.awayT);MIC.awayT=setTimeout(function(){if(MIC.away&&document.visibilityState==='hidden')micHidden();},MIC.GRACE);}
function micBack(){if(document.visibilityState==='hidden')return;clearTimeout(MIC.warmT);if(S.ctx&&S.ctx.state!=='running')ensureCtx();
  if(!MIC.away)return;clearTimeout(MIC.awayT);
  if(Date.now()-(MIC.hidAt||0)>MIC.GRACE){micHidden();return;} 
  MIC.away=false;try{if(MIC.track)MIC.track.enabled=true;}catch(e){}
  var g=MIC.gen,chk=function(){if(g!==MIC.gen||!MIC.on||MIC.away)return;if(S.ctx&&S.ctx.state!=='running')ensureCtx();if(!micLive())MIC.reacquire();};
  if(MIC.track&&MIC.track.readyState!=='live')chk();else{setTimeout(chk,500);setTimeout(chk,1800);}}
 
function srAway(){try{if(soundPlaying&&SR.real&&!SR.hid)SR.hid={p:performance.now(),d:Date.now()};}catch(e){}}
function srBackTo(){try{var h=SR.hid;SR.hid=null;if(!h||!soundPlaying)return;var dP=performance.now()-h.p,dD=Date.now()-h.d;
  if(SR.tempo){if(SR.r0!=null)SR.r0+=dP;SR.t0+=dP;if(SR.muteAt)SR.muteAt+=dP;SR.rpUntil=performance.now()+120;}else SR.t0+=dD;
  if(SR.nm0!=null)SR.nm0+=dP;if(soundRestUntil)soundRestUntil+=dD;if(SR.stA){SR.stA+=dD;SR.stP+=dP;}}catch(e){}}
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')srAway();else srBackTo();});
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){micAway();try{if(SRX2.tok)srExStop();}catch(e){} }else micBack();});
window.addEventListener('pageshow',micBack);window.addEventListener('focus',micBack);
window.addEventListener('pagehide',function(){if(MIC.on||MIC.pending)micHidden();else MIC.release();});
window.BCMic=MIC;

 
var PART_V={'소프라노':'soprano','메조소프라노':'mezzo','알토':'alto','테너':'tenor','바리톤':'baritone','베이스':'bass'}; 


function sexHint(){try{var o=window.BCOnboard13&&BCOnboard13.state&&BCOnboard13.state();if(o&&(o.sex==='m'||o.sex==='f'))return o.sex;var p=LS.get('bc3_prefs',null);if(p&&(p.sex==='m'||p.sex==='f'))return p.sex; }catch(e){}return '';}
function voiceGuess(f0){var p=LS.get('bc3_part',null);if(p&&PART_V[p])return PART_V[p];var sx=sexHint();
  if(sx==='m')return f0&&f0>=329?'tenor':f0?'baritone':'tenor';if(sx==='f')return f0&&f0>330?'soprano':'alto';
  if(!f0)return 'tenor';return f0>330?'soprano':f0>230?'alto':f0>150?'tenor':'baritone';}
function median(a){if(!a.length)return null;var b=a.slice().sort(function(x,y){return x-y;}),h=b.length>>1;return b.length%2?b[h]:(b[h-1]+b[h])/2;}









var STRAIGHT_DB=[-4,-15];
function straightOk(female,alpha,ring,F1){return !(alpha!=null&&ring!=null&&ring-alpha<STRAIGHT_DB[female&&F1>=680?1:0]);}
 
function ringLow(F,s){return (F||[]).some(function(f){return f.key==='ring'&&f.level!=='good'&&!f.hold;})&&!(s&&s.F1&&s.F2&&s.F1<450&&s.F2<950);}
function isStraight(F){return (F||[]).some(function(f){return f.key==='throat'&&!f.hold&&f.level!=='good'&&String(f.ev||'').indexOf('비브라토 없음')===0;});}
window.bcPressLevel=function(F,female,midi,free,f0,voice,alpha,ring,F1){var hi=female&&((typeof hiZone==='function'&&f0&&hiZone(f0,'a',voice))||(midi!=null&&midi>=71.5));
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
      if(rough&&str)return 2;if(soft&&n>=2)return 2;if(rough&&!female&&alpha!=null&&alpha>-2)return 2; if(n>=2&&(rough||bl||endP))return 2;
       
      if(n>=2)return 2;
      if(bl||endP||(rough&&!female)||oth>=1)lv=1;
       
      if(bcExpert()||true){if(rough&&female)lv=1;if(str&&n>=1)return 2;if(str&&(ring===undefined||!straightOk(female,alpha,ring,F1)))lv=1;} }}
  if(soft)lv=Math.max(lv,1); 
  return lv;};
 
function bcExpert(){try{return String(localStorage.getItem('bc3_level')||'').indexOf('expert')>=0;}catch(e){return false;}}
window.bcPressed=function(F,female,midi,free,f0,voice,alpha){return window.bcPressLevel(F,female,midi,free,f0,voice,alpha)===2;} ;
var PRESS_K=['pressed','pressGuard','throat'],BREATH_K=['breathy','noisy','onsetB'],PITCH_K=['wobble','bleat'];


function voicedRun(all,sec){var best=null,cur=null;for(var i=0;i<all.length;i++){var f=all[i];
    if(f.voiced){if(cur&&f.t-cur.b<=0.25)cur.b=f.t; else{cur={a:f.t,b:f.t};}if(!best||cur.b-cur.a>best.b-best.a)best={a:cur.a,b:cur.b};}}
  return best;}


var ROOM_DB=25;
function roomDb(F){var r=null,L=[],lv=-9,nx=[],i,j,n=Infinity;for(i=F.length-1;i>=0;i--){nx[i]=n;if(F[i].voiced&&F[i].f0>=70)n=F[i].t;}
  for(i=0;i<F.length;i++){var f=F[i];if(f.voiced&&f.f0>=70){lv=f.t;L=[];continue;}if(f.t-lv<0.1||nx[i]-f.t<0.04||!(f.db>-100)){L=[];continue;}if(L.length&&f.t-L[L.length-1].t>0.15)L=[];L.push(f);if(L.length>1&&f.t-L[0].t>=0.075){var d=median(L.map(function(x){return x.db;}));if(r==null||d<r)r=d;while(L.length&&f.t-L[0].t>=0.075)L.shift();}}
  return r;}
 
var HI_REST='이 높이는 목 상태를 못 재요';
 
function hiRest(F,fem,f0){return !!fem&&(f0>=500||(F||[]).some(function(f){return f.key==='phon'&&f.hold;}));} 
function roomLoud(room,W){if(room==null)return false;var v=W.filter(function(f){return f.voiced&&f.f0>=70;});return v.length>0&&median(v.map(function(f){return f.db;}))-room<ROOM_DB;}
async function judgeRecent(sec,targetMidi,data,sr,vo){var own=!data;data=data||MIC.raw(sec);sr=sr||MIC.sr;if(!data||!window.BCSound)return{q:'none'};
  var pk=0;for(var i=0;i<data.length;i+=4)pk=Math.max(pk,Math.abs(data[i]));if(pk<0.004)return{q:'none'};
  if(own){var all=MIC.recent(sec),nv=all.filter(function(f){return f.voiced;}).length;
     
    var lowV=nv/all.length<0.6;
    if(all.length>=6&&nv<all.length){var run=voicedRun(all,sec),tl=all[all.length-1].t,cutOk=!!(run&&run.b-run.a>=0.45);
      if(!cutOk&&lowV)return{q:'none',partial:nv>0};
      var i0=cutOk?Math.max(0,Math.round(data.length-(tl-run.a+0.05)*sr)):0,i1=cutOk?Math.min(data.length,Math.round(data.length-(tl-run.b)*sr)):data.length;
      if(cutOk)i0+=Math.round(sr*0.15);if(i1-i0<sr*0.4){if(lowV)return{q:'none',partial:true};i0=0;i1=data.length;} data=data.subarray(i0,i1);}}
  var fr=own?MIC.recent(sec).filter(function(f){return f.voiced;}):[],f0g=fr.length?median(fr.map(function(f){return f.f0;})):null,voice=vo||voiceGuess(f0g); 
  var a,pt=!!(own&&fr.length); try{a=await BCSound.analyze(data,sr,{voice:voice,midi:targetMidi!=null?targetMidi:undefined,free:targetMidi==null});}catch(e){return{q:'none',partial:pt};}
  if(!a||!a.ok)return{q:'none',partial:pt};var s=a.s,bad=a.bad||[],has=function(K){return bad.some(function(k){return K.indexOf(k)>=0;});};
  if(!f0g&&!vo&&s.f0){var v2=voiceGuess(s.f0); 
    if(v2!==voice){voice=v2;try{var a2=await BCSound.analyze(data,sr,{voice:voice,midi:targetMidi!=null?targetMidi:undefined,free:targetMidi==null});if(a2&&a2.ok){a=a2;s=a.s;bad=a.bad||[];}}catch(e){}}}
  var kind='good';
   
   
  var fem=!!(VOICES[voice]&&VOICES[voice].female),lv=bcPressLevel(a.F||[],fem,s.midi,targetMidi==null,s.f0,voice,s.alpha,s.ring==null?null:s.ring,s.F1),pr=lv===2,weak=false;
  if(a.phon==='pressed'||(pr&&(a.F||[]).some(function(f){return (f.key==='pressed'||f.key==='pressGuard')&&f.level!=='good'&&!f.hold;})))kind='throat';
  else if(a.phon==='breathy'||has(BREATH_K))kind='breath';
  else if(pr)kind='throat';
  else if(a.vib==='wobble'||has(['wobble']))kind='pitch';
  else if(lv===1){kind='throat';weak=true;}
  else if(a.vib==='bleat'||has(PITCH_K))kind='pitch';
   
  if(kind==='good'&&isStraight(a.F)&&ringLow(a.F,s))kind='ring';
  return{q:kind==='good'?'good':kind==='throat'&&!weak?'bad':'warn',kind:kind,weak:weak,hi:hiRest(a.F,fem,s.f0),st:(kind==='good'||kind==='ring')&&isStraight(a.F),noisy:own&&kind==='throat'&&roomLoud(roomDb(MIC.frames),MIC.recent(sec)),s:s,F:a.F,voice:voice,f0:s.f0,vj:a.vib,bad:bad};}

 
var TP={piano:0.38,cut:0.45,skip:0.12,tail:0.05,minF:4,good:15,big:40}; 
 
if(window.BC_LEAN){window.srTol=srTol;window.srCenter=srCenter;window.BCV3={MIC:MIC,judgeRecent:judgeRecent};return;}



var FIG={};
function figInit(){if(!window.BCFig)return;
  [['lesson','fb'],['voice','fb2']].forEach(function(p){var svg=$(p[1]);if(!svg)return;var wrap=svg.parentNode;
    var host=document.createElement('div');host.className='xr-host';host.setAttribute('aria-label','몸 속 해부 그림');wrap.insertBefore(host,svg);
    svg.style.display='none';var xr=new BCFig.XRay(host); host.classList.add('xr-light');var bgs=host.querySelectorAll('svg > rect');for(var b=0;b<2&&b<bgs.length;b++)bgs[b].remove();FIG[p[0]]={host:host,x:xr,svg:svg,cap:null};
    var cap=document.createElement('p');cap.className='xr-cap';wrap.appendChild(cap);FIG[p[0]].cap=cap;});
  var st=document.createElement('style');st.textContent='.anat-wrap:has(.xr-host){flex-direction:column;align-items:center}.xr-host{width:min(100%,calc(48vh * 0.63));margin:0 auto}@media (orientation:landscape){.xr-host{width:min(100%,300px)}}.xr-host svg{width:100%;height:auto;display:block;border-radius:16px}.xr-cap{align-self:stretch;margin:10px 2px 0;font-size:calc(14px + var(--ts-d,0px));line-height:1.45;color:#4E5968;min-height:2.9em}'+
    '.anat-wrap .xr-host+svg{display:none}'+'.xr-light svg{border-radius:0}.xr-light text{fill:#4E5968}.xr-light [fill="#dfe7ee"]{fill:#8B95A1}.xr-light line[stroke^="rgba(223,231,238"]{stroke:rgba(78,89,104,.45)}.xr-light .body{fill:rgba(226,181,150,.18);stroke:#D4B49A}.xr-light .organs{stroke:rgba(160,70,60,.35)}';document.head.appendChild(st);
   
  $('segIn').addEventListener('click',function(){var F=FIG.lesson;if(!F)return;F.host.style.display='';F.svg.style.display='none';});
  $('segOut').addEventListener('click',function(){var F=FIG.lesson;if(!F)return;F.host.style.display='none';F.svg.style.display='';});
  draw(0,'');draw2(0,'');}

 
function breathParams(p,mode,t){var B=BCFig.bodyParams,G=BCFig.GOOD_ST;
  if(mode==='in'){var P=B(G,'inhale',p);P.gap=14;return P;}
  if(mode==='hold'){var H=B(G,'set',1);H.gap=8;H.air=0;H.amp=0;H.wave=0;return H;}
  if(mode==='out'){var u=1-p,O=B(G,'phon',u);O.dd=Math.max(0,1-0.85*u);O.r=Math.max(0.55,1-0.35*u);O.b=O.dd*0.9;O.amp=0;O.wave=0;O.ring=0;O.gap=6;O.air=0.9;O.th=0;O.leak=0;return O;}
  return B(G,'rest',1);}
var CAP={in:'들숨: 횡격막이 내려가고 아래 갈비뼈가 옆으로 벌어져요. 어깨는 그대로예요.',
  hold:'머물기: 들숨 넓이 그대로, 목은 열린 채로 잠깐 머물러요.', 
  out:'날숨(아포지오): 들숨 자세를 유지하며 천천히 내쉬어요. 갈비뼈는 열린 채, 횡격막만 천천히 올라가요.'};
var _drawOrig=window.draw;
window.draw=function(p,mode){var F=FIG.lesson;if(!F){if(_drawOrig)_drawOrig(p,mode);return;}
  if(_drawOrig&&F.svg.style.display!=='none')_drawOrig(p,mode); 
  var t=performance.now()/1000;F.x.update(breathParams(p,mode,t),t);
  var c=mode?CAP[mode]:'숨 쉬기를 시작하면 몸 속이 함께 움직여요. 왼쪽 위 작은 그림은 위에서 본 성대예요.';if(F.cap.textContent!==c)F.cap.textContent=c;};
window.draw2=function(p,mode){var F=FIG.voice;if(!F)return;var t=performance.now()/1000,st=VOICE_ST||null,P;
  if(!mode||!st)P=BCFig.bodyParams(BCFig.GOOD_ST,'rest',1);
  else{var ph=BCFig.phaseAt(t)[0]==='phon'?'phon':'phon';P=BCFig.bodyParams(st,'phon',0.3+0.2*Math.sin(t*0.7));}
  d2Ease(P,t);
  var fx=vfFx();if(fx)P.fx=fx; 
  F.x.update(P,t);if(fx)vfFxPaint(F,fx);};
var VOICE_ST=null;


var D2={p:null,t:0,go:false},D2K=['dd','r','b','sh','lo','pw','ten','wave','ring'];
function d2Still(){try{return document.documentElement.getAttribute('data-reduced')==='1'||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);}catch(e){return false;}}
function d2Ease(P,t){var L=D2.p,dt=t-D2.t,k,i,n,d,N={},go=false,jump=!L||!VF.on||dt<0||dt>0.5||d2Still();k=1-Math.exp(-Math.min(dt,0.07)/0.14); 
  for(i=0;i<D2K.length;i++){n=D2K[i];if(!jump){d=P[n]-L[n];if(Math.abs(d)>(n==='lo'||n==='pw'?0.2:0.01)){P[n]=L[n]+d*k;go=true;}}N[n]=P[n];}
  D2.p=N;D2.t=t;D2.go=go;}
 
function vfRest(){VOICE_ST=null;try{window.draw2(0,'');}catch(e){}}
function stFor(kind){var X=BCFig.XPRESETS,G=BCFig.GOOD_ST;return kind==='throat'?X.pressed.st:kind==='breath'?X.breathy.st:kind==='pitch'?Object.assign({},G,{support:'weak'}):G;}



var wakeLock=null,wakeWant=false,wakeReq=false;
 
function wake(on){if(!LS.get('bc3_awake',true))on=false;wakeWant=!!on;try{
  if(!on){var w0=wakeLock;wakeLock=null;if(w0)w0.release().catch(function(){});return;}
  if(wakeLock||wakeReq||!navigator.wakeLock)return;wakeReq=true;
  navigator.wakeLock.request('screen').then(function(w){wakeReq=false;if(!wakeWant){w.release().catch(function(){});return;}wakeLock=w;w.addEventListener('release',function(){if(wakeLock===w)wakeLock=null;});},function(){wakeReq=false;});}catch(e){wakeReq=false;}}
 
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'||!wakeWant)return;if(wakeLock&&wakeLock.released)wakeLock=null;wake(true);});
window.BCWake=wake; 
 
var LOG_MAX=5000;
function logGet(){var L=LS.get('bc3_log',[]);return Array.isArray(L)?L.filter(function(x){return x&&typeof x==='object'&&typeof x.t==='number'&&isFinite(x.t);}):[];}
 
function logSave(L){if(L.length>LOG_MAX)L.splice(0,L.length-LOG_MAX);
  function put(a){try{localStorage.setItem('bc3_log',JSON.stringify(a));return true;}catch(e){return false;}}
  if(put(L))return true;return put(L.map(function(x,i){return i<L.length-500&&x.d?{t:x.t,k:x.k,d:null}:x;}))||put(L.slice(-500));}
(function(){var L=LS.get('bc3_log',null),G;if(L==null)return;G=logGet();if(!Array.isArray(L)||G.length!==L.length)logSave(G);})(); 
function logPractice(kind,detail){var L=logGet();L.push({t:Date.now(),k:kind,d:detail||null});logSave(L);renderMe();}
var _beginRun=window.beginRun,_finishRun=window.finishRun,_stopLesson=window.stopLesson,_tick=window.tick;
var lastPhase='';
window.beginRun=function(){wake(true);ensureCtx();lastPhase='';return _beginRun.apply(this,arguments);};
window.tick=function(){_tick.apply(this,arguments);var w=$('phaseWord').textContent;if(w!==lastPhase){lastPhase=w;cue(w);}};
function cue(word){if(!LS.get('bc3_cue',true))return;var m=word==='들이쉬어요'?72:(word==='참고 있어요'||word==='머물러요')?67:/내쉬어요$/.test(word)?64:null;if(m==null||!window.BCSound)return;
  try{BCSound.piano.note(m,{dur:0.5,vel:0.25});}catch(e){}}
window.finishRun=function(){wake(false);logPractice('breath',{rounds:3});return _finishRun.apply(this,arguments);};
window.stopLesson=function(){wake(false);return _stopLesson.apply(this,arguments);};



var NOTE_KO=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'],NOTE_EN=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
function noteOf(f){var m=Math.round(69+12*Math.log2(f/440));return{m:m,f:440*Math.pow(2,(m-69)/12),n:NOTE_KO[(m%12+12)%12]+' '+NOTE_EN[(m%12+12)%12]+(Math.floor(m/12)-1)};}
function tracePath(fr,targetF){var d='',n=fr.length;if(!n)return 'M0 17 L300 17';
  fr.forEach(function(f,i){var x=(i/(Math.max(1,n-1)))*300,y=17;if(f.voiced&&f.f0&&targetF){var c=1200*Math.log2(f.f0/targetF);y=17-Math.max(-14,Math.min(14,c/100*14));}
    d+=(i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1)+' ';});return d;}
var V3={gen:0,real:false,busy:false,last:0,cnt:{good:0,warn:0,bad:0},take:null,analyzing:false};
var _dStartVoice=window.startVoice,_dStopVoice=window.stopVoice,_dVoiceTick=window.voiceTick,_dFinishSinging=window.finishSinging,
    _dBuildSegments=window.buildSegments,_dReviewTone=window.reviewTone,_dStopReviewTone=window.stopReviewTone,_dSegMs=window.segMs,_dVoiceHzDraw=window.voiceHzDraw;
window.startVoice=function(issue){
  if(issue){ 
    window.stopVoice();V3.real=false;_dStartVoice(issue);VOICE_ST=stFor(issue);
    var k={throat:'pressed',breath:'breathy',pitch:'wobble'}[issue];if(window.BCSound){BCSound.stop();BCSound.voice.compare(voiceGuess(null),k,{dur:1.8});}
    return;}
  if(window.BCTake&&BCTake.recording())BCTake.finish();
  _dStartVoice(null);V3.real=true;V3.ready=false;V3.cnt={good:0,warn:0,bad:0};V3.take=null;
  voiceSay('마이크를 켜는 중이에요.');setQuality('none','마이크 켜는 중','잠깐만요',false);
  var gen0=V3.gen;MIC.start().then(function(ok){if(gen0!==V3.gen||!V3.real||!voicePlaying)return; 

    if(!ok){window.stopVoice();voiceMicFail();return;} 
    BCTake.start().then(function(){});V3.ready=true;voiceStart=Date.now();wake(true);V3.lastJ=null;V3.gap=0.5;
    voiceSay('듣고 있어요. 편하게 불러 보세요.');MIC.cbs.push(voiceFrame);voiceWatch(true);});};
function voiceMicFail(){if(MIC.denied){try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(true);}catch(e){} setQuality('none','','',false);return;}setQuality('bad','마이크가 안 켜졌어요',MIC.errShort||'마이크를 확인해 주세요',false);voiceSay(MIC.err||'마이크를 쓸 수 없어요.');}
 
function voiceWatch(on){if(V3.watch){V3.watch.stop();V3.watch=null;}if(!on)return;var qc=$('voiceChipTxt');qc=qc&&qc.parentNode;
  V3.watch=MIC.watch({after:qc,onRetry:function(){return MIC.restart().then(function(ok){if(!ok&&V3.real){window.stopVoice();voiceMicFail();}return ok;});},
    onChange:function(L){if(!V3.real||!voicePlaying||V3.analyzing)return;if(L.state==='ok'&&V3.lvlSaid){V3.lvlSaid=false;setQuality('none','듣고 있어요','소리를 듣는 중이에요',false);voiceSay('듣고 있어요. 편하게 불러 보세요.');return;}
      if(L.state==='silent'||L.state==='noise'||L.state==='stalled'){V3.lvlSaid=true; setQuality('none',L.state==='stalled'?'':L.text,'',false); voiceSay(L.state==='silent'?'마이크에 소리가 안 들어와요. 다시 켜기를 누르거나 휴대폰 마이크를 막지 않았는지 봐 주세요.':L.state==='noise'?'소리는 들려요. 한 음을 길게 “아—” 해 보세요.':'소리가 멈췄어요. 화면을 한 번 눌러 주세요.');}}});}
MIC.listen(function(e){if(!V3.real||!voicePlaying)return;
  if(e.type==='dead'){if(V3.ready&&!V3.analyzing&&BCTake.recording()){window.finishSinging();}else{window.stopVoice();voiceMicFail();}}});
 


var _dVoiceStateAt=window.voiceStateAt;
if(typeof _dVoiceStateAt==='function')window.voiceStateAt=function(t){if(!V3.real&&typeof voiceIssue!=='undefined'&&voiceIssue&&!window.BC_VOICE_DEMO){if(t<1.2)return _dVoiceStateAt(t);var r=_dVoiceStateAt(6);r.hz='wait';return r;}return _dVoiceStateAt.apply(this,arguments);};

window.voiceTick=function(){if(!V3.real){var r=_dVoiceTick.apply(this,arguments);try{if(typeof voiceIssue!=='undefined'&&voiceIssue&&!window.BC_VOICE_DEMO){var l=$('voiceHzLive');if(l)l.classList.remove('on');}}catch(e){}return r;}};
function voiceFrame(f){if(!V3.real||!voicePlaying||V3.analyzing)return;var now=performance.now()/1000;
  if(!VF.on){ 
  for(var i=0;i<waveBars.length;i++)waveBars[i].style.height=(8+Math.min(1,f.pk*3*(0.6+0.4*Math.abs(Math.sin(now*3+i*0.8))))*22)+'px';
  var live=$('voiceHzLive');if(live){live.classList.add('on');if(live.textContent!=='듣는 중')live.innerHTML='<i></i>듣는 중'; }}
  var rec=MIC.recent(0.2).filter(function(x){return x.voiced;});
  if(rec.length){var f0=median(rec.map(function(x){return x.f0;})),nn=noteOf(f0);voiceGauge.set(f0,nn.f,nn.n);
    if(!VF.on){$('voiceHzNote').textContent='기준 '+nn.n+' '+nn.f.toFixed(1)+' Hz 근처';
    var p=$('voiceHzPath');if(p){p.setAttribute('d',tracePath(MIC.recent(3),nn.f));p.classList.add('on');}}}
  else voiceGauge.idle();
  var jt=V3.gen+'/'+MIC.gen; 
  if(now-V3.last<(V3.gap||0.5)||V3.busy===jt)return;V3.last=now;V3.busy=jt;var t0=performance.now(),k=BCAn.off?3:1.5; 
  judgeRecent(2.0,null).then(function(J){if(V3.busy!==jt)return;V3.busy=false;V3.gap=Math.max(BCAn.off?0.5:0.55,k*(performance.now()-t0)/1000); 
    if(jt===V3.gen+'/'+MIC.gen&&V3.real&&voicePlaying&&!V3.analyzing)voiceJudged(J);},function(){if(V3.busy===jt)V3.busy=false;});}
 
function grayQ(w,c){var e=$('voiceStatus'),now=performance.now();if(V3.gw&&e.textContent===V3.gw&&w!==V3.gw&&now-V3.gt<800)return;
  if(e.textContent!==w)V3.gt=now;V3.gw=w;setQuality('none',w,c,false);}
function voiceJudged(J){
  if(J.q==='none'){ 
    if(J.partial&&V3.lastJ&&performance.now()-V3.lastJ<3000)return;
    var L=MIC.level();if(L.state==='silent'||L.state==='noise'||L.state==='stalled')setQuality('none',L.text,L.sub,false);else if(J.partial)grayQ('소리가 잘 들어와요','계속 불러요'); else grayQ('듣고 있어요','소리를 듣는 중이에요');
    VOICE_ST=null;tlPush('');draw2(0,'');return;}
  if(J.noisy){V3.lastJ=null;setQuality('none','주변 소리가 커요','',false);voiceSay('주변 소리가 커요');VOICE_ST=null;tlPush('');draw2(0,'');return;} 
  V3.lastJ=performance.now();
  var I=ISSUES[J.kind];
   
  V3.hi=!!J.hi;
  if(J.kind==='good'){setQuality('good',J.hi?'소리가 고르게 나요':'좋은 소리예요',J.hi?HI_REST:J.st?'떨림이 거의 없는 곧은 소리예요':'이대로 계속 불러요',false); voiceSay(J.hi?'소리가 고르게 나요. 이 높이는 목 상태를 못 재요.':'좋아요. 이대로 계속 불러요.');V3.cnt.good++;}
  else if(J.kind==='throat'){ 
    if(J.weak){setQuality('warn','목이 조금 조여요','소리를 반으로 줄여요.',false);voiceSay('목이 조금 조이는 듯해요. 소리를 반으로 줄여 봐요.');V3.cnt.warn++;}
    else{setQuality('bad',I.word,'소리를 반으로 줄여요.',true);voiceSay('목에 힘이 들어가요. 소리를 반으로 줄여 봐요.');V3.cnt.bad++;}}
  else{setQuality(I.q,I.word,I.fix||I.chip,false);voiceSay(I.say);V3.cnt[I.q]++;}
  VOICE_ST=stFor(J.kind);draw2(0.6,'out');
  tlPush(J.q==='good'?'g':J.q==='bad'?'b':'w');
  var s=J.s;txtSet('voiceVib1',s.vibRate!=null&&s.vibExt!=null&&s.vibExt>=20?'비브라토 1초에 '+s.vibRate.toFixed(1)+'번':'비브라토 거의 없음'); 
  txtSet('voiceVib2',J.kind==='pitch'?'중심음이 흔들려요':J.kind==='throat'?'파형이 거칠어요':J.kind==='breath'?'파형이 얇고 흐려요':'파형이 고르고 규칙적이에요');}
 
ISSUES.ring={q:'warn',word:'울림이 약해요',chip:'앞쪽 울림이 약해요',say:'울림이 약해요. 입천장을 들고 "이"처럼 앞쪽에 소리를 모아요.',fix:'입천장을 들고 앞쪽에 모아요.',red:false}; 
function toDesignSeg(g){var I=ISSUES[g.kind]||ISSUES.pitch;return{from:g.a,to:g.b,q:g.q,hz:g.kind,f0:g.f0||null,
  hi:!!g.hi,st:!!g.st,title:g.title||(g.kind==='good'?'좋았던 점':(g.q==='warn'?'애매한 소리 · ':'고칠 점 · ')+I.word),desc:g.fb,marks:g.marks||null};} 


var SEG_FB={good:['목에 힘 없이 소리가 열렸어요. 이 느낌을 기억해요.','숨이 고르게 이어졌어요. 이대로 가요.'],
  breath:['숨이 새어 소리가 흐려졌어요. "응" 하듯 성대를 살짝 붙이고 다시 내 봐요.','숨소리가 섞였어요. 소리를 반만 크게, 대신 또렷하게 내 봐요.'],
  pitch:['음이 흔들렸어요. 한 음을 짧게 끊어 내 봐요.','중심음이 출렁였어요. 숨을 고르게, 천천히 내보내요.'],
  throat:['목이 조였어요. 어깨를 내리고 하품 시작처럼 목 안을 열어요.','소리를 눌러 냈어요. 크기를 줄이고 "하" 하듯 가볍게 시작해요.'],
  throatW:['목이 조금 조였어요. 소리를 반으로 줄여 봐요.','목에 힘이 살짝 들어갔어요. 더 가볍게 시작해요.']};


var SEG_KIND={crack:['음 이탈','pitch'],throat:['목 조임','throat'],breath:['숨 섞임','breath'],pitch:['음 흔들림','pitch'],support:['숨 받침(횡격막)','pitch'],ring:['울림 부족','good'],noise:['주변 소리','none'],good:['좋은 소리','good']};
var SEG_FIX={crack:'음이 갑자기 뒤집혔어요. 그 음 앞에서 갈비뼈 넓이를 지키고, 소리를 키우지 말고 가볍게 넘어가요.',
  throat:'목에 힘이 들어갔어요. 소리를 반으로 줄이고, 하품 시작처럼 목 안을 열어요.',
  breath:'숨이 새어 흐려졌어요. "응" 하듯 성대를 살짝 붙이고 또렷하게 내요.',
   
  pitch:function(why){var t=(why||[]).join('|'),b=t.indexOf('염소')>=0,w=t.indexOf('떨림 폭이')>=0,s=t.indexOf('느리고')>=0;
    if(b+w+s>1)return '떨림이 고르지 않았어요. 목·턱 힘을 빼고, 숨을 고르게 내보내요.';
    return b?'떨림이 너무 빨랐어요. 목·턱 힘을 빼고, 숨을 편하게 흘려요.':w?'떨림 폭이 너무 넓었어요. 소리를 조금 작게, 숨을 고르게 내보내요.':'떨림이 크고 느려 음이 출렁였어요. 숨을 고르게, 천천히 내보내요.';},
  support:'숨 받침이 풀렸어요. 갈비뼈를 넓게 둔 채 숨을 가늘고 고르게 내보내요.',
  ring:'소리가 앞으로 울리지 않아요. 입천장을 들고 "이"처럼 앞쪽에 소리를 모아요.',
  good:'고르고 편한 소리예요. 이 느낌을 기억해요.'};
function num(ev,re){var m=String(ev||'').match(re);return m?m[1]:null;}
var NO_VIB='떨림(비브라토)이 없어요';
function whyOf(f){var ev=String(f.ev||''),k=f.key,x;
  if(k==='pressed'||k==='pressGuard')return '성대를 세게 눌러 닫은 소리로 들려요';
  if(k==='pressSoft')return '성대를 조금 눌러 닫은 소리로 들려요(낮은 배음이 약하고 높은 배음이 셈)';
  if(k==='throat')return ev.split(' · ').map(function(e){
    if(e.indexOf('비브라토 없음')===0)return NO_VIB+' — 목에 힘이 들어간 소리일 수 있어요';
    if(e.indexOf('고음역이 거칠게')===0)return '높은 배음이 거칠어요(목으로 밀어 올린 소리로 들려요)';
    if(e.indexOf('빠르고 잘게 떨림')===0)return '목이 잘게 떨려요';
    if(e.indexOf('음 끝에서 눌림')===0)return '음 끝을 누른 소리로 들려요';
    if(e.indexOf('포먼트 상승')===0)return '울림 자리가 높아졌어요. 후두가 올라갔을 수 있어요';
    if(e.indexOf('딱딱한 시작음')===0)return '소리 시작을 세게 쳤어요';
    if(e.indexOf('음정이 위로 뜸')===0)return '음이 위로 떠요';
    return e.replace(/ cent/g,'센트');}).join(' · ');
  if(k==='straight')return '떨림이 거의 없는 곧은 소리예요(폭 ±'+(num(ev,/±([\d.]+)/)||'?')+'센트 · 성악 떨림은 1초에 5~7번쯤이 보통)';
  if(k==='breathy'||k==='noisy'||k==='onsetB'){x=num(ev,/CPP\) ([\d.]+)/);return '숨소리가 섞여 소리가 흐려요(배음이 잡음에 묻힘)';}
  if(k==='wobble'){var r=num(ev,/초당 ([\d.]+)회/),w=num(ev,/±([\d.]+)/);
    if(+r>=4.5&&+w>=130)return '떨림 폭이 너무 넓어요(1초에 '+r+'번, 폭 ±'+w+'센트 · 성악 떨림은 폭이 반음 안팎까지가 보통)'; 
    return '떨림이 느리고 넓어요(1초에 '+(r||'?')+'번, 폭 ±'+(w||'?')+'센트 · 성악 떨림은 1초에 5~7번쯤이 보통)';}
  if(k==='bleat')return '떨림이 너무 빠르고 잘아요(염소 소리)';
  if(k==='support')return '숨 받침이 풀린 소리로 들려요 — '+ev.replace(/ cent/g,'센트');
  if(k==='ring')return '앞쪽 울림(2~3 kHz)이 약해요';
  if(k==='pitch')return '목표 음과 '+(num(ev,/([+-][\d.]+) cent/)||'?')+'센트 어긋났어요';
  return ev.replace(/ cent/g,'센트');}
var SEG_KEYS={throat:['pressed','pressGuard','pressSoft','throat'],breath:['breathy','noisy','onsetB'],pitch:['wobble','bleat'],support:['support'],ring:['ring']};
function crackIn(fr,a,b){var v=fr.filter(function(f){return f.t>a-0.6&&f.t<=b+0.45&&f.voiced&&f.f0>=70&&!(window.subRead&&subRead(f));});  
  for(var i=1;i<v.length-2;i++){if(v[i].t<=a||v[i].t>b)continue;if(v[i].t-v[i-1].t>0.15)continue; var j=1200*Math.log2(v[i].f0/v[i-1].f0);if(Math.abs(j)<700||Math.abs(j)>1500)continue; 
    var ok=true;for(var q=i+1;q<i+3;q++)if(Math.abs(1200*Math.log2(v[q].f0/v[i].f0))>150||v[q].t-v[q-1].t>0.045)ok=false;
     
    var okT=ok,P=[],h;for(h=i-1;h>=0&&v[i].t-v[h].t<=0.26&&v[h+1].t-v[h].t<=0.15;h--)P.push(v[h].f0);if(h+1>i-1||v[i-1].t-v[h+1].t<0.18)ok=false;
    else{var pm=P.slice().sort(function(x,y){return x-y;})[P.length>>1];if(P.filter(function(x){return Math.abs(1200*Math.log2(x/pm))<=300;}).length<P.length*0.7||Math.abs(1200*Math.log2(v[i].f0/pm))<600)ok=false;}
    if(!ok&&okT){for(h=i-1,q=0;h>=0&&v[i].t-v[h].t<=0.6;h--)if(Math.abs(1200*Math.log2(v[h].f0/v[i].f0))<=300)q++;ok=q>=9;} 
     
    if(ok){var e=v[i].t,mis=0;for(q=i;q<v.length&&v[q].t-e<=0.15&&mis<4;q++){if(Math.abs(1200*Math.log2(v[q].f0/v[i].f0))<=250){e=v[q].t;mis=0;}else mis++;}if(e-v[i].t>=0.33){ 
      for(h=i-1,q=0,e=0;h>=0&&v[i].t-v[h].t<=0.6;h--)if(Math.abs(1200*Math.log2(v[h].f0/v[i].f0))<=250){if(!q&&v[i].t-v[h].t<=0.33)e=1;q++;}if(!e||q<9||(j<0&&i>1&&v[i].t-v[i-1].t>0.03&&!fr.some(function(f){return f.voiced&&f.t>v[i-1].t+0.005&&f.t<v[i].t-0.005;})&&Math.abs(1200*Math.log2(v[i-2].f0/v[i-1].f0))>250))ok=false; }}
    if(ok)return{t:v[i].t,c:Math.round(j)};}return null;}
function classify(J,cr,edge){var F=(J.F||[]).filter(function(f){return f.level!=='good'&&!f.hold;}),lvOf=function(K){var L=0;F.forEach(function(f){if(K.indexOf(f.key)>=0)L=Math.max(L,f.level==='bad'?2:1);});return L;},
    why=function(K){var o=[];F.forEach(function(f){if(K.indexOf(f.key)<0)return;var w=whyOf(f);o=o.concat(f.key==='throat'?w.split(' · '):[w]);});return o;}; 
  if(cr)return{k:'crack',q:'bad',why:['음이 갑자기 '+Math.abs(cr.c/100).toFixed(0)+'반음 '+(cr.c>0?'위로':'아래로')+' 튀었어요(음 이탈)']};
  var k=J.kind==='ring'?'good':J.kind; 
  if(k==='throat'){ 
    var tw=why(SEG_KEYS.throat).filter(function(x){return x.indexOf(NO_VIB)!==0;});return{k:'throat',q:J.weak?'warn':'bad',why:tw.length?tw:['조금 눌러 낸 소리로 들려요']};}
  if(k==='breath'){var bw=why(SEG_KEYS.breath); return{k:'breath',q:lvOf(SEG_KEYS.breath)===2?'bad':'warn',why:bw.length?bw:[whyOf({key:'breathy',ev:''})]};}
  if(k==='pitch'){var pw=lvOf(SEG_KEYS.pitch);if(pw)return{k:'pitch',q:pw===2?'bad':'warn',why:why(SEG_KEYS.pitch)};
     
    var sp=lvOf(SEG_KEYS.support);if(!edge){if(sp)return{k:'support',q:sp===2?'bad':'warn',why:why(SEG_KEYS.support)};
      var vs=J.s||{};return{k:'pitch',q:'warn',why:[J.vj==='bleat'?whyOf({key:'bleat'}):whyOf({key:'wobble',ev:vs.vibRate!=null&&vs.vibExt!=null?'초당 '+vs.vibRate.toFixed(1)+'회 ±'+Math.round(vs.vibExt):''})]};}}
  if(edge&&(k==='good'||k==='pitch'&&!lvOf(SEG_KEYS.pitch)))return{k:'good',q:'good',hi:!!J.hi,st:!!J.st,why:[J.st?'떨림이 거의 없는 곧은 소리예요':'목 열림 · 고른 떨림 · 숨 받침 모두 기준 안이에요']}; 
  var s2=lvOf(SEG_KEYS.support);if(s2)return{k:'support',q:s2===2?'bad':'warn',why:why(SEG_KEYS.support)};
   
  if(ringLow(J.F,J.s))return{k:'ring',q:'warn',why:why(SEG_KEYS.ring)};
  return{k:'good',q:'good',hi:!!J.hi,st:!!J.st,why:[J.st?'떨림이 거의 없는 곧은 소리예요':'목 열림 · 고른 떨림 · 숨 받침 모두 기준 안이에요']};}
async function strictSegs(take,o){o=o||{};var voice,W=o.win||2,H=o.hop||0.5,sr=take.sr,dd=take.data,L=segLvl(dd,sr),pk=L.pk,i;
  if(!pk)return[];var y=new Float32Array(dd.length),rest=function(){return typeof document!=='undefined'&&document.hidden&&window.bcYield?window.bcYield():new Promise(function(z){setTimeout(z,0);});}; 
  for(i=0;i<dd.length;){for(var ie=Math.min(dd.length,i+(L.G?250000:500000));i<ie;i++){y[i]=dd[i]*0.5/pk;if(L.G)y[i]*=segG(L,i);}await rest();if(o.stop&&o.stop())throw new Error('cancel');} 
   
  var K=window.BCAn&&BCAn.more?BCAn.more():1,known=o.voice||PART_V[LS.get('bc3_part',null)]||null;
  try{return await strictRun(take,o,y,known,K,rest);}finally{if(window.BCAn&&BCAn.less)BCAn.less();}}
async function strictRun(take,o,y,known,K,rest){var voice=known,W=o.win||2,H=o.hop||0.5,sr=take.sr,i,off=function(){return !!(o.stop&&o.stop());};
  var fr=null,frP=window.analyzeBuffer(y,sr,o.stop||function(){return false;}).then(function(r){return r;},function(){return[];});
  if(!known||K<2)fr=await frP;if(off())throw new Error('cancel');
   
  if(!voice){var vf0=fr.filter(function(f){return f.voiced&&f.f0>=70;}).map(function(f){return f.f0;});voice=voiceGuess(vf0.length?median(vf0):null);}
  var T=[],last=Math.max(0,take.dur-W),Q=[];
  function one(a){var i0=Math.floor(a*sr),i1=Math.min(y.length,Math.floor((a+W)*sr)),sl=y.subarray(i0,i1),e=0,i;
    for(i=0;i<sl.length;i+=16)e+=sl[i]*sl[i];e=Math.sqrt(e/Math.max(1,sl.length/16));return{a:a,p:e<0.02?Promise.resolve({q:'none'}):judgeRecent(W,o.midi!=null?o.midi:null,sl,sr,voice)};}
  var R=[],a=0;while(a<=last+0.001||Q.length){while(a<=last+0.001&&Q.length<(K<2?1:K*2)){Q.push(one(a));a+=H;}
    if(off())throw new Error('cancel'); 
    var q1=Q.shift();R.push({a:q1.a,J:await q1.p});if(R.length%4===0)await rest();}
  if(!fr)fr=await frP;if(off())throw new Error('cancel');var room=roomDb(fr);
  for(var ri=0;ri<R.length;ri++){a=R[ri].a;var J=R[ri].J;
    var c0=a===0?0:a+(W-H)/2,c1=a+H>last+0.001?take.dur:a+(W+H)/2;
    var wf=fr.filter(function(f){return f.t>a&&f.t<=a+W;}),edge=wf.length?wf.filter(function(f){return f.voiced&&f.f0>=70;}).length/wf.length<0.9:false;
    var C=J.q==='none'?null:classify(J,crackIn(fr,c0,c1),edge);
    if(C&&(C.k==='throat'||C.k==='support')&&roomLoud(room,wf))C={k:'noise',q:'none',why:[]}; 
    T.push({a:c0,b:c1,c:C,f0:J.f0||null});
    if(T.length%64===0)await rest();}
   
  var seg=window.BCSeg.group(T,fr,SEG_FIX,SEG_KIND);
  take.segs=seg;return seg;}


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
  if(!V3.real&&voiceIssue){ voiceIssue=null;window.stopVoice();return;}
  if(!V3.real){ try{window.stopVoice();}catch(e){}try{setQuality('none','소리가 안 들려요','',false);voiceSay('소리가 안 들려요');}catch(e2){}return;}
  if(V3.analyzing)return;V3.analyzing=true;V3.job=null; var gen=V3.gen;
  if(voiceFallback){clearInterval(voiceFallback);voiceFallback=null;}if(voiceTimer)cancelAnimationFrame(voiceTimer);voiceTimer=null;
  setQuality('none','녹음을 나누는 중이에요','잘한 곳·고칠 곳을 찾고 있어요',false);voiceSay('잠깐만요. 녹음을 2초씩 들어 보고 있어요.');
  ctaBtn.classList.add('weak');
  voiceWatch(false);vfRest();
   
  BCTake.finishAll().then(function(take){if(gen!==V3.gen)return;MIC.stop();wake(false);
   
  function fail(msg,chip){if(gen!==V3.gen)return;V3.analyzing=false;V3.real=false;window.stopVoice();setQuality('warn','다시 불러 주세요',chip||'녹음을 쓰지 못했어요',false);voiceSay(msg);}
  if(!take||take.dur<2.5){fail('녹음이 너무 짧아요. 3초 넘게 불러 주세요.','녹음이 너무 짧아요');return;}
   
   
  take.segs=null;var J0=V3.job={id:take.id,drop:false};J0.p=BCTake.save(take,{hold:1}).then(function(id){if(!id)J0.wiped=true; return !!id;},function(e){console.warn(e);J0.full=!!e&&/quota/i.test(e.name||String(e));return false;});
   
  function away(){return gen!==V3.gen||current!=='voice';}
  J0.p.then(function(ok){if(ok||J0.wiped)return;(function look(){if(J0.drop)return;if(away()){noteToast(J0.full?'저장 공간이 모자라 녹음을 저장하지 못했어요':'녹음을 저장하지 못했어요');return;}if(V3.analyzing)setTimeout(look,300);})();});
   
  function tidy(){J0.p.then(function(ok){if(ok&&!J0.drop)return BCTake.prune();}).catch(function(e){console.warn(e);});}
   
  function busy(){if(BCTake.recording())return true;var q=window.BCNav&&BCNav.mic;return MIC.on&&!(q&&(q.busy||q.quiet)&&!MIC.cbs.length);}
  vrCut(true);var nW=vrWins(take),iW=0,opt={stop:function(){return gen!==V3.gen&&(J0.drop||busy());}};
  Object.defineProperty(opt,'midi',{get:function(){iW++;if(gen===V3.gen&&V3.analyzing)$('voiceReviewBar').style.transform='scaleX('+Math.min(1,iW/nW).toFixed(3)+')';return null;}});
  strictSegs(take,opt).then(function(seg){take.segs=seg;J0.p.then(function(ok){if(ok&&!J0.drop)return BCTake.addSegs(take.id,seg).catch(function(){});}).then(tidy);if(gen!==V3.gen)return;vrCut(false);
    var unk=!seg.length;
    V3.take=take;V3.segs=unk?[{from:0,to:Math.round(take.dur*10)/10,q:'none',hz:'none',f0:null,title:'판정 모름',desc:'소리를 또렷하게 잡지 못했어요. 녹음은 다시 들을 수 있어요.'}]:seg.map(toDesignSeg); 
    if((V3.cnt.good+V3.cnt.warn+V3.cnt.bad)>=4)logPractice('voice',V3.cnt);
    voiceStart=Date.now()-take.dur*1000;V3.analyzing=false;
    if(unk){ V3.real=false;try{window.stopVoice();}catch(e){}setQuality('none','소리가 안 들려요','',false);voiceSay('소리가 안 들려요');return;}
    _dFinishSinging();vrPaint();try{$('voiceReview').scrollTop=0;}catch(e){} 
    if(unk){setQuality('none','판정 모름','녹음은 다시 들을 수 있어요',false);voiceSay('소리를 또렷하게 잡지 못해 판정은 모름이에요. 확인 시작하기로 녹음을 들어 보세요. 다음엔 휴대폰을 입 가까이 두고, 한 음을 길게 불러 보세요.');return;}
    J0.p.then(function(ok){if(ok||V3.take!==take)return;var m=J0.full?'저장 공간이 모자라 저장하지 못했어요':'녹음을 저장하지 못했어요';setQuality('none','다 불렀어요',m,false);$('voiceReviewNow').textContent=m;voiceSay(m);}); 
    var G={good:0,warn:0,bad:0,none:0};voiceSegments.forEach(function(x){G[x.q]=(G[x.q]||0)+1;});voiceSay(!G.good&&!G.warn&&!G.bad?'수고했어요. 주변 소리가 커서 색을 나누지 못했어요. 녹음은 다시 들을 수 있어요.':'수고했어요. 좋은 소리 '+G.good+'곳, 애매한 소리 '+G.warn+'곳, 나쁜 소리 '+G.bad+'곳이에요.');
  },function(){tidy();fail('녹음을 나누지 못했어요. 다시 불러 주세요.');});});};
 
function noteToast(t){micToast(true);micToast(false);var b=document.createElement('div');b.className='bcmic-toast on';b.setAttribute('role','status');b.textContent=t;document.body.appendChild(b);setTimeout(function(){b.remove();},6000);}
 
window.bcOpenTake=function(take,when){if(!take||!take.data||!take.data.length)return false;
  if(current!=='voice')show('voice');window.stopVoice();
  var seg=take.segs||[];V3.real=true;V3.take=take;V3.cnt={good:0,warn:0,bad:0};
  V3.segs=seg.length?seg.map(toDesignSeg):[{from:0,to:Math.round(take.dur*10)/10,q:'none',hz:'none',f0:null,title:'판정 모름',desc:(take.segs?'소리를 또렷하게 잡지 못했어요.':'나누기 전에 나가서 색이 없어요.')+' 녹음은 다시 들을 수 있어요.'}];
  voiceStart=Date.now()-take.dur*1000;_dFinishSinging();vrPaint();try{$('voiceReview').scrollTop=0;}catch(e){}
  setQuality('none',when||'지난 녹음','지난 녹음이에요',false);voiceSay('지난 녹음이에요. 그때 소리를 색깔별로 다시 들어 봐요.');return true;};
window.buildSegments=function(el){return V3.real&&V3.segs?V3.segs.map(function(g){return Object.assign({},g);}) :_dBuildSegments.apply(this,arguments);}; 
 
var RV_PRE=0.15,RV_POST=0.25;
function rvSpan(g){var a=Math.max(0,g.from-RV_PRE),b=Math.min(V3.take.dur,g.to+RV_POST); 
  var k=(reviewMode==='group'||reviewMode==='queue')?reviewQueue.indexOf(voiceSegments.indexOf(g)):-1,p=k>0?voiceSegments[reviewQueue[k-1]]:null;if(p&&g.from>=p.to-0.01&&g.from-p.to<RV_PRE+RV_POST)a=Math.min(g.to,p.to+RV_POST);return{a:a,b:Math.max(a+0.05,b)};}
window.segMs=function(g){if(!(V3.real&&V3.take))return _dSegMs.apply(this,arguments);
  if(reviewMode==='all'){var n=voiceSegments[voiceSegments.indexOf(g)+1];return Math.max(400,((n?n.from:g.to)-g.from)*1000);}
  var s=rvSpan(g);return Math.max(400,(s.b-s.a)*1000);};
window.reviewTone=function(hz){if(!(V3.real&&V3.take))return _dReviewTone.apply(this,arguments);var g=voiceSegments[reviewCurrent];if(!g)return;
  VOICE_ST=stFor(g.hz);
  if(reviewMode==='all'){ 
    if(!(reviewQueuePos>0&&V3.allOn)){BCTake.playSeg(V3.take,{a:g.from,b:voiceSegments[voiceSegments.length-1].to});V3.allOn=true;}}
  else{V3.allOn=false;var sp=rvSpan(g);BCTake.playSeg(V3.take,sp); 
    try{var rg=window.BCReplay&&BCReplay.last&&BCReplay.last.g;if(rg){var rt=rg.context.currentTime+0.05,rv=rg.gain.value,re=rt+sp.b-sp.a;rg.gain.setValueAtTime(0.0001,rt);rg.gain.linearRampToValueAtTime(rv,rt+0.06);rg.gain.setValueAtTime(rv,Math.max(rt+0.07,re-0.15));rg.gain.linearRampToValueAtTime(0.0001,re);}}catch(e){}}
  if(g.f0){var nn=noteOf(g.f0);voiceGauge.set(g.f0,nn.f,nn.n,true);$('voiceHzNote').textContent='기준 '+nn.n+' '+nn.f.toFixed(1)+' Hz 근처';}};


var VRC={good:'#16C45E',warn:'#FFC400',bad:'#FF3B30',none:'#B0B8C1'};
function vrTot(){var n=voiceSegments.length;return n?voiceSegments[n-1].to:0;}
function vrPaint(){var tot=vrTot(),b=$('voiceReview'),e='rgba(255,255,255,.28)',at=0,o=[];if(!b)return;if(!(tot>0)){b.style.removeProperty('--vrseg');return;}
  function pc(x){return (Math.max(0,Math.min(1,x/tot))*100).toFixed(2)+'%';}
  voiceSegments.forEach(function(g){if(g.from>at+0.01)o.push(e+' '+pc(at)+' '+pc(g.from));o.push((VRC[g.q]||VRC.none)+' '+pc(g.from)+' '+pc(g.to));at=g.to;});
  b.style.setProperty('--vrseg','linear-gradient(90deg,'+o.join(',')+')');}
function vrHead(){var bar=$('voiceReviewBar');if(!bar||!(V3.real&&V3.take))return;var g=voiceSegments[reviewCurrent],tot=vrTot();
  if(voicePhase!=='review'||!g||!(tot>0)){bar.style.transform='scaleX(0)';return;}
  var a=reviewMode==='all'?g.from:rvSpan(g).a,t=reviewGapUntil?g.to:a+(Date.now()-reviewSegStart)/1000;
  bar.style.transform='translateX('+(Math.max(0,Math.min(1,t/tot))*100).toFixed(2)+'%)';}
 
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
 
(function(){if(typeof VR_GROUPS!=='undefined'&&VR_GROUPS.push&&!VR_GROUPS.some(function(g){return g.q==='none';}))VR_GROUPS.push({q:'none',title:'판정 모름',desc:'소리를 또렷하게 잡지 못했어요. 다시 들어 봐요.'});
  var st=document.createElement('style');st.textContent='.vr-group.none .vr-group-dot{background:#B0B8C1}.vr-group.none .vr-group-play{color:#4E5968}.vr-moment.none{background:#F2F4F6}.vr-moment.none.on{background:#F2F4F6;box-shadow:inset 0 0 0 2.5px #B0B8C1}';document.head.appendChild(st);})();
document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('#v13X'))V3.xT=Date.now();},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape')V3.xT=Date.now();},true);
window.stopVoice=function(){if(V3.analyzing&&V3.job&&Date.now()-(V3.xT||0)<400){var jb=V3.job;jb.drop=true;jb.p.then(function(ok){if(ok)BCTake.remove(jb.id).then(function(){try{window.dispatchEvent(new Event('bc-takes'));}catch(e){}});});} 
  if(BCTake.recording())BCTake.finish();if(V3.take&&BCTake._src&&BCTake._src.length)BCTake.stop();
  V3.gen++;vrCut(false);voiceWatch(false);if(MIC.on||MIC.pending)MIC.stop();wake(false);V3.real=false;V3.take=null;V3.segs=null;V3.analyzing=false;VOICE_ST=null;
  return _dStopVoice.apply(this,arguments);};


var VF={s:null,raf:0,on:false,last:0,obs:null};
var VF_C=[[229,72,77],[245,164,0],[22,179,100]];
function vfMix(x){var i=x<0.5?0:1,k=x<0.5?x/0.5:(x-0.5)/0.5,a=VF_C[i],b=VF_C[i+1];return 'rgb('+a.map(function(v,j){return Math.round(v+(b[j]-v)*k);}).join(',')+')';}
function vfPhone(){return document.querySelector('.phone');}
function vfQ(){var p=vfPhone();return p?(p.getAttribute('data-q')||''):'';}
function vfPaint(){var ph=vfPhone();if(!ph||!VF.on)return;var q=vfQ(),t=q==='good'?1:q==='warn'?0.5:q==='bad'?0:null;
  if(t==null){VF.s=null;ph.style.setProperty('--vf','#C4CBD3');if(ph.getAttribute('data-vf')!=='none')ph.setAttribute('data-vf','none');return;}
  var live=V3.real&&voicePlaying&&!V3.analyzing;VF.s=t;  
  ph.style.setProperty('--vf',vfMix(VF.s));if(ph.getAttribute('data-vf')!==q)ph.setAttribute('data-vf',q);}
function vfFx(){if(!VOICE_ST||!window.BCFig)return null;var q=vfQ();if(q!=='bad'&&q!=='warn')return null;var X=BCFig.XPRESETS;
  if(VOICE_ST===X.pressed.st)return{neck:1};if(VOICE_ST===X.breathy.st)return{breathy:1};if(VOICE_ST.support==='weak')return{dia:1};return null;}


var VF_TAG={neck:['lar','목 조임'],breathy:['lar','숨 섞임'],dia:['dia','숨 받침']};
 
function vfFxPaint(F,fx){var E=F.x&&F.x.el;if(!E)return;for(var k in fx){var m=VF_TAG[k];if(!m||!fx[k])continue;var R=E['tg-'+m[0]];
  if(R)R.setAttribute('opacity','0');}}
function vfInitFig(){var F=FIG.voice;if(!F||F.vfInit)return;F.vfInit=1;
   
  var g=F.host.querySelector('radialGradient[id$="mistg"]');if(g)[].forEach.call(g.querySelectorAll('stop'),function(s){s.setAttribute('stop-color','#ff4b3e');});
   
  var svg=F.host.querySelector('svg');if(svg){svg.setAttribute('viewBox','14 9 308 390');svg.style.overflow='visible';} }
function vfLoop(){VF.raf=0;if(!VF.on)return;var now=performance.now();
  if(V3.real&&voicePlaying&&!V3.analyzing&&now-VF.last>33){VF.last=now;draw2(0.6,VOICE_ST?'out':'');}
  else if(D2.go&&!voicePlaying&&voicePhase!=='review'&&now-VF.last>33){VF.last=now;draw2(0,'');} 
  else if(D2.go&&V3.analyzing&&now-VF.last>33){VF.last=now;draw2(0,'');}
  {var lk=vfKind();if(lk!==VF.lk){VF.lk=lk;VF.lk0=now;}
     
    if(now-(VF.lt||0)>(now-VF.lk0<800?50:lk==='pitch'?100:1000)){VF.lt=now;try{vfLabel();}catch(e){console.warn(e);}}}
  VF.raf=requestAnimationFrame(vfLoop);}


var VF_PART={throat:['후두','목이 조여요','lar','lar','#E5484D'],breath:['성대','틈으로 숨이 새요','vf','vf','#E5484D'],
  pitch:['횡격막','숨 받침이 흔들려요','diaph','ldd-dia','#E5484D'],good:['성대','고르게 닫혀요','vf','vf','#16B364']};
function vfKind(){if(!(voicePlaying||voicePhase==='review'))return '';var q=vfQ();if(q==='good')return 'good';
  if((q!=='bad'&&q!=='warn')||!VOICE_ST||!window.BCFig)return '';var X=BCFig.XPRESETS;
  if(VOICE_ST===X.pressed.st)return 'throat';if(VOICE_ST===X.breathy.st)return 'breath';if(VOICE_ST.support==='weak')return 'pitch';return '';}


var VA={svg:null,k:'-'};
 
var VA_R=[330,252,128];
 
var VA_PART={throat:{b:'wrong',i:'',g:[538,552,50,62],c:[740,650,'r']},
  breath:{b:'basic',i:'open',g:[0,3,62,96],c:null},
  good:{b:'basic',i:'closed',g:[0,3,62,96],c:null},
  pitch:{b:'basic',i:'dia',g:[0,0,96,40],c:null}};
function vaG(m){var r=VA_R,k=r[2]/128;return m.i?[r[0]+m.g[0]*k,r[1]+m.g[1]*k,m.g[2]*k,m.g[3]*k]:m.g;}
function vaC(m){var r=VA_R;return m.c||[r[0]-r[2],r[1]+r[2]+14,'l'];}
var VA_OFF=true; 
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
  inn.classList.toggle('good',k==='good');inn.classList.toggle('bad',!!i&&k!=='good'); 
  if(m){var e=i?gi:gb,g=vaG(m);e.setAttribute('cx',g[0]);e.setAttribute('cy',g[1]);e.setAttribute('rx',g[2]);e.setAttribute('ry',g[3]);e.setAttribute('fill',col);}}
function vaPt(s,x,y){var c=s.getScreenCTM();if(!c)return null;var p=s.createSVGPoint();p.x=x;p.y=y;return p.matrixTransform(c);}
function vaLabel(F,k,d,wrap){var s=vaBuild(F);if(!s)return false;vaShow(k);d.classList.add('fa');if(!k)return true;
  var m=VA_PART[k],G=vaG(m),C=vaC(m),w=wrap.getBoundingClientRect(),a=vaPt(s,G[0],G[1]),c=vaPt(s,C[0],C[1]);if(!a||!c||!(w.width>0))return true;
  var bx=d.lastChild,bh=bx.offsetHeight||52,bw=bx.offsetWidth||140,ax=a.x-w.left,ay=a.y-w.top,cx=c.x-w.left,cy=c.y-w.top;
  var left=C[2]==='r'?cx-bw:cx;left=Math.max(6,Math.min(w.width-bw-6,left));var top=Math.max(6,Math.min(w.height-bh-6,cy));
  bx.style.left=left.toFixed(1)+'px';bx.style.right='auto';bx.style.top=top.toFixed(1)+'px';
  var ex,ey;if(C[2]==='r'){ex=left;ey=top+bh/2;}else{ex=Math.max(left+14,Math.min(left+bw-14,ax));ey=top;}
   
  if(m.i){var e=vaPt(s,VA_R[0],VA_R[1]+VA_R[2]);if(e){ax=e.x-w.left;ay=e.y-w.top;}}
  var ln=d.childNodes[1].firstChild,dot=d.childNodes[1].lastChild;
  ln.setAttribute('x1',ax.toFixed(1));ln.setAttribute('y1',ay.toFixed(1));ln.setAttribute('x2',ex.toFixed(1));ln.setAttribute('y2',ey.toFixed(1));
  dot.setAttribute('cx',ax.toFixed(1));dot.setAttribute('cy',ay.toFixed(1));return true;}
function vfHi(){if(voicePhase==='review'){var g=voiceSegments[reviewCurrent];return !!(g&&g.hi);}return !!V3.hi;}
function vfLabel(){var F=FIG.voice;if(!F||!F.x)return;var wrap=F.host.parentNode,k=vfKind();
  if(!VF.pl){var d=document.createElement('div');d.className='fb6-pl';d.setAttribute('aria-hidden','true');
    d.innerHTML='<i class="fb6-pl-glow"></i><svg class="fb6-pl-ln"><line/><circle r="4"/></svg><div class="fb6-pl-box"><b></b><span></span></div>';
    wrap.appendChild(d);VF.pl=d;}
  var gk=k&&(k==='good'&&vfHi()?'hi':k); 
  var d=VF.pl;F.host.classList.toggle('fb6-one',!!k);d.classList.toggle('on',!!k);
  if(k&&VF.pk!==gk){VF.pk=gk;d.style.setProperty('--pc',VF_PART[k][4]);d.querySelector('b').textContent=VF_PART[k][0];d.querySelector('span').textContent=gk==='hi'?'이 높이는 못 재요':VF_PART[k][1];}
  if(!k)VF.pk='';
  if(vaLabel(F,k,d,wrap))return; 
  if(!k)return;
  var m=VF_PART[k],s=F.host.querySelector('svg'),E=F.x.el,ge=E[m[2]]||s.querySelector('.'+m[2]),ae=E[m[3]]||s.querySelector('.'+m[3]);if(!ge||!ae)return;
  var w=wrap.getBoundingClientRect(),g=ge.getBoundingClientRect(),a=ae.getBoundingClientRect();if(!(w.width>0))return;
   
  var gw=Math.max(34,g.width+18),gh=Math.max(26,g.height+16),gx=g.left-w.left+g.width/2,gy=g.top-w.top+g.height/2,gl=d.firstChild;
  gl.style.cssText='left:'+(gx-gw/2).toFixed(1)+'px;top:'+(gy-gh/2).toFixed(1)+'px;width:'+gw.toFixed(1)+'px;height:'+gh.toFixed(1)+'px';
   
  var ax=a.left-w.left+a.width/2,ay=a.top-w.top+a.height/2,bx=d.lastChild,bh=bx.offsetHeight||52,bw=bx.offsetWidth||140,top=Math.max(6,Math.min(w.height-bh-6,ay-bh/2));
  bx.style.top=top.toFixed(1)+'px';var ln=d.childNodes[1].firstChild,dot=d.childNodes[1].lastChild,ex=w.width-8-bw;
  ln.setAttribute('x1',ax.toFixed(1));ln.setAttribute('y1',ay.toFixed(1));ln.setAttribute('x2',ex.toFixed(1));ln.setAttribute('y2',(top+bh/2).toFixed(1));
  dot.setAttribute('cx',ax.toFixed(1));dot.setAttribute('cy',ay.toFixed(1));}
function vfSet(on){var ph=vfPhone();if(!ph)return;on=!!on;if(on===VF.on)return;VF.on=on;VF.lk0=performance.now();ph.classList.toggle('fb6v',on);
  if(on){vfInitFig();VF.s=null;vfPaint();if(!VF.obs&&window.MutationObserver){VF.obs=new MutationObserver(vfPaint);VF.obs.observe(ph,{attributes:true,attributeFilter:['data-q']});}if(!VF.raf)VF.raf=requestAnimationFrame(vfLoop);}
  else{ph.style.removeProperty('--vf');ph.removeAttribute('data-vf');if(VF.raf){cancelAnimationFrame(VF.raf);VF.raf=0;}if(VF.pl){VF.pl.classList.remove('on');VF.pk='';}}}
window.addEventListener('resize',function(){VF.lk0=performance.now();}); 
function vfSync(){vfSet(typeof current!=='undefined'&&current==='voice');}
var _fbShow=window.show;if(typeof _fbShow==='function')window.show=function(){var r=_fbShow.apply(this,arguments);try{vfSync();}catch(e){console.warn(e);}return r;};
setInterval(function(){if(document.hidden&&!voicePlaying&&!V3.analyzing)return; vfSync();},400);



var SR={real:false,idx:-1,t0:0,hold:0,res:[],lt:0,lastJ:0,busy:false,offT:0,fixed:false};
var _dStartSound=window.startSound,_dStopSound=window.stopSound,_dFinishSound=window.finishSound,_dSoundTick=window.soundTick,
    _dPlayPianoTone=window.playPianoTone,_dStartSustain=window.startSustainTone,_dStopSustain=window.stopSustainTone;


var SRP={ready:false,wait:null,c:null};
function srPiano(){if(!window.BCSound)return Promise.resolve(false);ensureCtx();if(BCSound.piano.isReady&&BCSound.piano.isReady()){SRP.ready=true;return Promise.resolve(true);}
  if(SRP.c!==S.ctx){SRP.c=S.ctx;SRP.wait=null;} 
  if(!SRP.wait)SRP.wait=BCSound.piano.ready().then(function(){SRP.ready=true;return true;},function(){SRP.wait=null;return false;});return SRP.wait;}
function srWhenPiano(fn,maxMs){if(window.BCSound&&BCSound.piano.isReady&&BCSound.piano.isReady())return fn();var done=false,t=setTimeout(function(){if(!done){done=true;fn();}},maxMs||1500);
  srPiano().then(function(){if(!done){done=true;clearTimeout(t);fn();}});}
window.playPianoTone=function(midi){if(window.BCSound){srWhenPiano(function(){try{BCSound.piano.note(midi,{dur:1.2,vel:0.75});}catch(e){}});return;}return _dPlayPianoTone.apply(this,arguments);};
 
function srSol(){var keys=Object.keys(SOUND_PATTERNS);for(var i=0;i<keys.length;i++){var p=SOUND_PATTERNS[keys[i]];p.sol=p.notes.map(function(n){var m=soundStartMidi+n;return ABS_SOL[((m%12)+12)%12];});}}
var _dRenderSound=window.renderSoundSetup;window.renderSoundSetup=function(){srSol();srAfterShow(false);return _dRenderSound.apply(this,arguments);}; 
 
var _dGuidePrev=window.playGuidePreview;window.playGuidePreview=function(){srSol();if(soundPlaying)return;srExStop(); srPrevStop();srClearKeys();
  var ms=patternMidis(),long=soundPattern==='long',gap=Math.round(SOUND_PATTERNS[soundPattern].sec*1000),i=0,tok={}; SR.prev=tok;  
  srWhenPiano(function(){if(SR.prev!==tok)return;
    (function step(){if(SR.prev!==tok)return;if(i>=ms.length){SR.prevT=setTimeout(function(){if(SR.prev!==tok)return;SR.prev=null;markPiano(null);},long?1100:gap);return;}
      markPiano(ms[i]);try{BCSound.piano.note(ms[i],{dur:long?1.1:gap/1000*0.95,vel:0.72});}catch(e){}i++;SR.prevT=setTimeout(step,long?0:gap);})();});};
function srPrevStop(){SR.prev=null;clearTimeout(SR.prevT);}
var _dStopGuide=window.stopGuidePreview;window.stopGuidePreview=function(){srPrevStop();return _dStopGuide.apply(this,arguments);};
 
var SRH=null;
window.startSustainTone=function(midi){window.stopSustainTone();if(!window.BCSound)return;var c=ensureCtx(),g=c.createGain();g.gain.value=1;g.connect(S.master||c.destination);var h={g:g,on:true};SRH=h;
  srWhenPiano(function(){if(!h.on)return;try{BCSound.piano.note(midi,{dur:14,vel:0.62,dest:g});}catch(e){}});};
window.stopSustainTone=function(){try{_dStopSustain();}catch(e){}var h=SRH;SRH=null;if(!h)return;h.on=false;
  try{var t=S.ctx.currentTime;h.g.gain.cancelScheduledValues(t);h.g.gain.setValueAtTime(h.g.gain.value,t);h.g.gain.linearRampToValueAtTime(0,t+0.3);}catch(e){}
  setTimeout(function(){try{h.g.disconnect();}catch(e){}},600);};
window.startSound=function(){SR.sid=(SR.sid||0)+1;SR.hid=null;srPrevStop();srExStop();srClearKeys();_dStartSound();srChainReset();SR.real=false;SR.idx=-1;SR.res=[];SR.tempo=srIsTempo();SR.rres=[];SR.nf={};SR.lastFt=-1;SR.muteAt=0;SR.rpUntil=0;SR.r0=null;srAfterShow(false); 
  srRun(true);srPiano();try{srScrollPiano();}catch(e){} 
  $('soundSay').textContent='마이크를 켜는 중이에요.';$('toneStatus').textContent='마이크를 켜는 중이에요';$('toneFix').textContent='';
  SR.noMic=false;SR.nm0=null;
  var sid0=SR.sid;MIC.start(srIsTempo()?{echoCancellation:true}:undefined).then(function(ok){if(sid0!==SR.sid||!soundPlaying)return; if(!ok&&MIC.denied&&!window.BC_SOUND_DENY_STOP){SR.noMic=true;srBandOn(true);srIntro();return;} if(!ok){window.stopSound();soundMicFail();return;}  
    soundWatch(true);srIntro();});};
 
(function(){try{var _gs=soundGauge.set,d=$('soundBarDot'),tm=null;if(!d||window.BC_NEEDLE_OLD)return;soundGauge.set=function(){d.classList.add('bc-live');clearTimeout(tm);tm=setTimeout(function(){d.classList.remove('bc-live');},700);return _gs.apply(this,arguments);};}catch(e){}})();
function srBandOn(keep){try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(true,keep);}catch(e){}}
 
function srNoMicTick(){var pat=SOUND_PATTERNS[soundPattern],pn=performance.now(),sec=(soundPattern==='long'?4:pat.sec)*1000;
  if(SR.nm0==null){SR.nm0=pn;SR.nmI=-1;}
  var idx=Math.floor((pn-SR.nm0)/sec);if(idx>=pat.notes.length){SR.real=false;window.stopSound();markPiano(null);srBandOn();return;}
  if(idx>SR.nmI){SR.nmI=idx;var m=startMidi()+pat.notes[idx];$('noteBig').textContent=pat.sol[idx];$('soundPos').textContent=(idx+1)+' / '+pat.notes.length;
    for(var c=0;c<scaleChips.length;c++)scaleChips[c].className=c<idx?'done':(c===idx?'now':'');markPiano(m);
    try{BCSound.piano.note(m,{dur:sec/1000*0.95,vel:0.72});}catch(e){}}}
function soundMicFail(msg,short){if(MIC.denied&&!msg){try{if(window.BCNav&&BCNav.micBand)BCNav.micBand(false);}catch(e){} $('soundSay').textContent='';$('toneCard').className='tone-card q-none';$('toneStatus').textContent='마이크가 꺼져 있어요';$('toneFix').textContent='';return;}$('soundSay').textContent=msg||MIC.err||'마이크를 쓸 수 없어요.';$('toneCard').className='tone-card q-bad';
  $('toneStatus').textContent='마이크가 안 켜졌어요';$('toneFix').textContent=short||MIC.errShort||'마이크를 확인해 주세요.';}
 
function soundWatch(on){if(SR.watch){SR.watch.stop();SR.watch=null;}if(!on)return;
  SR.watch=MIC.watch({after:$('toneFix'),onRetry:function(){return MIC.restart().then(function(ok){if(!ok&&soundPlaying){window.stopSound();soundMicFail();}return ok;});}});}
MIC.listen(function(e){if(e.type==='dead'&&typeof soundPlaying!=='undefined'&&soundPlaying&&(SR.real||SR.intro)){window.stopSound();soundMicFail(MIC.err,MIC.errShort);}});
 
function bcCountThen(o,fn){if(window.BCCount&&BCCount.run)return BCCount.run(o,fn);fn();}


function srLeakSet(ms,gap){var L=[];SR.leakN=[];ms.forEach(function(m,i){var t=SR.lkT[i],mx=-999;if(t==null)return;
    MIC.frames.forEach(function(f){if(f.t>=t+0.15&&f.t<=t+gap&&f.voiced&&f.f0&&Math.abs(1200*Math.log2(f.f0/midiFreq(m)))<30)mx=Math.max(mx,f.db);});if(mx>-999)L.push(SR.leakN[i]=mx);});
  SR.leak=L.length*3>=ms.length?median(L):null;}
 
function srDrop(el){return soundPattern==='long'?17*Math.max(0,el-1.6):0;}
function srPianoOnly(fs,midi,drop,i){if(SR.leak==null||fs.length<3)return false;var lk=(i!=null&&SR.leakN&&SR.leakN[i]!=null?SR.leakN[i]:SR.leak)-(drop||0),db=median(fs.map(function(x){return x.db;}));var tf=midiFreq(midi),c=fs.map(function(x){return 1200*Math.log2(x.f0/tf);}).sort(function(a,b){return a-b;}),n=c.length,q=Math.floor(n*0.1);
  return(Math.abs(median(c))<=12&&c[n-1-q]-c[q]<=12&&db<=lk+5)||(Math.abs(median(c))<=25&&db<=lk+1);}
function srLis(){return SR.leak==null?1.25:2.1;} 
function srIntro(){srSol();var pat=SOUND_PATTERNS[soundPattern],ms=patternMidis(),i=0,gap=soundPattern==='long'?1600:Math.round(pat.sec*1000); SR.intro=true;wake(true);
  $('soundSay').textContent='먼저 불러야 할 음을 들어요. 시작음은 '+absName(startMidi())+'예요.';$('toneStatus').textContent='먼저 피아노를 들어요';$('toneFix').textContent='';
  SR.lkT=[];SR.leak=null;
  srWhenPiano(function(){(function step(){if(!soundPlaying||!SR.intro)return;if(i>=ms.length){SR.introT=setTimeout(function(){if(!soundPlaying||!SR.intro)return;srLeakSet(ms,gap/1000); bcCountThen({midi:ms[0],beat:soundPattern==='long'?1:pat.sec,alive:function(){return soundPlaying&&SR.intro;}},function(){SR.intro=false;markPiano(null);
      $('soundSay').textContent='이제 따라 불러요. 피아노가 한 음씩 짚어 줘요.';SR.real=true;SR.idx=-1;SR.lt=Date.now();
      $('toneStatus').textContent=soundPattern==='long'?'이제 같은 음을 길게 불러요':'이제 끝까지 이어 불러요';});},700);return;} 
    $('noteBig').textContent=pat.sol[i];$('soundPos').textContent='듣기 '+(i+1)+' / '+ms.length;
    for(var c=0;c<scaleChips.length;c++)scaleChips[c].className=c<i?'done':(c===i?'now':'');markPiano(ms[i]);
    try{BCSound.piano.note(ms[i],{dur:soundPattern==='long'?1.5:gap/1000*0.95,vel:0.75});}catch(e){}SR.lkT[i]=performance.now()/1000-MIC.t0;i++;SR.introT=setTimeout(step,gap);})();},2500);}
 
(function(){var b=document.getElementById('soundReplay');if(b)b.addEventListener('click',function(){buzz();srReplay();});})();


var SRX2={tok:null,src:[]};
function srExStop(){if(!SRX2)return;SRX2.tok=null;SRX2.src.forEach(function(x){try{x.stop();}catch(e){}});SRX2.src=[];}
function srSingerEx(){if(soundPlaying||!window.BCSound)return;srPrevStop();srExStop();srSol();ensureCtx();
  var ms=patternMidis(),long=soundPattern==='long',pat=SOUND_PATTERNS[soundPattern],gap=long?2.4:pat.sec,tok={},v=voiceGuess(null),V=(typeof VOICES!=='undefined'&&VOICES[v])||null;SRX2.tok=tok;
   
  var sh=0;if(V){var mid=(ms[0]+Math.max.apply(null,ms))/2;while(mid+sh>V.hi)sh-=12;while(mid+sh<V.lo)sh+=12;} 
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
  if(soundPlaying&&SR.real&&SR.idx>=0&&SR.tempo){var m2=startMidi()+pat.notes[SR.idx],pn=performance.now();try{BCSound.piano.note(m2,{dur:pat.sec*0.95,vel:0.75});}catch(e){}
    SR.rpUntil=pn+(SR.leak==null?srCut()+0.12:pat.sec*0.95+0.3)*1000;return;} 
  if(soundPlaying&&SR.real&&SR.idx>=0){var m=startMidi()+pat.notes[SR.idx];SR.muted=false;try{BCSound.piano.note(m,{dur:1.5,vel:0.75});}catch(e){}SR.t0=Date.now();SR.hold=0;SR.cents=[];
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
  markPiano(midi);try{BCSound.piano.note(midi,{dur:1.5,vel:0.75});}catch(e){playPianoTone(midi);}
  $('toneCard').className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');
  $('toneStatus').textContent='피아노 음을 듣고 같은 음을 내요';$('toneFix').textContent='';
  txtSet('soundTarget','목표 '+pat.sol[idx]+' '+midiFreq(midi).toFixed(1)+' Hz');}


 
function srCut(){return Math.min(TP.cut,SOUND_PATTERNS[soundPattern].sec*0.35);}
function srMinF(){var sec=SOUND_PATTERNS[soundPattern].sec;return Math.max(3,Math.min(TP.minF,Math.round((sec-TP.tail-srCut()-0.12)/HOP*0.4)));}
function srTol(){return bcExpert()?{good:10,big:30}:{good:TP.good,big:TP.big};}
window.srTol=srTol;window.srCenter=srCenter;  
function srIsTempo(){return typeof soundPattern!=='undefined'&&soundPattern!=='long';}
 
var SRA=null;
(function(){var st=document.createElement('style');st.textContent='#view-sound .scale-row{flex-wrap:nowrap}#view-sound .scale-row span{min-width:0}';document.head.appendChild(st);})(); 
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
  d.querySelector('#srUp').addEventListener('click',function(){buzz();if(soundPlaying||soundStartMidi>=pickTop())return;
    soundStartMidi=soundStartMidi+1;transposeSemi=soundStartMidi-soundBaseMidi;soundRangeDone=false;window.startSound();});
  SRA=d;return d;}
function srAfterShow(on){var d=on?srAfterMake():SRA;if(!d)return;d.classList.toggle('on',!!on);if(!on)return;
  var up=d.querySelector('#srUp'),top=soundStartMidi>=pickTop();up.style.display=soundPattern==='range'?'none':'';up.disabled=top;
  up.textContent=top?'가장 높은 음이에요':'다음 높이로';d.querySelector('#srAgain').textContent=soundPattern==='range'?'처음부터 다시':'다시 부르기';}
function srPull(){var F=MIC.frames;if(!F||!F.length||SR.r0==null)return;if(SR.mt0!==MIC.t0){SR.mt0=MIC.t0;SR.lastFt=-1;} var i=F.length-1;while(i>=0&&F[i].t>SR.lastFt)i--;
  var secMs=SOUND_PATTERNS[soundPattern].sec*1000;
  for(var j=i+1;j<F.length;j++){var f=F[j];SR.lastFt=f.t;var ft=(MIC.t0+f.t)*1000;if(ft<SR.r0)continue;if(SR.rpUntil&&ft<SR.rpUntil)continue;
    var k=Math.floor((ft-SR.r0)/secMs),rt=(ft-SR.r0-k*secMs)/1000;(SR.nf[k]=SR.nf[k]||[]).push({rt:rt,v:!!f.voiced,f0:f.f0,db:f.db});}}


function srCenter(fs){var md=median(fs.map(function(x){return x.f0;}));if(md==null)return null;
  var P=fs.map(function(x){return{t:x.t,c:1200*Math.log2(x.f0/md)};}).filter(function(p){return Math.abs(p.c)<=250;}),n=P.length;if(n<4)return md;
  var hi=-1e9,lo=1e9,mu=0,st=0,i,j,k;for(i=0;i<n;i++){hi=Math.max(hi,P[i].c);lo=Math.min(lo,P[i].c);mu+=P[i].c/n;}for(i=0;i<n;i++)st+=(P[i].c-mu)*(P[i].c-mu);
  var mid=(hi+lo)/2,wide=hi-lo,sg=0,cr=0;for(i=0;i<n;i++){var d=P[i].c-mid;if(Math.abs(d)<wide*0.15)continue;var s=d>0?1:-1;if(sg&&s!==sg)cr++;sg=s;}
  if(wide<20||cr<2)return md;
   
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
  var fs=(SR.nf[idx]||[]).filter(function(x){return x.v&&x.f0&&x.rt>=lo&&x.rt<=hi;}).map(function(x){return{t:x.rt,f0:x.f0,db:x.db};});if(srPianoOnly(fs,midi,0,idx))fs=[];
  var r={n:pat.sol[idx],midi:midi,c:null,q:'none'};
  var pk=pat.notes.indexOf(Math.max.apply(null,pat.notes));if(pat.notes.indexOf(pat.notes[idx])!==pat.notes.lastIndexOf(pat.notes[idx]))r.dir=idx<pk?'올라갈 때':'내려올 때'; 
  if(fs.length>=srMinF()){var f0=srCenter(fs) ,k=Math.round(Math.log2(f0/tf)),c=1200*Math.log2(f0/(tf*Math.pow(2,k)));r.c=Math.round(c);
    var tl=srTol();r.q=Math.abs(c)<=tl.good?'good':Math.abs(c)<=tl.big?'warn':'bad';}
  delete SR.nf[idx];return r;}
function srBeat(idx,pnow){var pat=SOUND_PATTERNS[soundPattern],midi=startMidi()+pat.notes[idx];SR.idx=idx;soundIdx=idx;SR.t0=pnow;
  if(idx===0)srClearKeys(); 
  $('noteBig').textContent=pat.sol[idx];
  $('soundPos').textContent=soundPattern==='range'?'+'+transposeSemi+'반음 · '+(idx+1)+' / '+pat.notes.length:(idx+1)+' / '+pat.notes.length;
  for(var i=0;i<scaleChips.length;i++)scaleChips[i].className=i===idx?'now':''; 
  markPiano(midi);if(window.BCSound){try{BCSound.piano.note(midi,{dur:pat.sec*0.95,vel:0.75});}catch(e){playPianoTone(midi);}}else playPianoTone(midi); 
  $('toneCard').className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');
  $('toneStatus').textContent='박자대로 쭉 불러요';$('toneFix').textContent='어긋나도 박자대로 이어요. 끝나고 알려 줄게요.'; 
  $('soundTarget').textContent='목표 '+pat.sol[idx]+' '+midiFreq(midi).toFixed(1)+' Hz';$('soundHzNote').textContent='끝나고 음마다 알려 줄게요';}
function srPaint(list){for(var i=0;i<scaleChips.length;i++){var r=list[i];scaleChips[i].className=r?'sr-'+r.q:'';
  if(r)scaleChips[i].setAttribute('title',r.n+' '+SR_QW[r.q]);}
  srPaintKeys(list);}
 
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
 
function srSummary(res){var n=res.length,ok=res.filter(function(r){return r.q==='good';}).length;
  if(!n)return{line:'소리가 안 들렸어요',tip:'휴대폰을 입 가까이 두고 다시 불러요.',ok:0,n:0};
  var G={},order=[];res.forEach(function(r){if(r.q==='good')return;var key=r.q==='none'?'none':(r.q==='bad'?'많이 ':'조금 ')+(r.c<0?'낮':'높');
    if(!G[key]){G[key]=[];order.push(key);}G[key].push(r.dir?r.dir+' '+r.n:r.n);});
  var parts=order.slice(0,2).map(function(key){var nm=srNames(G[key]),last=G[key][G[key].length-1];
    if(key==='none')return nm+'에서 소리가 안 들렸어요';return nm+srJosa(nm,'이','가')+' '+key+'았어요';});
  var line=ok===n?n+'음 모두 맞았어요':(ok===0&&!res.some(function(r){return r.c!=null;}))?'소리가 안 들렸어요':n+'음 중 '+ok+'음 맞았어요'; 
  var brief=order.slice(0,2).map(function(key){return (key==='none'?'소리 없음 ':key.replace('낮','낮음').replace('높','높음')+' ')+srNames(G[key].map(function(x){return x.split(' ').pop();}));}).join(' · ');
  var low=res.filter(function(r){return r.c!=null&&r.q!=='good'&&r.c<0;}).length,high=res.filter(function(r){return r.c!=null&&r.q!=='good'&&r.c>0;}).length,none=res.filter(function(r){return r.q==='none';}).length;
   
  var tip=ok===n?'좋아요. 반음 올려서 더 해 봐요.':low>high?'낮은 음이 많아요. 피아노를 다시 듣고, 작게 맞춰 봐요.':high>low?'높은 음이 많아요. 힘을 빼고, 숨을 천천히 내보내요.':(low||high)?'피아노 음을 한 번 더 듣고 가운데에 맞춰 불러요.':none?'휴대폰을 입 가까이 두고, 끊지 말고 이어 불러요.':'';
  if(brief&&ok<n&&line!=='소리가 안 들렸어요')tip=brief+(low>high?' → 피아노를 다시 듣고, 작게 맞춰 봐요':high>low?' → 힘을 빼요':'');
  return{line:line,tip:tip,ok:ok,n:n,brief:brief};}
function srRoundEnd(now){if(soundRestUntil)return; var R=SR.rres;srPaint(R);SR.idx=SOUND_PATTERNS[soundPattern].notes.length;
  

  if(soundPattern==='range'||srChainOn()){var S1=srSummary(R),n=R.length||1,none=R.filter(function(r){return r.q==='none';}).length,bad=R.filter(function(r){return r.q==='bad';}).length,
      thr=(SRX.thr||0)+(n<7&&SRX.thr?(SRX.thrP||0):0) ,fail=none*2>n?'none':(thr>=2?'throat':((none+bad)*2>n?'off':'')),lo=Math.min(rangeForPart().lo,SRX.from||99),top=srTop(),rest=function(next,txt){soundNextStart=next;soundRestUntil=now+2600;
        $('toneStatus').textContent=S1.line;$('toneFix').textContent=(S1.ok<S1.n&&S1.brief?S1.brief+' · ':'')+txt;$('soundPos').textContent='쉬는 중';$('toneCard').className='tone-card '+(S1.ok===S1.n?'q-good':'q-warn');markPiano(null);buzz();};
    SRX.thrP=SRX.thr||0;SRX.thr=0;SRX.buf=[];SRX.rn=(SRX.rn||0)+1;
    if(fail){SRX.end=fail;}
    else if(SRX.dir===-1){if(SRX.downLeft>0&&soundStartMidi-2>=lo){SRX.downLeft--;rest(soundStartMidi-2,'쉬어요. 이제 내려와요. 다음은 '+absName(soundStartMidi-2)+'부터 불러요.');return;}SRX.end='done';}
    else if(soundStartMidi<top){rest(Math.min(top,soundStartMidi+1),'쉬어요. 다음은 반음 올려서 '+absName(Math.min(top,soundStartMidi+1))+'부터 불러요.');return;} 
    else if(SRX.rn>1&&soundStartMidi-2>=lo){SRX.dir=-1;SRX.downLeft=2;rest(soundStartMidi-2,'맨 위까지 왔어요. 쉬고, 이제 내려와요. 다음은 '+absName(soundStartMidi-2)+'부터 불러요.');return;}
    else SRX.end='done';
    var end=SRX.end,at=absName(soundStartMidi);window.finishSound();srChainEndText(end,at);return;}
  window.finishSound();}
 
function srChainEndText(end,at){var st=$('toneStatus'),fx=$('toneFix'),card=$('toneCard');if(!st||!fx)return;
  if(end==='done'){st.textContent='끝까지 잘 이었어요';fx.textContent='올라갔다 내려오며 마쳤어요. 물 한 모금 마시고 쉬어요.';return;}
  st.textContent=end==='none'&&(SRX.rn||0)<=1?'소리가 안 들렸어요':'여기까지 좋아요'; if(card)card.className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');
  fx.textContent=end==='throat'?'목이 조였어요. 오늘은 '+at+' 판까지만 해요. 쉬었다가 소리를 반으로 줄여 다시 해요.':end==='none'?'소리가 잘 안 들렸어요. 쉬었다가 편한 높이에서 다시 해요.':'음이 많이 벗어났어요. 쉬었다가 반음 내려서 다시 해요.';}
function srThrAdd(d){if(!d||!d.length)return;var sr=MIC.sr,B=SRX.buf||(SRX.buf=[]),n=0,i;B.push(d);for(i=0;i<B.length;i++)n+=B[i].length;
  if(n<sr*1.1||SR.busy===SR.sid)return;var y=new Float32Array(n),o=0,fd=Math.round(sr*0.008),j;SRX.buf=[];
  B.forEach(function(x){for(j=0;j<x.length;j++)y[o+j]=x[j]*Math.min(1,j/fd,(x.length-1-j)/fd);o+=x.length;});
  var rn0=SRX.rn||0,sid=SR.sid;SR.busy=sid;SR.thrP=judgeRecent(n/sr,null,y,sr).then(function(J){if(SR.busy===sid)SR.busy=false;if(!soundPlaying||SR.sid!==sid||(SRX.rn||0)!==rn0)return;if(srThrHard(J))SRX.thr=(SRX.thr||0)+1;},function(){if(SR.busy===sid)SR.busy=false;});}
 
function srThrHard(J){if(!J||J.kind!=='throat')return false;var hi=!!(J.s&&J.s.midi>=71.5&&VOICES[J.voice]&&VOICES[J.voice].female);return (J.F||[]).some(function(f){if(f.hold||f.level==='good')return false;if(f.key==='pressed')return true;if(hi)return false;return f.key==='pressGuard'||f.key==='pressSoft'||(!J.weak&&f.key==='throat'&&String(f.ev||'').indexOf('고음역이 거칠게')>=0);});}
function srTempoTick(){var pat=SOUND_PATTERNS[soundPattern],now=Date.now(),pn=performance.now();srPull();
  if(soundRestUntil){if(now>=soundRestUntil){soundRestUntil=0;soundStartMidi=soundNextStart;transposeSemi=soundStartMidi-soundBaseMidi;SR.idx=-1;renderSoundSetup();srScrollPiano();
      $('soundSay').textContent=(SRX.dir===-1?'내려와서 ':'반음 올려서 ')+absName(soundStartMidi)+'부터 다시 불러요.';}
    else{$('soundPos').textContent=Math.max(1,Math.ceil((soundRestUntil-now)/1000))+'초 쉬어요';return;}}
  if(SR.idx<0){SR.r0=pn;SR.rres=[];SR.nf={};srBeat(0,pn);return;}
  if(SR.idx>=pat.notes.length)return;
  var secMs=pat.sec*1000,idx=Math.floor((pn-SR.r0)/secMs);
  if(idx>SR.idx){ 
    for(var j=SR.idx;j<idx&&j<pat.notes.length;j++){var r=srJudge(j);SR.rres.push(r);SR.res.push(r);}
    if(idx>=pat.notes.length){
       
      if(SR.busy===SR.sid&&SR.thrP){var sd=SR.sid,rn=SRX.rn||0,go=function(){if(rn===-1)return;var ok=soundPlaying&&SR.real&&SR.sid===sd&&(SRX.rn||0)===rn;rn=-1;if(ok)srRoundEnd(Date.now());};SR.idx=pat.notes.length;SR.thrP.then(go);setTimeout(go,700);return;}
      srRoundEnd(now);return;}
    srBeat(idx,SR.r0+idx*secMs);}
  var el=(pn-SR.t0)/1000,midi=startMidi()+pat.notes[SR.idx],tf=midiFreq(midi);
  var live=$('soundHzLive');if(live){live.classList.add('on');if(live.textContent!=='듣는 중')live.innerHTML='<i></i>듣는 중'; }
  if(el<srCut()+0.12)return; 
  var rec=MIC.recent(0.2).filter(function(x){return x.voiced;});if(!rec.length||srPianoOnly(rec,midi,0,SR.idx))return;
  var f0=median(rec.map(function(x){return x.f0;})),k=Math.round(Math.log2(f0/tf)),T=tf*Math.pow(2,k);
   
   
  if((soundPattern==='range'||srChainOn())&&SR.thrIdx!==SR.idx&&el>=pat.sec-0.1){SR.thrIdx=SR.idx;if(SR.leak==null||median(rec.map(function(x){return x.db;}))>SR.leak+10) srThrAdd(MIC.raw(el-srCut()-0.12));}
  soundGauge.set(f0,T,absName(midi+12*k)); 
  var p=$('soundHzPath');if(p){p.setAttribute('d',tracePath(MIC.recent(3),T));p.classList.add('on');}}


function srLongEnd(n,midi){var tf=midiFreq(midi),best=[],run=[],all=0,lt=-9,lc=0,fold=function(x){return x-1200*Math.round(x/1200);};
  var el=(Date.now()-SR.t0)/1000,tN=MIC.frames.length?MIC.frames[MIC.frames.length-1].t:0;
  MIC.recent(el-srLis()).forEach(function(x){if(!x.voiced||!x.f0)return;var c=fold(1200*Math.log2(x.f0/tf));if(SR.leak!=null&&Math.abs(c)<=12&&x.db<=SR.leak+5-srDrop(el-(tN-x.t)))return; all++;
    if(x.t-lt>0.2||Math.abs(fold(c-lc))>100)run=[];run.push(c);if(run.length>best.length)best=run;lt=x.t;lc=c;});
  srLongEnd.short=all*HOP<4&&SR.hold>=all*HOP*0.6; 
  return best.length*HOP<1?{n:n,c:null}:{n:n,c:Math.round(median(best)),miss:true};}
window.srLongEnd=srLongEnd;
 
function srSay(on){var ts=$('toneStatus'),e=$('toneSay');if(!ts)return;
  if(!e){e=document.createElement('p');e.id='toneSay';e.setAttribute('aria-live','polite');e.style.cssText='position:absolute;width:1px;height:1px;margin:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap';ts.parentNode.insertBefore(e,ts);}
  if(!on){if(ts.getAttribute('aria-live')==='off'){ts.setAttribute('aria-live','polite');e.textContent='';}SR.sayT=null;return;}
  var x=ts.textContent,now=Date.now();if(ts.getAttribute('aria-live')!=='off'){ts.setAttribute('aria-live','off');SR.sayD=x;}
  if(x!==SR.sayT){SR.sayT=x;SR.sayAt=now;}else if(x!==SR.sayD&&now-SR.sayAt>=2500){SR.sayD=x;e.textContent=x;}}
window.soundTick=function(){
  if(!soundPlaying)return;if(!SR.real||SR.hid)return;srSay(true);
  if(SR.noMic){srNoMicTick();return;}
   
  if(MIC.stall0){SR.lt=Date.now();if(!SR.stA){SR.stA=Date.now();SR.stP=performance.now();}if(MIC.stallShown){var ts=$('toneStatus');if(ts.textContent!=='소리가 멈췄어요'){ts.textContent='소리가 멈췄어요';$('toneFix').textContent='화면을 한 번 눌러 주세요.';}}return;}
  if(SR.stA){ var dP=performance.now()-SR.stP,dD=Date.now()-SR.stA;SR.stA=0;
    if(SR.tempo){if(SR.r0!=null)SR.r0+=dP;SR.t0+=dP;if(SR.muteAt)SR.muteAt+=dP;}else{SR.t0+=dD;SR.qShown='stall';SR.qCand=null;}}
  if(SR.tempo){srTempoTick();return;} 
  var pat=SOUND_PATTERNS[soundPattern],now=Date.now(),dt=Math.min(0.2,(now-SR.lt)/1000);SR.lt=now;
  if(soundRestUntil){if(now>=soundRestUntil){soundRestUntil=0;soundStartMidi=soundNextStart;transposeSemi=soundStartMidi-soundBaseMidi;SR.idx=-1;renderSoundSetup();
      $('soundSay').textContent='반음 올려서 '+absName(soundStartMidi)+'부터 다시 불러요.';}
    else{$('toneStatus').textContent=Math.max(1,Math.ceil((soundRestUntil-now)/1000))+'초 쉬어요';return;}}
  if(SR.idx<0){srNext(now);return;}
   
  if(soundHeldMidi!=null){SR.t0=now-600;SR.muted=true;SR.hold=0;SR.cents=[];SR.quietT=0;return;}
  var idx=SR.idx,midi=startMidi()+pat.notes[idx],tf=midiFreq(midi),el=(now-SR.t0)/1000;
  var need=soundPattern==='long'?4:0.7,maxT=soundPattern==='long'?14:6;
  if(el>=1.0&&!SR.muted){SR.muted=true;_dStopSustain();markPiano(null);} 
  if(el<srLis())return; 
  var live=$('soundHzLive');if(live){live.classList.add('on');if(live.textContent!=='듣는 중')live.innerHTML='<i></i>듣는 중'; }
   
  var rec=MIC.recent(0.45).filter(function(x){return x.voiced;});
  if(rec.length<3||srPianoOnly(rec,midi,srDrop(el-0.2))){if(!SR.quietT)SR.quietT=now;var qd=(now-SR.quietT)/1000;
    if(qd>=0.4&&SR.qShown!=='none'){SR.qShown='none';SR.qCand=null;$('toneCard').className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');
      $('toneStatus').textContent='피아노 음을 듣고 같은 음을 내요';$('toneFix').textContent='';}
    if(qd>=2&&SR.qShown==='none'){var L=MIC.level({after:0,win:2});
      if(L.state==='silent'||L.state==='stalled'){$('toneStatus').textContent=L.text;$('toneFix').textContent=L.state==='silent'?'':L.sub; }
      else{$('toneStatus').textContent=L.state==='noise'?'목소리가 안 들려요':'소리가 안 들려요';$('toneFix').textContent='더 크게, 입 가까이에서 불러요.';}}
    if(el>maxT){SR.res.push(srLongEnd(pat.sol[idx],midi));srNext(now);}return;}
  SR.quietT=0;
  var f0=srCenter(rec) ,k=Math.round(Math.log2(f0/tf)),T=tf*Math.pow(2,k),c=1200*Math.log2(f0/T); 
  soundGauge.set(f0,T,absName(midi+12*k));SR.cents.push(c);
  $('soundTarget').textContent='목표 '+pat.sol[idx]+' '+T.toFixed(1)+' Hz';
  var p=$('soundHzPath');if(p){p.setAttribute('d',tracePath(MIC.recent(3),T));p.classList.add('on');}
  txtSet('soundHzNote',Math.abs(c)<=srTol().good?'목표에 가깝게 유지 중이에요':'목표보다 '+(Math.abs(c)<=50?'조금 ':'많이 ')+(c<0?'낮아요':'높아요')); 
  var _tl=srTol(),ok=Math.abs(c)<=_tl.good,big=Math.abs(c)>_tl.big; 
  if(ok)SR.hold+=dt;else{SR.hold=Math.max(0,SR.hold-dt*0.5);SR.offT+=dt;if(SR.offT>0.6)SR.fixed=true;}
   
  var qk=ok?'good':(big?'bad':'warn')+(c<0?'L':'H');
  if(qk===SR.qShown)SR.qCand=null;else if(SR.qCand!==qk){SR.qCand=qk;SR.qCandT=now;}else if(now-SR.qCandT>=400){SR.qShown=qk;SR.qCand=null;
    if(ok){$('toneCard').className='tone-card q-good';document.querySelector('.phone').setAttribute('data-q','good');
      $('toneStatus').textContent=SR.fixed?'좋아졌어요. 이제 맞아요.':'음이 맞아요';$('toneFix').textContent=soundPattern==='long'?'그대로 길게 이어요.':'좋아요. 다음 음으로 가요.';}
    else{$('toneCard').className='tone-card '+(big?'q-bad':'q-warn');document.querySelector('.phone').setAttribute('data-q',big?'bad':'warn');
      $('toneStatus').textContent=c<0?(big?'많이 낮아요':'조금 낮아요'):(big?'많이 높아요':'조금 높아요');
      $('toneFix').textContent=c<0?'피아노를 다시 듣고, 작게 맞춰 봐요.':'힘을 빼고, 숨을 천천히 내보내요.';}}
  var jw=Math.min(2.4,el-srLis()-0.1); 
  if(jw>=1&&now/1000-SR.lastJ>1&&SR.busy!==SR.sid){SR.lastJ=now/1000;var i0=idx,sd=SR.sid,qs=SR.qShown;SR.busy=sd;judgeRecent(jw,midi+12*k).then(function(J){if(SR.busy===sd)SR.busy=false;if(!soundPlaying||SR.sid!==sd||SR.idx!==i0||SR.qShown!==qs)return; 
    if(J.s&&jw>=1.5)$('soundVib1').textContent=J.s.vibRate!=null&&J.s.vibExt>=20?'비브라토 1초에 '+J.s.vibRate.toFixed(1)+'번':'비브라토 거의 없음';
    if(J.noisy){if(ok)$('toneFix').textContent='주변 소리가 커요';} 
    else if(J.kind==='throat'&&ok){$('toneCard').className='tone-card q-warn';$('toneStatus').textContent='음은 맞는데 목이 조여요';$('toneFix').textContent='어깨를 내리고, 하품하듯 목 안을 열어요.';}
    else if(J.kind==='breath'&&ok)$('toneFix').textContent='음은 맞아요. 숨 소리가 섞이니 성대를 살짝 더 붙여요("응" 하듯).';},function(){if(SR.busy===sd)SR.busy=false;});}
  if(SR.hold>=need){SR.res.push({n:pat.sol[idx],c:Math.round(median(SR.cents.slice(-30)))});buzz();srNext(now);}
  else if(el>maxT){SR.res.push(srLongEnd(pat.sol[idx],midi));srNext(now);}};
window.finishSound=function(){srSay(false);var real=SR.real;SR.real=false;SR.intro=false;clearTimeout(SR.introT);soundWatch(false);MIC.stop();wake(false);srRun(false);_dFinishSound.apply(this,arguments);if(!real)return;
  if(SR.tempo){ 
    srPaint(SR.rres); var Sm=srSummary(SR.res),allOk=Sm.n&&Sm.ok===Sm.n;
    $('toneCard').className='tone-card '+(allOk?'q-good':'q-warn');document.querySelector('.phone').setAttribute('data-q',allOk?'good':'warn');
    $('toneStatus').textContent=Sm.line;$('toneFix').textContent=Sm.tip;
    $('soundSay').textContent=soundPattern==='range'?'음역대 끝까지 이어 불렀어요. 색은 마지막 높이예요. 초록 맞음 · 노랑 조금 · 빨강 많이 · 회색 소리 없음.':'초록 맞음 · 노랑 조금 어긋남 · 빨강 많이 어긋남 · 회색 소리 없음';
    $('soundVib1').textContent='비브라토 —';$('soundHzNote').textContent='끝났어요';var lv=$('soundHzLive');if(lv){lv.classList.remove('on');lv.innerHTML='<i></i>대기 중';}
    var got2=SR.res.filter(function(r){return r.q==='good';});
    logPractice('sound',{ok:got2.length,n:SR.res.length,pat:soundPattern,res:SR.res.map(function(r){return r.c==null?null:r.c;})});
    srAfterShow(true);if(ctaBtn){ctaBtn.textContent='다시 부르기';ctaBtn.classList.remove('weak');}return;}
   
  var L0=SR.res[SR.res.length-1],lm=startMidi();
  if(L0){var lq=L0.c==null?'none':(!L0.miss?'good':(Math.abs(L0.c)>50?'bad':'warn'));srPaintKeys([{midi:lm,q:lq,c:L0.c}]);markPiano(null);
    $('toneStatus').textContent=lq==='good'?'좋아요. '+absName(lm)+' 음을 고르게 이었어요':lq==='none'?'소리가 안 들렸어요':absName(lm)+' 음이 '+(Math.abs(L0.c)<=15?'흔들렸어요':(lq==='bad'?'많이 ':'조금 ')+(L0.c>0?'높았어요':'낮았어요'));}
  if(ctaBtn){ctaBtn.textContent='다시 부르기';ctaBtn.classList.remove('weak');}
  var got=SR.res.filter(function(r){return r.c!=null&&!r.miss;}),off=SR.res.filter(function(r){return r.c!=null&&(r.miss||Math.abs(r.c)>15);}),none=SR.res.filter(function(r){return r.c==null;});
   
  if(!SR.res.length||(!got.length&&!off.length)){$('toneCard').className='tone-card q-warn';document.querySelector('.phone').setAttribute('data-q','warn');
    $('toneStatus').textContent='소리가 안 들렸어요';$('toneFix').textContent='마이크가 켜져 있는지 보고, 입 가까이에서 다시 불러요.';
    try{soundGauge.reset();if(typeof hzReset==='function')hzReset('sound');}catch(e){}
    $('soundSay').textContent='소리가 안 들려서 판정하지 못했어요.';$('soundVib1').textContent='비브라토 —';$('soundHzNote').textContent='끝났어요';
    logPractice('sound',{ok:0,n:SR.res.length,pat:soundPattern,none:none.length});return;}
  $('toneCard').className='tone-card '+(off.length||none.length?'q-warn':'q-good');document.querySelector('.phone').setAttribute('data-q',off.length||none.length?'warn':'good');
  $('toneFix').textContent=off.length?'더 연습할 음: '+off.slice(0,6).map(function(r){return r.n+'('+(r.miss&&Math.abs(r.c)<=15?'흔들려요':(Math.abs(r.c)>50?'많이 ':'조금 ')+(r.c>0?'높아요':'낮아요'))+')';}).join(', '):(none.length?'소리가 안 들린 음이 있어요: '+none.slice(0,6).map(function(r){return r.n;}).join(', '):(soundPattern==='long'?'4초 넘게 고르게 냈어요. 다른 건반도 눌러 해 봐요.':'모든 음을 거의 맞게 불렀어요.')); 
  $('soundSay').textContent=SR.res.length+'음 중 '+got.length+'음을 맞췄어요.';$('soundVib1').textContent='비브라토 —';
  $('soundHzNote').textContent='끝났어요';logPractice('sound',{ok:got.length,n:SR.res.length,pat:soundPattern});};
window.stopSound=function(){srSay(false);srExStop(); if(SR.noMic){SR.noMic=false;srBandOn();}SR.real=false;SR.intro=false;clearTimeout(SR.introT);soundWatch(false);MIC.stop();wake(false);srRun(false);srPrevStop();if(window.BCSound)BCSound.stop();return _dStopSound.apply(this,arguments);};


var SRX={chain:!!LS.get('bc3_sound_chain',false)};
function srRun(on){var v=$('view-sound');if(v)v.classList.toggle('sr-run',!!on);}
 
function srLight(){try{return !!(window.BCDay&&BCDay.light&&BCDay.light());}catch(e){return false;}}
function srChainOn(){return !!SRX.chain&&!srLight();}
 
function srTop(){var m=maxStartMidi(),s=soundPlaying&&SRX.from!=null?SRX.from:soundStartMidi;return s>m?Math.min(pickTop(),s+4):m;}
function srChainReset(){SRX.from=soundStartMidi;SRX.dir=1;SRX.downLeft=0;SRX.thr=0;SRX.thrP=0;SRX.buf=[];SRX.rn=0;SRX.end='';SR.thrIdx=-1;}
function srChainSync(){var b=$('soundChain');if(!b)return;var on=srChainOn();b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('on',on);b.style.display=srLight()?'none':'';}
function srFromRange(){if(typeof soundPattern!=='undefined'&&soundPattern==='range'){soundPattern='scale';SRX.chain=true;srChainSync();}}
function srIdle(){if(typeof soundPlaying==='undefined'||soundPlaying)return;var top=srTop();
  srChainSync();var ch=srChainOn();
  $('toneStatus').textContent=soundPattern==='long'?'건반을 누르고, 같은 음을 길게 불러요':(ch?'한 번 끝날 때마다 반음씩 올라가요':'');
  $('toneFix').textContent=soundPattern!=='long'&&ch?absName(top)+' 판까지 갔다가 내려오며 마쳐요. 힘들면 거기서 멈춰요.':'';}
function srScrollPiano(){var w=$('pianoWrap');if(!w||typeof pianoKeysByMidi==='undefined')return;var a=pianoKeysByMidi[startMidi()],ms=patternMidis(),b=pianoKeysByMidi[Math.max.apply(null,ms)]||a;if(!a||w.scrollWidth<=w.clientWidth+2)return;
  var x0=a.offsetLeft,x1=b.offsetLeft+b.offsetWidth,want=Math.max(0,Math.round((x0+x1)/2-w.clientWidth/2));if(x0>=w.scrollLeft&&x1<=w.scrollLeft+w.clientWidth)want=w.scrollLeft;
   var nW=$('pianoKeys').querySelectorAll('.pkey:not(.black)').length||1,kw=w.scrollWidth/nW;want=Math.min(w.scrollWidth-w.clientWidth,Math.round(want/kw)*kw);if(Math.abs(want-w.scrollLeft)<1)return;
  try{w.scrollTo({left:want,behavior:(typeof REDUCED!=='undefined'&&REDUCED)?'auto':'smooth'});}catch(e){w.scrollLeft=want;}}
(function(){var b=$('soundChain');if(!b)return;srChainSync();
  b.addEventListener('click',function(){buzz();if(soundPlaying)return;SRX.chain=!SRX.chain;LS.set('bc3_sound_chain',SRX.chain);srChainSync();srClearKeys();srIdle();});})();
srFromRange();SOUND_PATTERNS.long.name='한 음 길게';SOUND_PATTERNS.long.done='한 음 길게, 끝까지 냈어요';SOUND_PATTERNS.scale.name='도레미파솔';SOUND_PATTERNS.arp.name='도미솔';
var _srRender=window.renderSoundSetup;window.renderSoundSetup=function(){srFromRange();var r=_srRender.apply(this,arguments);try{srIdle();var k=startMidi()+':'+soundPattern;if(SRX.lastK!==k){SRX.lastK=k;if(!(window._bcKeyTapT&&Date.now()-window._bcKeyTapT<900))requestAnimationFrame(srScrollPiano); }}catch(e){console.warn(e);}return r;};
var _srShow=window.show;window.show=function(name){var r=_srShow.apply(this,arguments);if(name==='sound'){try{srPiano();srFromRange();if(!soundPlaying){window.renderSoundSetup();}SRX.lastK='';requestAnimationFrame(srScrollPiano);}catch(e){console.warn(e);}}return r;};
window.srRetarget=function(){srSol();SR.hold=0;SR.cents=[];SR.offT=0;SR.fixed=false;SR.qShown='none';SR.qCand=null;$('toneCard').className='tone-card q-none';document.querySelector('.phone').setAttribute('data-q','');};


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
  if(!parts['메조소프라노']&&(parts['알토']||parts['소프라노']))parts['메조소프라노']=parts['알토']||parts['소프라노']; 
  var end=0;tracks.forEach(function(t){t.notes.forEach(function(n){end=Math.max(end,n.b+n.d);});});
  return{title:title,bpm:bpm||80,beats:beats,tracks:tracks,parts:parts,dyns:dyns,end:end,hasPiano:tracks.some(function(t){return t.piano;})};}

 
 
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
  var tot=Math.round(sc.end*60/sc.bpm); 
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
 
(function(){var b=$('scoreBtn'),nb=b.cloneNode(true);b.parentNode.replaceChild(nb,b);nb.addEventListener('click',function(){buzz();pickScore();});})();
document.querySelectorAll('.part-btn').forEach(function(b){b.addEventListener('click',function(){LS.set('bc3_part',b.getAttribute('data-part'));});});

var _startSongDemo=window.startSong,_stopSong=window.stopSong;
window.startSong=function(){if(!SONG.score){pickScore();return;}window.stopSong();resetSongFeedback();
  var sc=SONG.score,mine=sc.parts[partVal]||sc.tracks[0],voice=PART_V[partVal]||'tenor',spb=60/sc.bpm,secs=sectionsOf(sc,partVal);
  SONG.on=true;SONG.oct8={'테너':1,'바리톤':1,'베이스':1}[partVal]?(mine.avg>=57?-12:0):(mine.avg<57&&oneVoice(sc)?12:0); var tok=SONG.tok=(SONG.tok||0)+1;SONG.secs=secs;SONG.mine=mine;SONG.idx=-1;SONG.hits=secs.map(function(){return{n:0,ok:0,press:0};});SONG.tot=sc.end*spb;
  ctaBtn.textContent='반주 멈추기';ctaBtn.classList.add('weak');$('songSay').textContent=partVal+' 파트를 따라 불러요. 팁을 보면서요.';
  var c=ensureCtx(),go=function(){if(!SONG.on||tok!==SONG.tok)return; clearInterval(SONG.iv);var t0=c.currentTime+0.4;SONG.t0=t0;SONG.ctxT0=t0;
     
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
     
    if(SONG.mic&&MIC.on){var n=SONG.mine.notes.find(function(x){return beat>=x.b+0.15&&beat<x.b+x.d-0.05;});var f=MIC.frames[MIC.frames.length-1];
      if(n&&f&&f.voiced&&(!SONG.lastF||SONG.lastF!==f)){SONG.lastF=f;
        

        var d=69+12*Math.log2(f.f0/440)-(n.m+(SONG.oct8||0)),H=SONG.hits[i];H.n++;if(Math.abs(d)<=0.5)H.ok++;
        if(Math.abs(d)>3)H.far=(H.far||0)+1;else{H.near=(H.near||0)+1;H.dev=(H.dev||0)+d;}}}}
  SONG.raf=requestAnimationFrame(songFrame);}
function songEnd(){var sc=SONG.score;SONG.on=false;clearInterval(SONG.iv);cancelAnimationFrame(SONG.raf);var mic=SONG.mic;MIC.stop();
  $('songBar').style.transform='scaleX(1)';$('songTime').textContent=Math.round(SONG.tot)+'초 / '+Math.round(SONG.tot)+'초';ctaBtn.textContent='반주 시작하기';ctaBtn.classList.remove('weak');buzz();
  var box=$('songFeedback');box.classList.add('done');$('songFbState').textContent='방금 끝난 곡';var ov=$('songOverall');ov.classList.remove('empty');
  var H=SONG.hits,tot=H.reduce(function(a,h){return a+h.n;},0),ok=H.reduce(function(a,h){return a+h.ok;},0);
  var chips=[],good='',fix='';
  if(mic&&tot>=20){var pct=Math.round(ok/tot*100);ov.textContent=partVal+' 파트 음을 '+pct+'% 맞게 불렀어요(거의 맞은 음).'; 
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

 
var _stopAll=window.stopAll;window.stopAll=function(){_stopAll.apply(this,arguments);if(window.BCSound)BCSound.stop();MIC.stop();};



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
function fillTheory(i){ if(!fillTheory.on)return;var T=TH_TEXT[i];if(!T)return;document.querySelectorAll('.th-step').forEach(function(st,k){var box=st.querySelector('.slot-note')||st.querySelector('.th-fill');if(!box)return;
  var div=document.createElement('div');div.className='th-fill';div.innerHTML='<p class="body-txt" style="margin:0 0 10px">'+T[k][1]+'</p><p class="sub" style="margin:0;font-size:calc(13px + var(--ts-d,0px))">근거: '+T[k][2]+'</p>';
  box.parentNode.replaceChild(div,box);});}
document.querySelectorAll('.th-card').forEach(function(c){c.addEventListener('click',function(){fillTheory(+c.getAttribute('data-th'));});});



 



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
   
  try{if(window.BCToday&&BCToday.nextLine)lines[1].textContent=BCToday.nextLine();}catch(e){}}
renderMe();
 
var _showMe=window.show;window.show=function(v){var r=_showMe.apply(this,arguments);if(v==='me'){try{renderMe();}catch(e){}if(window.BCStreak)BCStreak.update();}return r;};
window.BCWire={log:logPractice,renderMe:renderMe,logs:logGet,saveLogs:logSave};
 
['lvB','lvB2','lvB3'].forEach(function(id){$(id).addEventListener('click',function(){LS.set('bc3_level','beginner');});});
['lvE','lvE2','lvE3'].forEach(function(id){$(id).addEventListener('click',function(){LS.set('bc3_level','expert');});});
if(LS.get('bc3_level','beginner')==='expert')setLevel('expert');
 
$('setVibrate').checked=LS.get('bc3_vib',true);vibrateOn=$('setVibrate').checked;$('setVibrate').addEventListener('change',function(){LS.set('bc3_vib',this.checked);});
 
$('setAwake').checked=LS.get('bc3_awake',true);$('setAwake').addEventListener('change',function(){LS.set('bc3_awake',this.checked);if(!this.checked)wake(false);});
 
document.querySelectorAll('#volSeg [data-vol]').forEach(function(b){if(b.getAttribute('data-vol')===LS.get('bc3_vol','보통')){document.querySelectorAll('#volSeg [data-vol]').forEach(function(x){x.classList.remove('sel');});b.classList.add('sel');}
  b.addEventListener('click',function(){var v=b.getAttribute('data-vol');LS.set('bc3_vol',v);if(S.vol)S.vol.gain.setTargetAtTime(VOLS[v],S.ctx.currentTime,0.05);if(window.BCSound)BCSound.piano.note(67,{dur:0.5,vel:0.5});});});
 
(function(){var v=LS.get('bc3_ts',0);if(v&&typeof tsRender==='function'){window.tsVal=v;try{tsVal=v;}catch(e){}tsRender();}
  ['tsDown','tsUp'].forEach(function(id){$(id).addEventListener('click',function(){setTimeout(function(){try{LS.set('bc3_ts',tsVal);}catch(e){}},0);});});})();
 
(function(){var on=LS.get('bc3_remind',false);$('setRemind').checked=on;$('remindTimeRow').classList.toggle('off',!on);
  $('setRemind').addEventListener('change',function(){var c=this.checked;LS.set('bc3_remind',c);if(c&&window.Notification&&Notification.permission==='default')Notification.requestPermission();});
  var rv=LS.get('bc3_remindT',null);if(rv)$('rtVal').textContent=rv;
  ['rtPrev','rtNext'].forEach(function(id){$(id).addEventListener('click',function(){setTimeout(function(){LS.set('bc3_remindT',$('rtVal').textContent);},0);});});
  setInterval(function(){if(!LS.get('bc3_remind',false))return;var t=$('rtVal').textContent,m=t.match(/(오전|오후)\s*(\d+):(\d+)/);if(!m)return;var h=+m[2]%12+(m[1]==='오후'?12:0),now=new Date();
    var key='bc3_reminded_'+now.toDateString();if(now.getHours()===h&&now.getMinutes()===+m[3]&&!LS.get(key,false)){

      if(window.Notification&&Notification.permission==='granted'){ 
        var nb={body:'연습할 시간이에요. '+((window.BCToday&&BCToday.next)?BCToday.next().t+'부터 시작해요.':'오늘 세션부터 시작해요.'),tag:'bc3-remind'},
          plain=function(){try{new Notification('Cantate',nb);LS.set(key,true);}catch(e){}};
        if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(function(r){if(r&&r.active&&r.showNotification)return r.showNotification('Cantate',nb).then(function(){LS.set(key,true);});plain();}).catch(plain);else plain();} }},30000);})();
 
 window.BCResetAll=function(){var ks=[];try{ks=Object.keys(localStorage);}catch(e){} ks.filter(function(k){return k==='bc3_log'||k==='bc3_neck'||k==='bc3_warm'||k==='bc3_warmlog'||k==='bc3_br_fb'||k.indexOf('bc3_checks_')===0|| k.indexOf('bc3_habits')===0||k.indexOf('bc3_reminded_')===0||k==='bc_ear2';}).forEach(function(k){localStorage.removeItem(k);});if(window.BCGuard&&BCGuard.wipe){try{BCGuard.wipe();}catch(e){}}renderMe();try{if(window.BCStreak&&BCStreak.update)BCStreak.update();}catch(e){}}; 
 
(function(){var rows=document.querySelectorAll('#view-me .set-row');rows.forEach(function(r){var st=r.querySelector('.st');if(st&&st.textContent==='앱 정보'){var sd=r.querySelector('.sd');sd.textContent='Cantate · 눌러서 자세히 봐요'; 
  r.setAttribute('role','button');r.tabIndex=0;r.style.cursor='pointer';var openInfo=function(){if(typeof openSheet==='function')openSheet('앱 정보','Cantate · 버전 1.0.0\n피아노 소리: Salamander Grand Piano (Alexander Holm, CC-BY 3.0)\nhttps://creativecommons.org/licenses/by/3.0/\n내 악보 파일: MusicXML(.musicxml · .xml)\n소리 판정은 참고용이에요.','','닫기',function(){});};
  r.addEventListener('click',openInfo);r.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();openInfo();}});}});})();

 
var _buzz=window.buzz;window.buzz=function(){var ua=navigator.userActivation;if(ua&&!ua.hasBeenActive)return;return _buzz.apply(this,arguments);};

 
 
if($('scoreDesc'))$('scoreDesc').textContent='들어 있는 곡이나 내 악보 파일을 넣으면 반주가 준비돼요'; 
try{figInit();}catch(e){console.warn('해부도 준비 실패',e);}
window.BCV3={MIC:MIC,judgeRecent:judgeRecent,parseXML:parseXML,sectionsOf:sectionsOf,loadScoreText:loadScoreText,SONG:SONG,SR:SR,V3:V3,TH_TEXT:TH_TEXT};
})();
