/* fb13(12-13): 어디서나 바로 나가기 — 오른쪽 위 고정 빨간 ✕ (공통)
   - 붙는 곳: 노래방(악보 확인·부르기·결과), 곡 화면, 숨 쉬기 레슨, 풀기, 소리 내기, 부르면서 확인하기, 비브라토, 후두, 턱 열기, 모음, 이론 카드 레슨
   - 누르면: 재생·마이크·타이머·음성합성·예시 소리를 모두 멈추고(결과는 저장 안 함) 그 화면의 위 목록으로
     노래방 → 곡 목록 · 곡 화면/연습 화면 → 연습 탭 · 숨 쉬기 레슨 → 그 레슨을 연 탭 · 이론 레슨 → 이론 목록
     단, 오늘 화면에서 들어온 연습(BCTodayV13.flow())은 모두 오늘로(최종리뷰 12-13)
   - 각 화면의 멈춤 함수는 전역 stopAll(모든 화면이 감싸 둠)로 부르고, 노래방은 BCKaraoke.close, 남은 것은 공통으로 멈춤
   화면 파일은 건드리지 않고 화면 id만 봄. var/function만 씀 */
(function(){
if(window.BCClose13)return;
var PRACTICE={song:1,neck:1,sound:1,voice:1,vibrato:1,larynx:1,resonance:1,vowel:1};
var ON={lesson:1,'theory-detail':1};for(var k in PRACTICE)ON[k]=1;
function $(id){return document.getElementById(id);}
function cur(){return typeof current!=='undefined'?current:'';}
function krOpen(){var d=$('krScr');return !!(d&&!d.hidden);}

var btn=document.createElement('button');btn.type='button';btn.id='v13X';btn.className='v13x';btn.hidden=true;
btn.setAttribute('aria-label','바로 나가기');
btn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/></svg>';
document.body.appendChild(btn);

var neckTab=false;document.addEventListener('click',function(e){var t=e.target&&e.target.closest&&e.target.closest('.tab');if(t)neckTab=t.getAttribute('data-tab')==='neck';},true);
function want(){if(krOpen())return 'kr';var v=cur();if(v!=='neck')neckTab=false;if(v==='neck'&&neckTab)return '';/* bc-57: 준비는 이제 탭 화면 — 아래 탭으로 들어오면 ✕ 없음, 노래 탭 흐름으로 들어오면 ✕ */return ON[v]?v:'';}
var last='';
function sync(){var w=want(),on=!!w;if(btn.hidden===on)btn.hidden=!on;
  if(w!==last){last=w;document.documentElement.setAttribute('data-v13x',w);}}
setInterval(function(){if(!document.hidden)sync();},250);sync();
/* bc-67: 노래방은 화면 이동 없이 덮이므로, 열리고 닫히는 순간 바로 ✕를 맞춤 */
(function(){if(!window.MutationObserver)return;var seen=null;
  function hook(){var d=$('krScr');if(!d||d===seen)return;seen=d;new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['hidden']});sync();}
  new MutationObserver(hook).observe(document.body,{childList:true});hook();})();
/* 화면을 돌리거나 크기가 바뀌면 바로 다시 맞춤(자리는 CSS right/top만 씀 — px로 재는 값 없음) */
window.addEventListener('resize',sync);window.addEventListener('orientationchange',function(){sync();setTimeout(sync,300);});
if(window.visualViewport)visualViewport.addEventListener('resize',sync);
if(typeof window.show==='function'){var _sh=window.show;window.show=function(){var r=_sh.apply(this,arguments);try{sync();}catch(e){}return r;};}

/* 모두 멈춤(결과 저장 없음) */
function stopEverything(){
  var kr=krOpen();
  try{if(window.BCKaraoke&&kr&&BCKaraoke.close)BCKaraoke.close();}catch(e){}
  try{if(typeof window.stopAll==='function')window.stopAll();}catch(e){}
  try{if(window.BCDrills&&BCDrills.stopMine)BCDrills.stopMine();if(window.BCDrills&&BCDrills.exStop)BCDrills.exStop();}catch(e){}
  try{if(window.speechSynthesis)speechSynthesis.cancel();}catch(e){}
  try{if(window.BCTTS)BCTTS.stop();}catch(e){}
  try{if(window.BCSound&&BCSound.stop)BCSound.stop();}catch(e){}
  try{var M=window.BCMic;if(M&&(M.on||M.pending)&&M.stop)M.stop();}catch(e){}
  try{[].forEach.call(document.querySelectorAll('audio,video'),function(a){try{a.pause();}catch(e){}});}catch(e){}
  try{if(typeof window.closeSheet==='function')closeSheet();}catch(e){}
  try{if(window.poseState&&window.poseState.forEach)poseState.forEach(function(st,i){if(st&&st.running){st.running=false;try{poseRender(i);}catch(e){}}});}catch(e){}}/* 최종리뷰 12-13: 풀기 카드 타이머도 멈춤 */
function tabOn(){var t=document.querySelector('.tab.on');return t?t.getAttribute('data-tab'):'';}
/* 최종리뷰 12-13(레슨 선생 2): 오늘 화면에서 들어온 연습(오늘 흐름)이면 어디서든 오늘로 */
function fromToday(){try{return !!(window.BCTodayV13&&BCTodayV13.flow&&BCTodayV13.flow());}catch(e){return false;}}
function go(){var w=want();if(!w)return;var tab=tabOn(),ft=fromToday();
  if(typeof window.buzz==='function')try{buzz();}catch(e){}
  stopEverything();
  if(typeof window.show!=='function')return;
  if(ft)show('today');
  else if(w==='kr'){/* 노래방 → 곡 목록 */if(cur()!=='song')show('song');setTimeout(function(){var b=$('scoreBtn');if(b)b.click();},60);}
  else if(w==='theory-detail')show('theory');
  else if(w==='lesson')show(window.bcLessonTab||'today');/* bc-68: show()가 탭을 먼저 바꿔 tab 값은 못 씀 */
  else show('practice');
  sync();}
btn.addEventListener('click',go);
/* 12-13 화면 배치(PC 키보드): Esc — 열린 공용 시트(곡 고르기·결과 등)는 닫고, 아니면 ✕와 같은 나가기.
   노래방·오늘 시트·내 설정 시트는 각자 Esc를 처리하므로 건드리지 않음 */
/* bc-67: 화면 위에 덮인 안내 — 맨 위 것을 닫는 함수(없으면 null). 기기 뒤로가기(bc-nav.js)와 Esc가 같이 씀 */
function layer(){
  if(window.BCPracTut&&BCPracTut.isOpen&&BCPracTut.isOpen())return function(){BCPracTut.close();};
  if(window.BCJaw&&BCJaw.isOpen&&BCJaw.isOpen())return function(){BCJaw.close(false);};
  /* bc-67: 숨 쉬기 질문·결과 — 질문이면 '모르겠어요'(답을 지어내지 않고 결과로), 결과면 '다음'(완료로)을 누른 것과 같음 */
  var br=document.querySelector('.brf:not(.bc67-out)');if(br){var bg=br.querySelector('#brfGo')||br.querySelector('.brf-skip');if(bg)return function(){bg.click();};}
  /* bc-67: 노래방 '더보기' — 바깥을 누른 것과 같음(노래방과 부르던 것은 그대로). 공용 시트가 그 위에 있으면 시트부터 */
  var kd=$('krMoreS');if(kd&&!kd.hidden&&krOpen()&&!sheetOpen()){var km=kd.querySelector('.kr-mdim');if(km)return function(){km.click();};}
  var d=document.querySelector('.bci-dim');if(d)return function(){d.click();};
  /* bc-67: 설정의 '앱 안내' — '안내 그만 보기'와 같은 길. 그 단추가 없는 마지막 장에서는 끝내는 단추 */
  if(document.querySelector('.m-coach.on')){var ms=$('mCoachSkip'),mn=$('mCoachNext'),mb=ms&&ms.style.display!=='none'?ms:mn;if(mb)return function(){mb.click();};}
  if(document.querySelector('.v13me-sheet.on')){var m=document.querySelector('.v13me-dim');if(m)return function(){m.click();};}
  return null;}
function sheetOpen(){var s=$('sheet');return !!(s&&s.classList.contains('on'));}
function otherLayer(){return !!document.querySelector('.v13t-sheet.on,.v13me-sheet.on,.bci-dim.on,.brf,.m-coach.on');}
document.addEventListener('keydown',function(e){if(e.key!=='Escape'||e.defaultPrevented)return;
  var ly=layer();if(ly){ly();return;}
  if(sheetOpen()){var d=$('sheetDim');if(d)d.click();else if(typeof window.closeSheet==='function')closeSheet();return;}
  if(krOpen()||otherLayer())return;
  /* bc-67: 아래 '준비' 탭으로 들어온 때(✕ 없음) — 열린 운동이나 '알아 두기'를 닫고 목록으로. 기기 뒤로가기와 같음 */
  if(cur()==='neck'&&!want()&&window.BCPrep&&BCPrep.isOpen&&BCPrep.isOpen()){BCPrep.close();return;}
  var t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
  if(want())go();});
/* 공용 시트가 열려 있는 동안: 초점을 시트 안으로, 뒤 화면은 Tab이 못 가게(inert). 닫히면 원래 자리로 */
(function(){var s=$('sheet');if(!s||!window.MutationObserver)return;var was=false,lastF=null;
  function bg(){return [].slice.call(document.querySelectorAll('.phone > main')).concat([document.querySelector('.tabbar'),$('ctaBar')]);}
  function syncSheet(){var on=s.classList.contains('on');if(on===was)return;was=on;
    bg().forEach(function(el){if(!el||el.contains(s))return;if(on)el.setAttribute('inert','');else el.removeAttribute('inert');});
    if(on){lastF=document.activeElement;setTimeout(function(){if(!s.classList.contains('on')||s.contains(document.activeElement))return;
        var f=s.querySelector('input:not([type=hidden]):not([disabled]),button:not([hidden]):not([disabled])');
        var all=s.querySelectorAll('button,input,select,a[href]');for(var i=0;i<all.length;i++){var r=all[i].getBoundingClientRect();if(r.width>1&&r.height>1&&!all[i].disabled){f=all[i];break;}}
        if(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&f&&f.tagName==='INPUT')f=null;/* 터치 기기: 검색 칸에 초점을 주면 자판이 올라오므로 시트 자체로 */
        if(!f){s.setAttribute('tabindex','-1');f=s;}
        try{f.focus({preventScroll:true});}catch(e){}},80);}
    else{var l=lastF;lastF=null;if(l&&l.focus&&document.body.contains(l)&&(document.activeElement===document.body||s.contains(document.activeElement)))try{l.focus({preventScroll:true});}catch(e){}}}
  new MutationObserver(syncSheet).observe(s,{attributes:true,attributeFilter:['class']});syncSheet();})();
window.BCClose13={layer:layer,go:go,stop:stopEverything,want:want};
})();
