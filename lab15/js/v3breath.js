/* v3breath — 숨쉬기 레슨(#view-lesson)·호흡 자세(#view-neck)의 소리와 해부도 과장 (2026-12-11)
   사용자: "숨 쉴 때 몸을 그대로 움직인 것 같아 변화가 안 느껴진다. 중요한 부분을 과장해서 '아 이렇게 해야 되는구나'를 알 수 있게.
            숨 쉴 때 나는 알맞은 소리를 다 입혀 넣어줘."
   1) 소리: 들숨 = 코로 들이쉬는 숨소리(점점 커짐), 멈춤 = 조용 + 마지막 3·2·1 똑딱, 날숨 = 높은 "스—" 고른 치찰음,
      3·2·1 카운트 삑, 녹음 안내 목소리(audio/guide/br_*.mp3, Qwen3-TTS Sohee — 옛 앱 js/xray.js TR_CLIP 대응표 그대로).
      숨소리 켬/끔 저장: bc3_brsnd. 단계 바뀔 때 신호는 v3wire.js cue(피아노 한 음)가 이미 냄.
   2) 해부도: BCFig.XRay.prototype.update를 감싸 레슨 그림에만 과장 매개변수(횡격막 1.45배·갈비뼈 2.6배·배 2.2배·어깨 0)를 넣고,
      그 위에 덧그림 층(쉴 때 윤곽 점선·청록 강조·공기 흐름 화살표·짧은 이름표)을 얹음.
   3) 호흡 자세 카드(BCCards): 들숨 단계에 숨소리 추가, 일시정지·속도 바꿈에 소리도 맞춤.
   4) 화면을 떠나면·창이 가려지면 소리 멈춤. */
(function(){
var $=function(id){return document.getElementById(id);};
var LS={get:function(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
var NS='http://www.w3.org/2000/svg',TEAL='#09131F';
var S=window.S||{};
function sndOn(){return LS.get('bc3_brsnd',true)!==false;}
function ctx(){var c=window.ensureCtx?ensureCtx():(window.S&&S.ctx);return c||null;}
function dest(c){return (window.S&&S.master)||c.destination;}

/* =========================================================
   1. 소리 재료
   ========================================================= */
var BR={nodes:[],timers:[],say:null,raw:{},buf:{},key:'',lastN:0,mode:'',p:0,cur:null,cardNodes:[]};
var NOISE=null;
function noise(c){if(NOISE&&NOISE.sampleRate===c.sampleRate)return NOISE;var n=c.createBuffer(1,c.sampleRate*2,c.sampleRate),d=n.getChannelData(0);
  for(var i=0;i<d.length;i++)d[i]=Math.random()*2-1;NOISE=n;return n;}
/* kind 'in' 코로 들이쉬는 숨(낮은 대역 + 콧구멍 바람 결, 점점 커짐) / 'hiss' 날숨 "스—"(4kHz 위 치찰음, 고른 세기) */
function breath(kind,sec,list,c){c=c||ctx();if(!c||!(sec>0.2))return null;
  var s=c.createBufferSource(),g=c.createGain(),t=c.currentTime+0.03;s.buffer=noise(c);s.loop=true;
  if(kind==='in'){var lp=c.createBiquadFilter(),bp=c.createBiquadFilter(),bp2=c.createBiquadFilter(),g2=c.createGain();
    lp.type='lowpass';lp.frequency.value=1700;bp.type='bandpass';bp.Q.value=0.7;bp.frequency.setValueAtTime(450,t);bp.frequency.linearRampToValueAtTime(950,t+sec);
    bp2.type='bandpass';bp2.frequency.value=2500;bp2.Q.value=1.1;g2.gain.value=0.3;
    s.connect(lp);lp.connect(bp);bp.connect(g);s.connect(bp2);bp2.connect(g2);g2.connect(g);
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.05,t+0.35);g.gain.linearRampToValueAtTime(0.36,t+Math.max(0.5,sec-0.35));g.gain.linearRampToValueAtTime(0.0001,t+sec);}
  else{var hp=c.createBiquadFilter(),bh=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=4200;bh.type='bandpass';bh.frequency.value=6500;bh.Q.value=0.9;
    s.connect(hp);hp.connect(bh);bh.connect(g);var lv=0.16;
    g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(lv,t+0.15);g.gain.setValueAtTime(lv,t+Math.max(0.2,sec-0.3));g.gain.linearRampToValueAtTime(0.0001,t+sec);}
  g.connect(dest(c));s.start(t);s.stop(t+sec+0.05);list=list||BR.nodes;list.push(s);
  s.onended=function(){var i=list.indexOf(s);if(i>=0)list.splice(i,1);};return s;}
/* 삑: hi = 시작 신호(높음), 보통 = 카운트, soft = 멈춤 마지막 똑딱 */
function beep(kind){var c=ctx();if(!c)return;var o=c.createOscillator(),g=c.createGain(),t=c.currentTime+0.02,f=kind==='hi'?1320:kind==='soft'?660:880,v=kind==='soft'?0.1:kind==='hi'?0.18:0.14;
  o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+0.01);g.gain.exponentialRampToValueAtTime(0.001,t+0.18);
  o.connect(g);g.connect(dest(c));o.start(t);o.stop(t+0.2);BR.nodes.push(o);fbBusy(350);o.onended=function(){var i=BR.nodes.indexOf(o);if(i>=0)BR.nodes.splice(i,1);};}
function later(fn,ms){BR.timers.push(setTimeout(fn,ms));}
function stopNoise(){BR.nodes.slice().forEach(function(n){try{n.stop();}catch(e){}});BR.nodes=[];}
function hush(){try{if(BR.say)BR.say.stop();}catch(e){}BR.say=null;if(BR.tts){BR.tts=null;try{speechSynthesis.cancel();}catch(e){}}try{if(window.BCTTS)BCTTS.stop();}catch(e){}}
function stopSounds(){BR.timers.forEach(clearTimeout);BR.timers=[];stopNoise();hush();}

/* 녹음 안내 목소리: 옛 앱 TR_CLIP과 같은 문장 → 이 레슨에 맞는 4개만 씀(br_r1~3은 "n초, 화면을 눌러요"라 이 흐름과 안 맞음) */
var CLIP={count:'br_count'/* 셋 세고 들이쉬어요 */,'in':'br_in'/* 코로 들이쉬세요 */,hold:'br_hold'/* 멈추고, 삑 하면 내쉬어요. */,end:'br_end'/* 끝났어요. 수고했어요. */};
function prefetch(){for(var k in CLIP){(function(n){if(BR.raw[n])return;var p=BR.raw[n]=fetch('audio/guide/'+n+'.mp3').then(function(r){return r.ok?r.arrayBuffer():null;}).catch(function(){return null;});p.then(function(a){if(!a&&BR.raw[n]===p)delete BR.raw[n];});/* bc-70: 못 받은 것은 기억하지 않음 */})(CLIP[k]);}}
function decodeAll(){var c=ctx();if(!c)return;prefetch();for(var k in CLIP){(function(n){if(BR.buf[n]&&BR.buf[n]!=='fail')return;BR.buf[n]='loading';
  BR.raw[n].then(function(a){if(!a){BR.buf[n]='fail';return;}return c.decodeAudioData(a.slice(0)).then(function(b){BR.buf[n]=b;});}).catch(function(){BR.buf[n]='fail';});})(CLIP[k]);}}
/* 13차(12-12) 사용자: "테너 선생님도 목소리가 여자. 남자/여자 파트에 맞게 구분해 줘."
   녹음(Sohee)은 여자 목소리뿐이고 남자 녹음은 없음 → 남자 파트(테너·바리톤·베이스)일 때만 같은 문장을
   기기 한국어 음성 합성으로 읽음. 이름으로 남자 목소리를 찾고, 없으면 아무 한국어 목소리를 pitch 낮춰 대신.
   여자 파트·'모르겠어요'(partVal 기본 = 알토 → 여자 선생님 그림)는 녹음 그대로. */
var SAYTXT={count:'셋 세고 들이쉬어요.','in':'코로 들이쉬세요.',hold:'멈추고, 삑 하면 내쉬어요.',end:'끝났어요. 수고했어요.'};
var MALE_PART={'테너':1,'바리톤':1,'베이스':1};
var MALE_RE=/injoon|hyunsu|minsu|jinho|gookmin|bongjin|seonghun|\bmale\b|인준|현수|민수|남성|남자|ko-kr-x-ko[bcd]/i,FEMALE_RE=/female|heami|sunhi|yuna|sora|seoyeon|jimin|yujin|해미|선히|유나|소라|서연|여성|여자|ko-kr-x-ism|ko-kr-x-koa/i;
function curPart(){try{if(typeof partVal!=='undefined'&&partVal)return partVal;}catch(e){}return LS.get('bc3_part','');}
function maleTeacher(){return !!MALE_PART[curPart()];}
function koVoices(){try{return window.speechSynthesis?speechSynthesis.getVoices().filter(function(v){return /^ko/i.test(v.lang||'');}):[];}catch(e){return [];}}
/* 남자 목소리 고르기: 이름에 남자 표시 → (온라인/Natural 먼저). 없으면 여자 표시 없는 것 → 그래도 없으면 첫 한국어 목소리 + pitch 낮춤 */
function pickMale(){var vs=koVoices(),m=vs.filter(function(v){return MALE_RE.test(v.name+' '+v.voiceURI);});
  if(m.length){m.sort(function(a,b){return (/natural|online/i.test(b.name)?1:0)-(/natural|online/i.test(a.name)?1:0);});return {v:m[0],male:true};}
  var u=vs.filter(function(v){return !FEMALE_RE.test(v.name+' '+v.voiceURI);});
  return {v:u[0]||vs[0]||null,male:false};}
function sayTts(key){var t=SAYTXT[key];if(!t||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return false;hush();
  try{var p=pickMale(),u=new SpeechSynthesisUtterance(t);u.lang='ko-KR';if(p.v)u.voice=p.v;u.rate=1.0;u.pitch=p.male?1.0:0.55;
    BR.ttsName=(p.v?p.v.name:'(기본 한국어)')+(p.male?'':' · pitch 0.55');BR.tts=u;speechSynthesis.cancel();speechSynthesis.speak(u);
    u.onend=u.onerror=function(){if(BR.tts===u)BR.tts=null;};return true;}catch(e){return false;}}
try{if(window.speechSynthesis)speechSynthesis.getVoices();}catch(e){}/* 목소리 목록을 미리 깨움(크롬은 처음 부를 때 빈 목록) */
window.BCBreathVoice={male:maleTeacher,pick:pickMale,last:function(){return BR.ttsName||'';},text:SAYTXT};
function say(key){fbBusy(400);
  /* 12-13: 미리 만든 남/여 목소리 파일(js/v13tts.js) 먼저 — 남자 파트면 남자, 여자 파트면 여자 */
  if(window.BCTTS&&SAYTXT[key]&&BCTTS.has(SAYTXT[key])){hush();var r=BCTTS.say(SAYTXT[key],{sex:maleTeacher()?'m':'f'});BR.ttsName=r&&r.file||'';return true;}
  if(window.BC_TTS_DEVICE&&maleTeacher()&&sayTts(key))return true;/* 2차 리뷰 C17: 기기 목소리로 대신 읽지 않음 */
  var c=ctx(),b=BR.buf[CLIP[key]];if(!c||!b||typeof b==='string')return false;hush();
  var s=c.createBufferSource(),g=c.createGain();g.gain.value=1;s.buffer=b;s.connect(g);g.connect(dest(c));s.start();BR.say=s;s.onended=function(){if(BR.say===s)BR.say=null;};return true;}

/* =========================================================
   2. 레슨 흐름에 소리 입히기 (디자인 함수 감싸기)
   ========================================================= */
function lessonOn(){return typeof running!=='undefined'&&running;}
function phaseNow(){if(typeof PHASES==='undefined'||typeof startTs==='undefined')return null;var per=0,i;for(i=0;i<PHASES.length;i++)per+=PHASES[i].sec;
  var el=(Date.now()-startTs)/1000,round=Math.floor(el/per);if(round>=3)return null;var inR=el-round*per,acc=0;
  for(i=0;i<PHASES.length;i++){if(inR<acc+PHASES[i].sec)return{round:round,idx:i,mode:PHASES[i].mode,left:PHASES[i].sec-(inR-acc)};acc+=PHASES[i].sec;}return null;}
/* 12-12 판정: 이어폰 없이 마이크로 재는 중이면(fbQuiet) 앱 숨소리(들숨·"스—")는 내지 않고, 안내 목소리는 첫 판만 —
   앱 소리가 마이크에 섞여 판정을 흐리지 않게. 단계 바뀔 때 v3wire 피아노 신호·삑은 그 순간(0.9초)만 판정에서 뺌 */
function onPhase(ph){stopNoise();BR.lastN=0;fbBusy(900);fbPhase(ph);var q=fbQuiet(),v=!q||ph.round===0;
  if(ph.mode==='in'){if(ph.round===0)beep('hi');if(sndOn()&&!q)breath('in',ph.left);if(v)say('in');}
  else if(ph.mode==='hold'){if(v)say('hold');}
  else if(ph.mode==='out'){beep('hi');if(sndOn()&&!q)breath('hiss',ph.left);}}
function phaseWatch(){if(!lessonOn())return;var ph=phaseNow();if(!ph)return;BR.cur=ph;var key=ph.round+':'+ph.idx;
  if(key!==BR.key){BR.key=key;onPhase(ph);}
  if(ph.mode==='hold'){var n=Math.ceil(ph.left);if(n>=1&&n<=3&&n!==BR.lastN){BR.lastN=n;beep('soft');}}}

/* bc-67: 판정이 '스—' 소리로 하므로 날숨 글도 '스—'를 시킴(말은 v3.html PHASES의 word 자리) */
try{if(typeof PHASES!=='undefined'&&PHASES[2]&&PHASES[2].mode==='out')PHASES[2].word='“스—” 내쉬어요';}catch(e){}
var _tick=window.tick;
if(_tick)window.tick=function(){var r=_tick.apply(this,arguments);try{phaseWatch();}catch(e){}return r;};
var _begin=window.beginRun;
if(_begin)window.beginRun=function(){var was=lessonOn(),r=_begin.apply(this,arguments);
  if(!was&&lessonOn()){stopSounds();BR.key='';decodeAll();
    /* 디자인 카운트(3 → 2 → 1, 0.8초 간격)에 삑. 안내 목소리가 준비돼 있으면 "셋 세고 들이쉬어요"를 먼저 */
    var voiced=say('count');[0,800,1600].forEach(function(ms,i){later(function(){if(lessonOn()&&!(voiced&&i<2))beep();},ms);});
    try{fbStart();}catch(e){console.warn(e);}}
  return r;};
var _stopL=window.stopLesson;
if(_stopL)window.stopLesson=function(){stopSounds();BR.key='';BR.cur=null;try{fbStop(true);}catch(e){}return _stopL.apply(this,arguments);};
var _finish=window.finishRun;
if(_finish)window.finishRun=function(){stopSounds();BR.key='';BR.cur=null;var res=null;try{res=fbFinish();}catch(e){console.warn(e);}
  var r=_finish.apply(this,arguments);decodeAll();say('end');try{if(res)fbAsk(res);}catch(e){console.warn(e);}return r;};
var _show=window.show;
if(_show)window.show=function(v){var cur=typeof current!=='undefined'?current:null;
  if(cur==='lesson'&&v!=='lesson'){if(lessonOn()&&window.stopLesson)window.stopLesson();if(v==='done'){BR.timers.forEach(clearTimeout);BR.timers=[];stopNoise();}else stopSounds();try{fbStop(true);fbClose();}catch(e){}}/* 결과 화면으로 갈 때는 "끝났어요. 수고했어요."가 끝까지 들리게 */
  if(v==='lesson'){if(cur!=='lesson'&&!lessonOn())fbDots();prefetch();try{stageFix();}catch(e){}}
  var r=_show.apply(this,arguments);try{stageSync();}catch(e){}return r;};
document.addEventListener('visibilitychange',function(){if(document.hidden){stopSounds();BR.key=BR.key?'x':'';stopCards();if(window.BCCards&&BCCards.stop)try{BCCards.stop();}catch(e){}try{if(FB.on&&FB.listen&&lessonOn()){fbCut();FB.away=true;}fbStop(false);}catch(e){}}});

/* 숨소리 켬/끔 단추: 레슨 카드 오른쪽 위 작은 단추 */
var css=document.createElement('style');
css.textContent='.br-snd{position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:9999px;border:1px solid #E5E8EB;background:#fff;display:flex;align-items:center;justify-content:center;color:#8B95A1;padding:0;z-index:2;font-family:Pretendard Variable,sans-serif;cursor:pointer}'+
  '.br-snd[aria-pressed="true"]{color:'+TEAL+';border-color:rgba(9,19,31,.45)}.br-snd svg{width:20px;height:20px}.br-snd:active{transform:scale(.95)}'+
  '.xr-host.br-on .labels{opacity:.22;transition:opacity .3s}.xr-host.br-on .l-dia,.xr-host.br-on .ld-dia,.xr-host.br-on .ldd-dia{opacity:0}'+
  '@media (orientation:portrait){#view-lesson .body-card .xr-host{width:min(100%,calc((100dvh - 372px) * 0.63))}}'+
  '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){#view-lesson.on{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:20px;align-content:start}'+
  '#view-lesson .body-card{grid-column:1;grid-row:1/span 3;padding:10px 8px 6px}#view-lesson .prog{grid-column:2;grid-row:1;margin:6px 0 12px}#view-lesson .bella-row{grid-column:2;grid-row:2;align-self:start}#view-lesson .seg-wrap{grid-column:2;grid-row:3;align-self:start}'+
  '#view-lesson .body-card .xr-host{width:min(100%,calc((100dvh - 168px) * 0.63))}#view-lesson .body-card .xr-cap{display:none}#view-lesson .phase{padding-top:0}}'+
  '.xr-light .brx text{fill:#fff}.xr-light .brx text.brx-note{fill:#8B95A1}';
document.head.appendChild(css);
function sndIcon(on){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" fill-opacity=".15"/>'+
  (on?'<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 7a7 7 0 0 1 0 10"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>';}
(function(){var card=$('card');if(!card)return;var b=document.createElement('button');b.type='button';b.className='br-snd';b.id='brSndBtn';
  function paint(){var on=sndOn();b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('aria-label',on?'숨소리 켜짐. 누르면 꺼요':'숨소리 꺼짐. 누르면 켜요');b.title=on?'숨소리 켬':'숨소리 끔';b.innerHTML=sndIcon(on);}
  b.addEventListener('click',function(e){e.stopPropagation();var on=!sndOn();LS.set('bc3_brsnd',on);paint();
    if(!on){stopNoise();}else if(lessonOn()&&BR.cur&&!fbQuiet()){var ph=phaseNow();if(ph&&(ph.mode==='in'||ph.mode==='out')){stopNoise();breath(ph.mode==='in'?'in':'hiss',ph.left);}}});
  paint();card.appendChild(b);})();

/* =========================================================
   3. 해부도 과장 — 레슨 그림(#view-lesson 안 XRay)에만
   ========================================================= */
var DMAX=1.45,RMAX=2.6,BMAX=2.2;/* 평소(1)보다: 횡격막 1.45배(더 내리면 돔이 뒤집혀 보여 멈춤), 갈비뼈 2.6배, 배 2.2배 */
var _draw=window.draw;
if(_draw)window.draw=function(p,mode){BR.mode=mode||'';BR.p=+p||0;try{stagePaint(BR.p,BR.mode);}catch(e){}return _draw.apply(this,arguments);};
function ez(u){return u<=0?0:u>=1?1:u*u*(3-2*u);}
function exag(mode,p,P0){var P={};for(var k in P0)P[k]=P0[k];P.sh=0;P.air=0;P.amp=0;P.wave=0;P.ring=0;P.ten=0;P.th=0;P.leak=0;P.lo=4;P.pw=17;P.fx=null;
  /* 12-12 작은 원(위에서 본 성대): 글 없이 움직임만 — 들이쉴 때 활짝 열리고(6→15), 멈출 때 열린 채, 내쉴 때 "스—"로 조금 좁아짐(15→7, 0.6초) */
  if(mode==='in'){var e=ez(p);P.dd=DMAX*e;P.r=RMAX*e;P.b=BMAX*e;P.gap=6+9*ez(Math.min(1,p*2.5));}
  else if(mode==='hold'){P.dd=DMAX;P.r=RMAX;P.b=BMAX;P.gap=15;}
  else if(mode==='out'){var u=1-p;/* 날숨: 배·횡격막은 천천히 고르게, 갈비뼈는 넓게 버티다 맨 끝에만 돌아옴 */
    P.dd=DMAX*(1-u);P.b=BMAX*(1-u);P.r=u<0.85?RMAX*(1-0.08*u/0.85):RMAX*0.92*(1-ez((u-0.85)/0.15));P.gap=15-8*ez(Math.min(1,u*13));}
  return P;}
function mk(tag,at,par){var e=document.createElementNS(NS,tag);for(var k in at)e.setAttribute(k,at[k]);if(par)par.appendChild(e);return e;}
function tw(s){var w=0;for(var i=0;i<s.length;i++)w+=s.charCodeAt(i)>0x2e80?11.6:s.charAt(i)===' '?3.6:6.6;return w;}
function buildOverlay(x){var svg=x.host.querySelector('svg');if(!svg)return null;var g=mk('g',{'class':'brx','pointer-events':'none',opacity:0},svg),O={g:g,tags:{}};
  var defs=mk('defs',{},g),m=mk('marker',{id:x.id+'brm',viewBox:'0 0 10 10',refX:'5',refY:'5',markerWidth:'4.2',markerHeight:'4.2',orient:'auto'},defs);mk('path',{d:'M0,0 L10,5 L0,10 Z',fill:TEAL},m);
  var ghost={fill:'none',stroke:'#8B95A1','stroke-width':1.4,'stroke-dasharray':'4 4',opacity:.85};
  O.gBody=mk('path',ghost,g);O.gDia=mk('path',ghost,g);O.gStern=mk('path',ghost,g);
  O.dia=mk('path',{fill:'none',stroke:TEAL,'stroke-width':8,'stroke-linecap':'round',filter:'url(#'+x.id+'glow)'},g);
  O.ribs=mk('path',{fill:'none',stroke:TEAL,'stroke-width':3.4,'stroke-linecap':'round',filter:'url(#'+x.id+'glow)'},g);
  O.sh=mk('path',{fill:'none',stroke:TEAL,'stroke-width':2,'stroke-dasharray':'5 4','stroke-linecap':'round'},g);
  O.air=mk('path',{fill:'none',stroke:TEAL,'stroke-width':2.4,'stroke-dasharray':'2 7','stroke-linecap':'round','marker-end':'url(#'+x.id+'brm)'},g);
  O.dots=[];for(var i=0;i<7;i++)O.dots.push(mk('circle',{r:2.7,fill:TEAL},g));
  var ar={fill:'none',stroke:TEAL,'stroke-width':3.2,'stroke-linecap':'round','marker-end':'url(#'+x.id+'brm)'};
  O.arD=mk('path',ar,g);O.arR=mk('path',ar,g);O.arB=mk('path',ar,g);
  ['nose','sh','rib','dia','belly','mouth'].forEach(function(k){var tg=mk('g',{opacity:0},g),r=mk('rect',{rx:6,height:19,fill:TEAL},tg),t=mk('text',{'font-size':11.5,'font-weight':800,'font-family':'Pretendard Variable, Pretendard Variable, sans-serif',fill:'#fff'},tg);O.tags[k]={g:tg,r:r,t:t,s:null};});
  O.note=mk('text',{'class':'brx-note',x:170,y:532,'text-anchor':'middle','font-size':10,'font-family':'Pretendard Variable, Pretendard Variable, sans-serif',fill:'#8B95A1'},g);O.note.textContent='움직임을 실제보다 크게 보여 줘요';
  return O;}
/* 이름표: 청록 받침 + 흰 글씨. an = 'start' | 'middle' | 'end' (x 기준) */
function tag(T,txt,x,y,an,a){if(!txt){T.g.setAttribute('opacity',0);return;}
  if(T.s!==txt){T.s=txt;T.t.textContent=txt;T.w=tw(txt)+14;}
  var w=T.w,x0=an==='end'?x-w:an==='middle'?x-w/2:x;x0=Math.max(2,Math.min(338-w,x0));
  T.r.setAttribute('x',x0);T.r.setAttribute('y',y-13.5);T.r.setAttribute('width',w);T.t.setAttribute('x',x0+7);T.t.setAttribute('y',y);T.g.setAttribute('opacity',a);}
var AIR_IN='M282,92 L244,102 L214,104 L188,113 L182,140 L183,176 L191,204 L188,246 L184,292',
    AIR_OUT='M184,300 L188,248 L191,206 L183,180 L182,148 L190,123 L214,124 L246,125 L300,127';
function drawOverlay(x,O,mode,p,P,t){var on=!!mode;O.g.setAttribute('opacity',on?1:0);x.host.classList.toggle('br-on',on);if(!on)return;
  var E=x.el,R=x._brRest,pu=0.6+0.4*Math.abs(Math.sin(t*3.2)),A=function(e,o){for(var k in o)e.setAttribute(k,o[k]);};
  A(O.gBody,{d:R.body});A(O.gDia,{d:R.dia});A(O.gStern,{d:R.stern});
  /* 횡격막 강조 + 화살표 */
  var Fy=352+P.dd*8,By=372+P.dd*10,top=298+P.dd*52,cy=2*top-(Fy+By)/2,dmid=0.25*Fy+0.5*cy+0.25*By;
  A(O.dia,{d:E.diaph.getAttribute('d'),opacity:(mode==='hold'?0.35:0.55)*pu+0.2});
  if(mode==='in')A(O.arD,{d:'M124,'+(dmid+6)+' L124,'+(dmid+34),opacity:pu});
  else if(mode==='out')A(O.arD,{d:'M124,'+(dmid+36)+' L124,'+(dmid+10),opacity:0.75*pu});
  else A(O.arD,{opacity:0});
  /* 갈비뼈 앞쪽 끝 + 가슴뼈 강조 */
  var rd='';for(var i=2;i<x.ribs.length;i++)rd+=x.ribs[i][2].getAttribute('d')+' ';rd+=E.stern.getAttribute('d');
  A(O.ribs,{d:rd,opacity:0.45+0.45*pu});
  var ex=P.r*7,cf=250+ex*0.6,bf=250+P.b*22;
  if(mode==='in')A(O.arR,{d:'M'+(cf+8)+',292 L'+(cf+28)+',288',opacity:pu});else A(O.arR,{opacity:0});
  if(mode==='in')A(O.arB,{d:'M'+(bf+6)+',404 L'+(bf+26)+',404',opacity:pu});
  else if(mode==='out')A(O.arB,{d:'M'+(bf+28)+',404 L'+(bf+8)+',404',opacity:0.8*pu});
  else A(O.arB,{opacity:0});
  /* 어깨 높이 기준선: 움직이지 않음을 보여 줌 */
  A(O.sh,{d:'M128,224 L238,224',opacity:0.85});
  /* 공기 흐름: 들숨 코 → 폐, 날숨 폐 → 입 */
  var ap=mode==='in'?AIR_IN:mode==='out'?AIR_OUT:'';
  if(O._ap!==ap){O._ap=ap;if(ap){O.air.setAttribute('d',ap);try{O.len=O.air.getTotalLength();}catch(e){O.len=0;}
    /* bc-67: 점마다 매 장 길 위 자리를 재지 않게 240칸 표로 한 번만 잼(칸 사이는 이어서 계산) */
    O.pts=[];for(var q=0;O.len&&q<=240;q++){var g=O.air.getPointAtLength(q/240*O.len);O.pts.push([g.x,g.y]);}}}
  if(ap&&O.len){A(O.air,{opacity:0.8,'stroke-dashoffset':(-t*(mode==='in'?28:18))%9});
    var sp=mode==='in'?0.42:0.22;O.dots.forEach(function(c,k){var s=(t*sp+k/O.dots.length)%1,u=s*240,j=Math.min(239,Math.floor(u)),a=O.pts[j],b=O.pts[j+1];u-=j;A(c,{cx:a[0]+(b[0]-a[0])*u,cy:a[1]+(b[1]-a[1])*u,opacity:Math.sin(Math.PI*s)});});}
  else{A(O.air,{opacity:0});O.dots.forEach(function(c){c.setAttribute('opacity',0);});}
  /* 이름표 */
  var T=O.tags,dy=Math.min(470,dmid+30);
  tag(T.sh,'어깨 그대로',96,216,'middle',1);
  if(mode==='in'){tag(T.nose,'코로 들이쉬기',336,72,'end',1);tag(T.rib,'갈비뼈 넓게',336,262,'end',1);tag(T.dia,'횡격막 ↓',138,dy,'start',1);tag(T.belly,'배가 앞으로',336,452,'end',1);tag(T.mouth,'',0,0);}
  else if(mode==='hold'){/* 더함(디자인 11차 D5): 참기 → 머물기(목은 열린 채) */tag(T.nose,'',0,0);tag(T.rib,'갈비뼈 넓게',336,262,'end',1);tag(T.dia,'잠깐 머물기',138,dy,'start',1);tag(T.belly,'',0,0);tag(T.mouth,'목은 열린 채',336,176,'end',1);}
  else{tag(T.nose,'',0,0);tag(T.mouth,'입으로 "스—"',336,150,'end',1);tag(T.rib,'갈비뼈 넓게 그대로',336,262,'end',1);tag(T.dia,'횡격막 천천히 ↑',138,dy,'start',1);tag(T.belly,'배가 천천히 쏙',336,452,'end',1);}}
if(window.BCFig&&BCFig.XRay){var XP=BCFig.XRay.prototype,_upd=XP.update;
  XP.update=function(P,t){if(this._brL==null)this._brL=(this.host&&this.host.closest&&this.host.closest('#view-lesson'))?1:-1;
    if(this._brL<0)return _upd.call(this,P,t);
    try{if(!this._brO)this._brO=buildOverlay(this);
      if(!this._brRest){_upd.call(this,BCFig.bodyParams(BCFig.GOOD_ST,'rest',1),t);this._brRest={body:this.el.body.getAttribute('d'),dia:this.el.diaph.getAttribute('d'),stern:this.el.stern.getAttribute('d')};}
      var m=BR.mode,Q=m?exag(m,BR.p,P):P;_upd.call(this,Q,t);if(this._brO)drawOverlay(this,this._brO,m,BR.p,Q,t);}
    catch(e){_upd.call(this,P,t);}};
  /* 이미 만들어진 레슨 그림을 한 번 다시 그려 덧그림 층을 붙임 */
  try{if(window.draw)window.draw(0,'');}catch(e){}}

/* =========================================================
   4. 호흡 자세 카드(BCCards) — 빠진 소리 채우기
   기존(v3prep/v3final): 갈비뼈 "스—" 날숨 치찰음 + 들숨 피아노 한 음 / 빨대 사이렌 미끄러짐 / 허밍 "우" 목소리 — 있음.
   빠짐: 갈비뼈·허밍 카드의 들숨 숨소리 → 추가. 그림 일시정지·속도 바꿈 때 소리가 계속/어긋남 → 맞춤.
   ========================================================= */
function stopCards(){BR.cardNodes.slice().forEach(function(n){try{n.stop();}catch(e){}});BR.cardNodes=[];}
if(window.BCCards){var _cs=BCCards._sound,_cst=BCCards.stop;
  BCCards._sound=function(id,ph,dur,v,c){var r=_cs.apply(this,arguments);try{if(ph==='in'&&sndOn())breath('in',dur,BR.cardNodes,c);}catch(e){}return r;};
  BCCards.stop=function(){stopCards();return _cst.apply(this,arguments);};
  var CIDS=['rib','siren','hum'],lastCard=-1;
  var pRun=function(i){return typeof poseState!=='undefined'&&poseState[i]&&poseState[i].running;};
  document.querySelectorAll('.pose-btn').forEach(function(btn){btn.addEventListener('click',function(){var i=+btn.getAttribute('data-pose');
    setTimeout(function(){if(pRun(i))lastCard=i;else if(lastCard===i)lastCard=-1;},0);});});
  function restart(i){if(typeof poseMotion==='undefined')return;if(window.ensureCtx)ensureCtx();poseMotion[i].el=0;BCCards.run(CIDS[i],{speed:poseMotion[i].speed===0.5?0.5:1});}
  document.querySelectorAll('[data-pmplay]').forEach(function(b){b.addEventListener('click',function(){var i=+b.getAttribute('data-pmplay');
    if(lastCard!==i||!pRun(i)||typeof poseMotion==='undefined')return;if(!poseMotion[i].playing)BCCards.stop();else restart(i);});});
  document.querySelectorAll('[data-pmspeed]').forEach(function(b){b.addEventListener('click',function(){var i=+b.getAttribute('data-pmspeed').split(':')[0];
    if(lastCard!==i||!pRun(i)||typeof poseMotion==='undefined'||!poseMotion[i].playing)return;restart(i);});});}

/* =========================================================
   5. 12-12 사용자 피드백 — 숨 쉬기 레슨을 글 없이 색·움직임으로, 그리고 "잘 쉬었는지" 판정
   (1) 그림 설명 글은 모두 숨김(코드·데이터는 그대로): 그림 아래 안내 글(.xr-cap), 작은 원 설명(.xr-inset-cap),
       '그림을 누르면…'(.xr-hint), 손 얹기 글(#phaseHint), 말풍선(.bella-row), 해부도 이름표·덧그림 딱지(.brx rect/text), 진행 글(0 / 3).
       남는 글 = 단계 이름(들이쉬어요/머물러요/내쉬어요) + 큰 숫자(남은 초).
   (2) 속보기/겉보기 단추 없앰 → 해부도(속) 하나로 고정. 겉보기가 골라져 있었으면 속보기로 되돌림.
   (3) 단계 색: 화면 바탕 전체가 들이쉬기 연파랑 #9CBFE9 · 멈추기 라벤더 #C3BDE9 · 내쉬기 코럴 #FF8369 · 준비/끝 샌드 #F2E3D5 (0.4초), 글 네이비 #09131F.
       그림 둘레 큰 고리: 들이쉬기 커짐 · 멈추기 그대로 천천히 깜빡 · 내쉬기 작아짐(남은 초에 맞춰). 움직임 줄이기 = 고리 고정, 색만.
   (4) 판정: 공용 마이크(BCMic)로 들숨(조용한가)·멈춤(새는가)·날숨 "스—"(길이·고른 세기·끊김)을 재고,
       레슨이 끝나면 그림 단추 2개짜리 질문 하나(돌아가며) → 둘을 합쳐 큰 색 면 + 한 줄 이유 + 다음에 고칠 점 한 줄.
       판마다 진행 점(●●●)이 그 판 결과 색(초록/노랑/빨강)으로 바뀜. 기록: localStorage bc3_br_fb, 질문 순서 bc3_br_qi.
   ========================================================= */
var COL={'in':'#9CBFE9',hold:'#C3BDE9',out:'#FF8369',ready:'#F2E3D5',done:'#F2E3D5'},NAVY='#09131F';
function reducedM(){try{return !!((window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)||document.documentElement.getAttribute('data-reduced')==='1');}catch(e){return false;}}
var st2=document.createElement('style');st2.id='brStage';
st2.textContent=
  /* (1) 글 숨기기 */
  '#view-lesson .xr-cap,#view-lesson .xr-inset-cap,#view-lesson .xr-hint,#view-lesson .phase-hint,#view-lesson .bella-row,#view-lesson .prog-txt,#view-lesson .m-tip,#view-lesson .seg-wrap{display:none!important}'+
  '#view-lesson .xr-host svg text,#view-lesson .xr-host .labels,#view-lesson .xr-host .tags,#view-lesson .xr-host [class^="ld-"],#view-lesson .xr-host [class^="ldd-"],#view-lesson .brx rect{display:none!important}'+
  '#view-lesson .xr-host{pointer-events:none;cursor:default}'+
  /* (3) 화면 전체 단계 색 */
  /* 12-13 재피드백: 단계별 바탕색(연파랑·라벤더·코랄)은 뜻이 없어 보여 없앰 → 바탕은 샌드 하나. 빨노초는 판정에만(고리 테두리·판 점·결과) */
  'body.br-lesson{--brc:#F2E3D5}'+
  'body.br-lesson.br-lesson,body.br-lesson.br-lesson .phone,body.br-lesson.br-lesson .phone .cta-bar,body.br-lesson.br-lesson .phone .tabbar{background:var(--brc)!important;transition:background-color .4s ease;border-color:rgba(9,19,31,.12)!important}'+
  'body.br-lesson.br-lesson .phone .tab,body.br-lesson.br-lesson .phone .tab.on,body.br-lesson.br-lesson .phone .tab svg{color:'+NAVY+'!important}body.br-lesson.br-lesson .phone .tab{opacity:.7}body.br-lesson.br-lesson .phone .tab.on{opacity:1}'+
  'body.br-lesson.br-lesson #view-lesson.on,body.br-lesson.br-lesson #view-lesson.on *{color:'+NAVY+'!important}'+
  'body.br-lesson.br-lesson #view-lesson .body-card{background:transparent!important;box-shadow:none!important;border:0!important;transition:none}'+
  'body.br-lesson.br-lesson #view-lesson .anat-wrap{background:transparent!important;position:relative}'+
  'body.br-lesson.br-lesson #ctaBtn{background:'+NAVY+'!important;color:#fff!important}'+
  'body.br-lesson.br-lesson .phone #view-lesson .prog-track{background:rgba(9,19,31,.14)!important}body.br-lesson.br-lesson .phone #view-lesson .prog-fill{background:'+NAVY+'!important}'+
  'body.br-lesson.br-lesson .phone #view-lesson .prog-dots i{background:rgba(9,19,31,.2)!important;width:12px;height:12px;transition:background-color .3s}'+
  'body.br-lesson.br-lesson .phone #view-lesson .prog-dots i.now,body.br-lesson.br-lesson .phone #view-lesson .prog-dots i.done{background:rgba(9,19,31,.55)!important}'+
  'body.br-lesson.br-lesson .phone #view-lesson .prog-dots i[data-brq="good"]{background:var(--good,#16B364)!important;box-shadow:0 0 0 2px '+NAVY+'}'+
  'body.br-lesson.br-lesson .phone #view-lesson .prog-dots i[data-brq="warn"]{background:var(--warn,#F5A400)!important;box-shadow:0 0 0 2px '+NAVY+'}'+
  'body.br-lesson.br-lesson .phone #view-lesson .prog-dots i[data-brq="bad"]{background:var(--bad,#E5484D)!important;box-shadow:0 0 0 2px '+NAVY+'}'+
  'body.br-lesson.br-lesson .phone #view-lesson .br-snd{background:rgba(255,255,255,.45)!important;border-color:rgba(9,19,31,.3)!important}'+
  '@media (prefers-reduced-motion:reduce){body.br-lesson.br-lesson,body.br-lesson.br-lesson .phone,body.br-lesson.br-lesson .phone .cta-bar,body.br-lesson.br-lesson .phone .tabbar{transition:none}}'+
  'html[data-reduced="1"] body.br-lesson.br-lesson,html[data-reduced="1"] body.br-lesson.br-lesson .phone{transition:none}'+
  /* 고리 */
  '.br-ring{position:absolute;left:50%;top:50%;border-radius:50%;box-sizing:border-box;border:12px solid rgba(9,19,31,.5);background:rgba(255,255,255,.2);pointer-events:none;z-index:0;will-change:transform}'+
  '.br-ring.br-blink{animation:brBlink 1.5s ease-in-out infinite alternate}@keyframes brBlink{from{opacity:1}to{opacity:.35}}'+
  '#view-lesson .anat-wrap .xr-host{position:relative;z-index:1}'+
  /* 마이크가 듣는 중 표시(글 없음) */
  '.br-mic{position:absolute;top:10px;left:10px;width:44px;height:44px;border-radius:9999px;display:none;align-items:center;justify-content:center;background:rgba(255,255,255,.45);border:1.5px solid rgba(9,19,31,.3);z-index:2}'+
  '.br-mic svg{width:22px;height:22px}body.br-listen #view-lesson .br-mic{display:flex}.br-mic i{position:absolute;inset:-4px;border-radius:50%;border:2px solid rgba(9,19,31,.35);animation:brMic 1.6s ease-out infinite}'+
  '@keyframes brMic{from{transform:scale(.85);opacity:1}to{transform:scale(1.25);opacity:0}}@media (prefers-reduced-motion:reduce){.br-mic i{animation:none}.br-ring.br-blink{animation:none}}'+
  /* 세로: 글이 빠진 만큼 그림을 키움 · 가로: 그림 왼쪽, 단계 글·숫자 오른쪽 */
  '@media (orientation:portrait){body.br-lesson #view-lesson .body-card .xr-host{width:min(100%,calc((100dvh - 330px) * 0.63))!important}}'+
  '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){body.br-lesson #view-lesson.on{grid-template-columns:minmax(0,1fr)!important}'+
  'body.br-lesson #view-lesson .prog{grid-column:1!important;grid-row:1!important;margin:4px 0 6px!important}'+
  'body.br-lesson #view-lesson .body-card{grid-column:1!important;grid-row:2!important;display:grid!important;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);align-items:center;padding:0 8px!important}'+
  'body.br-lesson #view-lesson .body-card .anat-wrap{grid-column:1;grid-row:1/span 3}body.br-lesson #view-lesson .body-card .phase{grid-column:2;grid-row:1}body.br-lesson #view-lesson .body-card .count-num{grid-column:2;grid-row:2}'+
  'body.br-lesson #view-lesson .body-card .xr-host{width:min(100%,calc((100dvh - 80px) * 0.63))!important}body.br-lesson #view-lesson .br-mic{left:auto;right:10px;top:64px}}'+
  /* 12-13: 고리 테두리 = 날숨 '스—' 실시간 판정(마이크 없으면 네이비), 그림 조금 더 크게, 움직이는 부위 하나만 빛남 + 이름표 */
  '.br-ring{transition:border-color .25s ease}.br-ring.q-good{border-color:#16B364}.br-ring.q-warn{border-color:#F5A400}.br-ring.q-bad{border-color:#E5484D}'+
  '@media (orientation:portrait){body.br-lesson #view-lesson .body-card .xr-host{width:min(100%,calc((100dvh - 300px) * 0.66))!important}}'+
  '#view-lesson .xr-host .diaph,#view-lesson .xr-host .ribs{transition:filter .3s ease}'+
  '#view-lesson .xr-host.br-gl-dia .diaph,#view-lesson .xr-host.br-gl-rib .ribs{filter:drop-shadow(0 0 2px '+NAVY+') drop-shadow(0 0 6px rgba(9,19,31,.8))}'+
  '#view-lesson .xr-host.br-gl-bad.br-gl-dia .diaph,#view-lesson .xr-host.br-gl-bad.br-gl-rib .ribs{filter:drop-shadow(0 0 2px #E5484D) drop-shadow(0 0 7px #E5484D)}'+
  '.br-pl{position:absolute;left:0;top:0;z-index:3;pointer-events:none;opacity:0;transition:opacity .3s ease;background:#fff;border-radius:14px;padding:7px 12px 8px;box-shadow:0 2px 10px rgba(9,19,31,.22);max-width:180px}.br-pl.on{opacity:1}'+
  '.br-pl b{display:block;font:700 15px/1.25 Pretendard Variable,Pretendard,sans-serif;color:'+NAVY+'!important}.br-pl span{display:block;margin-top:2px;font:600 14px/1.3 Pretendard Variable,Pretendard,sans-serif;color:'+NAVY+'!important}'+
  '.br-pl.bad{box-shadow:0 0 0 2.5px #E5484D,0 2px 10px rgba(9,19,31,.22)}'+
  '.br-pls{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:3;opacity:0;transition:opacity .3s ease}.br-pls.on{opacity:1}'+
  '@media (prefers-reduced-motion:reduce){.br-pl,.br-pls,.br-ring{transition:none}}'+
  /* 12-13 새 그림(뮤즈 수채 호흡 정면 1080×1440 쉼·들이쉼·내쉼 + 위에서 본 성대): 다 불러온 뒤에만 코드 해부도를 가리고 바꿈 */
  '#view-lesson .xr-host.br-img > svg{display:none!important}#view-lesson .xr-host.br-img{aspect-ratio:3/4;height:auto!important}'+
  '.br-im{position:absolute;inset:0;display:none;pointer-events:none}.xr-host.br-img .br-im{display:block}'+
  '.br-ring.br-ring-img{z-index:2;background:transparent;border-width:9px}.br-pl{z-index:4!important}.br-pls{z-index:3!important}'+
  '.br-im > img{position:absolute;inset:0;width:100%;height:100%;max-width:none!important;object-fit:contain;-webkit-mask-image:radial-gradient(ellipse 72% 66% at 50% 46%,#000 70%,transparent 100%);mask-image:radial-gradient(ellipse 72% 66% at 50% 46%,#000 70%,transparent 100%)}.br-im .br-i-in,.br-im .br-i-out{opacity:0}'+
  '.br-vfc{position:absolute;left:3%;top:2.5%;width:25%;aspect-ratio:1;border-radius:50%;overflow:hidden;background:#F2E3D5;box-shadow:0 0 0 3px #fff,0 2px 8px rgba(9,19,31,.25)}'+
  '.br-vfc img{position:absolute;inset:-6%;width:112%;height:112%;max-width:none!important;object-fit:cover;transition:opacity .4s ease}.br-vfc .br-v-vib{opacity:0}'+
  '.br-gl{fill:rgba(255,255,255,.28);stroke:'+NAVY+';stroke-width:3;stroke-opacity:.5;filter:drop-shadow(0 0 6px rgba(255,255,255,.9))}.br-gl.bad{stroke:#E5484D;stroke-opacity:1;fill:rgba(229,72,77,.18);filter:drop-shadow(0 0 6px rgba(229,72,77,.8))}'+
  'body.br-lesson #view-lesson .body-card .xr-host.br-img{width:min(100%,calc((100dvh - 385px) * 0.75))!important}'+
  '@media (orientation:portrait){body.br-lesson #view-lesson .body-card .xr-host.br-img{width:min(100%,calc((100dvh - 300px) * 0.75))!important}}'+
  '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){body.br-lesson #view-lesson .body-card .xr-host.br-img{width:min(100%,calc((100dvh - 80px) * 0.75))!important}}'+
  /* 판정 화면(질문 → 결과) */
  '.brf{position:fixed;inset:0;z-index:10050;background:#F2E3D5;color:'+NAVY+';font-family:Pretendard Variable,Pretendard,sans-serif;display:flex;justify-content:center;overflow:auto;-webkit-overflow-scrolling:touch}'+
  '.brf-in{width:100%;max-width:430px;box-sizing:border-box;padding:calc(env(safe-area-inset-top,0px) + 28px) 20px calc(env(safe-area-inset-bottom,0px) + 20px);display:flex;flex-direction:column;gap:18px;min-height:100%}'+
  '.brf-in.q{justify-content:center;padding-bottom:12vh}.brf h2{margin:8px 0 0;font-size:26px;line-height:34px;font-weight:800;text-align:center;letter-spacing:-0.02em}'+
  '.brf-two{display:grid;grid-template-columns:1fr 1fr;gap:12px}'+
  '.brf-opt{border:2px solid rgba(9,19,31,.18);background:#fff;border-radius:20px;padding:14px 8px 16px;display:flex;flex-direction:column;align-items:center;gap:8px;font:700 20px/1.2 Pretendard Variable,sans-serif;color:'+NAVY+';cursor:pointer;min-height:170px;justify-content:center}'+
  '.brf-opt svg{width:96px;height:96px}.brf-opt:active{transform:scale(.97)}.brf-opt:focus-visible,.brf-btn:focus-visible,.brf-skip:focus-visible{outline:3px solid '+NAVY+';outline-offset:2px}'+
  '.brf-skip{align-self:center;background:transparent;border:0;color:#4E5968;font:600 15px Pretendard Variable,sans-serif;padding:10px 16px;min-height:44px;cursor:pointer}'+
  '.brf-face{border-radius:24px;padding:26px 20px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center}'+
  '.brf-face.good{background:var(--good,#16B364)}.brf-face.warn{background:var(--warn,#F5A400)}.brf-face.bad{background:var(--bad,#E5484D)}.brf-face.none{background:#fff}'+
  '.brf-face svg{width:84px;height:84px}.brf-big{font-size:30px;line-height:38px;font-weight:900;letter-spacing:-0.02em}'+
  '.brf-why{font-size:19px;line-height:27px;font-weight:700}.brf-sub{font-size:15px;line-height:22px;font-weight:600;opacity:.85}'+
  '.brf-next{background:#fff;border-radius:16px;padding:16px 18px;font-size:18px;line-height:26px;font-weight:700;display:flex;gap:10px;align-items:center}'+
  '.brf-next svg{flex:0 0 26px;width:26px;height:26px}'+
  '.brf-dots{display:flex;justify-content:center;gap:10px}.brf-dots i{width:16px;height:16px;border-radius:50%;background:rgba(9,19,31,.18);box-shadow:0 0 0 2px rgba(9,19,31,.25)}'+
  '.brf-dots i.good{background:var(--good,#16B364)}.brf-dots i.warn{background:var(--warn,#F5A400)}.brf-dots i.bad{background:var(--bad,#E5484D)}'+
  '.brf-res{display:flex;flex-direction:column;gap:18px;flex:1 1 auto}.brf-res > div:last-child{flex:1 1 auto}'+
  '.brf-btn{margin-top:auto;height:56px;border-radius:16px;border:0;background:'+NAVY+';color:#fff;font:700 17px Pretendard Variable,sans-serif;cursor:pointer;width:100%}'+
  '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){.brf-in{max-width:760px;padding-top:16px;gap:12px}.brf h2{font-size:22px;line-height:30px;margin:0}.brf-opt{min-height:120px;flex-direction:row;gap:14px}.brf-opt svg{width:72px;height:72px}'+
  '.brf-res{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:stretch}.brf-face{padding:16px;justify-content:center}.brf-face svg{width:56px;height:56px}.brf-big{font-size:24px;line-height:30px}}';
document.head.appendChild(st2);

/* ---------- (2)(3) 무대: 바탕색·고리·속보기 고정 ---------- */
var STG={ring:null,wrap:null,host:null,ph:'',D:0,mic:null};
function lessonHost(){return document.querySelector('#view-lesson .xr-host');}
function stageFix(){var a=$('segIn'),b=$('segOut'),fb=$('fb'),h=lessonHost();
  if(b&&b.classList.contains('sel')){b.classList.remove('sel');if(a)a.classList.add('sel');var org=fb&&fb.querySelector('.org');if(org)org.style.opacity='1';}
  if(h){h.style.display='';h.removeAttribute('role');h.setAttribute('tabindex','-1');h.setAttribute('aria-label','숨 쉬는 몸 속 그림');}
  if(fb&&h)fb.style.display='none';
  if(h&&!STG.im&&window.BC_ANAT_PAINT)brImgInit(h);/* bc-58(사용자): 숨 쉬기 그림도 코드 해부도 — 수채화 층 끔 */
  if(!STG.ring&&h&&h.parentNode){STG.host=h;STG.wrap=h.parentNode;var r=document.createElement('div');r.className='br-ring';r.setAttribute('aria-hidden','true');STG.wrap.insertBefore(r,h);STG.ring=r;
    if(window.ResizeObserver)new ResizeObserver(ringSize).observe(h);else window.addEventListener('resize',ringSize);ringSize();}
  var card=$('card');if(card&&!STG.mic){var m=document.createElement('div');m.className='br-mic';m.setAttribute('role','img');m.setAttribute('aria-label','마이크가 숨소리를 듣고 있어요');
    m.innerHTML='<i></i><svg viewBox="0 0 24 24" fill="none" stroke="'+NAVY+'" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3" fill="'+NAVY+'" fill-opacity=".15"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';card.appendChild(m);STG.mic=m;}}
function ringSize(){if(!STG.ring||!STG.host)return;var hr=STG.host.getBoundingClientRect(),wr=STG.wrap.getBoundingClientRect();if(!(hr.width>0))return;
  var cw=($('card')||STG.wrap).getBoundingClientRect().width,D=Math.min(Math.max(hr.height*0.86,hr.width*1.25),cw-4,hr.height+8);STG.D=D;
  STG.ring.style.width=STG.ring.style.height=D+'px';STG.ring.style.left=(hr.left-wr.left+hr.width/2-D/2)+'px';STG.ring.style.top=(hr.top-wr.top+hr.height*0.56-D/2)+'px';}
function stageSync(){var on=typeof current!=='undefined'&&current==='lesson';document.body.classList.toggle('br-lesson',on);if(on){stageFix();ringSize();if(!STG.ph)stagePaint(0,'');}
  document.body.classList.toggle('br-listen',on&&FB.listen);}
function stagePaint(p,mode){var ph=mode==='in'||mode==='hold'||mode==='out'?mode:(($('phaseWord')||{}).textContent||'').indexOf('다 했')>=0?'done':'ready';
  if(ph!==STG.ph){STG.ph=ph;document.body.setAttribute('data-brph',ph);if(STG.ring)STG.ring.classList.toggle('br-blink',ph==='hold'&&!reducedM());if(STG.D===0)ringSize();}
  if(!STG.ring)return;var s=reducedM()?0.9:ph==='in'?0.62+0.38*ez(p):ph==='hold'?1:ph==='out'?0.62+0.38*p:0.8;
  STG.ring.style.transform='scale('+s.toFixed(4)+')';
  try{brImg(ph,p);brLive(ph);brPart(ph);}catch(e){}}
/* 12-13 새 그림 층: 호흡 정면 쉼·들이쉼·내쉼을 겹쳐 단계 길이에 맞춰 교차 페이드 + 작은 원(성대: 들이쉼 열림 / '스—' 떨림 쪽) */
var BR_IMG_OFF=true;
function brImgInit(h){var im=document.createElement('div');im.className='br-im';im.setAttribute('aria-hidden','true');STG.im=im;STG.I={};
  var L=[['rest','breath_front_rest'],['out','breath_front_exhale'],['in','breath_front_inhale']],need=5,ok=0;
  function one(){ok++;if(ok===need){h.classList.add('br-img');if(STG.ring)STG.ring.classList.add('br-ring-img');h.setAttribute('aria-label','숨 쉬는 몸 정면 그림');try{ringSize();}catch(e){}STG.plT=0;}}
  function add(par,cls,src,key){var e=document.createElement('img');e.alt='';e.decoding='async';e.className=cls;e.src='img/anat/'+src+'.webp';par.appendChild(e);STG.I[key]=e;
    if(e.complete&&e.naturalWidth)one();else{e.addEventListener('load',one);e.addEventListener('error',function(){need=99;});}}
  L.forEach(function(x){add(im,'br-i-'+x[0],x[1],x[0]);});
  var c=document.createElement('div');c.className='br-vfc';im.appendChild(c);add(c,'br-v-open','vocal_folds_open','vfo');add(c,'br-v-vib','vocal_folds_vibrate','vfv');
  h.appendChild(im);}
/* 새 그림 위 빛: 부위 자리에 둥근 빛 테(평소 네이비, 문제 = 빨강). 지시선·이름표와 같은 덧층 */
function brGlow(Q,hr,wr,bad){var sv=STG.pls;if(!sv)return;var g=sv.querySelector('.br-gls');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','br-gls');sv.insertBefore(g,sv.firstChild);}
  if(!Q){g.innerHTML='';STG.glk='';return;}STG.glk=Q.at.join()+bad;var html='';
  Q.el.forEach(function(e){html+='<ellipse class="br-gl'+(bad?' bad':'')+'" cx="'+(hr.left-wr.left+e[0]*hr.width).toFixed(1)+'" cy="'+(hr.top-wr.top+e[1]*hr.height).toFixed(1)+'" rx="'+(e[2]*hr.width).toFixed(1)+'" ry="'+(e[3]*hr.height).toFixed(1)+'"/>';});
  g.innerHTML=html;}
function brImg(ph,p){var I=STG.I;if(!I||!I['in'])return;if(STG.ring&&STG.host&&STG.host.classList.contains('br-img'))STG.ring.classList.add('br-ring-img');var red=reducedM(),a=0,b=0;
  if(ph==='in'){a=red?(p<0.5?0:1):ez(p);b=+I.out.style.opacity||0;}else if(ph==='hold'){a=1;b=0;}else if(ph==='out'){a=red?(p<0.5?1:0):1-ez(p);b=1;}else{a=0;b=0;}
  I['in'].style.opacity=a.toFixed(3);I.out.style.opacity=b.toFixed(3);I.vfv.style.opacity=ph==='out'?'1':'0';}
/* 12-13: 날숨 '스—' 실시간 판정 → 고리 테두리 색. 고르면 초록, 세기가 흔들리면 노랑, 끊기거나(0.45초 넘게) 세게 터지면 빨강. 마이크 없음/다른 단계 = 네이비 */
function brLiveQ(){if(!FB.on||!FB.listen)return '';var B=fbBase(),pn=phaseNow();if(!B||!pn||pn.mode!=='out')return '';var R=FB.R[pn.round];if(!R||!R.out)return '';
  var F=R.out.filter(function(x){return !x.busy;}),n=F.length,i,H=[],first=-1,last=-1;if(n<4)return '';
  for(i=0;i<n;i++){H.push(isHiss(F[i],B));if(H[i]){if(first<0)first=i;last=i;}}if(first<0)return '';if(!isS(F.slice(first).filter(function(x){return isHiss(x,B);}).slice(-20),sFloor(R.hold)))return '';/* bc-67: 숨소리에는 고리를 물들이지 않음 */
  if((n-1-last)*0.05>=TH.GAP)return pn.left>0.8?'bad':'';/* 날숨 끝 무렵 멈춤은 끊김이 아님 */
  var hs=[],rec=[];for(i=first;i<n;i++)if(H[i]){hs.push(F[i].hi);if(i>=n-20)rec.push(F[i].hi);}
  var cur=mean(rec.slice(-4)),hiss0=(n-first)*0.05;
  if(hs.length>=40){var late=hs.slice(30),early=hs.slice(0,30);if(mean(early)-pct(late,0.5)>=TH.BURST_BAD)return 'bad';if(mean(early)-pct(late,0.5)>=TH.BURST)return 'warn';}/* 처음 1.5초가 그 뒤보다 세면 = 세게 터짐(그 판 날숨 내내 표시) */
  if(cur-B.hi>=TH.HISS+30)return 'bad';/* 확 세게 터짐 */
  if(hiss0>=1.2&&rec.length>=8&&sd(rec)>TH.UNEVEN)return 'warn';/* 시작 0.5~1초 올라가는 구간은 빼고 */
  return 'good';}
function brLive(ph){var r=STG.ring;if(!r)return;var q=ph==='out'?brLiveQ():'',now=performance.now();
  if(q!==STG.q){if(!STG.qT||STG.qN!==q){STG.qN=q;STG.qT=now;}if(now-STG.qT<250&&q!=='')return;/* 0.25초 이어져야 바꿈(깜빡임 막기) */STG.q=q;STG.qT=0;
    r.classList.toggle('q-good',q==='good');r.classList.toggle('q-warn',q==='warn');r.classList.toggle('q-bad',q==='bad');}}
/* ---------- 부위 이름표(공통 규칙): 그 단계에서 움직이는 부위 하나만 빛남 + 지시선 + 흰 칩(이름 15px/700 · 움직임 14px) ----------
   나중에 공용 BCPartLabel(js/v13label.js)이 생기면 이 함수만 바꾸면 됨 */
var PART={'in':['.diaph','dia','횡격막','숨 쉴 때 내려가요'],hold:['.ribs','rib','갈비뼈','옆으로 넓어져요'],out:['.ribs','rib','갈비뼈','넓은 채로 둬요']};
/* 새 그림 부위 자리(그림 파일을 직접 보고 잰 비율 [가운데x, 가운데y, 반지름x, 반지름y], at = 지시선 끝). 그림이 바뀌면 이 표 하나만 고침 */
var PARTI={dia:{el:[[0.5,0.81,0.34,0.065]],at:[0.76,0.8]},rib:{el:[[0.15,0.6,0.09,0.21],[0.85,0.6,0.09,0.21]],at:[0.9,0.52]}};
function brPart(ph){var h=STG.host,w=STG.wrap;if(!h||!w)return;var P=PART[ph]||null,bad=ph==='out'&&STG.q==='bad';
  if(!STG.pl){var d=document.createElement('div');d.className='br-pl';d.setAttribute('aria-hidden','true');d.innerHTML='<b></b><span></span>';w.appendChild(d);
    var sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('class','br-pls');sv.setAttribute('aria-hidden','true');
    sv.innerHTML='<line stroke="'+NAVY+'" stroke-width="1.6"/><circle r="3.5" fill="'+NAVY+'" stroke="#fff" stroke-width="1.5"/>';w.appendChild(sv);STG.pl=d;STG.pls=sv;}
  var key=P?P[1]:'';h.classList.toggle('br-gl-dia',key==='dia');h.classList.toggle('br-gl-rib',key==='rib');h.classList.toggle('br-gl-bad',!!P&&bad);
  STG.pl.classList.toggle('bad',!!P&&bad);
  if(!P){STG.pl.classList.remove('on');STG.pls.classList.remove('on');STG.plk='';brGlow(null);return;}
  if(STG.glk2!==key+bad){STG.glk2=key+bad;STG.plT=0;}
  if(STG.plk!==ph){STG.plk=ph;STG.pl.querySelector('b').textContent=P[2];STG.pl.querySelector('span').textContent=P[3];STG.pl.classList.remove('on');STG.pls.classList.remove('on');
    void STG.pl.offsetWidth;STG.pl.classList.add('on');STG.pls.classList.add('on');STG.plT=0;}
  var now=performance.now();if(now-(STG.plT||0)<200)return;STG.plT=now;
  var ax,ay,wr=w.getBoundingClientRect();
  if(h.classList.contains('br-img')){var hr0=h.getBoundingClientRect(),Q=PARTI[key];if(!hr0.width)return;ax=hr0.left-wr.left+Q.at[0]*hr0.width;ay=hr0.top-wr.top+Q.at[1]*hr0.height;brGlow(Q,hr0,wr,bad);}
  else{var el=h.querySelector(P[0]);if(!el)return;var r=el.getBoundingClientRect();if(!r.width)return;
  ax=key==='dia'?r.right-r.width*0.18:r.right-r.width*0.12;ay=key==='dia'?r.top+r.height*0.35:r.top+r.height*0.3;ax-=wr.left;ay-=wr.top;}
  var bw=STG.pl.offsetWidth||130,bh=STG.pl.offsetHeight||50,ww=w.clientWidth,hr=h.getBoundingClientRect();
  var left=Math.min(ww-bw-4,Math.max(hr.right-wr.left+8,ax+28));if(left+bw>ww-2)left=ww-bw-4;var top=Math.max(0,ay-bh-22);
  if(left<ax+8&&left+bw>ax-8)top=Math.max(0,ay-bh-34);
  STG.pl.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';
  var ln=STG.pls.firstChild,dt=STG.pls.lastChild,cx=Math.min(Math.max(ax,left+14),left+bw-14);
  ln.setAttribute('x1',cx);ln.setAttribute('y1',top+bh);ln.setAttribute('x2',ax);ln.setAttribute('y2',ay);dt.setAttribute('cx',ax);dt.setAttribute('cy',ay);}

/* ---------- (4) 판정: 마이크 ---------- */
/* 문턱값(dB, 처음 바닥 소음 기준): */
var TH={HISS:12/*날숨 고주파(3~11kHz)가 바닥보다 이만큼 크면 '스—'*/,SOFT:6,SOFTS:1/*bc-67 작은 '스—': 바닥과 바로 앞 멈춤보다 6dB 넘게, 모두 합쳐 1초 넘게*/,SHAPE:9/*bc-67 '스—'는 5~9kHz가 1.5~3kHz보다 9dB 넘게 큼(앱 목소리 ㅅ 11~23, ㅎ −18~6). 아니면 숨소리*/,TILT:3/*고주파 오름이 저주파(0.1~1.5kHz) 오름보다 이만큼 이상 작지 않아야 '스—'(목소리·말소리 빼기)*/,
  GASP:20/*들숨: 전체 소리가 바닥보다 이만큼 큰 조각이*/,GASPN:3/*이만큼(0.05초×) 이어지면 '급하게 들이켬'*/,
  LEAK_HI:10,LEAK_ALL:12,LEAKN:8/*멈춤: 0.4초 넘게 소리가 나면 '새요'*/,
  GAP:0.45/*날숨 중 '스—'가 이 초 넘게 끊기면*/,EARLY:1.5/*목표보다 이 초 넘게 일찍 끝나면*/,BURST:6,BURST_BAD:10/*처음 1.5초가 뒤쪽보다 이 dB 크면*/,UNEVEN:4/*세기 표준편차*/};
var FB={on:false,listen:false,mic:'',an:null,fd:null,sr:48000,busyUntil:0,base:null,baseF:[],R:[],judged:{},weStarted:false,lost:false,cb:null,unl:null,res:null};
function earOn(){return LS.get('bc3_kr_earph',null)===true;}
function fbQuiet(){return FB.listen&&!earOn();}
function fbBusy(ms){var t=performance.now()+ms;if(t>FB.busyUntil)FB.busyUntil=t;}
function appBusy(){if(earOn())return false;try{if(window.BCTTS&&BCTTS.speaking&&BCTTS.speaking())fbBusy(200);}catch(e){}/* bc-65: 안내 목소리가 나오는 동안과 끝난 뒤 0.2초는 판정에서 뺌 */return !!(BR.say||BR.tts)||performance.now()<FB.busyUntil;}
function dB(p){return 10*Math.log10(p+1e-12);}
function fbFeat(){var an=FB.an;if(!an)return null;var fd=FB.fd;an.getFloatFrequencyData(fd);var hz=FB.sr/an.fftSize,lo=0,hi=0,i,v,
  a=Math.round(100/hz),b=Math.round(1500/hz),c=Math.round(3000/hz),d=Math.min(fd.length-1,Math.round(11000/hz));
  for(i=a;i<=b;i++){v=fd[i];if(v>-200)lo+=Math.pow(10,v/10);}for(i=c;i<=d;i++){v=fd[i];if(v>-200)hi+=Math.pow(10,v/10);}
  function band(l,h){var p=0,j=Math.round(l/hz),e=Math.min(fd.length-1,Math.round(h/hz));for(;j<=e;j++)if(fd[j]>-200)p+=Math.pow(10,fd[j]/10);return p;}
  return{lo:dB(lo),hi:dB(hi),all:dB(lo+hi),s5:band(5000,9000),m2:band(1500,3000)};}
function fbAttach(){var M=window.BCMic,c=ctx();if(!M||!M.src||!c)return;try{if(FB.an)FB.an.disconnect();}catch(e){}
  FB.an=c.createAnalyser();FB.an.fftSize=2048;FB.an.smoothingTimeConstant=0;FB.fd=new Float32Array(FB.an.frequencyBinCount);FB.sr=c.sampleRate;M.src.connect(FB.an);}
function fbFrame(){if(!FB.on||!FB.listen||!lessonOn())return;var x=fbFeat();if(!x)return;x.busy=appBusy();x.t=performance.now()/1000;
  var cn=$('countNum');if(cn&&cn.classList.contains('on')){if(!x.busy&&FB.baseF.length<40)FB.baseF.push(x);return;}
  var ph=phaseNow();if(!ph)return;var R=FB.R[ph.round]||(FB.R[ph.round]={'in':[],hold:[],out:[]});
  x.tp=PHASES[ph.idx].sec-ph.left;R[ph.mode].push(x);}
/* 고침 12-22: 화면을 떠나거나 마이크가 끊겨 듣기가 멎은(다시 붙은) 단계는 잘린 소리라 판정하지 않음 */
function fbCut(){FB.lost=true;var ph=phaseNow();if(ph)FB.cuts[ph.round+':'+ph.mode]=1;}
function fbBack(){if(document.hidden||!FB.on||!FB.away||!lessonOn())return;FB.away=false;fbCut();fbJoin();}
document.addEventListener('visibilitychange',fbBack);window.addEventListener('pageshow',fbBack);
function fbStart(){fbClose();FB.cuts={};FB.away=false;var dots=document.querySelectorAll('#progDots i');for(var i=0;i<dots.length;i++)dots[i].removeAttribute('data-brq');
  FB.on=true;FB.listen=false;FB.mic='wait';FB.base=null;FB.baseF=[];FB.R=[];FB.judged={};FB.lost=false;FB.res=null;FB.busyUntil=0;
  fbJoin();}
/* bc-67: 새로 들어오면 지난번 결과 색을 지우고 시작 */
function fbDots(){var d=document.querySelectorAll('#progDots i');for(var i=0;i<d.length;i++)d[i].removeAttribute('data-brq');}
function fbNoSheet(){}
function fbJoin(){var tok=FB.tok=(FB.tok||0)+1,M=window.BCMic;if(!M||!M.start){FB.mic='none';return;}
  var go=function(){if(!FB.on||tok!==FB.tok)return;var was=!!M.on,G=window.BCMicGate,keep=G&&(G.autoSheet===fbNoSheet?G._fbKeep:G.autoSheet);if(G){G._fbKeep=keep;G.autoSheet=fbNoSheet;}/* 레슨 중에는 거부 안내 시트를 띄우지 않음(시트의 '다시' 단추가 레슨을 멈추게 됨) — 질문만으로 판정 */
    M.start(earOn()?null:{echoCancellation:true}).then(function(ok){setTimeout(function(){if(G&&G.autoSheet!==keep)G.autoSheet=keep;},80);
      if(!ok||!M.on){if(!FB.R.length)FB.mic=M.denied?'denied':'off';return;}/* 돌아와서 다시 못 켠 때는 이미 잰 판을 살림 */
      if(!FB.on||!lessonOn()){if(!was&&M.on)M.stop();return;}
      if(tok!==FB.tok)return;/* bc-65: 켜는 사이 다시 시작했으면 새 요청이 맡음(콜백이 두 번 붙지 않게) */
      FB.weStarted=!was;fbAttach();FB.cb=fbFrame;M.cbs.push(FB.cb);FB.listen=true;FB.mic='on';stageSync();
      if(!FB.unl&&M.listen)FB.unl=M.listen(function(e){if(!FB.on)return;if(e.type==='restarted'){fbAttach();if(M.cbs.indexOf(FB.cb)<0)M.cbs.push(FB.cb);}
        else if(e.type==='dead'||e.type==='hidden'){fbCut();FB.listen=false;stageSync();}});});};
  try{if(navigator.permissions&&navigator.permissions.query)navigator.permissions.query({name:'microphone'}).then(function(s){if(s.state==='denied'){if(!FB.R.length)FB.mic='denied';return;}go();},go);else go();}catch(e){go();}}
function fbStop(drop){var M=window.BCMic;FB.listen=false;if(M&&FB.cb){var i=M.cbs.indexOf(FB.cb);if(i>=0)M.cbs.splice(i,1);}FB.cb=null;
  try{if(FB.an)FB.an.disconnect();}catch(e){}FB.an=null;if(FB.weStarted&&M&&(M.on||M.pending)&&!M.cbs.length)M.stop();FB.weStarted=false;
  if(FB.unl){FB.unl();FB.unl=null;}if(drop)FB.on=false;document.body.classList.remove('br-listen');}
function pct(a,q){var s=a.slice().sort(function(x,y){return x-y;});return s[Math.min(s.length-1,Math.floor(q*s.length))];}
function mean(a){var s=0;for(var i=0;i<a.length;i++)s+=a[i];return a.length?s/a.length:0;}
function sd(a){var m=mean(a),s=0;for(var i=0;i<a.length;i++)s+=(a[i]-m)*(a[i]-m);return a.length>1?Math.sqrt(s/(a.length-1)):0;}
function hiOf(F){return F.map(function(x){return x.hi;});}
/* 바닥 소음: 시작 전 카운트(3·2·1) 동안 처음 2초의 조각(앱 소리 나는 조각 뺌) 중 아래 20% 값. 모자라면 첫 판 들숨·멈춤의 조용한 조각으로. 그래도 모자라면 '모름' */
function fbBase(){if(FB.base)return FB.base;var F=FB.baseF.slice(0,40),src='count';
  if(F.length<8&&FB.R[0]){F=F.concat(FB.R[0]['in'].concat(FB.R[0].hold).filter(function(x){return !x.busy;}));src='round1';}
  if(F.length<8)return null;
  var B={lo:Math.max(-100,pct(F.map(function(x){return x.lo;}),0.2)),hi:Math.max(-100,pct(hiOf(F),0.2)),all:Math.max(-100,pct(F.map(function(x){return x.all;}),0.2)),n:F.length,src:src};
  FB.base=B;return B;}
function U(k){return{lv:'unk',k:k||'unk'};}
function judgeIn(F,B){var v=F.filter(function(x){return !x.busy;});if(v.length<10)return U('few');var run=0,best=0,pk=-999;
  v.forEach(function(x){var r=x.all-B.all;if(r>pk)pk=r;if(r>=TH.GASP){run++;if(run>best)best=run;}else run=0;});
  if(best>=TH.GASPN)return{lv:'bad',k:'gasp',pk:+pk.toFixed(1),why:'숨을 급하게 들이켰어요',sub:'어깨가 올라갔을 수 있어요',next:'다음엔 코로 조용히, 천천히'};
  return{lv:'good',k:'quiet',pk:+pk.toFixed(1)};}
function judgeHold(F,B){var v=F.filter(function(x){return !x.busy&&x.tp>=0.4;});if(v.length<6)return U('few');var run=0,best=0;
  v.forEach(function(x){if(x.hi-B.hi>=TH.LEAK_HI||x.all-B.all>=TH.LEAK_ALL){run++;if(run>best)best=run;}else run=0;});
  if(best>=TH.LEAKN)return{lv:'warn',k:'leak',why:'머물 때 숨이 새요',next:'다음엔 목은 연 채로 숨만 멈춰요'};
  return{lv:'good',k:'still'};}
function isHiss(x,B,th){var r=x.hi-B.hi;return r>=(th||TH.HISS)&&r>=(x.lo-B.lo)-TH.TILT;}
/* bc-67: 치찰음('스—')과 입으로 내쉬는 숨을 가름 — 방 소리를 뺀 5~9kHz와 1.5~3kHz의 비. 가운데 대역이 방 소리에 묻혀 모르면 '스—'가 아닌 쪽으로 봄(틀린 칭찬보다 '모름') */
function medOf(F,k){return pct(F.map(function(x){return x[k];}),0.5);}
function sFloor(HF){var h=(HF||[]).filter(function(x){return !x.busy&&x.s5!=null;}),b=FB.baseF.filter(function(x){return x.s5!=null;}),s=[],m=[];
  [h,b].forEach(function(F){if(F.length>=6){s.push(medOf(F,'s5'));m.push(medOf(F,'m2'));}});return s.length?{s:Math.max.apply(null,s),m:Math.min.apply(null,m)}:null;}
function isS(W,f){if(!f||!W.length||W[0].s5==null)return false;var a=0,b=0;W.forEach(function(x){a+=x.s5;b+=x.m2;});a/=W.length;b/=W.length;
  if(a<f.s*2)return false;return dB(a-f.s)-dB(Math.max(b,f.m)*1.122-f.m)>=TH.SHAPE;}/* 1.122 = 가운데 대역을 0.5dB 크게 잡음 */
function markS(F,HF){var f=sFloor(HF),v=F.filter(function(x){return !x.busy;});v.forEach(function(x,i){x.ss=isS(v.slice(Math.max(0,i-4),i+5),f);});}
function sPart(L){return L.length?L.filter(function(x){return x.ss;}).length/L.length:0;}
/* bc-67(사용자 12-23): 작게 낸 '스—'를 '안 들렸어요'나 '끊겼어요'로 하지 않게 — 보통 문턱(12dB)으로 못 들었거나 겨우 넘긴 때만 낮은 문턱(6dB)으로 치찰음 조각만 한 번 더 봄.
   겨우 넘긴 때는 뒤에 이어진 소리가 앞과 같은 크기(3dB 안)일 때만. 소리는 났는데 '스—'인지 모르면 탓하지도 칭찬하지도 않고 '모름'(faint) */
function judgeOut(F,B,T,HF){var a=outAt(F,B,T),b,S,h,f,q,tail;if(a.k==='few')return a;markS(F,HF);
  if(a.k!=='nohiss'){q=sPart(F.filter(function(x){return !x.busy&&isHiss(x,B);}));if(q<(a.lv==='good'?0.8:0.5))return U('faint');
    if(a.lv==='good'||a.k==='burst'||a.md-B.hi>=TH.HISS+4)return a;
    tail=F.filter(function(x){return !x.busy&&x.tp>a.last&&x.tp<T-0.3;});if(tail.length&&pct(hiOf(tail),0.5)<a.md-3)return a;}
  h=(HF||[]).filter(function(x){return !x.busy;});f=h.length>=6?Math.max(B.hi,pct(hiOf(h),0.5)):B.hi;S={lo:B.lo,hi:f,all:B.all};
  if(F.filter(function(x){return !x.busy&&isHiss(x,S,TH.SOFT);}).length*0.05<TH.SOFTS)return a;
  b=outAt(F,S,T,TH.SOFT,1);if(b.lv==='good'){b.soft=1;return b;}return a.k==='nohiss'||outAt(F,S,T,TH.SOFT).lv==='good'?U('faint'):a;}
function outAt(F,B,T,th,ss){function isH(x){return isHiss(x,B,th)&&(!ss||x.ss);}var v=F.filter(function(x){return !x.busy;});if(v.length<20)return U('few');
  var H=v.filter(isH);if(H.length<5)return{lv:'unk',k:'nohiss',why:'\'스—\' 소리가 안 들렸어요'};
  var first=H[0].tp,last=H[H.length-1].tp,gap=0,run=0,started=false,i,x;
  for(i=0;i<F.length;i++){x=F[i];if(x.busy)continue;if(isH(x)){if(started&&run>gap)gap=run;run=0;started=true;}else if(started)run+=0.05;}
  var E=H.filter(function(x){return x.tp<=first+1.5;}),L=H.filter(function(x){return x.tp>=first+2&&x.tp<=last-0.3;}),M=H.filter(function(x){return x.tp>=first+0.5&&x.tp<=last-0.3;});
  var burst=L.length>=6&&E.length>=4?mean(hiOf(E))-pct(hiOf(L),0.5):0,dev=M.length>=8?sd(hiOf(M)):0,dur=last-first+0.05;
  var o={dur:+dur.toFixed(2),last:+last.toFixed(2),gap:+gap.toFixed(2),burst:+burst.toFixed(1),sd:+dev.toFixed(1),T:T,md:pct(hiOf(H),0.5)},early=last<T-TH.EARLY;
  function R(lv,k,why,next){o.lv=lv;o.k=k;o.why=why;o.next=next;return o;}
  if(burst>=TH.BURST)return R(burst>=TH.BURST_BAD?'bad':'warn','burst','처음에 세게 나가요','다음엔 처음을 더 약하게');
  if(gap>=TH.GAP)return R(early?'bad':'warn','cut','중간에 끊겼어요','다음엔 가늘게 쭉 이어서');
  if(early)return R(last<T*0.6?'bad':'warn','early','일찍 끝났어요','다음엔 더 아껴서 천천히');
  if(dev>TH.UNEVEN)return R('warn','uneven','세기가 흔들려요','다음엔 같은 세기로 가늘게');
  return R('good','even','끝까지 고르게','다음에도 이렇게 해요');}
var LV={unk:-1,good:0,warn:1,bad:2};
function worse(a,b){return LV[b]>LV[a]?b:a;}
function judgeRound(r){if(FB.judged[r])return FB.judged[r];var B=fbBase(),R=FB.R[r],T=PHASES[2]?PHASES[2].sec:8,J;
  if(!B||!R)J={'in':U('nomic'),hold:U('nomic'),out:U('nomic'),lv:'unk'};
  else{var cx=function(m){return FB.cuts&&FB.cuts[r+':'+m];};J={'in':cx('in')?U('cut'):judgeIn(R['in'],B),hold:cx('hold')?U('cut'):judgeHold(R.hold,B),out:cx('out')?U('cut'):judgeOut(R.out,B,T,R.hold)};J.lv=worse(worse(worse('unk',J['in'].lv),J.hold.lv),J.out.lv);if(J.lv==='good'&&J.out.lv!=='good')J.lv='unk';/* bc-67: '스—'가 확인된 판만 초록 */
    J.n={'in':R['in'].length,hold:R.hold.length,out:R.out.length,busy:R['in'].concat(R.hold,R.out).filter(function(x){return x.busy;}).length};}
  FB.judged[r]=J;var d=document.querySelectorAll('#progDots i')[r];if(d&&J.lv!=='unk')d.setAttribute('data-brq',J.lv);return J;}
function fbPhase(ph){if(!FB.on)return;if(ph.mode==='in'&&ph.round>0&&!FB.judged[ph.round-1])judgeRound(ph.round-1);}
/* 세 판을 묶음: 갈래(들숨·멈춤·날숨)마다 가장 많이 나온 결과(같으면 더 나쁜 쪽), 판 수의 절반 이상일 때만 그 문제로 봄 */
function pickCat(list){var m={},best=null,n=0;list.forEach(function(j){if(!j||j.lv==='unk')return;n++;var k=j.k;if(!m[k])m[k]={c:0,j:j};m[k].c++;if(LV[j.lv]>LV[m[k].j.lv])m[k].j=j;});
  if(!n)return U('none');for(var k in m){var e=m[k];if(!best||e.c>best.c||(e.c===best.c&&LV[e.j.lv]>LV[best.j.lv]))best=e;}
  if(best.j.lv!=='good'&&best.c*2<n){var g=null;list.forEach(function(j){if(j&&j.lv==='good'&&!g)g=j;});if(g)return g;}return best.j;}
function fbFinish(){if(!FB.on)return null;for(var r=0;r<3;r++)if(FB.R[r]||FB.listen)judgeRound(r);
  var J=[0,1,2].map(function(r){return FB.judged[r]||null;}),has=FB.mic==='on'&&!!FB.base;
  var res={mic:has?'on':(FB.mic==='denied'?'denied':FB.mic==='on'?'nobase':FB.mic||'off'),lost:FB.lost,base:FB.base,
    rounds:J.map(function(j){return j?j.lv:'unk';}),
    out:has?pickCat(J.map(function(j){return j&&j.out;})):U('nomic'),'in':has?pickCat(J.map(function(j){return j&&j['in'];})):U('nomic'),hold:has?pickCat(J.map(function(j){return j&&j.hold;})):U('nomic'),
    detail:J};
  /* bc-67: 세 판 중 두 판 넘게 '스—'가 확인됐을 때만 좋다고 함 */
  var qn=0,hn=0;J.forEach(function(j){if(!j)return;if(j.out.k==='nohiss')qn++;else if(j.out.lv!=='unk')hn++;});res.quiet=qn>=2&&!hn;res.heard=hn;
  fbStop(false);FB.on=false;FB.res=res;return res;}

/* bc-67: 완료 화면의 '마지막 숨이 제일 길었어요'가 정말 맞는지 — 세 판의 '스—' 길이를 모두 쟀고 마지막이 0.3초 넘게 길 때만 true, 아니면 false, 못 쟀으면 null.
   작게 내서 낮은 문턱으로 잰 판(soft)이 섞이면 길이를 견줄 수 없어 null */
function fbLongest(res){res=res||FB.res;if(!res||res.mic!=='on'||res.lost)return null;var D=(res.detail||[]).map(function(j){return j&&j.out&&j.out.lv!=='unk'&&!j.out.soft&&j.out.dur!=null?j.out.dur:null;});
  if(D.length<3||D[0]==null||D[1]==null||D[2]==null)return null;return res.detail[2].out.k!=='cut'&&D[2]>=Math.max(D[0],D[1])+0.3;}
window.bcLastLongest=function(){return fbLongest()===true;};

/* ---------- (4) 판정: 질문(그림 단추 2개) ---------- */
var IC={/* 질문 그림: 네이비 선, 단계 색 칠 */
  shUp:'<svg viewBox="0 0 96 96" fill="none" stroke="'+NAVY+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="30" r="12" fill="#F2E3D5"/><path d="M18 58 Q22 40 36 46 L48 50 L60 46 Q74 40 78 58" fill="#FF8369" fill-opacity=".35"/><path d="M22 34v-12m-5 5l5-5 5 5M74 34v-12m-5 5l5-5 5 5"/><path d="M26 86V66M70 86V66"/></svg>',
  shDown:'<svg viewBox="0 0 96 96" fill="none" stroke="'+NAVY+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><circle cx="48" cy="28" r="12" fill="#F2E3D5"/><path d="M14 62 Q16 52 30 52 L48 50 L66 52 Q80 52 82 62" fill="#9CBFE9" fill-opacity=".5"/><path d="M10 44h76" stroke-dasharray="4 6" stroke-width="2.5"/><path d="M24 88V70M72 88V70"/></svg>',
  wide:'<svg viewBox="0 0 96 96" fill="none" stroke="'+NAVY+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M34 14 Q22 48 30 82 H66 Q74 48 62 14" fill="#9CBFE9" fill-opacity=".55"/><path d="M20 50H6m6-6l-6 6 6 6M76 50h14m-6-6l6 6-6 6"/></svg>',
  narrow:'<svg viewBox="0 0 96 96" fill="none" stroke="'+NAVY+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M40 14 Q34 48 38 82 H58 Q62 48 56 14" fill="#C3BDE9" fill-opacity=".55"/><path d="M22 44l12 12M34 44L22 56M62 44l12 12M74 44L62 56" stroke-width="3.5"/></svg>',
  left:'<svg viewBox="0 0 96 96" fill="none" stroke="'+NAVY+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="30" y="12" width="36" height="74" rx="12"/><rect x="34" y="44" width="28" height="38" rx="8" fill="#9CBFE9" stroke="none"/><path d="M38 44h20" stroke-width="3"/></svg>',
  empty:'<svg viewBox="0 0 96 96" fill="none" stroke="'+NAVY+'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><rect x="30" y="12" width="36" height="74" rx="12"/><rect x="34" y="76" width="28" height="6" rx="3" fill="#FF8369" stroke="none"/><path d="M48 30v22m-8-8l8 8 8-8" stroke="#E5484D"/></svg>',
  good:'<svg viewBox="0 0 84 84" fill="none" stroke="'+NAVY+'" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="42" cy="42" r="36" stroke-width="5"/><path d="M25 43l11 11 23-24"/></svg>',
  warn:'<svg viewBox="0 0 84 84" fill="none" stroke="'+NAVY+'" stroke-width="7" stroke-linecap="round"><circle cx="42" cy="42" r="36" stroke-width="5"/><path d="M42 24v24"/><circle cx="42" cy="60" r="2" fill="'+NAVY+'"/></svg>',
  bad:'<svg viewBox="0 0 84 84" fill="none" stroke="'+NAVY+'" stroke-width="7" stroke-linecap="round"><circle cx="42" cy="42" r="36" stroke-width="5"/><path d="M29 29l26 26M55 29L29 55"/></svg>',
  none:'<svg viewBox="0 0 84 84" fill="none" stroke="'+NAVY+'" stroke-width="6" stroke-linecap="round"><circle cx="42" cy="42" r="36" stroke-width="5"/><path d="M33 33a9 9 0 1 1 13 8c-3 2-4 4-4 7"/><circle cx="42" cy="60" r="2" fill="'+NAVY+'"/></svg>',
  next:'<svg viewBox="0 0 26 26" fill="none" stroke="'+NAVY+'" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13h15m-6-6l6 6-6 6"/></svg>'};
var QS=[
  {id:'shoulder',q:'어깨가 올라갔나요?',a:[{t:'예',ic:'shUp',lv:'warn',k:'shoulder',why:'어깨가 올라갔어요',next:'다음엔 어깨는 그대로, 옆구리로'},{t:'아니요',ic:'shDown',lv:'good',k:'ok',good:'어깨가 그대로였어요'}]},
  {id:'wide',q:'배와 갈비뼈 옆이 넓어졌나요?',a:[{t:'예',ic:'wide',lv:'good',k:'ok',good:'배와 옆이 넓어졌어요'},{t:'아니요',ic:'narrow',lv:'warn',k:'narrow',why:'배와 옆이 안 넓어졌어요',next:'다음엔 손을 옆구리에 얹고 들이쉬어요'}]},
  {id:'left',q:'끝에 숨이 남았나요?',a:[{t:'남았어요',ic:'left',lv:'good',k:'ok',good:'끝까지 숨이 남았어요'},{t:'모자랐어요',ic:'empty',lv:'warn',k:'short',why:'끝에 숨이 모자랐어요',next:'다음엔 처음을 더 약하게'}]}];
var OV=null;
/* bc-67: 결과를 닫을 때 뒤에 깔린 시트가 드러나 내려가던 것 — 시트는 움직임 없이 치우고 완료 화면을 연 뒤, 결과 층만 옅어지며 사라짐 */
function fbLeave(sb){var ov=OV,dim=$('sheetDim');OV=null;/* 화면을 옮길 때 fbClose가 먼저 지우지 않게 */
  sb.classList.add('bc67-cut');if(dim)dim.classList.add('bc67-cut');
  try{$('sheetBtn').click();}catch(e){if(window.console)console.warn(e);}
  void sb.offsetWidth;setTimeout(function(){sb.classList.remove('bc67-cut');if(dim)dim.classList.remove('bc67-cut');},60);
  function off(){if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);}
  if(!ov)return;if(reducedM()){off();return;}ov.classList.add('bc67-out');setTimeout(off,200);}
function fbClose(){if(OV&&OV.parentNode)OV.parentNode.removeChild(OV);OV=null;}
function fbAsk(res){fbClose();var qi=(+LS.get('bc3_br_qi',0)||0)%QS.length,Q=QS[qi];LS.set('bc3_br_qi',(qi+1)%QS.length);
  OV=document.createElement('div');OV.className='brf';OV.setAttribute('role','dialog');OV.setAttribute('aria-modal','true');OV.setAttribute('aria-label','숨 쉬기 판정');
  var h='<div class="brf-in q"><h2 id="brfQ">'+Q.q+'</h2><div class="brf-two">';
  Q.a.forEach(function(a,i){h+='<button type="button" class="brf-opt" data-a="'+i+'">'+IC[a.ic]+'<span>'+a.t+'</span></button>';});
  h+='</div><button type="button" class="brf-skip" data-a="-1">모르겠어요</button></div>';OV.innerHTML=h;document.body.appendChild(OV);
  OV.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-a]');if(!b)return;if(window.buzz)try{buzz();}catch(x){}
    var ai=+b.getAttribute('data-a');fbShow(res,Q,ai>=0?Q.a[ai]:null);});
  try{OV.querySelector('.brf-opt').focus();}catch(e){}}
/* 합치기: 날숨·들숨·멈춤(마이크) + 답(질문). 가장 나쁜 것이 결과 색. 마이크와 답이 같은 문제를 가리키면 한 단계 올림(노랑→빨강).
   이유·고칠 점은 가장 나쁜 것 하나(같으면 날숨 → 들숨 → 멈춤 → 답 순) */
function fbMerge(res,Q,A){var items=[res.out,res['in'],res.hold].filter(function(j){return j&&j.lv!=='unk';}),ans=A?{lv:A.lv,k:A.k,why:A.why,next:A.next}:null;
  if(ans){var agree=(ans.k==='shoulder'&&res['in'].k==='gasp')||(ans.k==='short'&&(res.out.k==='burst'||res.out.k==='early'))||(ans.k==='narrow'&&res['in'].k==='gasp');
    if(agree){ans.lv='bad';}items.push(ans);}
  var on=res.mic==='on'||res.mic==='nobase',none={v:'none',big:'모름',why:on&&res.quiet?'\'스—\' 소리가 안 들렸어요':'이번엔 판정할 수 없었어요',sub:A&&A.good?A.good:'',next:on?'휴대폰을 입 가까이 두고 다시 해요':'마이크를 켜고 다시 해 봐요'};
  if(!items.length)return none;
  var top=items[0];items.forEach(function(j){if(LV[j.lv]>LV[top.lv])top=j;});
  if(top.lv==='good'&&(res.out.lv!=='good'||!(res.heard>=2)))return none;/* bc-67: '스—'를 들었을 때만 '잘 쉬었어요'. 못 들었으면 나쁘다고 하지 않고 모름 */
  if(top.lv==='good'){var w=res.out.lv==='good'?'끝까지 고르게 내쉬었어요':A&&A.good?A.good:'세 번 다 했어요';return{v:'good',big:'잘 쉬었어요',why:w,next:'다음에도 이렇게 해요'};}
  return{v:top.lv,big:top.lv==='bad'?'다시 해 봐요':'조금만 고쳐요',why:top.why,sub:top.sub||'',next:top.next};}
/* 최종리뷰 12-13(레슨 선생 3): 결과 화면 표현만 부드럽게 — 판정 계산(judge*·fbMerge)과 저장값은 그대로.
   빨강 큰 ✕는 정말 안 된 경우만: 판 대부분이 빨강(초보·첫날은 세 판 모두 빨강). 그 밖의 빨강은 노랑 + '잘했어요, 이것만 하나' */
function fbFirstDay(L){var d=new Date(),k=d.toDateString();for(var i=0;i<L.length;i++){if(L[i]&&typeof L[i].t==='number'&&new Date(L[i].t).toDateString()!==k)return false;}return true;}
function fbSoft(M,res,firstDay){if(!M||(M.v!=='bad'&&M.v!=='warn'))return M;
  var soft=firstDay||typeof level==='undefined'||level!=='expert',R=(res&&res.rounds)||[],badN=0,doneN=0;
  R.forEach(function(v){if(v==='bad')badN++;if(v&&v!=='unk')doneN++;});
  var reallyBad=M.v==='bad'&&badN>=(soft?3:2);
  if(reallyBad)return M;
  var o={v:'warn',big:soft?'잘했어요, 이것만 하나':'조금만 고쳐요',why:M.why,sub:M.sub||'',next:M.next};
  if(soft&&R.length>=3&&!(res&&res.lost))o.sub=(o.sub?o.sub+' · ':'')+'3번 끝까지 따라 했어요';
  return o;}
function fbShow(res,Q,A){var M=fbMerge(res,Q,A),rec={t:Date.now(),v:M.v,why:M.why,next:M.next,mic:res.mic,lost:!!res.lost,ear:earOn(),
    rounds:res.rounds,out:res.out.k,outLv:res.out.lv,'in':res['in'].k,hold:res.hold.k,q:Q.id,a:A?A.k:null,target:PHASES[2]?PHASES[2].sec:8,
    m:res.out&&res.out.dur!=null?{dur:res.out.dur,gap:res.out.gap,burst:res.out.burst,sd:res.out.sd}:null};
  var L=LS.get('bc3_br_fb',[]);if(!Array.isArray(L))L=[];var firstDay=fbFirstDay(L);L.push(rec);if(L.length>60)L=L.slice(-60);LS.set('bc3_br_fb',L);
  if(!OV)return;M=fbSoft(M,res,firstDay);/* 최종리뷰 12-13: 기록(rec.v)은 판정 그대로, 화면 표현만 */var dots='';if(res.mic==='on')res.rounds.forEach(function(v){dots+='<i class="'+(v==='unk'?'':v)+'"></i>';});
  var micLine=res.mic==='on'?'':'<div class="brf-sub">소리 판정: 모름</div>';
  OV.innerHTML='<div class="brf-in"><div class="brf-res"><div class="brf-face '+M.v+'" role="status">'+IC[M.v]+'<div class="brf-big">'+M.big+'</div><div class="brf-why">'+M.why+'</div>'+(M.sub?'<div class="brf-sub">'+M.sub+'</div>':'')+micLine+'</div>'+
    '<div style="display:flex;flex-direction:column;gap:14px"><div class="brf-next">'+IC.next+'<span>'+M.next+'</span></div>'+(dots?'<div class="brf-dots" aria-label="판마다 결과">'+dots+'</div>':'')+
    '<button type="button" class="brf-btn" id="brfGo">다음</button></div></div></div>';
  var go=OV.querySelector('#brfGo');go.addEventListener('click',function(){if(window.buzz)try{buzz();}catch(x){}var sb=$('sheet');if(sb&&sb.classList.contains('on')&&$('sheetBtn'))fbLeave(sb);else fbClose();});
  try{go.focus();}catch(e){}}
try{stageSync();}catch(e){}

window.BCBreath={longest:fbLongest,stop:function(){stopSounds();stopCards();},sndOn:sndOn,state:BR,fb:FB,th:TH,stage:STG,judge:{round:judgeRound,merge:fbMerge,out:judgeOut,'in':judgeIn,hold:judgeHold,base:fbBase},log:function(){return LS.get('bc3_br_fb',[]);}};
})();
