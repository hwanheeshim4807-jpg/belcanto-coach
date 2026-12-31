/* 벨칸토 코치 v3 — 앱처럼 설치하기 (총괄 12-11, 더한 요소: 설치 안내 창 · '나' 화면 '앱으로 설치하기' 단추)
   1) 카카오톡 등 앱 안 브라우저로 열면 → 휴대폰 기본 브라우저로 자동 전환(카카오톡: kakaotalk://web/openExternal — 카카오 공식 문서는 없음, 실제 기기 확인 필요)
      안 되면 기기별 손으로 여는 법 안내(갤럭시: 크롬으로 열기 단추 / 아이폰: 오른쪽 아래 메뉴 → 다른 브라우저로 열기)
   2) 갤럭시(크롬): beforeinstallprompt로 '설치하기' 한 번 → 앱 목록에 아이콘. 삼성 인터넷 등 단추가 안 오는 브라우저는 메뉴 안내
   3) 아이폰(사파리): 자동 설치를 애플이 막아 둠 → 그림으로 3단계 안내(iOS 26부터 홈 화면에 넣으면 앱으로 열림)
   - 이미 앱으로 열었으면(standalone) 아무것도 띄우지 않음. '나중에'는 7일 동안 다시 묻지 않음(bc3_install_later).
   - 주소 끝에 ?install=1 을 붙여 보내면 바로 설치 안내가 열림(공유용). */
(function(){
'use strict';
var ua=navigator.userAgent||'';
var isIOS=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var isAndroid=/Android/i.test(ua);
var isKakao=/KAKAOTALK/i.test(ua);
var isLine=/\bLine\//i.test(ua);
var inApp=isKakao||isLine||/Instagram|FBAN|FBAV|NAVER\(inapp|DaumApps|everytimeApp|BAND\/|; wv\)/i.test(ua);
var isOwnApk=/^android-app:\/\/io\.github\.belcantocoach\.app/.test(document.referrer||'');if(isOwnApk)inApp=false;/* 우리 갤럭시 앱 안이면 '크롬에서 열어 주세요' 안 띄움(리뷰 지적) */
var isSamsung=/SamsungBrowser/i.test(ua);
var isIOSSafari=isIOS&&/Safari/i.test(ua)&&!/CriOS|FxiOS|EdgiOS|Whale|NAVER|DaumApps|KAKAOTALK/i.test(ua);
function standalone(){try{return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){return false;}}
var deferred=null;
function LSget(k){try{return localStorage.getItem(k);}catch(e){return null;}}
function LSset(k,v){try{localStorage.setItem(k,v);}catch(e){}}
var cleanUrl=location.href.split('#')[0].replace(/([?&])install=1(&|$)/,'$1').replace(/[?&]$/,'');

/* ---------- 모양 ---------- */
var css='.bci-dim{position:fixed;inset:0;background:rgba(25,31,40,.45);z-index:9000;display:flex;align-items:flex-end;justify-content:center;font-family:Pretendard Variable,-apple-system,sans-serif}'+
'.bci-sheet{background:#fff;width:min(520px,100%);max-height:92vh;overflow:auto;border-radius:24px 24px 0 0;padding:24px 22px calc(20px + env(safe-area-inset-bottom));box-sizing:border-box;color:#191F28}'+
'@media (min-width:700px){.bci-dim{align-items:center}.bci-sheet{border-radius:24px}}'+
'@media (orientation:landscape) and (max-height:560px) and (max-width:1023px){.bci-dim{align-items:center}.bci-sheet{border-radius:20px;max-height:94vh;padding:18px 20px}}'+
'.bci-sheet h2{font-size:21px;font-weight:700;margin:0 0 6px;letter-spacing:-.02em}'+
'.bci-sheet p.bci-s{font-size:15px;color:#4E5968;margin:0 0 16px;line-height:1.5}'+
'.bci-steps{list-style:none;margin:0 0 16px;padding:0;display:flex;flex-direction:column;gap:10px}'+
'.bci-steps li{display:flex;gap:12px;align-items:center;background:#F7F8FA;border-radius:16px;padding:12px 14px;font-size:15px;line-height:1.45}'+
'.bci-n{flex:0 0 26px;height:26px;border-radius:50%;background:#09131F;color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center}'+
'.bci-pic{flex:0 0 auto;margin-left:auto;width:64px;height:44px;border-radius:10px;background:#fff;border:1px solid #E5E8EB;display:flex;align-items:center;justify-content:center;color:#09131F}'+
'.bci-btn{display:block;width:100%;border:0;border-radius:16px;padding:16px;font:700 17px Pretendard Variable,sans-serif;cursor:pointer;margin-top:8px}'+
'.bci-main{background:#09131F;color:#fff}.bci-sub{background:#F2F4F6;color:#4E5968}'+
'.bci-me{display:flex;align-items:center;gap:10px;width:100%;margin:16px 0 4px;padding:16px 18px;border:1.5px solid #09131F;border-radius:18px;background:#fff;color:#09131F;/* 더함(디자인 11차 D23): 청록 글씨는 #09131F */font:700 16px Pretendard Variable,sans-serif;cursor:pointer;box-sizing:border-box;text-align:left}'+
'.bci-me small{display:block;font-weight:500;font-size:13px;color:#09131F;margin-top:2px}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

var ICON={
 share:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
 more:'<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
 kebab:'<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="5" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="19" r="2"/></svg>',
 burger:'<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
 add:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
 ok:'<span style="font-weight:700;font-size:15px">추가</span>',
 phone:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>',
 globe:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/></svg>'
};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function close(){var d=document.querySelector('.bci-dim');if(d)d.parentNode.removeChild(d);}
/* steps: [[글, 그림키], …], btns: [[글, 'main'|'sub', fn], …] */
function sheet(title,sub,steps,btns){close();var d=document.createElement('div');d.className='bci-dim';d.setAttribute('role','dialog');d.setAttribute('aria-modal','true');d.setAttribute('aria-label',title);
  var h='<div class="bci-sheet"><h2>'+esc(title)+'</h2>'+(sub?'<p class="bci-s">'+esc(sub)+'</p>':'');
  if(steps&&steps.length){h+='<ol class="bci-steps">';steps.forEach(function(s,i){h+='<li><span class="bci-n">'+(i+1)+'</span><span>'+s[0]+'</span>'+(s[1]?'<span class="bci-pic" aria-hidden="true">'+ICON[s[1]]+'</span>':'')+'</li>';});h+='</ol>';}
  (btns||[]).forEach(function(b,i){h+='<button type="button" class="bci-btn bci-'+b[1]+'" data-b="'+i+'">'+esc(b[0])+'</button>';});
  h+='</div>';d.innerHTML=h;document.body.appendChild(d);
  d.addEventListener('click',function(e){if(e.target===d){close();return;}var b=e.target.closest('[data-b]');if(b){var f=btns[+b.getAttribute('data-b')][2];if(f)f();}});}

/* ---------- 1) 앱 안 브라우저 → 기본 브라우저 ---------- */
function chromeIntent(){var u=cleanUrl.replace(/^https?:\/\//,'');return 'intent://'+u+'#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url='+encodeURIComponent(cleanUrl)+';end';}
function inAppGuide(){
  if(isAndroid)sheet('크롬에서 열어 주세요','카카오톡 안에서는 마이크와 앱 설치가 잘 안 돼요. 크롬으로 열면 바로 쓸 수 있어요.',
    [['아래 <b>크롬으로 열기</b>를 눌러요','globe'],['안 되면 오른쪽 위 <b>⋮</b> → <b>다른 브라우저로 열기</b>','kebab']],
    [['크롬으로 열기','main',function(){location.href=chromeIntent();}],['갤럭시 앱 파일로 받기','sub',apkGo],['그냥 여기서 볼게요','sub',close]]);
  else sheet('사파리에서 열어 주세요','카카오톡 안에서는 마이크와 홈 화면 추가가 잘 안 돼요. 사파리로 열면 바로 쓸 수 있어요.',
    [['오른쪽 아래 <b>⋯</b> 또는 <b>공유</b> 단추를 눌러요','more'],['<b>Safari로 열기</b>(다른 브라우저로 열기)를 눌러요','globe']],
    [['주소 복사하기','main',function(){copyUrl();}],['그냥 여기서 볼게요','sub',close]]);}
function copyUrl(){var ok=function(){var b=document.querySelector('.bci-main');if(b)b.textContent='복사했어요. 사파리 주소창에 붙여 넣어요';};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(cleanUrl).then(ok,function(){prompt('주소를 길게 눌러 복사해요',cleanUrl);});else prompt('주소를 길게 눌러 복사해요',cleanUrl);}
function escapeInApp(){
  if(isKakao){var t0=Date.now();location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(cleanUrl);
    /* 전환이 되면 이 화면은 뒤로 숨음. 1.5초 뒤에도 보이면 안내 */
    setTimeout(function(){if(!document.hidden&&Date.now()-t0<4000)inAppGuide();},1500);return;}
  if(isLine&&!/openExternalBrowser=1/.test(location.search)){location.replace(cleanUrl+(cleanUrl.indexOf('?')>=0?'&':'?')+'openExternalBrowser=1');return;}
  inAppGuide();}

/* ---------- 2·3) 설치 안내 ---------- */
function installGuide(){
  if(standalone()){sheet('이미 앱으로 쓰고 있어요','홈 화면 아이콘으로 열면 돼요.',null,[['닫기','main',close]]);return;}
  if(inApp){inAppGuide();return;}
  if(deferred){var e=deferred;sheet('Cantate를 앱으로 설치해요','홈 화면 아이콘으로 바로 열고, 주소창 없이 크게 써요. 무료예요.',null,
      [['설치하기','main',function(){close();e.prompt();(e.userChoice||Promise.resolve({})).then(function(r){if(r&&r.outcome==='accepted')LSset('bc3_installed','1');deferred=null;});}]].concat(isAndroid?[['갤럭시 앱 파일로 받기','sub',apkGo]]:[]).concat([['나중에','sub',later]]));return;}
  if(isIOS){
    if(isIOSSafari)sheet('홈 화면에 앱으로 넣어요','아이폰은 사파리에서 세 번만 누르면 돼요. 그다음부터 홈 화면 아이콘으로 열어요.',
      [['화면 아래 <b>⋯</b> 또는 <b>공유</b> 단추를 눌러요','share'],['목록을 조금 내려 <b>홈 화면에 추가</b>를 눌러요','add'],['<b>웹 앱으로 열기</b>가 켜진 채로 오른쪽 위 <b>추가</b>','ok']],
      [['알겠어요','main',close],['나중에','sub',later]]);
    else sheet('사파리에서 열어 주세요','아이폰에서 앱으로 넣으려면 사파리가 가장 쉬워요.',
      [['주소를 복사해 사파리에 붙여 넣어요','globe'],['사파리에서 <b>공유</b> → <b>홈 화면에 추가</b>','add']],
      [['주소 복사하기','main',copyUrl],['나중에','sub',later]]);
    return;}
  if(isAndroid){
    if(isSamsung)sheet('홈 화면에 앱으로 넣어요','삼성 인터넷에서는 메뉴에서 바로 넣을 수 있어요.',
      [['아래 <b>≡</b> 메뉴를 눌러요','burger'],['<b>현재 페이지 추가</b> → <b>홈 화면</b>','add'],['홈 화면 아이콘으로 열어요','phone']],[['알겠어요','main',close],['갤럭시 앱 파일로 받기','sub',apkGo],['나중에','sub',later]]);
    else sheet('홈 화면에 앱으로 넣어요','크롬 메뉴에서 바로 설치할 수 있어요.',
      [['오른쪽 위 <b>⋮</b>를 눌러요','kebab'],['<b>앱 설치</b> 또는 <b>홈 화면에 추가</b>','add'],['홈 화면 아이콘으로 열어요','phone']],[['알겠어요','main',close],['갤럭시 앱 파일로 받기','sub',apkGo],['나중에','sub',later]]);
    return;}
  sheet('휴대폰에서 열어 주세요','이 주소를 휴대폰으로 보내 열면, 앱처럼 설치할 수 있어요.',null,[['주소 복사하기','main',copyUrl],['닫기','sub',close]]);}
/* 갤럭시 앱 파일(APK, PWABuilder로 만든 것 — 사이트를 그대로 여는 앱이라 사이트를 고치면 앱도 저절로 새 버전) */
var APK='https://github.com/hwanheeshim4807-jpg/belcanto-coach/releases/latest/download/belcanto-coach.apk';
function apkGo(){location.href=APK;setTimeout(function(){sheet('받은 앱 파일을 설치해요','파일 받기가 끝나면 아래 순서로 설치해요. 처음 한 번만 허용하면 돼요.',
  [['알림창이나 <b>내 파일 → 다운로드</b>에서 <b>belcanto-coach.apk</b>를 눌러요','phone'],['"출처를 알 수 없는 앱" 창이 뜨면 <b>설정</b> → <b>이 출처 허용</b> 켜기','add'],['<b>설치</b>를 누르고, 앱 목록의 <b>벨칸토 코치</b>로 열어요','ok']],
  [['알겠어요','main',close]]);},700);}
function later(){LSset('bc3_install_later',String(Date.now()));close();}
function laterOk(){var t=+(LSget('bc3_install_later')||0);return !t||Date.now()-t>7*864e5;}
window.BCInstall={apk:APK,sim:function(o){/* 시험용: 기기 흉내 */isIOS=!!o.ios;isAndroid=!!o.android;isKakao=!!o.kakao;inApp=!!o.inApp||isKakao;isSamsung=!!o.samsung;isIOSSafari=!!o.iosSafari;},guide:installGuide,escape:escapeInApp,info:function(){return{ios:isIOS,android:isAndroid,kakao:isKakao,inApp:inApp,samsung:isSamsung,iosSafari:isIOSSafari,standalone:standalone(),canPrompt:!!deferred};}};

window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;});
window.addEventListener('appinstalled',function(){LSset('bc3_installed','1');deferred=null;close();});

/* '나' 화면에 늘 있는 단추(더한 요소) */
function addMeBtn(){var me=document.getElementById('view-me');if(!me||document.getElementById('bciMe')||standalone())return;
  var b=document.createElement('button');b.type='button';b.className='bci-me';b.id='bciMe';
  b.innerHTML=ICON.phone+'<span>앱으로 설치하기<small>홈 화면 아이콘으로 바로 열어요 · 무료</small></span>';
  b.addEventListener('click',function(){if(typeof buzz==='function')buzz();installGuide();});
  var h1=me.querySelector('h1');if(h1&&h1.nextSibling)h1.parentNode.insertBefore(b,h1.nextElementSibling?h1.nextElementSibling.nextSibling:null);else me.appendChild(b);}
addMeBtn();

/* 처음 열 때: 앱 안 브라우저면 바로 전환, 아니면 첫 설정을 마친 뒤 한 번만 권함 */
function onboarded(){return !!LSget('bc3_profile');}/* bc3_opened는 첫 실행에도 들어가서 뺌(점검 지적) */
if(standalone()){LSset('bc3_installed','1');}
else if(inApp){setTimeout(escapeInApp,400);}
else if(/[?&]install=1/.test(location.search)){setTimeout(installGuide,900);}
else if((isIOS||isAndroid)&&onboarded()&&laterOk()&&!LSget('bc3_installed')){
  /* 더함(디자인 11차): 다른 시트(곡 확인 등)·노래방 화면·첫 설정·안내가 떠 있으면 덮지 않고 나중에(5초마다, 최대 2분) 띄움.
     자동으로 띄운 설치 시트 위로 다른 시트가 열리면 설치 시트를 닫고 다시 기다림 */
  var autoTry=0,autoEl=null;
  function busy(){if(document.hidden||document.querySelector('.bci-dim'))return true;
    if(document.querySelector('.sheet.on,.sheet.open,#mSetup.on,#mCoach.on'))return true;
    var kr=document.querySelector('.kr-scr');if(kr&&!kr.hidden)return true;
    var sp=document.querySelector('.m-splash');if(sp&&!sp.classList.contains('m-out')&&getComputedStyle(sp).display!=='none')return true;
    var ph=document.querySelector('.phone');if(ph&&ph.getAttribute('data-onboard')==='1')return true;
    return typeof current!=='undefined'&&current==='onboard';}
  function autoOpen(){if(LSget('bc3_installed'))return;if(busy()){if(++autoTry<24)setTimeout(autoOpen,5000);return;}
    installGuide();autoEl=document.querySelector('.bci-dim');}
  var sh=document.getElementById('sheet');
  if(sh&&window.MutationObserver)new MutationObserver(function(){if(sh.classList.contains('on')&&autoEl&&document.contains(autoEl)){close();autoEl=null;autoTry=0;setTimeout(autoOpen,5000);}}).observe(sh,{attributes:true,attributeFilter:['class']});
  setTimeout(autoOpen,6000);}
})();
