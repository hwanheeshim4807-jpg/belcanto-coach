

(function(){
'use strict';
var OFFICIAL_HOSTS=['hwanheeshim4807-jpg.github.io'];
var OFFICIAL_URL='https://hwanheeshim4807-jpg.github.io/belcanto-coach/';
 
var PREVIEW_HOSTS=/^(localhost|127\.0\.0\.1|\[::1\]|.*\.localhost|.*\.claude\.ai|claude\.ai|.*\.claudeusercontent\.com|.*\.anthropic\.com)$/;
var NET_ALLOW=['https://api.anthropic.com'];
var OWNER='Cantate';
var host=location.hostname||'';
var isOfficial=OFFICIAL_HOSTS.indexOf(host)>=0;
var isPreview=!host||location.protocol==='file:'||PREVIEW_HOSTS.test(host);
var G={v:1,official:isOfficial,blocked:[],sealed:false};

 
function framed(){try{return window.top!==window.self;}catch(e){return true;}}
function sameParent(){try{return window.parent.location.origin===location.origin;}catch(e){return false;}}
function frameBlock(){
  if(!isOfficial||!framed()||sameParent())return false;
  G.framed=true;
  function paint(){
    var b=document.body;if(!b)return;
    while(b.firstChild)b.removeChild(b.firstChild);
    var box=document.createElement('div');
    box.setAttribute('style','position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;background:#fff;color:#191F28;font-family:Pretendard Variable,Pretendard,sans-serif;text-align:center;z-index:2147483647');
    var p=document.createElement('p');p.setAttribute('style','margin:0;font-size:17px;font-weight:600;line-height:1.5');p.textContent='Cantate는 다른 사이트 안에서 열리지 않아요.';
    var a=document.createElement('a');a.href=OFFICIAL_URL;a.target='_blank';a.rel='noopener';a.textContent='새 창에서 열기';
    a.setAttribute('style','display:inline-block;padding:13px 22px;border-radius:14px;background:#09131F;color:#fff;font-size:16px;font-weight:700;text-decoration:none');
    box.appendChild(p);box.appendChild(a);b.appendChild(box);
  }
  if(document.body)paint();else document.addEventListener('DOMContentLoaded',paint);
  return true;
}
if(frameBlock()){window.BCGuard=G;return;}

 
function netOk(u){
  var x;try{x=new URL(String(u),location.href);}catch(e){return false;}
  if(x.protocol==='blob:'||x.protocol==='data:'||x.protocol==='about:')return true;
  if(x.origin===location.origin)return true;
  return NET_ALLOW.indexOf(x.origin)>=0;
}
function noteBlock(kind,u){var s='';try{s=new URL(String(u),location.href).origin;}catch(e){}G.blocked.push({kind:kind,to:s,t:Date.now()});if(G.blocked.length>50)G.blocked.shift();}
(function(){
  var oFetch=window.fetch;
  if(typeof oFetch==='function'&&!oFetch._bcg){
    var f=function(input,init){
      var u=(input&&typeof input==='object'&&'url' in input)?input.url:input;
      if(!netOk(u)){noteBlock('fetch',u);return Promise.reject(new TypeError('Cantate: 허락하지 않은 주소라서 보내지 않았어요'));}
      return oFetch.apply(this,arguments);
    };
    f._bcg=true;window.fetch=f;
  }
  var X=window.XMLHttpRequest;
  if(X&&X.prototype&&!X.prototype.open._bcg){
    var oOpen=X.prototype.open;
    var xo=function(m,u){if(!netOk(u)){noteBlock('xhr',u);throw new Error('Cantate: 허락하지 않은 주소라서 보내지 않았어요');}return oOpen.apply(this,arguments);};
    xo._bcg=true;X.prototype.open=xo;
  }
  if(navigator.sendBeacon&&!navigator.sendBeacon._bcg){
    var oB=navigator.sendBeacon;
    var sb=function(u){if(!netOk(u)){noteBlock('beacon',u);return false;}return oB.apply(navigator,arguments);};
    sb._bcg=true;try{navigator.sendBeacon=sb;}catch(e){}
  }
  var W=window.WebSocket;
  if(W&&!W._bcg){
    var ws=function(u,p){noteBlock('ws',u);throw new Error('Cantate: 이 앱은 실시간 연결을 쓰지 않아요');};
    ws._bcg=true;ws.prototype=W.prototype;try{window.WebSocket=ws;}catch(e){}
  }
})();

 
var subtle=(window.crypto&&window.crypto.subtle&&window.isSecureContext!==false)?window.crypto.subtle:null;
var KDB='bc3k',KSTORE='k',KID='takes',keyP=null;
function kdb(){return new Promise(function(ok,no){var r;try{r=indexedDB.open(KDB,1);}catch(e){no(e);return;}
  r.onupgradeneeded=function(){r.result.createObjectStore(KSTORE);};r.onsuccess=function(){ok(r.result);};r.onerror=function(){no(r.error);};r.onblocked=function(){no(new Error('blocked'));};});}
 
function getKey(){
  if(keyP)return keyP;
  if(!subtle||!window.indexedDB)return Promise.reject(new Error('nocrypto'));
  keyP=kdb().then(function(db){
    return new Promise(function(ok,no){var q=db.transaction(KSTORE).objectStore(KSTORE).get(KID);q.onsuccess=function(){ok(q.result||null);};q.onerror=function(){no(q.error);};})
    .then(function(k){if(k){db.close();return k;}
      return subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']).then(function(nk){
        return new Promise(function(ok,no){var tx=db.transaction(KSTORE,'readwrite'),st=tx.objectStore(KSTORE),out=nk,q=st.get(KID);
          q.onsuccess=function(){if(q.result)out=q.result;else st.put(nk,KID);};
          tx.oncomplete=function(){db.close();ok(out);};tx.onerror=function(){db.close();no(tx.error);};tx.onabort=function(){db.close();no(tx.error);};});
      });});
  });
  keyP.catch(function(){keyP=null;});
  return keyP;
}
function seal(buf){return getKey().then(function(k){var iv=window.crypto.getRandomValues(new Uint8Array(12));
  return subtle.encrypt({name:'AES-GCM',iv:iv},k,buf).then(function(ct){return{enc:ct,iv:iv};});});}
function unseal(v){return getKey().then(function(k){return subtle.decrypt({name:'AES-GCM',iv:v.iv},k,v.enc);});}
function tdb(){return window.BCTake.db();}
function tput(db,rec){return new Promise(function(ok,no){var tx=db.transaction('takes','readwrite');tx.objectStore('takes').put(rec);tx.oncomplete=function(){ok();};tx.onerror=function(){no(tx.error);};tx.onabort=function(){no(tx.error);};});}
function tget(db,id){return new Promise(function(ok,no){var q=db.transaction('takes').objectStore('takes').get(id);q.onsuccess=function(){ok(q.result||null);};q.onerror=function(){no(q.error);};});}
function tall(db){return new Promise(function(ok,no){var out=[],c=db.transaction('takes').objectStore('takes').openCursor();
  c.onsuccess=function(){var r=c.result;if(r){out.push(r.value);r.continue();}else ok(out);};c.onerror=function(){no(c.error);};});}
 
function tplain(db){return new Promise(function(ok,no){var out=[],c=db.transaction('takes').objectStore('takes').openCursor();
  c.onsuccess=function(){var r=c.result;if(r){if(r.value&&r.value.pcm&&!r.value.enc)out.push(r.value.id);r.continue();}else ok(out);};c.onerror=function(){no(c.error);};});}
 
function migrate(){
  if(!subtle||!window.BCTake)return Promise.resolve(0);
  return tdb().then(function(db){return tplain(db).then(function(ids){
    var n=0,p=Promise.resolve();
    ids.forEach(function(id){p=p.then(function(){return tget(db,id);}).then(function(v){if(!v||!v.pcm||v.enc)return;return seal(v.pcm).then(function(s){
      var rec={id:v.id,t:v.t,dur:v.dur,sr:v.sr,enc:s.enc,iv:s.iv,gv:1,segs:v.segs||null,title:v.title||null,keep:!!v.keep};
      return tput(db,rec).then(function(){n++;});});});});
    return p.then(function(){return n;});});}).catch(function(){return 0;});
}
function wrapTake(){
  var T=window.BCTake;
  if(!T||T._bcg||typeof T.save!=='function')return false;
  var oSave=T.save,oLoad=T.load;
  T._bcg=true;
  if(!subtle){G.sealed=false;return true;}
  G.sealed=true;
   
  T.save=function(take,o){
    var self=this,sr=24000,w0=T.wiped;
    return self.to24(take).then(function(pcm){return seal(pcm.buffer);}).then(function(s){
      var rec={id:take.id,t:take.t,dur:take.dur,sr:sr,enc:s.enc,iv:s.iv,gv:1,segs:take.segs||null,title:take.title||null};
      return tdb().then(function(db){if(w0!==T.wiped)return null; return tput(db,rec).then(function(){if(o&&o.hold){try{window.dispatchEvent(new Event('bc-takes'));}catch(e){}return;}return self.prune(); }).then(function(){refresh();return rec.id;});});
    },function(){if(w0!==T.wiped)return null;return oSave.call(self,take,o).then(function(id){refresh();return id;});});
  };
   
  T.load=function(id){
    var self=this;
    return tdb().then(function(db){return tget(db,id);}).then(function(v){
      if(!v)return null;
      if(!v.enc)return oLoad.call(self,id);
      return unseal(v).then(function(buf){var p=new Int16Array(buf),d=new Float32Array(p.length);for(var i=0;i<p.length;i++)d[i]=p[i]/32767;
        return{id:v.id,t:v.t,sr:v.sr,data:d,dur:v.dur,segs:v.segs,title:v.title};},function(){return null;});
    });
  };
  T.wipe=function(){return wipe();};
  migrate().then(function(n){G.migrated=n;refresh();});
  return true;
}

 
function count(){
  if(!window.BCTake||!window.indexedDB)return Promise.resolve(0);
  return window.BCTake.list().then(function(L){return L.length;},function(){return 0;});
}
function delDb(name){return new Promise(function(ok){var r;try{r=indexedDB.deleteDatabase(name);}catch(e){ok(false);return;}r.onsuccess=function(){ok(true);};r.onerror=function(){ok(false);};r.onblocked=function(){ok(false);};});}
 
function wipe(){
  if(window.BCTake)window.BCTake.wiped=(window.BCTake.wiped||0)+1;
  try{if(window.BCTake&&window.BCTake.stop)window.BCTake.stop();}catch(e){}
  var p=window.BCTake?tdb().then(function(db){return new Promise(function(ok){var tx=db.transaction('takes','readwrite');tx.objectStore('takes').clear();tx.oncomplete=function(){ok(true);};tx.onerror=function(){ok(false);};tx.onabort=function(){ok(false);};});},function(){return false;}):Promise.resolve(false);
  return p.then(function(done){if(done){try{if(typeof stopVoice==='function')stopVoice();}catch(e){}} keyP=null;return delDb(KDB).then(function(){refresh();return done;});});
}
var rowEl=null,armT=null;
 
function wipeSay(ok){var put=function(){var d=document.getElementById('bcgSd');if(d)d.textContent=ok?'녹음을 모두 지웠어요.':'녹음을 지우지 못했어요. 다시 눌러 주세요.';};if(ok)put();else count().then(put,put);}
function css(){
  if(document.getElementById('bcg-style'))return;
  var s=document.createElement('style');s.id='bcg-style';
  s.textContent='.bcg-note{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:#fff;border-top:1px solid #E5E8EB;color:#191F28;font-family:inherit;font-size:14px;line-height:1.4}'+
    '.bcg-note a{color:#09131F;font-weight:700;text-decoration:none}.bcg-note button{border:0;background:none;color:#6B7280;font:inherit;padding:6px 8px;cursor:pointer}'+
    '.bcg-copy{margin:24px 4px env(safe-area-inset-bottom,0px);font-size:12px;line-height:1.5;color:#6B7280;text-align:center}'+ 
     
    '.bcg-top{position:sticky;top:0;z-index:80;display:flex;align-items:center;box-sizing:border-box;width:100%;min-height:calc(40px + env(safe-area-inset-top,0px));padding:env(safe-area-inset-top,0px) 16px 0;margin:0;background:#FFF3D6;color:#7A5200;font-family:inherit;font-size:13px;line-height:18px;font-weight:600;letter-spacing:-0.02em;text-decoration:none;word-break:keep-all;-webkit-tap-highlight-color:transparent}'+
    '.bcg-top span{display:block;padding:11px 0}.bcg-top:focus-visible{outline:2px solid #7A5200;outline-offset:-2px}'+
     
    'html.bcg-unoff .kr-scr,html.bcg-unoff .m-setup,html.bcg-unoff .m-splash{top:var(--bcg-h,40px)}';
  document.head.appendChild(s);
}
function buildRow(){
  if(rowEl||!document.getElementById('resetBtn'))return;
  var base=document.getElementById('resetBtn');
  var after=base.closest?base.closest('.set-row'):null;if(!after||!after.parentNode)return;
  css();
  var row=document.createElement('div');row.className='set-row';row.id='bcgRow';
  var box=document.createElement('div'),st=document.createElement('div'),sd=document.createElement('div');
  st.className='st';st.textContent='내 녹음';sd.className='sd';sd.id='bcgSd';sd.textContent='이 기기에만 있어요. 밖으로 보내지 않아요.';
  box.appendChild(st);box.appendChild(sd);
  var btn=document.createElement('button');btn.type='button';btn.className='set-btn danger press';btn.id='bcgWipe';btn.textContent='지우기';
  row.appendChild(box);row.appendChild(btn);
  after.parentNode.insertBefore(row,after.nextSibling);
  rowEl=row;
   
  btn.addEventListener('click',function(e){
    if(typeof window.openSheet==='function'){e.stopImmediatePropagation();if(btn.disabled)return;
      window.openSheet('내 녹음을 지울까요?','이 기기에 있는 내 녹음이 모두 지워져요. 되돌릴 수 없어요.','','지우기',function(){
        btn.disabled=true;btn.textContent='지우는 중';
        wipe().then(function(ok){btn.disabled=false;btn.textContent='지우기';wipeSay(ok);},function(){btn.disabled=false;btn.textContent='지우기';wipeSay(false);});
      },{label:'취소',action:function(){}});return;}
  });
  btn.addEventListener('click',function(){
    if(btn.getAttribute('data-arm')!=='1'){btn.setAttribute('data-arm','1');btn.textContent='정말 지우기';clearTimeout(armT);armT=setTimeout(function(){btn.removeAttribute('data-arm');btn.textContent='지우기';},4000);return;}
    clearTimeout(armT);btn.removeAttribute('data-arm');btn.disabled=true;btn.textContent='지우는 중';
    wipe().then(function(ok){btn.disabled=false;btn.textContent='지우기';wipeSay(ok);},function(){btn.disabled=false;btn.textContent='지우기';wipeSay(false);});
  });
   
  var sec=document.getElementById('view-me')||row.parentNode;
  if(sec&&!document.getElementById('bcgCopy')){var c=document.createElement('p');c.className='bcg-copy';c.id='bcgCopy';c.textContent='© 2026 '+OWNER+'. 허락 없이 복제하거나 다시 배포할 수 없어요.';sec.appendChild(c);}
}
function refresh(){
  var d=document.getElementById('bcgSd');if(!d)return;
  count().then(function(n){
    d.textContent=(n?'녹음 '+n+'개 · ':'녹음 없음 · ')+'이 기기에만 있어요. 밖으로 보내지 않아요.'+(n&&G.sealed?' 잠가서 보관해요.':'');
    var b=document.getElementById('bcgWipe');if(b&&b.getAttribute('data-arm')!=='1'&&!b.disabled)b.style.visibility=n?'visible':'hidden';
  });
}

 
function unofficialNote(){
  if(isOfficial||isPreview)return;
  G.unofficial=true;css();
   
  if(document.getElementById('bcgTop'))return;
  var bar=document.createElement('a');bar.className='bcg-top';bar.id='bcgTop';bar.href=OFFICIAL_URL;bar.rel='noopener';
  bar.setAttribute('aria-label','공식 주소가 아니에요. 주소창을 확인해 주세요. 누르면 공식 주소로 가요.');
  var tt=document.createElement('span');tt.textContent='공식 주소가 아니에요. 주소창을 확인해 주세요. ›';bar.appendChild(tt);
  document.body.insertBefore(bar,document.body.firstChild);
  var root=document.documentElement;root.classList.add('bcg-unoff');
  function fitH(){root.style.setProperty('--bcg-h',(bar.getBoundingClientRect().height||40)+'px');}
  fitH();window.addEventListener('resize',fitH);
}

 
function buildPrivacy(){
  var v=document.getElementById('view-me');if(!v||document.getElementById('bcPriv'))return;
  var sc=document.createElement('section');sc.className='me-block';sc.id='bcPriv';
  var P=function(t){return '<p class="sub" style="margin:0 0 8px;font-size:14px;line-height:1.55;word-break:keep-all">'+t+'</p>';};
  sc.innerHTML='<p class="label">개인정보</p>'+
    P('<b>이 기기에만 남아요</b><br>녹음, 연습 기록, 설정, 내가 넣은 악보, API 키')+
    P('<b>밖으로 나가요</b><br>앱을 연 기록(처음인지, 다른 날 또 왔는지, 홈 화면 앱인지)과 브라우저·기기 종류·나라 → 통계 사이트 GoatCounter<br>글꼴을 받을 때의 접속 정보 → jsDelivr<br>내 API 키로 읽는 악보 사진·PDF → Anthropic<br>‘피드백 보내기’를 열 때 판·파트·기기 종류·화면 방향 → 구글 설문')+
    '<button type="button" class="link-btn press press-dark" id="bcAllWipe">이 기기에서 모두 지우기</button>'+
    '<p style="margin:12px 0 0"><a class="link-btn" id="bcCredits" style="text-decoration:none" href="audio/CREDITS.txt" target="_blank" rel="noopener">음원·악보 출처</a></p>';
  v.insertBefore(sc,document.getElementById('bcCntNote')||document.getElementById('bcgCopy'));
  document.getElementById('bcAllWipe').addEventListener('click',function(){if(typeof window.openSheet!=='function')return;
    window.openSheet('이 기기에서 모두 지울까요?','이 앱이 이 기기에 저장한 녹음, 연습 기록, 파트와 설정, 넣은 악보, API 키가 모두 지워져요. 되돌릴 수 없어요.','','모두 지우기',wipeAll,{label:'취소',action:function(){}});});
}
 
function wipeAll(){
  if(window.BCTake)window.BCTake.wiped=(window.BCTake.wiped||0)+1;
  var mine=/^(bc|bc3|f3)_/,off=null;
  try{var c=JSON.parse(localStorage.getItem('bc_cnt')||'null');if(c&&c.off)off={off:c.off};}catch(e){}
  var clear=function(){[window.localStorage,window.sessionStorage].forEach(function(s){try{Object.keys(s).forEach(function(k){if(mine.test(k))s.removeItem(k);});}catch(e){}});if(off)try{localStorage.setItem('bc_cnt',JSON.stringify(off));}catch(e){}};
  var go=function(){clear();location.reload();};
  try{if(typeof window.stopAll==='function')window.stopAll();}catch(e){}
  var dbs=['bc3',KDB,'bc_rec','bc_acc','bc_notes'].map(function(n){return new Promise(function(ok){try{var r=indexedDB.deleteDatabase(n);r.onsuccess=r.onerror=r.onblocked=function(){ok();};}catch(e){ok();}});});
  var done=false,once=function(){if(!done){done=true;go();}};
  Promise.resolve(window.BCTake?wipe():null).then(null,function(){}).then(function(){return Promise.all(dbs);}).then(once,once);setTimeout(once,2500);
}
function init(){
  wrapTake();buildRow();refresh();unofficialNote();buildPrivacy();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.addEventListener('pageshow',function(){refresh();});

G.count=count;G.wipe=wipe;G.refresh=refresh;G.netOk=netOk;
G.status=function(){return count().then(function(n){return{official:isOfficial,preview:isPreview,sealed:G.sealed,takes:n,blocked:G.blocked.length};});};
window.BCGuard=G;
})();
