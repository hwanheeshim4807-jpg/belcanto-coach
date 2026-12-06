/* 벨칸토 코치 — 시작 */
"use strict";
const boot=(name,fn)=>{try{const r=fn();if(r&&r.catch)r.catch(e=>console.error(name,e));}catch(e){console.error(name,e);}};
[fillVoices,buildMeters,initSpec,drawTrace,buildKinds,()=>fillRoutineNotes(true),refreshCal,xrBuildPresets,buildMasters,renderLib].forEach((f,i)=>boot('init'+i,f));
boot('range',()=>{if(RG.low!=null||RG.high!=null){if(RG.low!=null)$('rgLowRes').innerHTML=`<b>${noteName(RG.low)}</b>`;if(RG.high!=null)$('rgHighRes').innerHTML=`<b>${noteName(RG.high)}</b>`;if(RG.siren&&RG.siren.text)$('rgSirenRes').innerHTML=RG.siren.text;rgRecommend();}});
boot('song',sgInit);boot('lesson',lvInit);boot('course',crsInit);boot('notes',()=>nbInit().then(()=>{if(typeof scInit==='function')scInit();}));
boot('view',()=>{const v=load('bc_view');go(VIEWS[v]?v:'home');});
boot('onb',onboarding);
/* 가로 고정: 앱·전체 화면이면 잠그고, 아니면 세로일 때 덮개로 돌리라고 안내 */
const lockLand=()=>{try{const o=screen.orientation;if(o&&o.lock)return o.lock('landscape').then(()=>true).catch(()=>false);}catch(e){}return Promise.resolve(false);};
boot('rotate',()=>{const canFs=!!(document.documentElement.requestFullscreen&&screen.orientation&&screen.orientation.lock);
  if(canFs)$('rotLock').hidden=false;if(IS_IOS)$('rotIos').hidden=false;
  $('rotLock').onclick=async()=>{try{await document.documentElement.requestFullscreen({navigationUI:'hide'});}catch(e){}if(!await lockLand())toast('이 기기는 자동 고정이 안 돼요. 직접 가로로 돌려 주세요','info',4000);};
  if(matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches)lockLand();
  document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)lockLand();});});
/* 홈 화면 앱 */
const isApp=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
boot('install',()=>{let ev=null;const card=$('installCard'),no=()=>{try{return localStorage.getItem('bc_inst_no')==='1';}catch(e){return false;}};
  const show=()=>{if(!isApp()&&!no())card.hidden=false;};
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;show();});
  addEventListener('appinstalled',()=>{card.hidden=true;toast('홈 화면에 설치했어요. 이제 아이콘으로 여세요.','good',4000);});
  if(IS_IOS&&!isApp()){$('installHint').innerHTML='Safari 아래쪽 <b>공유 버튼(□↑)</b> → <b>홈 화면에 추가</b>를 누르면 앱처럼 쓸 수 있어요.';$('installBtn').hidden=true;show();}
  $('installBtn').onclick=async()=>{if(!ev)return toast('브라우저 메뉴(⋮)에서 "앱 설치" 또는 "홈 화면에 추가"를 눌러 주세요','info',5000);ev.prompt();const r=await ev.userChoice;ev=null;if(r.outcome==='accepted')card.hidden=true;};
  $('installNo').onclick=()=>{card.hidden=true;try{localStorage.setItem('bc_inst_no','1');}catch(e){}};});
