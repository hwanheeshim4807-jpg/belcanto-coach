/* 시험판 lab13: 아무것도 저장하지 않음(늘 최신). 공개판 저장소를 지우지 않음 */
self.addEventListener('install',function(){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(){});
