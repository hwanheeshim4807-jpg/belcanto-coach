/* 벨칸토 코치 10차 — 무료 기능 ② 데스크톱 키보드: 스페이스바 재생·멈춤
   - 노래방 화면(.kr-sing)이 열려 있을 때만 스페이스바로 재생/멈춤을 바꿔요.
   - 이미 있는 공개 창구 window.BCKaraoke만 써요. K(내부 상태)·기존 id·함수 이름은 건드리지 않아요.
   - 단추·입력칸에 초점이 있을 때는 아무것도 안 해요. 스페이스바를 누르면 단추가
     원래대로 눌리기 때문에, 여기서 또 바꾸면 두 번 바뀌거든요.
   - Esc(나가기)는 v3karaoke.js에 이미 있어요. 여기서는 스페이스바 하나만 맡아요.
   - 와이어링: v3.html에서 js/v3karaoke.js 다음 줄에 이 파일을 불러오면 돼요.
   - 실기(라이브 브라우저) 확인 안 함 — UNVERIFIED. */
(function(){
'use strict';
function karaokeOpen(){
  var d=document.getElementById('krScr');
  return d&&!d.hidden&&d.getAttribute('data-mode')==='sing';
}
function singState(){
  try{
    return window.BCKaraoke&&window.BCKaraoke.state?window.BCKaraoke.state.st:null;
  }catch(e){return null;}
}
document.addEventListener('keydown',function(e){
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.key!==' '&&e.key!=='Spacebar')return; /* 스페이스바만 */
  if(!karaokeOpen())return;
  var t=e.target,tag=t&&t.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||tag==='BUTTON'||tag==='A')return;
  if(t&&t.isContentEditable)return;
  var st=singState();
  /* play(재생 중·준비 중·멈춤)일 때만. 예시 듣는 중(ex)·결과 화면에서는 안 건드려요. */
  if(st!=='play'&&st!=='load'&&st!=='pause')return;
  e.preventDefault(); /* 스페이스바 기본 동작(스크롤)을 막아요 */
  try{
    if(st==='play'||st==='load')window.BCKaraoke.pause();
    else window.BCKaraoke.play(); /* 멈춤 상태: 멈춘 마디부터 4·3·2·1 카운트다운으로 이어 불러요 */
  }catch(er){}
});
})();
