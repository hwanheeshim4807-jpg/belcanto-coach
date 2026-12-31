/* 벨칸토 코치 — 홈 화면 앱용 오프라인 저장
   - 화면(index.html): 인터넷 먼저(휴대폰 저장본도 건너뜀: no-store), 안 되거나 3초 안에 답이 없으면 저장해 둔 것(정상 응답만 저장 — 오류 화면은 저장 안 함)
   - css/js/아이콘(주소에 ?v=번호가 붙어 있음): 저장해 둔 것 먼저
   - bc-67: 저장소 하나 = 앱 한 판. 설치할 때 index.html과 그것이 부르는 js(css)를 모두 받아야만 새 판으로 바뀜(하나라도 못 받으면 옛 판 그대로).
     index.html은 그 js가 모두 이 저장소에 있을 때만 바꿔 넣고, 저장소에 없는 js는 받아서 쓰기만 하고 저장하지 않음 → 옛 화면과 새 js가 섞이지 않음.
     그래서 배포할 때마다 CACHE와 v3.html의 ?v= 를 꼭 올려야 함(배포도구 deploy_check.py가 검사)
   - 다른 사이트(글꼴, Claude)는 건드리지 않음
   - 보안 12-11: 저장은 200 응답만(206 조각은 저장하지 않음). 소리 파일을 조각으로 달라는 요청(Range)은
     통째로 받아 저장해 두고, 저장본에서 그 조각을 잘라 206으로 돌려줌(오프라인에서도 성악가 녹음이 나옴) */
var CACHE='bc-73';
var CORE=['./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./audio/scores/index.json'];/* bc-73 보34: 곡 목록도 처음부터 담아 오프라인에서 '2곡'으로 보이지 않게 */
var NAV_WAIT=3000;/* 화면을 여는 인터넷 답을 기다리는 시간. 넘으면 저장본(있을 때만) */
var BASE=new URL('./',self.location.href).pathname;
function isApp(p){return p===BASE||p===BASE+'index.html';}/* 앱 첫 화면 주소인지(시험판 lab15/ 등은 아님) */
function okRes(res){return res&&res.status===200&&res.type==='basic';}
/* index.html이 부르는 이 사이트의 js·css(번호 붙은 것) */
function needs(html){var re=/(?:src|href)="((?:js|css)\/[A-Za-z0-9_-]+\.(?:js|css)\?v=[A-Za-z0-9-]+)"/g,m,a=[];while((m=re.exec(html)))if(a.indexOf(m[1])<0)a.push(m[1]);return a;}
function page(html){return new Response(html,{status:200,headers:{'Content-Type':'text/html; charset=utf-8'}});}
/* 이 판의 저장소에서만 찾음(설치하다 만 다른 판 저장소와 섞이지 않게) */
function own(key){return caches.open(CACHE).then(function(c){return c.match(key);}).catch(function(){});}
/* bc-73 보32: 새 판이 깔려도 열어 본 곡·소리·그림이 오프라인에 남게, 옛 저장소의 것을 새 저장소로 옮김.
   배포할 때 만든 지문표(data-hash.json)와 내용이 똑같은 것만 — 고친 악보·소리는 옮기지 않고 새로 받음. 안 되면(지문표 없음·공간 모자람) 옮기지 않고 넘어감 */
function hex16(buf){return crypto.subtle.digest('SHA-256',buf).then(function(h){return Array.prototype.map.call(new Uint8Array(h).subarray(0,8),function(x){return('0'+x.toString(16)).slice(-2);}).join('');});}
function carry(){
  return caches.keys().then(function(ks){ks=ks.filter(function(k){return /^bc-\d+$/.test(k)&&k!==CACHE;});if(!ks.length)return;
    return fetch('./data-hash.json?sw='+CACHE,{cache:'no-store',credentials:'same-origin'}).then(function(r){if(!okRes(r))throw new Error('지문표 '+r.status);return r.json();}).then(function(H){
      return caches.open(CACHE).then(function(to){
        return ks.reduce(function(p,k){return p.then(function(){return caches.open(k);}).then(function(from){return from.keys().then(function(rq){
          return rq.reduce(function(q,r){return q.then(function(){var u=new URL(r.url),n=u.pathname.indexOf(BASE)===0?decodeURIComponent(u.pathname.slice(BASE.length)):'';if(!H[n])return;
            return to.match(r).then(function(has){if(has)return;return from.match(r).then(function(res){return okRes(res)?res.clone().arrayBuffer().then(hex16).then(function(h){if(h===H[n])return to.put(r,res);}):null;});});});},Promise.resolve());});});},Promise.resolve());});});
  }).catch(function(){});
}
/* 설치: 모두 받은 다음에만 저장. 하나라도 실패하면 던짐 → 설치 실패 → 옛 판이 그대로 일함.
   ?sw= 는 배포 직후 중간 서버에 남은 옛 index.html을 받지 않으려는 것 */
function precache(){
  return fetch('./index.html?sw='+CACHE,{cache:'no-store',credentials:'same-origin'}).then(function(r){if(!okRes(r))throw new Error('index '+r.status);return r.text();}).then(function(html){
    var js=needs(html);if(!js.length)throw new Error('index에 js가 없음');
    var list=CORE.concat(js);
    return Promise.all(list.map(function(u){return fetch(u,{cache:'no-cache',credentials:'same-origin'}).then(function(r){if(!okRes(r))throw new Error(u+' '+r.status);return r;});})).then(function(rs){
      return caches.open(CACHE).then(function(c){
        return Promise.all(rs.map(function(r,i){return c.put(list[i],r);})).then(function(){return c.put('./',page(html));}).then(function(){return c.put('./index.html',page(html));});
      });
    });
  });
}
/* 화면을 열 때 받은 index.html: 부르는 js가 모두 저장돼 있을 때만(=같은 판) 저장. 다른 판이면 새 sw.js의 설치가 통째로 저장함 */
function keepPage(res){
  return Promise.resolve(typeof res==='string'?res:res.text()).then(function(html){
    var js=needs(html);if(!js.length)return;
    return caches.open(CACHE).then(function(c){
      return c.match('./index.html').then(function(h){return h?h.text():'';}).then(function(old){
        if(old===html)return;/* 그대로면 할 일 없음 */
        return Promise.all(js.map(function(u){return c.match(u);})).then(function(hs){if(hs.every(Boolean))return c.put('./index.html',page(html));});
      });
    });
  });
}
/* 앱 첫 화면 열기: 인터넷 먼저. 실패하거나 서버 고장(5xx)이면 바로 저장본.
   bc-73 보33: 저장본이 있으면 3초 안에 화면 글을 '다' 받아야 새것을 보임(전에는 답의 첫머리만 와도 끝까지 기다려, 신호가 약하면 70초도 안 열렸음). 저장본이 없으면 오는 대로 보임. 늦게 온 답도 keepPage로 */
function openApp(e,r){
  var net=fetch(r.url,{cache:'no-store',credentials:'same-origin'});
  return own('./index.html').then(function(hit){
    if(!hit){e.waitUntil(net.then(function(res){return okRes(res)?keepPage(res.clone()):null;}).catch(function(){}));return net;}
    var all=net.then(function(res){if(!okRes(res))return{res:res};return res.text().then(function(html){return{html:html};});});
    e.waitUntil(all.then(function(x){return x.html!=null?keepPage(x.html):null;}).catch(function(){}));
    return new Promise(function(done){
      var tm=setTimeout(function(){done(hit);},NAV_WAIT);
      all.then(function(x){clearTimeout(tm);done(x.html!=null?page(x.html):x.res.status<500?x.res:hit);},function(){clearTimeout(tm);done(hit);});
    });
  });
}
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
  return own(r.url).then(function(hit){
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
self.addEventListener('install',function(e){e.waitUntil(precache().then(carry).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET')return;var u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==='navigate'){e.respondWith(isApp(u.pathname)?openApp(e,r):fetch(r.url,{cache:'no-store',credentials:'same-origin'}));return;}
  var range=r.headers.get('range');
  if(range){e.respondWith(ranged(e,r,range).catch(function(){return fetch(r);}));return;}
  var code=/\.(js|css)$/.test(u.pathname);/* 저장소에 없는 js·css = 다른 판 → 저장하지 않음 */
  e.respondWith(own(r).then(function(hit){return hit||fetch(r).then(function(res){if(okRes(res)&&!code){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp);});}return res;});}));});
