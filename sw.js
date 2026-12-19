const PREFIX='run10km-shell:'+self.registration.scope+':';
const CACHE=PREFIX+'v4';
const FILES=['./','./index.html','./style.css','./app.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;const url=new URL(e.request.url),scope=self.registration.scope;const shell=FILES.some(f=>new URL(f,scope).href===url.href);if(!shell&&e.request.mode!=='navigate')return;
e.respondWith((async()=>{const c=await caches.open(CACHE);
try{const response=await fetch(e.request,{cache:'no-cache'});if(response.ok){if(shell)await c.put(e.request,response.clone());return response;}if(response.status<500)return response;}catch{}
return (await c.match(e.request))||(e.request.mode==='navigate'&&await c.match('./index.html'))||Response.error();})());});
