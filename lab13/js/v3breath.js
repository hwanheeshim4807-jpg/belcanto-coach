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
  o.connect(g);g.connect(dest(c));o.start(t);o.stop(t+0.2);BR.nodes.push(o);o.onended=function(){var i=BR.nodes.indexOf(o);if(i>=0)BR.nodes.splice(i,1);};}
function later(fn,ms){BR.timers.push(setTimeout(fn,ms));}
function stopNoise(){BR.nodes.slice().forEach(function(n){try{n.stop();}catch(e){}});BR.nodes=[];}
function hush(){try{if(BR.say)BR.say.stop();}catch(e){}BR.say=null;if(BR.tts){BR.tts=null;try{speechSynthesis.cancel();}catch(e){}}}
function stopSounds(){BR.timers.forEach(clearTimeout);BR.timers=[];stopNoise();hush();}

/* 녹음 안내 목소리: 옛 앱 TR_CLIP과 같은 문장 → 이 레슨에 맞는 4개만 씀(br_r1~3은 "n초, 화면을 눌러요"라 이 흐름과 안 맞음) */
var CLIP={count:'br_count'/* 셋 세고 들이쉬어요 */,'in':'br_in'/* 코로 들이쉬세요 */,hold:'br_hold'/* 멈추고, 삑 하면 내쉬어요. */,end:'br_end'/* 끝났어요. 수고했어요. */};
function prefetch(){for(var k in CLIP){(function(n){if(BR.raw[n])return;BR.raw[n]=fetch('audio/guide/'+n+'.mp3').then(function(r){return r.ok?r.arrayBuffer():null;}).catch(function(){return null;});})(CLIP[k]);}}
function decodeAll(){var c=ctx();if(!c)return;prefetch();for(var k in CLIP){(function(n){if(BR.buf[n])return;BR.buf[n]='loading';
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
function say(key){if(maleTeacher()&&sayTts(key))return true;
  var c=ctx(),b=BR.buf[CLIP[key]];if(!c||!b||typeof b==='string')return false;hush();
  var s=c.createBufferSource(),g=c.createGain();g.gain.value=1;s.buffer=b;s.connect(g);g.connect(dest(c));s.start();BR.say=s;s.onended=function(){if(BR.say===s)BR.say=null;};return true;}

/* =========================================================
   2. 레슨 흐름에 소리 입히기 (디자인 함수 감싸기)
   ========================================================= */
function lessonOn(){return typeof running!=='undefined'&&running;}
function phaseNow(){if(typeof PHASES==='undefined'||typeof startTs==='undefined')return null;var per=0,i;for(i=0;i<PHASES.length;i++)per+=PHASES[i].sec;
  var el=(Date.now()-startTs)/1000,round=Math.floor(el/per);if(round>=3)return null;var inR=el-round*per,acc=0;
  for(i=0;i<PHASES.length;i++){if(inR<acc+PHASES[i].sec)return{round:round,idx:i,mode:PHASES[i].mode,left:PHASES[i].sec-(inR-acc)};acc+=PHASES[i].sec;}return null;}
function onPhase(ph){stopNoise();BR.lastN=0;
  if(ph.mode==='in'){if(ph.round===0)beep('hi');if(sndOn())breath('in',ph.left);say('in');}
  else if(ph.mode==='hold'){say('hold');}
  else if(ph.mode==='out'){beep('hi');if(sndOn())breath('hiss',ph.left);}}
function phaseWatch(){if(!lessonOn())return;var ph=phaseNow();if(!ph)return;BR.cur=ph;var key=ph.round+':'+ph.idx;
  if(key!==BR.key){BR.key=key;onPhase(ph);}
  if(ph.mode==='hold'){var n=Math.ceil(ph.left);if(n>=1&&n<=3&&n!==BR.lastN){BR.lastN=n;beep('soft');}}}

var _tick=window.tick;
if(_tick)window.tick=function(){var r=_tick.apply(this,arguments);try{phaseWatch();}catch(e){}return r;};
var _begin=window.beginRun;
if(_begin)window.beginRun=function(){var was=lessonOn(),r=_begin.apply(this,arguments);
  if(!was&&lessonOn()){stopSounds();BR.key='';decodeAll();
    /* 디자인 카운트(3 → 2 → 1, 0.8초 간격)에 삑. 안내 목소리가 준비돼 있으면 "셋 세고 들이쉬어요"를 먼저 */
    var voiced=say('count');[0,800,1600].forEach(function(ms,i){later(function(){if(lessonOn()&&!(voiced&&i<2))beep();},ms);});}
  return r;};
var _stopL=window.stopLesson;
if(_stopL)window.stopLesson=function(){stopSounds();BR.key='';BR.cur=null;return _stopL.apply(this,arguments);};
var _finish=window.finishRun;
if(_finish)window.finishRun=function(){stopSounds();BR.key='';BR.cur=null;var r=_finish.apply(this,arguments);decodeAll();say('end');return r;};
var _show=window.show;
if(_show)window.show=function(v){var cur=typeof current!=='undefined'?current:null;
  if(cur==='lesson'&&v!=='lesson'){if(lessonOn()&&window.stopLesson)window.stopLesson();if(v==='done'){BR.timers.forEach(clearTimeout);BR.timers=[];stopNoise();}else stopSounds();}/* 결과 화면으로 갈 때는 "끝났어요. 수고했어요."가 끝까지 들리게 */
  if(v==='lesson')prefetch();
  return _show.apply(this,arguments);};
document.addEventListener('visibilitychange',function(){if(document.hidden){stopSounds();BR.key=BR.key?'x':'';stopCards();if(window.BCCards&&BCCards.stop)try{BCCards.stop();}catch(e){}}});

/* 숨소리 켬/끔 단추: 레슨 카드 오른쪽 위 작은 단추 */
var css=document.createElement('style');
css.textContent='.br-snd{position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:9999px;border:1px solid #E5E8EB;background:#fff;display:flex;align-items:center;justify-content:center;color:#8B95A1;padding:0;z-index:2;font-family:Pretendard Variable,sans-serif;cursor:pointer}'+
  '.br-snd[aria-pressed="true"]{color:'+TEAL+';border-color:rgba(9,19,31,.45)}.br-snd svg{width:20px;height:20px}.br-snd:active{transform:scale(.95)}'+
  '.xr-host.br-on .labels{opacity:.22;transition:opacity .3s}.xr-host.br-on .l-dia,.xr-host.br-on .ld-dia,.xr-host.br-on .ldd-dia{opacity:0}'+
  '@media (orientation:portrait){#view-lesson .body-card .xr-host{width:min(100%,calc((100dvh - 372px) * 0.63))}}'+
  '@media (orientation:landscape) and (max-height:560px){#view-lesson.on{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);column-gap:20px;align-content:start}'+
  '#view-lesson .body-card{grid-column:1;grid-row:1/span 3;padding:10px 8px 6px}#view-lesson .prog{grid-column:2;grid-row:1;margin:6px 0 12px}#view-lesson .bella-row{grid-column:2;grid-row:2;align-self:start}#view-lesson .seg-wrap{grid-column:2;grid-row:3;align-self:start}'+
  '#view-lesson .body-card .xr-host{width:min(100%,calc((100dvh - 168px) * 0.63))}#view-lesson .body-card .xr-cap{display:none}#view-lesson .phase{padding-top:0}}'+
  '.xr-light .brx text{fill:#fff}.xr-light .brx text.brx-note{fill:#8B95A1}';
document.head.appendChild(css);
function sndIcon(on){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" fill-opacity=".15"/>'+
  (on?'<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 7a7 7 0 0 1 0 10"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>')+'</svg>';}
(function(){var card=$('card');if(!card)return;var b=document.createElement('button');b.type='button';b.className='br-snd';b.id='brSndBtn';
  function paint(){var on=sndOn();b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('aria-label',on?'숨소리 켜짐. 누르면 꺼요':'숨소리 꺼짐. 누르면 켜요');b.title=on?'숨소리 켬':'숨소리 끔';b.innerHTML=sndIcon(on);}
  b.addEventListener('click',function(e){e.stopPropagation();var on=!sndOn();LS.set('bc3_brsnd',on);paint();
    if(!on){stopNoise();}else if(lessonOn()&&BR.cur){var ph=phaseNow();if(ph&&(ph.mode==='in'||ph.mode==='out')){stopNoise();breath(ph.mode==='in'?'in':'hiss',ph.left);}}});
  paint();card.appendChild(b);})();

/* =========================================================
   3. 해부도 과장 — 레슨 그림(#view-lesson 안 XRay)에만
   ========================================================= */
var DMAX=1.45,RMAX=2.6,BMAX=2.2;/* 평소(1)보다: 횡격막 1.45배(더 내리면 돔이 뒤집혀 보여 멈춤), 갈비뼈 2.6배, 배 2.2배 */
var _draw=window.draw;
if(_draw)window.draw=function(p,mode){BR.mode=mode||'';BR.p=+p||0;return _draw.apply(this,arguments);};
function ez(u){return u<=0?0:u>=1?1:u*u*(3-2*u);}
function exag(mode,p,P0){var P={};for(var k in P0)P[k]=P0[k];P.sh=0;P.air=0;P.amp=0;P.wave=0;P.ring=0;P.ten=0;P.th=0;P.leak=0;P.lo=4;P.pw=17;P.fx=null;
  if(mode==='in'){var e=ez(p);P.dd=DMAX*e;P.r=RMAX*e;P.b=BMAX*e;P.gap=14;}
  else if(mode==='hold'){P.dd=DMAX;P.r=RMAX;P.b=BMAX;P.gap=8;}
  else if(mode==='out'){var u=1-p;/* 날숨: 배·횡격막은 천천히 고르게, 갈비뼈는 넓게 버티다 맨 끝에만 돌아옴 */
    P.dd=DMAX*(1-u);P.b=BMAX*(1-u);P.r=u<0.85?RMAX*(1-0.08*u/0.85):RMAX*0.92*(1-ez((u-0.85)/0.15));P.gap=6;}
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
  if(O._ap!==ap){O._ap=ap;if(ap){O.air.setAttribute('d',ap);try{O.len=O.air.getTotalLength();}catch(e){O.len=0;}}}
  if(ap&&O.len){A(O.air,{opacity:0.8,'stroke-dashoffset':(-t*(mode==='in'?28:18))%9});
    var sp=mode==='in'?0.42:0.22;O.dots.forEach(function(c,k){var s=(t*sp+k/O.dots.length)%1,pt=O.air.getPointAtLength(s*O.len);A(c,{cx:pt.x,cy:pt.y,opacity:Math.sin(Math.PI*s)});});}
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

window.BCBreath={stop:function(){stopSounds();stopCards();},sndOn:sndOn,state:BR};
})();
