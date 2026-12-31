

(function(){
'use strict';
var KEY='bc3_log';
function dayKey(d){return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function readDays(){
  var days={};
  try{
    var L=JSON.parse(localStorage.getItem(KEY)||'[]');
    if(!L||!L.length)return days;
    for(var i=0;i<L.length;i++){
      var t=L[i]&&L[i].t;
      if(typeof t!=='number')continue;
      days[dayKey(new Date(t))]=1;
    }
  }catch(e){}
  return days;
}
function streak(){
  var days=readDays(),n=0,d=new Date();
  if(!days[dayKey(d)]){  
    d.setDate(d.getDate()-1);
    if(!days[dayKey(d)])return 0;
  }
  while(days[dayKey(d)]){n++;d.setDate(d.getDate()-1);}
  return n;
}
 
function doneToday(){return !!readDays()[dayKey(new Date())];}
function streakText(n){
  if(n>0&&!doneToday())return '어제까지 '+n+'일 이어서 했어요. 오늘도 해 봐요.';
  if(n>=2)return n+'일째 이어서 연습 중이에요.';
  if(n===1)return '오늘 연습했어요. 내일도 이어 봐요.';
  return '오늘 연습하면 1일째가 돼요.';
}
function ensureEl(){
  var el=document.getElementById('meStreak');
  if(el)return el;
  var lines=document.querySelectorAll('#view-me .me-line');
  if(!lines.length)return null;
  var sec=lines[0].closest?lines[0].closest('section'):lines[0].parentNode;
  if(!sec||!sec.parentNode)return null;
  var s=document.createElement('section');
  s.className='me-block';
  s.innerHTML='<p class="label">이어서 연습 중</p><p class="me-streak" id="meStreak"></p>';
  sec.parentNode.insertBefore(s,sec.nextSibling);
  return document.getElementById('meStreak');
}
function update(){
  var el=ensureEl();
  if(!el)return;
  el.textContent=streakText(streak());
}
 
var st=document.createElement('style');
st.textContent='.me-streak{font-size:calc(17px * var(--tsf,1));line-height:calc(25.5px * var(--tsf,1));margin:0}';
document.head.appendChild(st);
function onVisible(){if(!document.hidden)update();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update);
else update();
document.addEventListener('visibilitychange',onVisible);
window.addEventListener('focus',update);
window.addEventListener('storage',function(e){if(e.key===KEY)update();});
setInterval(function(){if(!document.hidden)update();},30000);  
window.BCStreak={update:update,streak:streak};
})();
