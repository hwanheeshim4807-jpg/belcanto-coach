/* 벨칸토 코치 10차 — 무료 기능 ④ 결과 나누기(노래방 결과 화면)
   - 결과 화면 아래 단추 줄에 "결과 나누기"를 하나 더 넣어요. 이미 있는 .kr-bw 단추를
     그대로 써서 높이가 안 늘어요(결과 화면은 .kr-scr이 스크롤돼요).
   - 나누는 글은 화면에 이미 있는 글만 써요: 곡 이름(krResSub)·한 줄 평가(krEval)·
     덧붙임(krEval2) + 앱 주소. 개인 정보·음성 파일은 안 보내요.
   - 순서: navigator.share(공유 시트) → 안 되면 클립보드 복사("복사했어요"로 2초 표시)
     → 그것도 안 되면 prompt로 주소를 직접 복사하게 해요(v3install.js copyUrl과 같은 방식).
   - 마이크가 꺼져서 평가가 "모름"이면 단추를 숨겨요. 나눌 결과가 없거든요.
     krEval 글씨가 바뀔 때마다(MutationObserver) 보이고 숨기고를 다시 정해요.
   - 새 권한·새 네트워크 요청 없어요. 공유 시트는 사용자가 단추를 누를 때만 열려요.
   - 와이어링: (1) 이 파일을 v3.html에서 js/v3karaoke.js 다음 줄에 불러오고,
     (2) 아래 "v3karaoke.js에 붙일 두 줄"을 v3karaoke.js에 붙여요.
     (2) 없이 이 파일만 불러오면 단추가 없어서 아무 일도 안 일어나요. 반대로 (2)만
     붙이면 단추를 눌렀을 때 window.BCShareResult가 없어서 아무 일도 안 일어나요.
     둘 다 붙여야 해요.
   - 실기(라이브 브라우저) 확인 안 함 — UNVERIFIED. */
(function(){
'use strict';
var APP_URL='https://hwanheeshim4807-jpg.github.io/belcanto-coach/';
function txt(id){
  var e=document.getElementById(id);
  return e?e.textContent.replace(/\s+/g,' ').replace(/^\s+|\s+$/g,''):'';
}
function noScore(){
  var ev=txt('krEval');
  return !ev||ev.indexOf('모름')>=0||ev.indexOf('거의 잡히지')>=0||ev.indexOf('재지 않았')>=0;/* 고침 12차 #10: 마이크 없이 부른 결과는 나눌 점수가 없음 */
}
function buildText(){
  var lines=['Cantate'],sub=txt('krResSub'),ev=txt('krEval'),ev2=txt('krEval2');
  if(sub)lines.push(sub);
  if(ev)lines.push(ev);
  if(ev2)lines.push(ev2);
  lines.push(APP_URL);
  return lines.join('\n');
}
function fallbackCopy(text,btn){
  var done=function(){
    if(!btn)return;
    var old=btn.textContent;
    btn.textContent='복사했어요';
    setTimeout(function(){btn.textContent=old;},2000);
  };
  if(navigator.clipboard&&navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done,function(){prompt('결과를 길게 눌러 복사해요',text);});
  }else prompt('결과를 길게 눌러 복사해요',text);
}
function share(){
  var btn=document.getElementById('krShare');
  if(noScore())return;
  var text=buildText();
  if(navigator.share){
    navigator.share({title:'Cantate',text:text}).catch(function(er){
      if(er&&er.name==='AbortError')return; /* 사용자가 공유 시트를 닫은 거예요. 오류가 아니에요. */
      fallbackCopy(text,btn);
    });
  }else fallbackCopy(text,btn);
}
function arm(){
  var b=document.getElementById('krShare');
  if(b)b.hidden=noScore();
}
window.BCShareResult=share;
/* 노래방 화면(#krScr)은 처음 열 때 만들어져요. krEval이 생기면 그 글씨를 지켜봐요. */
function watch(){
  var ev=document.getElementById('krEval');
  if(ev){
    if(window.MutationObserver){
      new MutationObserver(arm).observe(ev,{childList:true,characterData:true,subtree:true});
    }
    arm();
    return;
  }
  if(!window.MutationObserver)return;
  var mo=new MutationObserver(function(){
    if(document.getElementById('krEval')){mo.disconnect();watch();}
  });
  mo.observe(document.body,{childList:true,subtree:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);
else watch();
})();
