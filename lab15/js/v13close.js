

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
function want(){if(krOpen())return 'kr';var v=cur();if(v!=='neck')neckTab=false;if(v==='neck'&&neckTab)return ''; return ON[v]?v:'';}
var last='';
function sync(){var w=want(),on=!!w;if(btn.hidden===on)btn.hidden=!on;
  if(w!==last){last=w;document.documentElement.setAttribute('data-v13x',w);}}
setInterval(function(){if(!document.hidden)sync();},250);sync();
 
(function(){if(!window.MutationObserver)return;var seen=null;
  function hook(){var d=$('krScr');if(!d||d===seen)return;seen=d;new MutationObserver(sync).observe(d,{attributes:true,attributeFilter:['hidden']});sync();}
  new MutationObserver(hook).observe(document.body,{childList:true});hook();})();
 
window.addEventListener('resize',sync);window.addEventListener('orientationchange',function(){sync();setTimeout(sync,300);});
if(window.visualViewport)visualViewport.addEventListener('resize',sync);
if(typeof window.show==='function'){var _sh=window.show;window.show=function(){try{trap();}catch(e){} var r=_sh.apply(this,arguments);try{sync();}catch(e){}return r;};}

 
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
  try{if(window.poseState&&window.poseState.forEach)poseState.forEach(function(st,i){if(st&&st.running){st.running=false;try{poseRender(i);}catch(e){}}});}catch(e){}} 
function tabOn(){var t=document.querySelector('.tab.on');return t?t.getAttribute('data-tab'):'';}
 
function fromToday(){try{return !!(window.BCTodayV13&&BCTodayV13.flow&&BCTodayV13.flow());}catch(e){return false;}}
function go(){var w=want();if(!w)return;var tab=tabOn(),ft=fromToday();
  if(typeof window.buzz==='function')try{buzz();}catch(e){}
  stopEverything();
  if(typeof window.show!=='function')return;
  if(w==='kr'){ if(cur()!=='song')show('song');}
  else if(ft)show('today');
  else if(w==='theory-detail')show('theory');
  else if(w==='lesson')show(window.bcLessonTab||'today'); 
  else show('practice');
  sync();}
btn.addEventListener('click',go);


 
function layer(){
  if(window.BCPracTut&&BCPracTut.isOpen&&BCPracTut.isOpen())return function(){BCPracTut.close();};
  if(window.BCJaw&&BCJaw.isOpen&&BCJaw.isOpen())return function(){BCJaw.close(false);};
   
  var br=document.querySelector('.brf:not(.bc67-out)');if(br){var bg=br.querySelector('#brfGo')||br.querySelector('.brf-skip');if(bg)return function(){bg.click();};}
   
  var kd=$('krMoreS');if(kd&&!kd.hidden&&krOpen()&&!sheetOpen()){var km=kd.querySelector('.kr-mdim');if(km)return function(){km.click();};}
  var d=document.querySelector('.bci-dim');if(d)return function(){d.click();};
   
  if(document.querySelector('.m-coach.on')){var ms=$('mCoachSkip'),mn=$('mCoachNext'),mb=ms&&ms.style.display!=='none'?ms:mn;if(mb)return function(){mb.click();};}
  if(document.querySelector('.v13me-sheet.on')){var m=document.querySelector('.v13me-dim');if(m)return function(){m.click();};}
  return null;}
function sheetOpen(){var s=$('sheet');return !!(s&&s.classList.contains('on'));}
function otherLayer(){return !!document.querySelector('.v13t-sheet.on,.v13me-sheet.on,.bci-dim.on,.brf,.m-coach.on');}
document.addEventListener('keydown',function(e){if(e.key!=='Escape'||e.defaultPrevented)return;
  var ly=layer();if(ly){ly();return;}
  if(sheetOpen()){var d=$('sheetDim');if(d)d.click();else if(typeof window.closeSheet==='function')closeSheet();return;}
  if(krOpen()||otherLayer())return;
   
  if(cur()==='neck'&&!want()&&window.BCPrep&&BCPrep.isOpen&&BCPrep.isOpen()){BCPrep.close();return;}
  var t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))return;
  if(want())go();});
 
(function(){var s=$('sheet');if(!s||!window.MutationObserver)return;var was=false,lastF=null;
  function bg(){return [].slice.call(document.querySelectorAll('.phone > main')).concat([document.querySelector('.tabbar'),$('ctaBar')]);}
  function syncSheet(){var on=s.classList.contains('on');if(on===was)return;was=on;
    bg().forEach(function(el){if(!el||el.contains(s))return;if(on)el.setAttribute('inert','');else el.removeAttribute('inert');});
    if(on){lastF=document.activeElement;setTimeout(function(){if(!s.classList.contains('on')||s.contains(document.activeElement))return;
        var f=s.querySelector('input:not([type=hidden]):not([disabled]),button:not([hidden]):not([disabled])');
        var all=s.querySelectorAll('button,input,select,a[href]');for(var i=0;i<all.length;i++){var r=all[i].getBoundingClientRect();if(r.width>1&&r.height>1&&!all[i].disabled){f=all[i];break;}}
        if(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&f&&f.tagName==='INPUT')f=null; 
         
        var c2=$('sheetBtn2'),c1=$('sheetBtn');if(c2&&!c2.hidden&&c2.textContent.trim()==='취소')f=c2;else if(c1&&/지우기$/.test(c1.textContent.trim()))f=null;
        if(!f){s.setAttribute('tabindex','-1');f=s;}
        try{f.focus({preventScroll:true});}catch(e){}},80);}
    else{var l=lastF;lastF=null;if(l&&l.focus&&document.body.contains(l)&&(document.activeElement===document.body||s.contains(document.activeElement)))try{l.focus({preventScroll:true});}catch(e){}}}
  new MutationObserver(syncSheet).observe(s,{attributes:true,attributeFilter:['class']});syncSheet();})();


var tap=null;
function keyOf(e){var c=typeof e.className==='string'?e.className.replace(/(^|\s)(press|press-dark|sel|on|bcpt-hl)(?=\s|$)/g,''):'';
  return e.id||[e.tagName,c,(e.textContent||'').trim().slice(0,40),e.getAttribute('data-act'),e.getAttribute('data-go')].join('|');}
window.addEventListener('click',function(ev){
  if(!ev.isTrusted||!ev.detail||!ev.target||!ev.target.closest)return;
  var el=ev.target.closest('button,a,input,label,select,[role=button],[data-go]')||ev.target,now=Date.now();
  if(tap&&el!==tap.el&&Math.abs(ev.clientX-tap.x)<48&&Math.abs(ev.clientY-tap.y)<48){
    var tx=(el.textContent||'').trim(),win=(tx.length<12&&/지우기$/.test(tx))?1000:400;
    if(now-tap.t<win&&keyOf(el)!==tap.key&&!(tap.el.isConnected&&tap.el.contains(document.elementFromPoint(tap.x,tap.y)))){ev.preventDefault();ev.stopImmediatePropagation();return;}
  }
  tap={x:ev.clientX,y:ev.clientY,t:now,el:el,key:keyOf(el)};
},true);
window.addEventListener('keydown',function(e){
  if(e.repeat&&(e.key==='Enter'||e.key===' ')&&e.target&&e.target.closest&&e.target.closest('button,a,[role=button]')){e.preventDefault();e.stopImmediatePropagation();}
},true);



 
function zPath(el){var z=[];for(var p=el;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){var c=getComputedStyle(p);
  if(c.position!=='static'&&c.zIndex!=='auto')z.unshift(+c.zIndex);else if(c.position==='fixed'||c.transform!=='none'||c.filter!=='none'||+c.opacity<1)z.unshift(0);}return z;}
function zCmp(a,b){var A=zPath(a),B=zPath(b);for(var i=0;i<Math.max(A.length,B.length);i++){var d=(A[i]||0)-(B[i]||0);if(d)return d;}return 0;}
function shown(c){if(!c.getClientRects().length)return false;var s=getComputedStyle(c);if(s.visibility==='hidden'||+s.opacity<.05||s.pointerEvents==='none')return false;
  var r=c.getBoundingClientRect();return r.width>1&&r.height>1&&r.bottom>0&&r.right>0&&r.top<window.innerHeight&&r.left<window.innerWidth;}
function topLayer(){
  var q=function(s){return document.querySelector(s);},L=[];
  function add(el,dim){if(el)L.push(dim?[el,dim]:[el]);}
  add(q('.bci-dim'));add(q('.m-coach.on'));add(q('#mSetup.on'));
  if(sheetOpen())add($('sheet'),$('sheetDim'));
  if(window.BCJaw&&BCJaw.isOpen&&BCJaw.isOpen())add($('bcJaw'));
  add(q('.v13me-sheet.on'),q('.v13me-dim'));add(q('.v13t-sheet.on'),q('.v13t-dim'));
  add(q('.brf:not(.bc67-out)'));add(q('#bcPast:not([hidden])'));
  if(krOpen())add($('krScr'));
  var best=null;
  L.forEach(function(x){if(!best){best=x;return;}var d=zCmp(x[0],best[0]);if(d>0||(!d&&(best[0].compareDocumentPosition(x[0])&4)))best=x;});
  return best;}
var trapped=null,outF=null;
function trap(){
  var top=topLayer(),want=[],anc=[];
  if(top){top=top.filter(Boolean);
    top.forEach(function(el){for(var p=el.parentElement;p&&p!==document.documentElement;p=p.parentElement)if(anc.indexOf(p)<0)anc.push(p);});
    anc.forEach(function(a){[].forEach.call(a.children,function(c){
      if(top.indexOf(c)>=0||anc.indexOf(c)>=0||c.id==='v13X'||c.id==='bcCount'||/^(SCRIPT|STYLE|LINK)$/.test(c.tagName)||c.matches('.bcmic-toast,.bcg-top'))return;
      if(shown(c)&&zCmp(c,top[0])>0)return;  
      want.push(c);});});
  }
  [].forEach.call(document.querySelectorAll('[data-bcm-inert]'),function(c){if(want.indexOf(c)<0){c.removeAttribute('inert');c.removeAttribute('data-bcm-inert');}});
  want.forEach(function(c){if(!c.hasAttribute('inert')){c.setAttribute('inert','');c.setAttribute('data-bcm-inert','');}});
  if(trapped&&!top){var f=outF,was=trapped;setTimeout(function(){var a=document.activeElement;if((!a||a===document.body||was.some(function(el){return el.contains(a);}))&&f&&f.isConnected&&!topLayer())try{f.focus({preventScroll:true});}catch(e){}},60);}
  trapped=top;}
document.addEventListener('focusin',function(e){if(!trapped&&!topLayer())outF=e.target;},true);
window.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('button,a,[role=button]');if(b&&!topLayer())outF=b;setTimeout(trap,0);setTimeout(trap,360);},true);
window.addEventListener('keydown',function(e){if(e.key==='Tab')trap();else if(e.key==='Escape')setTimeout(trap,0);},true);
setInterval(function(){if(!document.hidden)trap();},250);
if(window.MutationObserver&&$('sheet'))new MutationObserver(trap).observe($('sheet'),{attributes:true,attributeFilter:['class']});

 
(function(){if(!window.MutationObserver)return;
  [].forEach.call(document.querySelectorAll('.part-btn,.lv-chip,#volSeg button,.tab'),function(b){
    var tab=b.classList.contains('tab');
    function set(){if(tab){if(b.classList.contains('on'))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
      else{var v=b.classList.contains('sel')?'true':'false';if(b.getAttribute('aria-pressed')!==v)b.setAttribute('aria-pressed',v);}}
    new MutationObserver(set).observe(b,{attributes:true,attributeFilter:['class']});set();});})();
 
function bcGutter(){ var h=document.documentElement,p=document.querySelector('.phone'),c=''; if(p&&window.innerWidth-h.getBoundingClientRect().width>1){ var m=/(rgb\([^)]*\)) 0px 0px 0px \d{3,}px/.exec(getComputedStyle(p).boxShadow); if(m)c=m[1]; } if(h.style.backgroundColor!==c)h.style.backgroundColor=c; }
setInterval(bcGutter,250); document.addEventListener('click',function(){setTimeout(bcGutter,0);},true); window.addEventListener('resize',bcGutter);
window.BCClose13={layer:layer,go:go,stop:stopEverything,want:want};
})();
