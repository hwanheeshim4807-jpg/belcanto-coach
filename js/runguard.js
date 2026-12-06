/* 연습 지킴이: 화면을 옮기거나 탭을 숨기면, 돌고 있던 연습(단계별 레슨·노래·호흡·따라 부르기·녹음)도 함께 멈춘다.
   소리 지킴이(soundguard.js)는 '나던 소리'만 끊어서, 연습의 반복이 속으로 계속 돌며 다른 화면에서 소리를 다시 내거나
   하지 않은 단계가 '했어요'로 찍히는 일이 있었다. main.js 뒤, final.js 앞에 부른다. (총괄 담당 파일) */
(function(){
  'use strict';
  /* 디자인랩의 '처음 여는 사람처럼 다시 보기': 주소에 ?fresh=1 이 붙어 오면 저장한 것을 모두 지우고 처음 상태로 다시 연다 */
  try{if(/[?&]fresh=1/.test(location.search)){localStorage.clear();location.replace(location.pathname);return;}}catch(e){}
  function running(){try{return !!(S.busy||S.recording||S.sink||(typeof LZ!=='undefined'&&LZ.running)||(typeof SG!=='undefined'&&SG.running)||(typeof TR!=='undefined'&&TR.running)||(typeof MR!=='undefined'&&MR.running)||(typeof R!=='undefined'&&R.running)||(typeof VZ!=='undefined'&&VZ.busy));}catch(e){return false;}}
  function stopRuns(){if(!running())return false;
    try{S.abort=true;if(S.sinkEnd)S.sinkEnd();}catch(e){}
    try{if(typeof LZ!=='undefined')LZ.running=false;}catch(e){}
    try{if(typeof SG!=='undefined')SG.running=false;}catch(e){}
    try{if(typeof R!=='undefined')R.running=false;}catch(e){}
    try{if(typeof TR!=='undefined')TR.running=false;}catch(e){}
    try{if(typeof MR!=='undefined'&&MR.running&&typeof mrStopRun==='function')mrStopRun();}catch(e){}
    try{if(typeof VZ!=='undefined'&&VZ.busy&&typeof vzStop==='function')vzStop();}catch(e){}
    try{if(S.recording&&typeof stopTake==='function')stopTake();}catch(e){}
    try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}
    return true;}
  /* '멈추기' 단추: 연습만 멈추고 이미 예약된 반주·예시 소리는 끝까지 나던 것을 함께 끊는다 */
  var STOP_IDS={lvStop:1,sgStop:1,mrStop:1,rtStop:1};
  document.addEventListener('click',function(e){var b=e.target&&e.target.closest?e.target.closest('button'):null;if(!b||!STOP_IDS[b.id])return;
    setTimeout(function(){if(window.SoundGuard)SoundGuard.stopAll('stop');try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(x){}},0);},true);
  window.stopRuns=stopRuns;window.runsActive=running;
  if(window.SoundGuard)SoundGuard.register(function(why){if(why==='view'||why==='hidden'||why==='leave'||why==='other')stopRuns();});
})();
