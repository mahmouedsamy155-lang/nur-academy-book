const C='nur-v100';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./manifest.webmanifest','./icon-192.png'])).catch(()=>{}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(self.location.origin))return;
e.respondWith(new Promise(res=>{let done=false;const fb=()=>caches.match(q).then(m=>m||(q.mode==='navigate'?caches.match('./'):undefined)).then(m=>{if(!done&&m){done=true;res(m)}});
const t=setTimeout(fb,4000);
fetch(q).then(r=>{clearTimeout(t);if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(q,cp))}if(!done){done=true;res(r)}}).catch(()=>{clearTimeout(t);fb().then(()=>{if(!done){done=true;res(Response.error())}})})}))});
