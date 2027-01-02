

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
  var o=get();if(!o)return; 
  var L=lab?'lab_':'';if(o.off)return; 
  var t=day();
  send('open');
   
  if(!o[L+'first'])send('first',function(){mark('first',t);mark('day',t);});
  else if(o[L+'day']!==t)send('again',function(){mark('day',t);});
  if(home()&&!o[L+'home'])send('home',function(){mark('home',1);});
}
function note(){
  if(!on()||document.getElementById('bcCntNote')||document.getElementById('bcAllWipe'))return; 
  var sec=document.getElementById('view-me');if(!sec)return;
  var p=document.createElement('p');p.className='bcg-copy';p.id='bcCntNote';
  p.textContent='이용자 수를 세려고 앱을 연 기록을 보내요. 이름과 녹음은 보내지 않아요.';
  sec.insertBefore(p,document.getElementById('bcgCopy'));
}
window.BCCountUse={sent:sent,on:on};
function go(){setTimeout(function(){try{run();}catch(e){}try{note();}catch(e){}},1500);}
if(document.readyState==='complete')go();else addEventListener('load',go);
})();
