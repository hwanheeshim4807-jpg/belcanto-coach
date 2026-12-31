/* 벨칸토 코치 — 이용자 수 세기 (12-31 사용자: 조회수와 이용자는 개발자만 볼 수 있게)
   - 숫자는 통계 사이트에 개발자가 로그인해야 보임. 앱 화면에는 숫자를 보이지 않음.
   - CODE가 비어 있으면 아무것도 하지 않음. 넣을 때는 _notes/배포도구/set_count_code.py (v3.html의 보안 줄도 함께 바꿈)
   - 보내는 것은 아래 이름 넷뿐. 녹음·점수·파트·이름·기기 번호는 보내지 않음. 쿠키 없음.
       open  앱을 열었음(조회수)          first 이 기기에서 처음(누적 이용자)
       again 전에 온 기기가 다른 날 또 옴   home  홈 화면 아이콘으로 처음 엶(설치)
   - '처음인지'는 이 기기 안의 표시(bc_cnt)로만 가림. 시험판은 이름 앞에 lab- 를 붙여 섞이지 않게 함.
   - 세지 않음: 공식 주소가 아닌 곳, 추적 거부를 켠 사람, 개발자 기기(주소 끝에 ?nocount=1 로 한 번 열기, 되돌리기 ?nocount=0) */
(function(){
'use strict';
var CODE='belcanto';
var KEY='bc_cnt',sent=[];
function get(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{};}catch(e){return null;}}
function put(o){try{localStorage.setItem(KEY,JSON.stringify(o));}catch(e){}}
function day(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function on(){return /^[a-z0-9-]{2,50}$/.test(CODE);}
function home(){try{return matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){return false;}}
var lab=/\/lab\d+\//.test(location.pathname);
function send(name,ok){
  var im=new Image(),p=(lab?'lab-':'')+name;sent.push(p);
  im.referrerPolicy='no-referrer';
  im.onload=function(){if(ok)ok();};
  im.src='https://'+CODE+'.goatcounter.com/count?p='+encodeURIComponent(p)+'&e=true&rnd='+Math.random().toString(36).slice(2,8);
}
function mark(k,v){var o=get();if(!o)return;o[(lab&&k!=='off'?'lab_':'')+k]=v;put(o);}
function run(){
  var q=/[?&]nocount=([01])/.exec(location.search);
  if(q)mark('off',q[1]==='1'?1:0);
  if(!on()||location.hostname!=='hwanheeshim4807-jpg.github.io')return;
  if(navigator.webdriver||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
  var o=get();if(!o)return;/* 저장을 못 쓰는 곳에서는 처음인지 알 수 없어 세지 않음 */
  var L=lab?'lab_':'';if(o.off)return;/* 내 기기 빼기는 시험판·공식판이 함께 씀 */
  var t=day();
  send('open');
  /* 표시는 숫자가 닿은 뒤에만 남김: 인터넷이 끊겼으면 다음에 다시 셈 */
  if(!o[L+'first'])send('first',function(){mark('first',t);mark('day',t);});
  else if(o[L+'day']!==t)send('again',function(){mark('day',t);});
  if(home()&&!o[L+'home'])send('home',function(){mark('home',1);});
}
function note(){
  if(!on()||document.getElementById('bcCntNote'))return;
  var sec=document.getElementById('view-me');if(!sec)return;
  var p=document.createElement('p');p.className='bcg-copy';p.id='bcCntNote';
  p.textContent='이용자 수를 세려고 앱을 연 기록만 보내요. 이름과 녹음은 보내지 않아요.';
  sec.insertBefore(p,document.getElementById('bcgCopy'));
}
window.BCCountUse={sent:sent,on:on};
function go(){setTimeout(function(){try{run();}catch(e){}try{note();}catch(e){}},1500);}
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
