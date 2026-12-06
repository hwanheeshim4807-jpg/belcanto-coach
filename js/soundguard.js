/* 소리 지킴이: 한 번에 한 곳에서만 소리가 나게.
   - 화면을 옮기면(go) 나던 소리를 모두 멈춤
   - 탭을 숨기거나 다른 창으로 가면 멈춤
   - 다른 탭·창·디자인랩 버전에서 소리를 내기 시작하면 여기 소리는 멈춤 (같은 주소끼리, BroadcastChannel)
   맨 먼저 불러야 함: 다른 스크립트보다 위에 <script src="js/soundguard.js">.
   마이크 녹음은 건드리지 않음(소리를 '내는' 것만 멈춤). */
(function(){
  'use strict';
  if(window.SoundGuard)return;
  var nodes=new Set(),media=new Set(),stops=[],me=Math.random().toString(36).slice(2),lastSay=0;
  var ch=null;try{ch=new BroadcastChannel('bc-sound');}catch(e){}

  function announce(){var t=Date.now();if(t-lastSay<400)return;lastSay=t;if(ch)try{ch.postMessage({k:'play',from:me});}catch(e){}}

  /* 소리 내는 모든 노드의 start를 기록 */
  function patch(proto){if(!proto||Object.prototype.hasOwnProperty.call(proto,'__sg'))return;proto.__sg=1;var st=proto.start;if(!st)return;
    proto.start=function(){nodes.add(this);var n=this;
      n.addEventListener&&n.addEventListener('ended',function(){nodes.delete(n);});announce();return st.apply(this,arguments);};}
  /* AudioBufferSourceNode는 start(when,offset,duration)를 따로 가져서 부모만 고치면 빠짐 → 각자 고침 */
  ['AudioScheduledSourceNode','OscillatorNode','AudioBufferSourceNode','ConstantSourceNode'].forEach(function(k){
    if(window[k]&&Object.prototype.hasOwnProperty.call(window[k].prototype,'start'))patch(window[k].prototype);});

  /* <audio>·new Audio() 재생 기록 */
  if(window.HTMLMediaElement&&!HTMLMediaElement.prototype.__sg){HTMLMediaElement.prototype.__sg=1;var pl=HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play=function(){media.add(this);announce();return pl.apply(this,arguments);};}

  function stopAll(why){
    stops.forEach(function(f){try{f(why);}catch(e){}});
    nodes.forEach(function(n){try{n.stop(0);}catch(e){}try{n.disconnect();}catch(e){}});nodes.clear();
    media.forEach(function(a){try{a.pause();}catch(e){}});media.clear();}

  /* 각 기능이 가진 '멈추기'를 등록 (반복 예약을 끊기 위해). 없으면 건너뜀 */
  function register(f){if(typeof f==='function')stops.push(f);}
  register(function(){if(typeof sgStopDemo==='function')sgStopDemo();});
  register(function(){if(typeof mrStopPlay==='function')mrStopPlay();});
  register(function(){if(typeof nbStopAudio==='function')nbStopAudio();});
  register(function(){if(window.CH_stopAll)window.CH_stopAll();});

  if(ch)ch.onmessage=function(e){var d=e.data||{};if(d.k==='play'&&d.from!==me)stopAll('other');};
  document.addEventListener('visibilitychange',function(){if(document.hidden)stopAll('hidden');});
  window.addEventListener('pagehide',function(){stopAll('leave');});

  window.SoundGuard={stopAll:stopAll,register:register,count:function(){return nodes.size+media.size;}};
})();
