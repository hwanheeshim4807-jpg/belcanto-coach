/* 벨칸토 코치 — 홈 화면 앱용 오프라인 저장
   - 화면(index.html): 인터넷 먼저(휴대폰 저장본도 건너뜀: no-store), 안 되면 저장해 둔 것(정상 응답만 저장 — 오류 화면은 저장 안 함)
   - css/js/아이콘(주소에 ?v=번호가 붙어 있음): 저장해 둔 것 먼저
   - 다른 사이트(글꼴, Claude, 카메라 인식)는 건드리지 않음 */
var CACHE='bc-52';
var CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
function okRes(res){return res&&res.ok&&res.type==='basic';}
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(fetch(r.url,{cache:'no-store',credentials:'same-origin'}).then(function(res){if(okRes(res)){var cp=res.clone();caches.open(CACHE).then(function(c){c.put('./index.html',cp);});}return res;}).catch(function(){return caches.match('./index.html');}));return;}
  e.respondWith(caches.match(r).then(function(hit){return hit||fetch(r).then(function(res){if(okRes(res)){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);});}return res;});}));});
