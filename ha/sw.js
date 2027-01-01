// 沒網路也打得開。畫面檔先問網路，問不到才用存起來的。
var C="ha-1",F=["./","app.js","matter.min.js","dela.woff2","sofia.woff2","manifest.webmanifest","icon192.png"];
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(n){return n.indexOf("ha-")===0&&n!==C}).map(function(n){return caches.delete(n)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener("fetch",function(e){
 if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(new Promise(function(ok){
  var done=false,t=setTimeout(function(){caches.match(e.request,{ignoreSearch:true}).then(function(r){if(r&&!done){done=true;ok(r)}})},2500);
  fetch(e.request).then(function(r){clearTimeout(t);if(r.ok){var k=r.clone();caches.open(C).then(function(c){c.put(e.request,k)})}if(!done){done=true;ok(r)}})
  .catch(function(){clearTimeout(t);caches.match(e.request,{ignoreSearch:true}).then(function(r){if(!done){done=true;ok(r||Response.error())}})});
 }));
});
