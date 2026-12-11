/* 벨칸토 코치 — 홈 화면 앱용 오프라인 저장
   - 화면(index.html): 인터넷 먼저(휴대폰 저장본도 건너뜀: no-store), 안 되면 저장해 둔 것(정상 응답만 저장 — 오류 화면은 저장 안 함)
   - css/js/아이콘(주소에 ?v=번호가 붙어 있음): 저장해 둔 것 먼저
   - 다른 사이트(글꼴, Claude)는 건드리지 않음
   - 보안 12-11: 저장은 200 응답만(206 조각은 저장하지 않음). 소리 파일을 조각으로 달라는 요청(Range)은
     통째로 받아 저장해 두고, 저장본에서 그 조각을 잘라 206으로 돌려줌(오프라인에서도 성악가 녹음이 나옴) */
var CACHE='bc-55';
var CORE=['./','./index.html','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png'];
function okRes(res){return res&&res.status===200&&res.type==='basic';}
/* 통째 응답(200)에서 Range 조각을 잘라 206으로 */
function slice(res,range){
  return res.arrayBuffer().then(function(buf){
    var total=buf.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(String(range||'').trim());
    var ct=res.headers.get('Content-Type')||'application/octet-stream';
    if(!m||(m[1]===''&&m[2]===''))return new Response(buf,{status:200,headers:{'Content-Type':ct,'Content-Length':String(total),'Accept-Ranges':'bytes'}});
    var s,e;
    if(m[1]===''){s=Math.max(0,total-parseInt(m[2],10));e=total-1;}
    else{s=parseInt(m[1],10);e=m[2]===''?total-1:Math.min(total-1,parseInt(m[2],10));}
    if(s>=total||s>e)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+total}});
    return new Response(buf.slice(s,e+1),{status:206,statusText:'Partial Content',headers:{'Content-Type':ct,'Content-Length':String(e-s+1),'Content-Range':'bytes '+s+'-'+e+'/'+total,'Accept-Ranges':'bytes'}});
  });
}
/* Range 요청: 저장본이 있으면 거기서 자름. 없으면 통째로 받아 저장함.
   처음부터 달라는 요청(bytes=0-)이면 받는 대로 흘려보내서 바로 소리가 나게 하고, 그 밖의 조각은 다 받은 뒤 자름.
   통째 받기가 안 되면 원래 요청 그대로 */
function ranged(e,r,range){
  return caches.match(r.url).then(function(hit){
    if(hit)return slice(hit,range);
    return fetch(r.url,{credentials:'same-origin'}).then(function(res){
      if(!okRes(res))return fetch(r);
      var cp=res.clone(),put=caches.open(CACHE).then(function(c){return c.put(r.url,cp);}).catch(function(){});
      var len=res.headers.get('Content-Length'),enc=res.headers.get('Content-Encoding');
      if(/^bytes=0-$/.test(String(range).trim())&&len&&!enc&&res.body){
        e.waitUntil(put);
        return new Response(res.body,{status:206,statusText:'Partial Content',headers:{'Content-Type':res.headers.get('Content-Type')||'application/octet-stream','Content-Length':len,'Content-Range':'bytes 0-'+(parseInt(len,10)-1)+'/'+len,'Accept-Ranges':'bytes'}});
      }
      return put.then(function(){return slice(res,range);});
    });
  });
}
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(CORE);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(fetch(r.url,{cache:'no-store',credentials:'same-origin'}).then(function(res){if(okRes(res)){var cp=res.clone();caches.open(CACHE).then(function(c){c.put('./index.html',cp);});}return res;}).catch(function(){return caches.match('./index.html');}));return;}
  var range=r.headers.get('range');
  if(range){e.respondWith(ranged(e,r,range).catch(function(){return fetch(r);}));return;}
  e.respondWith(caches.match(r).then(function(hit){return hit||fetch(r).then(function(res){if(okRes(res)){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);});}return res;});}));});
