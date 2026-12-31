

(function(){
'use strict';
var APP_URL='https://hwanheeshim4807-jpg.github.io/belcanto-coach/';
function txt(id){
  var e=document.getElementById(id);
  return e?e.textContent.replace(/\s+/g,' ').replace(/^\s+|\s+$/g,''):'';
}
function noScore(){
  var ev=txt('krEval');
  return !ev||ev.indexOf('모름')>=0||ev.indexOf('거의 잡히지')>=0||ev.indexOf('재지 않았')>=0; 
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
      if(er&&er.name==='AbortError')return;  
      fallbackCopy(text,btn);
    });
  }else fallbackCopy(text,btn);
}
function arm(){
  var b=document.getElementById('krShare');
  if(b)b.hidden=noScore();
}
window.BCShareResult=share;
 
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
