/* 벨칸토 코치 — 최종 디자인(2026-12-11 뮤즈 최종본)에 남은 기능을 잇는 파일
   - 숨쉬기 선생님: 졸라맨 대신 고른 파트·수준의 선생님 사진
   - 처음 설정(파트·수준·부르는 곳·고민) 저장 → 다음부터 바로 오늘 화면
   - 스플래시 두 번째부터 짧게(0.7초), 튜토리얼·맥락 팁 본 것 저장, 습관 체크 날짜별 저장
   - 호흡 자세 카드: 동작 단계에 맞춘 가이드 소리(BCCards)
   - 비브라토 연습: 실제 마이크로 빠르기·폭·파장
   디자인의 id·함수 이름은 바꾸지 않고, 감싸기만 함 */
(function(){
'use strict';
var $=function(id){return document.getElementById(id);};
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}},set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};
function dayKey(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
var css=document.createElement('style');
css.textContent='#view-neck .bella-photo{width:46px;height:60px;border-radius:14px}#view-lesson .bella-photo{width:46px;height:60px;border-radius:14px}#view-lesson .xr-host{width:min(100%,calc(62vh * 0.63),calc((100vh - 300px) * 0.63))}@media (orientation:landscape){#view-lesson .xr-host{width:min(100%,max(220px,calc((100vh - 390px) * 0.63)))}}'+
  '@media (orientation:landscape) and (max-height:560px){.phone[data-onboard="1"] .ob-cta-bar{left:50%;width:min(620px,calc(100vw - 40px));max-width:min(620px,calc(100vw - 40px));box-sizing:border-box}}'+'#view-voice.reviewing .xr-host{width:min(100%,calc(58vh * 0.63))}@media (orientation:landscape){#view-voice.reviewing .xr-host{width:min(100%,340px)}}';
document.head.appendChild(css);

/* ---------- 숨쉬기 선생님 ---------- */
function lessonTeacher(){if(typeof TEACHER==='undefined')return;var src=TEACHER[level][partVal];['lessonTeacher','neckTeacher'].forEach(function(id){var img=$(id);if(!img)return;
  if(typeof mSwapImg==='function')mSwapImg(img,src,partVal+' 파트 선생님');else{img.src=src;img.alt=partVal+' 파트 선생님';}});}
var _uvt=window.updateVoiceTeacher;window.updateVoiceTeacher=function(){_uvt.apply(this,arguments);lessonTeacher();};

/* ---------- 처음 설정 저장 ---------- */
function saveProfile(){var p={part:profilePart||'',level:level,places:profilePlaces.slice(),concerns:profileConcerns.slice()};
  LS.set('bc3_profile',p);if(window.BCPrefs)BCPrefs.set({part:p.part&&p.part!=='모르겠어요'?p.part:(partVal||'테너'),level:p.level});}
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

/* ---------- 스플래시: 두 번째부터 짧게 ---------- */
if(LS.get('bc3_opened',false))setTimeout(function(){if(typeof mDismissSplash==='function')mDismissSplash();},700);
LS.set('bc3_opened',true);

/* ---------- 튜토리얼·맥락 팁 저장 ---------- */
if(LS.get('bc3_coach',null)){window.mCoachSeen=true;}
var _ce=window.mCoachEnd;window.mCoachEnd=function(f){_ce.apply(this,arguments);LS.set('bc3_coach',f?'done':'skip');};
if(typeof M_COACH!=='undefined'&&M_COACH[3])M_COACH[3].sel='#view-voice .xr-host';
var seen=LS.get('bc3_tips',{});for(var k in seen)mTipSeen[k]=true;
var _tip=window.mTipOnce;window.mTipOnce=function(key){_tip.apply(this,arguments);if(mTipSeen[key]){seen[key]=true;LS.set('bc3_tips',seen);}};

/* ---------- 습관 체크: 날짜별 저장 ---------- */
(function(){var rows=document.querySelectorAll('.step-row'),H=LS.get('bc3_habits',{}),today=H[dayKey()]||[];
  rows.forEach(function(r,i){if(today.indexOf(i)>=0)r.classList.add('done');
    r.addEventListener('click',function(){var M=LS.get('bc3_habits',{}),d=[];rows.forEach(function(x,j){if(x.classList.contains('done'))d.push(j);});M[dayKey()]=d;LS.set('bc3_habits',M);});});
  if(today.length&&typeof neckCount==='function'){try{var b=window.buzz;window.buzz=function(){};neckCount();window.buzz=b;}catch(e){}}})();

/* ---------- 호흡 자세 카드 가이드 소리: 디자인 동작(한 번 7초)과 같은 박자 ---------- */
if(window.BCCards){var C=BCCards.CARDS;
  C.rib.phases=[['in','숨을 들이쉬어 아랫갈비뼈 옆을 넓혀요',2.2],['s','넓이를 지키며 "스—" 고르게',4.3],['rest','쉬어요',0.5]];C.rib.reps=5;
  C.siren.phases=[['rest','빨대를 물어요',0.56],['up','낮은 음에서 위로',2.94],['down','다시 아래로',3.5]];C.siren.reps=5;
  C.hum.phases=[['in','코로 편히 들이쉬어요',1],['hum','입 다물고 작게 "음—"',5.5],['rest','쉬어요',0.5]];C.hum.reps=5;
  var IDS=['rib','siren','hum'],playing=-1;
  document.querySelectorAll('.pose-btn').forEach(function(btn){btn.addEventListener('click',function(){var i=+btn.getAttribute('data-pose');
    setTimeout(function(){if(poseState[i].running){if(window.ensureCtx)ensureCtx();poseMotion[i].el=0;playing=i;BCCards.run(IDS[i],{speed:poseMotion[i].speed===0.5?0.5:1});}
      else if(playing===i){BCCards.stop();playing=-1;}},0);});});
  var _pr=window.poseRender;window.poseRender=function(i){_pr.apply(this,arguments);if(playing===i&&!poseState[i].running){BCCards.stop();playing=-1;}};
  var _sa=window.stopAll;window.stopAll=function(){_sa.apply(this,arguments);if(playing>=0){BCCards.stop();playing=-1;}if(VIB.on)vibStop();};
}

/* 화면을 떠날 때(디자인 단추가 stopAll 없이 show만 부르는 곳 포함) 가이드 소리·비브라토 마이크를 끔 */
var _show=window.show;window.show=function(v){if(typeof current!=='undefined'&&current!==v){if(current==='neck'&&window.BCCards&&playing>=0){BCCards.stop();playing=-1;}if(current==='vibrato'&&VIB.on){window.stopDrill('vibrato');}}return _show.apply(this,arguments);};
var playing=typeof playing==='number'?playing:-1;
/* ---------- 비브라토 연습: 실제 마이크 ---------- */
var VIB={on:false};
function vibStop(){VIB.on=false;if(window.BCVib)BCVib.stop();}
var _dc=window.drillCta,_sd=window.stopDrill;
window.drillCta=function(key){if(key!=='vibrato'||!window.BCVib)return _dc.apply(this,arguments);
  var st=drillState.vibrato;if(st.running){window.stopDrill('vibrato');return;}
  stopDrills();st.running=true;st.start=performance.now();ctaBtn.textContent='그만하기';ctaBtn.classList.add('weak');
  $('vibRead').textContent='마이크 켜는 중';VIB.on=true;
  BCVib.start(function(r){if(!VIB.on)return;$('vibPath').setAttribute('d',(r.path||'M0 17 L300 17').replace(/(\d+\.?\d*) (\d+\.?\d*)/g,function(m,x,y){return x+' '+(+y*2+2).toFixed(1);}));
    $('vibRead').textContent=r.rate?r.rate.toFixed(1)+' Hz':(r.level==='straight'?'곧은 소리':'—');
    $('vibStatus').textContent=r.level==='none'?'한 음을 길게 내 주세요':r.level==='good'?(r.inTarget?'고른 비브라토예요 · 목표 안':'고른 비브라토예요'):r.text.split(' · ')[0];
    $('vibSub').textContent=r.rate?'빠르기 '+r.rate.toFixed(1)+' Hz · 폭 ±'+r.ext+'¢ · 목표는 초당 5~6번':(r.level==='straight'?'흔들림 없이 곧은 소리예요. 비브라토와 비교해 봐요.':'목표는 초당 5~6번, 폭이 고르게 흔들리는 거예요.');})
  .then(function(ok){if(!ok){VIB.on=false;$('vibRead').textContent='마이크를 쓸 수 없어요';window.stopDrill('vibrato');}});};
window.stopDrill=function(key){if(key==='vibrato'&&VIB.on){vibStop();}_sd.apply(this,arguments);if(key==='vibrato')drillSetStatus('vibrato');};
/* 곧은 소리/비브라토 단추: 연습 중이 아닐 때 견주어 들려줌(곧은 소리 → 고른 비브라토) */
document.querySelectorAll('.drill-btn[data-drill^="vibrato:"]').forEach(function(b){b.addEventListener('click',function(){if(!drillState.vibrato.running&&window.BCVib&&window.BCSound){if(window.ensureCtx)ensureCtx();BCVib.compare();}});});
})();
