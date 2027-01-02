

(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function dayKey(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
var css=document.createElement('style');
css.textContent='#view-neck .bella-photo{width:46px;height:60px;border-radius:14px}#view-lesson .bella-photo{width:46px;height:60px;border-radius:14px}#view-lesson .xr-host{width:min(100%,calc(62vh * 0.63),calc((100vh - 300px) * 0.63))}@media (orientation:landscape){#view-lesson .xr-host{width:min(100%,max(220px,calc((100vh - 390px) * 0.63)))}}'+
  '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){.phone[data-onboard="1"] .ob-cta-bar{left:50%;width:min(620px,calc(100vw - 40px));max-width:min(620px,calc(100vw - 40px));box-sizing:border-box}}'+'#view-voice.reviewing .xr-host{width:min(100%,calc(58vh * 0.63))}@media (orientation:landscape){#view-voice.reviewing .xr-host{width:min(100%,340px)}}';
document.head.appendChild(css);

 
function lessonTeacher(){if(typeof TEACHER==='undefined')return;var src=TEACHER[level][partVal];['lessonTeacher','neckTeacher'].forEach(function(id){var img=$(id);if(!img)return;
  if(typeof mSwapImg==='function')mSwapImg(img,src,partVal+' 파트 선생님');else{img.src=src;img.alt=partVal+' 파트 선생님';}});}
var _uvt=window.updateVoiceTeacher;window.updateVoiceTeacher=function(){_uvt.apply(this,arguments);lessonTeacher();};

 
function saveProfile(){var p={part:profilePart||'',level:level,places:profilePlaces.slice(),concerns:profileConcerns.slice()};
  LS.set('bc3_profile',p);if(window.BCPrefs)BCPrefs.set({part:p.part&&p.part!=='모르겠어요'?p.part:(partVal||(typeof PART_DEFAULT!=='undefined'?PART_DEFAULT:'소프라노')),level:p.level});}
var _setPart=window.setPart;window.setPart=function(p){_setPart.apply(this,arguments);if(LS.get('bc3_profile',null))saveProfile();};
var _setLevel=window.setLevel;window.setLevel=function(lv){_setLevel.apply(this,arguments);lessonTeacher();if(LS.get('bc3_profile',null))saveProfile();};
$('obCta').addEventListener('click',function(){if(obStep===3)saveProfile();},true);
function syncChips(attr,list){document.querySelectorAll('['+attr+']').forEach(function(b){var on=list.indexOf(b.getAttribute(attr))>=0;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on?'true':'false');});}
var prof=LS.get('bc3_profile',null);
if(prof&&prof.part){
  profilePlaces.length=0;(prof.places||[]).forEach(function(x){profilePlaces.push(x);});
  profileConcerns.length=0;(prof.concerns||[]).forEach(function(x){profileConcerns.push(x);});
  window.profilePlace=profilePlaces[0]||'';window.profileConcern=profileConcerns[0]||'';
  syncChips('data-place',profilePlaces);syncChips('data-concern',profileConcerns);
  if(prof.level)_setLevel(prof.level);_setPart(prof.part);
  show('today');
}
lessonTeacher();

 
 
if(LS.get('bc3_opened',false))setTimeout(function(){if(typeof mDismissSplash==='function')mDismissSplash();},700);
LS.set('bc3_opened',true);

 
if(LS.get('bc3_coach',null)){window.mCoachSeen=true;}
var _ce=window.mCoachEnd;window.mCoachEnd=function(f){_ce.apply(this,arguments);LS.set('bc3_coach',f?'done':'skip');};
if(typeof M_COACH!=='undefined'&&M_COACH[3])M_COACH[3].sel='#view-voice .xr-host';
var seen=LS.get('bc3_tips',{});for(var k in seen)mTipSeen[k]=true;
var _tip=window.mTipOnce;window.mTipOnce=function(key){_tip.apply(this,arguments);if(mTipSeen[key]){seen[key]=true;LS.set('bc3_tips',seen);}};
 
(function(){var t=$('mTip');if(!t)return;var home=t.parentNode,next=t.nextSibling;
  var st=document.createElement('style');st.textContent='.m-tip.m-inline{position:static;left:auto;right:auto;bottom:auto;transform:none;width:100%;max-width:none;margin:12px 0 0;border-radius:16px;box-shadow:none;box-sizing:border-box}'+
    '.m-tip.m-inline.on{animation:mFadeUp 250ms var(--m-in,ease)}.m-tip-ok{background:#09131F}'+
    '@media (prefers-reduced-motion:reduce){.m-tip.m-inline.on{animation:none}}';document.head.appendChild(st);
   
  var TIP_AT={song:'#view-song .bella-row',neck:'#view-neck .bella-row',lesson:'#view-lesson .seg-wrap'};
  var _t2=window.mTipOnce;window.mTipOnce=function(key){var P=window.BCPracTut;
     
    if(key==='review'){var old=document.getElementById('bcRevTip'),rv=$('voiceReview');if(old)old.remove();
      if(rv&&!mTipSeen.review){mTipSeen.review=true;seen.review=true;LS.set('bc3_tips',seen);var ln=document.createElement('p');ln.id='bcRevTip';ln.textContent=M_TIPS.review[0];
        ln.style.cssText='margin:0 0 8px;font-size:calc(14px * var(--tsf,1));line-height:1.45;font-weight:700;color:#4E5968;word-break:keep-all';rv.insertBefore(ln,rv.firstChild);}return;}
     
    try{if(P&&P.tut&&typeof current!=='undefined'&&current===key&&P.tut[key]&&localStorage.getItem('bc_tut_'+key)==='1'){mTipSeen[key]=true;return;}}catch(e){}
    if(P&&(P.isOpen()||(P.will&&typeof current!=='undefined'&&P.will(current))))return; if(!mTipSeen[key]){var row=TIP_AT[key]&&document.querySelector(TIP_AT[key]);
      if(row){row.parentNode.insertBefore(t,row.nextSibling);t.classList.add('m-inline');}
      else if(t.classList.contains('m-inline')){t.classList.remove('m-inline');home.insertBefore(t,next&&next.parentNode===home?next:null);}}
    return _t2.apply(this,arguments);};})();

 
(function(){var rows=document.querySelectorAll('.step-row'),H=LS.get('bc3_habits',{}),today=H[dayKey()]||[];
  rows.forEach(function(r,i){if(today.indexOf(i)>=0)r.classList.add('done');
    r.addEventListener('click',function(){var M=LS.get('bc3_habits',{}),d=[];rows.forEach(function(x,j){if(x.classList.contains('done'))d.push(j);});M[dayKey()]=d;LS.set('bc3_habits',M);});});
  if(today.length&&typeof neckCount==='function'){try{var b=window.buzz;window.buzz=function(){};neckCount();window.buzz=b;}catch(e){}}})();

 
if(window.BCCards){var C=BCCards.CARDS;
  C.rib.phases=[['in','숨을 들이쉬어 갈비뼈 옆과 배를 함께 넓혀요',2.2] ,['s','넓이를 지키며 "스—" 고르게',4.3],['rest','쉬어요',0.5]];C.rib.reps=5;
  C.siren.phases=[['rest','빨대를 물어요',0.56],['up','낮은 음에서 위로',2.94],['down','다시 아래로',3.5]];C.siren.reps=5;
  C.hum.phases=[['in','코로 편히 들이쉬어요',1],['hum','입 다물고 작게 "음—"',5.5],['rest','쉬어요',0.5]];C.hum.reps=5;
  var IDS=['rib','siren','hum'],playing=-1;
  document.querySelectorAll('.pose-btn').forEach(function(btn){btn.addEventListener('click',function(){var i=+btn.getAttribute('data-pose');
    setTimeout(function(){if(poseState[i].running){if(window.ensureCtx)ensureCtx();poseMotion[i].el=0;playing=i;BCCards.run(IDS[i],{speed:poseMotion[i].speed===0.5?0.5:1});}
      else if(playing===i){BCCards.stop();playing=-1;}},0);});});
  var _pr=window.poseRender;window.poseRender=function(i){_pr.apply(this,arguments);if(playing===i&&!poseState[i].running){BCCards.stop();playing=-1;}};
  var _sa=window.stopAll;window.stopAll=function(){_sa.apply(this,arguments);if(playing>=0){BCCards.stop();playing=-1;}if(VIB.on)vibStop();};
}

 
var _show=window.show;window.show=function(v){if(typeof current!=='undefined'&&current!==v){if(current==='neck'&&window.BCCards&&playing>=0){BCCards.stop();playing=-1;}if(current==='vibrato'&&VIB.on){window.stopDrill('vibrato');}}return _show.apply(this,arguments);};
var playing=typeof playing==='number'?playing:-1;
 
var VIB={on:false};
function vibStop(){VIB.on=false;if(window.BCVib)BCVib.stop();}
var _dc=window.drillCta,_sd=window.stopDrill;
window.drillCta=function(key){if(key!=='vibrato'||!window.BCVib)return _dc.apply(this,arguments);
  var st=drillState.vibrato;if(st.running){window.stopDrill('vibrato');return;}
  stopDrills();st.running=true;st.start=performance.now();ctaBtn.textContent='그만하기';ctaBtn.classList.add('weak');
  $('vibRead').textContent='마이크 켜는 중';VIB.on=true;
  BCVib.start(function(r){if(!VIB.on)return;$('vibPath').setAttribute('d',(r.path||'M0 17 L300 17').replace(/(\d+\.?\d*) (\d+\.?\d*)/g,function(m,x,y){return x+' '+(+y*2+2).toFixed(1);}));
    $('vibRead').textContent=r.rate?'1초에 '+r.rate.toFixed(1)+'번':(r.level==='straight'?'곧은 소리':'—'); 
    $('vibStatus').textContent=r.level==='none'?'한 음을 길게 내 주세요':r.level==='good'?(r.inTarget?'고른 비브라토예요 · 목표 안':'고른 비브라토예요'):r.text.split(' · ')[0];
    $('vibSub').textContent=r.rate?'1초에 '+r.rate.toFixed(1)+'번 흔들려요 · 목표는 1초에 5~7번쯤':(r.level==='straight'?'흔들림 없이 곧은 소리예요. 비브라토와 비교해 봐요.':'목표는 1초에 5~7번쯤, 고르게 흔들리는 거예요.');})
  .then(function(ok){if(!ok){VIB.on=false;$('vibRead').textContent='마이크를 쓸 수 없어요';window.stopDrill('vibrato');}});};
window.stopDrill=function(key){if(key==='vibrato'&&VIB.on){vibStop();}_sd.apply(this,arguments);if(key==='vibrato')drillSetStatus('vibrato');};
 
document.querySelectorAll('.drill-btn[data-drill^="vibrato:"]').forEach(function(b){b.addEventListener('click',function(){if(!drillState.vibrato.running&&window.BCVib&&window.BCSound){if(window.ensureCtx)ensureCtx();BCVib.compare();}});});


(function(){
var DAY=window.BCDay;if(!DAY||typeof CTA==='undefined')return;
var NK=['도','도♯','레','레♯','미','파','파♯','솔','솔♯','라','라♯','시'];
function ko(m){m=Math.round(m);return NK[((m%12)+12)%12]+(Math.floor(m/12)-1);}
function warmDone(){return LS.get('bc3_warm','')===dayKey();}
function setWarm(){LS.set('bc3_warm',dayKey());}
function isExpert(){return typeof level!=='undefined'&&level==='expert';}

 
if(prof&&prof.part==='모르겠어요')saveProfile();
 
if(typeof PART_RANGES!=='undefined')PART_RANGES['모르겠어요']={lo:55,hi:67};

 
var list=document.querySelector('#view-today section.sess[aria-label="오늘의 세션"] .sess-list');
var CHEV='<svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
function mkRow(id,icon,t,d){var b=document.createElement('button');b.type='button';b.id=id;b.className='prow sess-row press press-dark';b.style.order='-2';
  b.innerHTML='<span class="ic">'+icon+'</span><span class="txt"><span class="sess-type">연습</span><span class="t">'+t+'</span><span class="d" style="display:block">'+d+'</span></span>'+CHEV;return b;}
var rowWarm=null,rowFind=null;
if(list){
  rowWarm=mkRow('sessWarmRow','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0"/></svg>','노래 전 풀기','숨 “스—”·빨대 사이렌·허밍 3~5분'); 
  rowFind=mkRow('sessFindRow','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l10-2v11"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="15" r="2.5"/></svg>','내 파트 찾기','편한 낮은 음·높은 음을 불러요 · 1분');
  list.insertBefore(rowWarm,list.firstChild);list.insertBefore(rowFind,list.firstChild);
  rowWarm.addEventListener('click',function(){buzz();goWarm();});
  rowFind.addEventListener('click',function(){buzz();rfStart();});
   
  (function(){var rv=list.querySelector('.sess-row[data-go="voice"]'),rs=list.querySelector('.sess-row[data-go="sound"]'),t2=list.querySelector('.sess-row[data-th="2"]');
    if(rv&&rs){list.insertBefore(rs,rv);if(t2)list.insertBefore(t2,rv);}})();}
 
function renumber(){if(!list)return; var ph=document.querySelector('.phone'),key=innerWidth+'x'+innerHeight+(ph?ph.getAttribute('data-level'):'')+[].map.call(list.children,function(r){return r.id+(r.getAttribute('data-go')||r.getAttribute('data-th')||'')+r.style.display+r.style.order;}).join();if(key===renumber.k)return;renumber.k=key;var grid=/grid|flex/.test(getComputedStyle(list).display),rows=[].slice.call(list.children).filter(function(r){return r.classList.contains('sess-row')&&r.style.display!=='none';});
  rows=rows.map(function(r,i){return{r:r,i:i,o:grid?(parseInt(getComputedStyle(r).order,10)||0):0};}).sort(function(a,b){return a.o-b.o||a.i-b.i;});
  rows.forEach(function(x,n){var st=x.r.querySelector('.sess-type');var tx=(n+1)+' · '+(x.r.classList.contains('th-card')?'이론':'연습');if(st&&st.textContent!==tx)st.textContent=tx;});}

 
var warmFlow=false,neckCta=CTA.neck?{label:CTA.neck.label,act:CTA.neck.act}:null;
function nextLabel(){return '다음: '+nextStep(true).t;} 
 
var neckH1=document.querySelector('#view-neck h1'),neckH1T=neckH1?neckH1.textContent:'';
 
function warmCtaLabel(){return warmDone()?nextLabel():'풀기 시작하기';}
function warmFirst(){var b=document.querySelector('.pose-btn[data-pose="0"]'),c=$('poseCard0');if(b&&!(poseState[0]&&poseState[0].running))b.click();
  if(c&&c.scrollIntoView)try{c.scrollIntoView({block:'center',behavior:'smooth'});}catch(e){c.scrollIntoView();}}
function goWarm(){warmFlow=true;if(CTA.neck)CTA.neck.label=warmCtaLabel();stopAll();if(neckH1)neckH1.textContent='노래 전 풀기';show('neck');}
function warmEnd(){warmFlow=false;if(CTA.neck&&neckCta)CTA.neck.label=neckCta.label;if(neckH1)neckH1.textContent=neckH1T;}
if(CTA.neck&&neckCta)CTA.neck.act=function(){if(!warmFlow)return neckCta.act.apply(this,arguments);
  if(!warmDone()){warmFirst();return;} 
  warmEnd();stopAll();nextStep(true).go();}; 
 
document.querySelectorAll('.pose-btn').forEach(function(b){b.addEventListener('click',function(){var i=+b.getAttribute('data-pose');if(i>=0&&poseState[i]&&poseState[i].running){setWarm();todayLabel();
    if(warmFlow&&CTA.neck&&typeof current!=='undefined'&&current==='neck'){CTA.neck.label=nextLabel();ctaBtn.textContent=CTA.neck.label;}}});}); 
 
var _pr2=window.poseRender;window.poseRender=function(i){var r=_pr2.apply(this,arguments);
  if(poseState[i]&&!poseState[i].running&&poseState[i].left<=0&&poseBtns[i])poseBtns[i].textContent='다시 하기'; 
  if(i>=1&&poseState[i]&&poseState[i].left<=0&&LS.get('bc3_warmlog','')!==dayKey()&&window.BCWire){LS.set('bc3_warmlog',dayKey());BCWire.log('warm',{card:i});}return r;};
 
var _todayAct=CTA.today.act;
CTA.today.act=function(){nextStep(false).go();}; 
function todayLabel(){syncTop();if(typeof current==='undefined'||current!=='today')return;
  ctaBtn.textContent=nextStep(false).cta;} 
var _sl2=window.setLevel;window.setLevel=function(){var r=_sl2.apply(this,arguments);todayLabel();renumber();
   
  try{if(typeof soundPlaying!=='undefined'&&!soundPlaying&&typeof applyPartRange==='function')applyPartRange();}catch(e){}return r;};

 
var soundRow=list&&list.querySelector('.sess-row[data-go="sound"] .d'),soundD=soundRow?soundRow.textContent:'';
var rangeBtn=document.querySelector('.pattern-btn[data-pattern="range"]');
function sungRow(){var r=$('sessSongRow');if(!r||DAY.light())return;var sung=false;try{sung=(JSON.parse(localStorage.getItem('bc3_log')||'[]')||[]).some(function(x){return x&&x.k==='song';});}catch(e){}if(sung)r.style.display='flex';}
var _shSung=window.show;window.show=function(v){try{sungRow();}catch(e){}return _shSung.apply(this,arguments);};
function dayApply(){var light=DAY.light();
  if(light&&$('sessSongRow'))$('sessSongRow').style.display='none';
  if(soundRow)soundRow.textContent=light?'낮은 음으로 짧게, 한 음 길게·음계를 불러요.':soundD; 
  if(rowFind)rowFind.style.display=DAY.unknown()?'':'none';
   
  sungRow();
  if(rangeBtn){rangeBtn.style.display=light?'none':'';if(light&&typeof soundPattern!=='undefined'&&soundPattern==='range'&&!soundPlaying){soundPattern='long';renderSoundSetup();}}
  focusPat();renumber();}
var _rs=window.renderSession;window.renderSession=function(){var r=_rs.apply(this,arguments);dayApply();return r;};
var _rfp=window.rangeForPart;window.rangeForPart=function(){var r=_rfp.apply(this,arguments),o={lo:r.lo,hi:r.hi};
  if(DAY.unknown()){var M=DAY.range();if(M)o={lo:M.lo,hi:Math.max(M.lo+9,M.hi)};}
  if(DAY.light())o.hi=Math.max(o.lo+9,o.hi-5);return o;};
var NECK_T={'뻐근해요':'오늘은 가볍게 해요.','보통이에요':'평소처럼 해요.','가뿐해요':'좋아요. 평소처럼 해요.'};
function neckApply(){if(typeof neckVal!=='undefined'&&NECK_T[neckVal])$('neckHelp').textContent=NECK_T[neckVal];
  if(typeof window.renderSession==='function')window.renderSession();else dayApply(); 
  if(typeof soundPlaying!=='undefined'&&!soundPlaying&&typeof applyPartRange==='function')applyPartRange();
  if(CTA.neck&&warmFlow){CTA.neck.label=warmCtaLabel();if(typeof current!=='undefined'&&current==='neck')ctaBtn.textContent=CTA.neck.label;}todayLabel();}
document.querySelectorAll('.neck-btn').forEach(function(b){b.addEventListener('click',neckApply);});

 
if(typeof FOCUS_LESSONS!=='undefined'&&typeof CONCERN_FOCUS!=='undefined'){
  FOCUS_LESSONS['음정이 흔들려요']=[
    {type:'연습',t:'롱톤',d:'한 음을 길게, 흔들림 없이 고르게',go:'sound'},
    {type:'연습',t:'5도 스케일',d:'한 음씩 가운데에 맞추기',go:'sound'},
    {type:'연습',t:'부르면서 확인하기',d:'노래하며 음이 고른지 색으로 보기',go:'voice'}];
  CONCERN_FOCUS['음정이 흔들려요']={th:2,go:'sound',txt:'음정이 신경 쓰인다고 했죠. 롱톤과 스케일로 음을 고르게 잡아요.'};}
var PAT_OF={'롱톤':'long','5도 스케일':'scale'};
function setPat(p){if(typeof soundPattern==='undefined'||soundPlaying)return;soundPattern=p;soundRangeDone=false;
  if(soundStartMidi>pickTop()){soundStartMidi=pickTop();transposeSemi=soundStartMidi-soundBaseMidi;}renderSoundSetup();} 
function focusPat(){var fl=$('focusList');if(!fl)return;fl.querySelectorAll('.focus-row[data-go="sound"]').forEach(function(row){if(row._bcPat)return;var t=row.querySelector('.t'),p=t&&PAT_OF[t.textContent];if(!p)return;row._bcPat=1;
  row.addEventListener('click',function(){setPat(p);});});}

 
var PV={'소프라노':'soprano','메조소프라노':'mezzo','알토':'alto','테너':'tenor','바리톤':'baritone','베이스':'bass'}; 
function passLine(){var head='전환 위치는 성부마다 달라요. ',p=typeof profilePart!=='undefined'?profilePart:'',v=PV[p];
  if(!v||!window.PartCfg)return head+'여성은 첫 전환(가슴 소리→머리 소리)이 미4~솔4, 둘째 전환이 레5~파♯5 근처예요. 남성은 파트마다 달라 라3~솔4 사이이고, 그 위로는 가성이 아니라 모음을 조금 덮어 이어요.';   
  var P=PartCfg.pass(v),fem=!!(VOICES[v]&&VOICES[v].female),nm=function(b){return b.lo===b.hi?ko(b.lo):ko(b.lo)+'~'+ko(b.hi);};
  if(!P.length)return head;
  if(fem)return head+p+josa(p)+' 첫 전환(가슴 소리→머리 소리)이 '+nm(P[0])+(P[1]?', 둘째 전환(머리 소리 안)이 '+nm(P[1]):'')+' 근처예요.';
  return head+p+josa(p)+' 첫 전환이 '+nm(P[0])+(P[1]?', 둘째 전환이 '+nm(P[1]):'')+' 근처예요. 그 위로는 가성이 아니라, 모음을 조금 덮어 이어요.';} 
function josa(w){var c=w.charCodeAt(w.length-1)-0xAC00;return c>=0&&c<11172&&c%28?'은':'는';}
var _rtc=window.renderThContent;if(_rtc&&typeof THEORY!=='undefined'&&THEORY[1]&&THEORY[1].sure)window.renderThContent=function(i){if(i===1)THEORY[1].sure[3]=passLine();if(i===5)vowTexts();return _rtc.apply(this,arguments);};
 
var T5=typeof THEORY!=='undefined'&&THEORY[5]?{s1:THEORY[5].sure[1],re:THEORY[5].recap,ln:THEORY[5].link}:null,VOW_SUB=$('vowSub')?$('vowSub').textContent:'';
function sexOf(){var v=PV[typeof profilePart!=='undefined'?profilePart:''];if(!v)return '';return (typeof VOICES!=='undefined'&&VOICES[v]&&VOICES[v].female)?'f':'m';}
function vowTexts(){var sx=sexOf();if(T5){var T=THEORY[5];
  if(sx==='m'){T.sure[1]='고음에서는 첫 울림이 음 높이를 따라 올라가야 소리가 커져요. 남성 파트는 전환 위에서 모음을 조금 덮어(둥글고 어둡게) 소리가 뒤집히지 않게 이어요. 이것이 모음 수정이에요.';T.recap='고음에서 모음이 말할 때와 달라지는 것은 결함이 아니에요. 남성은 모음을 조금 덮어 잇고, 자음은 짧고 또렷하게 지켜요.';T.link='모음 연습과 딕션에서 고음 모음을 조금 덮어 잇고, 자음은 짧고 또렷하게 해 봐요.';}
  else if(sx==='f'){T.sure[1]=T5.s1;T.recap=T5.re;T.link=T5.ln;}
  else{T.sure[1]=T5.s1+' 남성 파트는 전환 위에서 모음을 조금 덮어 이어요.';T.recap=T5.re;T.link='모음 연습과 딕션에서 고음 모음을 여성은 열고, 남성은 조금 덮어 이어요. 자음은 짧고 또렷하게요.';}}
  var vs=$('vowSub');if(vs&&VOW_SUB&&(vs.textContent===VOW_SUB||vs._bcVow===vs.textContent)){var t=sx==='m'?'고음에서 모음을 조금 덮어 잇는 것은 결함이 아니에요.':VOW_SUB;vs.textContent=t;vs._bcVow=t;}}
vowTexts();var _sp5=window.setPart;window.setPart=function(){var r=_sp5.apply(this,arguments);vowTexts();syncTop();return r;};

 
var RF={on:false};
function rfStop(){RF.on=false;clearTimeout(RF.to);var M=window.BCMic;if(!M)return;var i=M.cbs.indexOf(RF.cb);if(i>=0)M.cbs.splice(i,1);if(M.on||M.pending)M.stop();}
function rfStart(){openSheet('내 파트 찾기','편한 낮은 음으로 “아—”를 3초 길게 내요.','','낮은 음 재기',function(){rfMeasure('lo');});}
function rfMeasure(which){if(!window.BCMic){openSheet('마이크를 쓸 수 없어요','이 화면을 다시 열어 주세요.','','닫기',function(){});return;}
  if(window.ensureCtx)ensureCtx();rfStop();RF.on=true;RF.which=which;RF.vals=[];var tok=RF.tok=(RF.tok||0)+1;
  openSheet(which==='lo'?'낮은 음 듣는 중':'높은 음 듣는 중','“아—” 길게 내요','','그만하기',function(){rfStop();});
  BCMic.start().then(function(ok){if(tok!==RF.tok||!RF.on){return;}
    if(!ok){rfStop();openSheet(BCMic.errShort||'마이크를 쓸 수 없어요',BCMic.err||'마이크를 확인해 주세요.','','닫기',function(){});return;}
    

    RF.skip=0;RF.lt=0;
    RF.cb=function(f){if(!RF.on||tok!==RF.tok)return;if(!$('sheet').classList.contains('on')){rfStop();return;}
      if(f&&f.voiced&&f.f0&&!f.weak){var m=hzToMidi(f.f0);if(m>30&&m<96){if(RF.skip<8){RF.skip++;}else RF.vals.push(m);$('sheetBody').textContent='지금 '+ko(m);RF.lt=f.t;}}
      else if(BCMic.level&&f&&f.t-RF.lt>1.5){var L=BCMic.level();if(L.state==='silent'||L.state==='noise'){var tx=L.text+' · '+(L.state==='silent'?'마이크 구멍을 막지 않았는지 봐 주세요':L.sub);if($('sheetBody').textContent!==tx)$('sheetBody').textContent=tx;}}
      if(RF.vals.length>=60)rfDone();};
    BCMic.cbs.push(RF.cb);RF.to=setTimeout(function(){if(RF.on&&tok===RF.tok)rfDone();},10000);});}
 
if(window.BCMic&&BCMic.listen)BCMic.listen(function(e){if(!RF.on||(e.type!=='hidden'&&e.type!=='dead'))return;var w=RF.which;rfStop();
  openSheet(e.type==='dead'?'마이크가 끊겼어요':'잠깐 멈췄어요',e.type==='dead'?(BCMic.err||'다시 켜 주세요.'):'화면으로 돌아와 다시 재 주세요.','','다시 재기',function(){rfMeasure(w);});});
function rfDone(){var v=RF.vals.slice(),which=RF.which;rfStop();
  if(v.length<12){openSheet('소리가 잘 안 들렸어요','휴대폰을 입 가까이 두고 다시 해요.','','다시 재기',function(){rfMeasure(which);});return;}
  v.sort(function(a,b){return a-b;});var m=Math.round(v[v.length>>1]); 
  if(which==='lo'){RF.lo=m;openSheet('이번엔 편한 높은 음','소리 지르지 말고, 편하게 낼 수 있는 높은 음으로 “아—” 3초.','','높은 음 재기',function(){rfMeasure('hi');});return;}
  var lo=Math.min(RF.lo,m),hi=Math.max(RF.lo,m);
  if(hi-lo<4){openSheet('두 음이 너무 가까워요','높은 음을 조금 더 높게 내 봐요.','','높은 음 다시 재기',function(){rfMeasure('hi');},{label:'처음부터 다시',action:function(){rfMeasure('lo');}});return;}
  DAY.setRange(lo,hi);var c=DAY.classify(lo,hi),p=c[0];dayApply();if(typeof soundPlaying!=='undefined'&&!soundPlaying&&typeof applyPartRange==='function')applyPartRange();
   
  var sn=function(x){return x==='메조소프라노'?'메조':x;},bt=function(x){return sn(x)+(x==='바리톤'?'으로':'로')+' 할게요';},pick=function(x){return function(){setPart(x);todayLabel();};};
  openSheet(c.length>1?sn(p)+(p==='바리톤'?'과 ':'와 ')+sn(c[1])+' 사이예요':'지금은 '+sn(p)+(p==='바리톤'?'이':'가')+' 편해 보여요','편한 음 '+ko(lo)+' ~ '+ko(hi)+'. 설정 탭에서 언제든 바꿀 수 있어요.','',bt(p),pick(p),c.length>1?{label:bt(c[1]),action:pick(c[1])}:null);}

 
 
function safeOnce(v){var old=$('bcSafe');if(old)old.remove();if(!/^(sound|larynx|resonance)$/.test(v||''))return;var k='bc_safe_'+v,h=document.querySelector('#view-'+v+' h1');if(!h)return;
  try{if(localStorage.getItem(k)==='1')return;localStorage.setItem(k,'1');}catch(e){return;}var p=document.createElement('p');p.id='bcSafe';p.textContent='힘들면 멈춰요';
   
  p.style.cssText='position:absolute;z-index:3;margin:0;white-space:nowrap;pointer-events:none;font-size:calc(14px * var(--tsf,1));line-height:20px;font-weight:700;color:#4E5968';h.parentNode.insertBefore(p,h);safePlace();}
function safePlace(){var p=$('bcSafe');if(!p)return;var v=p.parentNode,W=window.innerWidth,o=p.offsetParent;if(!o||!v.offsetWidth)return;
  var R=[].slice.call(v.querySelectorAll('*')).concat([].slice.call(document.querySelectorAll('#v13X,#bcptBtn'))).filter(function(e){return e!==p&&(e.matches('button,a,input,.lx-fig,.v13r-face,svg,canvas,img')||[].some.call(e.childNodes,function(n){return n.nodeType===3&&/\S/.test(n.nodeValue);}))&&getComputedStyle(e).visibility!=='hidden';})
    .map(function(e){if(e.matches('.lx-fig,.v13r-face,svg,canvas,img')){var q=e.getBoundingClientRect();return{left:q.left,right:q.right,top:q.top,bottom:q.bottom,width:q.width,height:q.height,fig:1};}if(e.matches('h1,h2,p,.back-btn')){var g=document.createRange();g.selectNodeContents(e);return g.getBoundingClientRect();}return e.getBoundingClientRect();}).filter(function(r){return r.width>2&&r.height>2;});
  var pr=p.getBoundingClientRect(),w=pr.width,h=pr.height,org={x:pr.left-p.offsetLeft,y:pr.top-p.offsetTop},vr=v.getBoundingClientRect(),C=[];
  [v.querySelector('.back-btn'),v.querySelector('h1')].forEach(function(e){if(!e||!e.offsetWidth)return;var r=e.getBoundingClientRect(),eb=r.bottom;{ var g=document.createRange();g.selectNodeContents(e);r=g.getBoundingClientRect();}
    C.push([r.right+10,r.top+(r.height-h)/2],[Math.min(vr.right,W)-w-72,r.top+(r.height-h)/2],[Math.min(vr.right,W)-w-12,r.bottom+2],[Math.min(vr.right,W)-w-12,eb+2],[r.left,r.bottom+1]);});
  var best=null,N=C.length;for(var i=0;i<N*2&&!best;i++){ var x=C[i%N][0],y=C[i%N][1],on=i>=N;if(x>=0&&x+w<=W-4&&y>=0&&!R.some(function(r){return!(on&&r.fig)&&r.top<y+h-1&&r.bottom>y+1&&r.left<x+w&&r.right>x;}))best=C[i%N];}
  p.style.visibility=best?'':'hidden';if(!best)return;
  var l=Math.round(best[0]-org.x)+'px',t=Math.round(best[1]-org.y)+'px';if(p.style.left!==l)p.style.left=l;if(p.style.top!==t)p.style.top=t;}
setInterval(function(){if(!document.hidden)safePlace();},250);
var _shSafe=window.show;window.show=function(v){var r=_shSafe.apply(this,arguments);try{safeOnce(typeof current!=='undefined'?current:v);}catch(e){}return r;};
 
function micBandPlace(){var b=document.querySelector('.bcmic-toast.on,.bcmic-hint.on');[].forEach.call(document.querySelectorAll('.bcmic-toast,.bcmic-hint'),function(x){if(x!==b)x._noroom=0;}); if(!b||getComputedStyle(b).position!=='fixed')return;
  var kr=$('krScr'),root=kr&&!kr.hidden?kr:document.querySelector('.view.on');if(!root)return;
   
  var els=[].slice.call(root.querySelectorAll('*')).concat([].slice.call(document.querySelectorAll('#v13X,#bcptBtn,#ctaBtn,.tabbar .tab'))),H=window.innerHeight,W=window.innerWidth,R=[],R2=[]; 
  els.forEach(function(e){if(e===b||b.contains(e)||e.contains(b))return;if(e.closest('.kr-scard')&&!e.matches('.kr-scard'))return; if(!(e.matches('button,a,input,[role=button],.kr-scard,#krQM')||[].some.call(e.childNodes,function(n){return n.nodeType===3&&/\S/.test(n.nodeValue);})))return;var r=e.getBoundingClientRect(),c=getComputedStyle(e);if(r.width>2&&r.height>2&&c.visibility!=='hidden'&&+c.opacity>=.05&&r.bottom>0&&r.top<H){R.push(r);if(e.matches('h1,h2,button,a,input,[role=button],.kr-scard,#krQM,.kr-lyr *,#bcSafe,#voiceStatus,#toneStatus,.dx-vrow span'))R2.push(r);}});
  var put=function(p,v){if(v===null)b.style.removeProperty(p);else b.style.setProperty(p,v,'important');};
  var was=[b.style.top,b.style.left,b.style.width].join();['top','left','right','bottom','width','max-width'].forEach(function(p){put(p,null);});
  var br=b.getBoundingClientRect(),widths=[br.width,Math.min(br.width,360),Math.min(br.width,260)],best=null;
  var free=function(L,x,y,w,h){return x>=0&&x+w<=W&&y>=0&&y+h<=H-4&&!L.some(function(r){return r.top<y+h+2&&r.bottom>y-2&&r.left<x+w+2&&r.right>x-2;});};
  if(free(R,br.left,br.top,br.width,br.height)){b._noroom=0;return;}
  var find=function(L){var got=null;for(var k=0;k<widths.length&&!got;k++){var w=widths[k];put('width',w<br.width?w+'px':null);put('right',w<br.width?'auto':null);var h=b.getBoundingClientRect().height;
    var ys=[8].concat(L.map(function(r){return Math.ceil(r.bottom)+6;})).sort(function(x,y){return x-y;}),xs=[br.left,br.right-w].concat(L.map(function(r){return Math.ceil(r.right)+6;}));
    for(var i=0;i<ys.length&&!got;i++)for(var j=0;j<xs.length;j++)if(free(L,xs[j],ys[i],w,h)){got={x:xs[j],y:ys[i],w:w};break;}}return got;};
  best=find(R);
  if(best)b._noroom=0;else{ 
    if(!b._noroom)b._noroom=Date.now();else if(Date.now()-b._noroom>8000){b.classList.remove('on');b._noroom=0;return;}
    best=find(R2);if(!best){put('width',null);put('right',null);return;}}
  put('top',best.y+'px');put('bottom','auto');if(best.w<br.width||Math.abs(best.x-br.left)>1){put('left',best.x+'px');put('right','auto');put('width',best.w+'px');put('max-width','none');}}
setInterval(function(){if(!document.hidden)micBandPlace();},250);
var _sh3=window.show;window.show=function(v){if(RF.on&&v!==current)rfStop();if(warmFlow&&v!=='neck')warmEnd();var r=_sh3.apply(this,arguments);if(v==='today'){todayLabel();renumber();}return r;};
window.addEventListener('resize',function(){renumber();});


function loggedToday(k){var L=LS.get('bc3_log',[]),d=dayKey();for(var i=L.length-1;i>=0;i--){var x=L[i],t=new Date(x.t),dk=t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');if(dk!==d)continue;if(x.k===k)return true;}return false;}
function rowOn(r){return !!r&&r.style.display!=='none';}
function rowOf(sel){return list?list.querySelector(sel):null;}
function goView(v){return function(){stopAll();show(v);};}
var STEPS=[
  {k:'find',t:'내 파트 찾기',cta:'내 파트 찾기 시작하기',d:function(){return '편한 낮은 음과 높은 음을 불러 내 파트를 찾아요. 1분이면 돼요.';},on:function(){return DAY.unknown();},done:function(){return false;},go:function(){rfStart();},row:function(){return rowFind;}},
  {k:'warm',t:'노래 전 준비',cta:'노래 전 풀기 시작하기',d:function(){return '숨 “스—”·빨대 사이렌·허밍으로 3~5분 몸과 소리를 풀어요.';},on:function(){return true;},done:function(){return warmDone();},go:function(){goWarm();},row:function(){return rowWarm;}},
  {k:'lesson',t:'숨 쉬기',cta:'숨 쉬기 시작하기',d:function(){return '4초 들이쉬고, 3초 머물고, 8초 내쉬어요. 3번 반복해요.';},log:'breath',go:function(){startLesson();},row:function(){return rowOf('.sess-row[data-go="lesson"]');}},
  {k:'sound',t:'소리 내기',cta:'소리 내기 시작하기',d:function(){return DAY.light()?'낮은 음으로 짧게, 한 음 길게·음계를 불러요.':'한 음 길게(롱톤)·음계(스케일)를 건반 소리 따라 불러요.';},log:'sound',go:goView('sound'),row:function(){return rowOf('.sess-row[data-go="sound"]');}},
  {k:'voice',t:'부르면서 확인하기',cta:'부르면서 확인하기 시작하기',d:function(){return '노래하면서 흘깃 보면, 지금 소리를 알려줘요.';},log:'voice',go:goView('voice'),row:function(){return rowOf('.sess-row[data-go="voice"]');}},
  {k:'song',t:'노래 연습',cta:'노래 연습 시작하기',d:function(){return '악보를 넣고 내 파트로 연습해요.';},log:'song',go:goView('song'),row:function(){return $('sessSongRow');}}];
var ALLDONE={k:'done',t:'숨 쉬기',cta:'숨 쉬기 한 번 더 하기',d:function(){return '오늘 세션을 다 했어요. 더 하고 싶으면 숨 쉬기부터 가볍게 해요.';},go:function(){startLesson();},row:function(){return null;}};
function nextStep(skipWarm){for(var i=0;i<STEPS.length;i++){var s=STEPS[i];if(skipWarm&&(s.k==='warm'||s.k==='find'))continue;
    var on=s.on?s.on():rowOn(s.row());if(!on)continue;var dn=s.done?s.done():loggedToday(s.log);if(!dn)return s;}
  return ALLDONE;}
function stepNum(s){var r=s.row&&s.row(),st=r&&r.querySelector('.sess-type'),m=st&&st.textContent.match(/^(\d+)/);return m?+m[1]:0;}
function setKick(card,txt){var k=card&&card.querySelector('.lc-kicker');if(!k)return;var n=k.lastChild;if(n&&n.nodeType===3)n.nodeValue=txt;else k.appendChild(document.createTextNode(txt));}
function syncTop(){if(!list)return;renumber();var n=nextStep(false),num=stepNum(n),light=DAY.light();
  var kick=n.k==='done'?'오늘 세션을 다 했어요':'오늘 '+(num||1)+'번째 연습'+(light?' · 가볍게':'');
  [['todayCardBeginner',''],['todayCardExpert',' · 전문가']].forEach(function(c){var card=$(c[0]);if(!card)return;setKick(card,kick+c[1]);
    var h=card.querySelector('h2'),b=card.querySelector('.body-txt');if(h)h.textContent=n.k==='done'?'잘했어요':n.t;if(b)b.textContent=n.d();});}
function nextLine(){var n=nextStep(false);return n.k==='done'?'오늘 세션을 다 했어요. 내일 또 해요.':'오늘, '+n.t+'부터 시작해요.';}
 
function oneBadge(){var v=$('view-today');if(!v||!list)return;
  var rows=[].slice.call(list.children).filter(function(r){return r.classList.contains('sess-row')&&rowOn(r);}).sort(function(a,b){return (stepNumRow(a)||99)-(stepNumRow(b)||99);});
  var more=[].slice.call(v.querySelectorAll('section[aria-label="이론 더 보기"] .th-card')),all=rows.concat(more),kept=false;
  all.forEach(function(r){if(r.classList.contains('rec')){if(kept)r.classList.remove('rec');else kept=true;}});
  [].forEach.call(v.querySelectorAll('.rec'),function(r){if(all.indexOf(r)<0)r.classList.remove('rec');});}
function stepNumRow(r){var st=r.querySelector('.sess-type'),m=st&&st.textContent.match(/^(\d+)/);return m?+m[1]:0;}
 
var LIGHT_PRE='오늘은 노래 연습을 쉬고 가볍게 풀어요.';
function lightIntro(){var el=$('sessIntro');if(!el||!DAY.light())return;var t=el.textContent.replace(/\s*\S+ 파트로 노래 연습도 세션에 넣었어요\./,'');if(t.indexOf(LIGHT_PRE)!==0)t=LIGHT_PRE+' '+t;el.textContent=t;}
 
function focusLight(){var fl=$('focusList');if(!fl)return;var light=DAY.light(),n=0;
  [].forEach.call(fl.querySelectorAll('.focus-row'),function(r){var ty=r.querySelector('.sess-type'),hiC=ty&&ty.textContent.indexOf('고음이 어려워요')===0,go=r.getAttribute('data-go');
    r.style.display=light&&hiC&&go==='larynx'?'none':'';
    var d=r.querySelector('.d');if(hiC&&go==='neck'&&d){if(d._o==null)d._o=d.textContent;d.textContent=light?'편한 높이까지만, 작게 빨대 사이렌':d._o;}
    if(r.style.display!=='none'){n++;var ic=r.querySelector('.ic');if(ic)ic.textContent=n;}});
  var fi=$('focusIntro'),NOTE=' 목이 뻐근한 날이라 고음 연습은 쉬어요.';if(fi){var has=fi.textContent.indexOf(NOTE)>=0,want=light&&typeof profileConcerns!=='undefined'&&profileConcerns.indexOf('고음이 어려워요')>=0;
    if(want&&!has)fi.textContent+=NOTE;else if(!want&&has)fi.textContent=fi.textContent.replace(NOTE,'');}}
var _da=dayApply;dayApply=function(){var r=_da.apply(this,arguments);lightIntro();focusLight();oneBadge();syncTop();return r;};

 
(function(){var st=document.createElement('style');st.id='bcRR';st.textContent=
  '.phone:not([data-level="expert"]) .pose-btn:not(.weak){background:#09131F}'+
  '.pose-fig .fig-label,.pose-fig .fig-label-sm{display:none}'+
  '.m-tip.m-inline{margin-bottom:12px}.bc-figtags{display:flex;flex-wrap:wrap;gap:6px 8px;justify-content:center;margin:8px 0 0;padding:0;list-style:none}'+
  '.bc-figtag{font-size:14px;line-height:20px;font-weight:700;color:#4E5968;background:#F2F4F6;border-radius:9999px;padding:4px 12px}.bc-figtag .x{color:#E5484D;margin-right:4px}'+
  '@media (orientation:landscape) and (max-height:560px) and (max-width:1023px),(min-width:768px){.pose-card .bc-figtags{justify-content:flex-start}}'+
  '.m-coach-skip{min-height:44px;min-width:44px;padding:10px 14px;font-size:16px;color:#4E5968}'+
  '#sheetBody{white-space:pre-line}'+
  '.sub,.prow .d,.th-card .d,.focus-row .d,.set-row .sd,.step-d,.score-btn .sc-d,.sf-empty,.pose-d,.kr-sub,.kr-sm,.kr-pv-note,.kr-lpg,.kr-i3,.kr-l2{color:#4E5968}'+
   
  '.phone:not([data-level="expert"]) #view-voice .pitch-panel,.phone:not([data-level="expert"]) #view-sound .pitch-panel{position:relative;padding-bottom:26px}'+
  '.phone:not([data-level="expert"]) .pp-hz{display:flex;position:absolute;right:14px;bottom:8px;gap:2px;align-items:baseline;justify-content:flex-end;margin:0}'+
  '.phone:not([data-level="expert"]) #voiceHzNum,.phone:not([data-level="expert"]) #soundHzNum,.phone:not([data-level="expert"]) .pp-hz .hz-unit{font-size:11px;line-height:14px;font-weight:600;color:#6B7280;letter-spacing:0}';
  document.head.appendChild(st);})();
 
(function(){var st=document.createElement('style');st.id='bcRRhz';st.textContent=
  '.phone:not([data-level="expert"]) #view-sound #toneCard .pp-hz,.phone:not([data-level="expert"]) #view-sound .pitch-panel .pp-hz,.phone:not([data-level="expert"]) #view-voice #voiceCard .pp-hz,.phone:not([data-level="expert"]) #view-voice .pitch-panel .pp-hz{display:none !important}';
  document.head.appendChild(st);})();
 
[].forEach.call(document.querySelectorAll('#view-neck .pose-card'),function(card){var fig=card.querySelector('.pose-fig');if(!fig||card.querySelector('.bc-figtags'))return;
  var ts=[].slice.call(fig.querySelectorAll('text.fig-label,text.fig-label-sm'));if(!ts.length)return;
  var ul=document.createElement('ul');ul.className='bc-figtags';
  ts.sort(function(a,b){return (+a.getAttribute('y'))-(+b.getAttribute('y'));}).forEach(function(t){var li=document.createElement('li');li.className='bc-figtag';var s=t.textContent.trim();
    if(s.charAt(0)==='✕'){var x=document.createElement('span');x.className='x';x.textContent='✕';x.setAttribute('aria-hidden','true');li.appendChild(x);s=s.slice(1).trim();}
    li.appendChild(document.createTextNode(s));ul.appendChild(li);});
  var cap=card.querySelector('.pm-caption');if(cap)cap.parentNode.insertBefore(ul,cap.nextSibling);else fig.parentNode.insertBefore(ul,fig.nextSibling);});
 
(function(){var KO={C:'도',D:'레',E:'미',F:'파',G:'솔',A:'라',B:'시'};
  function plain(s){return s.replace(/\s*·?\s*-?\d+(?:\.\d+)?\s*Hz(?:\s*근처)?/g,'').replace(/([도레미파솔라시][#♯]?)\s+[A-G][#♯b]?(-?\d)/g,'$1$2').replace(/\b([A-G])([#♯]?)(\d)\b/g,function(m,l,a,o){return KO[l]+(a?'♯':'')+o;});}
  function fix(el){if(typeof level!=='undefined'&&level==='expert')return;var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null,false),n;while((n=w.nextNode())){var v=n.nodeValue,p=plain(v);if(p!==v)n.nodeValue=p;}}
  ['keyName','soundNoteName','soundTarget','soundBarMin','soundBarMid','soundBarMax','soundRangeInfo','soundHzNote','voiceNoteName','voiceBarMin','voiceBarMid','voiceBarMax','voiceHzNote','toneStatus','toneFix','soundSay' ].forEach(function(id){var el=$(id);if(!el)return;fix(el);
    if(window.MutationObserver)new MutationObserver(function(){fix(el);}).observe(el,{childList:true,characterData:true,subtree:true});});})();
dayApply();neckApply();todayLabel();
window.BCToday={setWarm:setWarm, warmDone:warmDone,goWarm:goWarm,dayApply:dayApply,rfStart:rfStart,passLine:passLine,rf:RF,next:function(){return nextStep(false);},nextLine:nextLine,syncTop:syncTop}; 
try{if(window.BCWire&&BCWire.renderMe)BCWire.renderMe();}catch(e){}
})();
})();
