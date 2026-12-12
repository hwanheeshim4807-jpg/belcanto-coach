/* 벨칸토 코치 10차 — 무료 기능 ③ 이어서 연습한 날(스트릭)
   - 이미 있는 연습 기록 bc3_log(숨쉬기·소리 내기·소리·노래 연습이 날짜와 함께 쌓임)를
     읽어 "며칠째 이어서 연습 중인지"만 세요. 새 저장 키를 만들지 않아요.
   - '나' 탭 "이번 주" 칸 아래에 "이어서 연습 중" 칸을 하나 더 만들어 보여 줘요.
     기존 .me-line 두 줄의 class·순서는 그대로라, v3wire.js renderMe()가 쓰는
     lines[0](이번 주)·lines[1](다음 연습)은 그대로예요.
   - 설정의 '연습 기록 초기화'는 bc3_log를 지우므로(v3wire.js) 스트릭도 0일로 돌아가요.
   - 날짜는 휴대폰의 오늘 날짜(로컬) 기준. 오늘 안 했으면 어제까지 이어진 날을 세고,
     오늘도 어제도 안 했으면 0일이에요.
   - 와이어링: v3.html에서 js/v3karaoke.js 다음 줄에 이 파일을 불러오면 돼요.
     v3wire.js보다 뒤에 불러야 해요(어느 쪽이든 bc3_log만 읽어서 순서는 크게 안 타요).
   - 실기(라이브 브라우저) 확인 안 함 — UNVERIFIED. */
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
  if(!days[dayKey(d)]){ /* 오늘 아직 안 했으면 어제부터 세요 */
    d.setDate(d.getDate()-1);
    if(!days[dayKey(d)])return 0;
  }
  while(days[dayKey(d)]){n++;d.setDate(d.getDate()-1);}
  return n;
}
/* F25(리뷰 12-11): 오늘 기록이 없고 어제까지 이어졌으면 '어제까지 n일' — 오늘 했다고 잘못 말하지 않게 */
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
/* .me-line과 같은 글씨(17px, 글자 크기 설정 --tsf도 같이 따라가요) */
var st=document.createElement('style');
st.textContent='.me-streak{font-size:calc(17px * var(--tsf,1));line-height:calc(25.5px * var(--tsf,1));margin:0}';
document.head.appendChild(st);
function onVisible(){if(!document.hidden)update();}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',update);
else update();
document.addEventListener('visibilitychange',onVisible);
window.addEventListener('focus',update);
window.addEventListener('storage',function(e){if(e.key===KEY)update();});
setInterval(function(){if(!document.hidden)update();},30000); /* 연습을 마치고 '나' 탭을 보고 있으면 30초 안에 바뀌어요 */
window.BCStreak={update:update,streak:streak};
})();
