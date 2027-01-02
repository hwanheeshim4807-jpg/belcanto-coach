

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
  if(e.key!==' '&&e.key!=='Spacebar')return;  
  if(!karaokeOpen())return;
  var t=e.target,tag=t&&t.tagName;
  if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||tag==='BUTTON'||tag==='A')return;
  if(t&&t.isContentEditable)return;
  var st=singState();
   
  if(st!=='play'&&st!=='load'&&st!=='pause')return;
  e.preventDefault();  
  try{
    if(st==='play'||st==='load')window.BCKaraoke.pause();
    else window.BCKaraoke.play();  
  }catch(er){}
});
})();
