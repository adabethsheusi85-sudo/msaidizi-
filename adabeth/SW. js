/* Offline ya Adabeth pekee (scope: folder hii). */
const C='adabeth-v1', SDK='https://www.gstatic.com/firebasejs/10.12.5/';
const F=['./','index.html',SDK+'firebase-app-compat.js',SDK+'firebase-auth-compat.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(F.map(u=>fetch(u,u.startsWith('http')?{mode:'no-cors'}:{}).then(r=>c.put(u,r))))));});
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
self.addEventListener('fetch',e=>{
  const q=e.request,u=q.url;
  if(q.method!=='GET') return;
  if(u.startsWith(SDK)) e.respondWith(caches.match(u).then(r=>r||fetch(q)));
  else if(u.startsWith(self.registration.scope)) e.respondWith(fetch(q).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(q,k));}return r;}).catch(()=>caches.match(q,{ignoreSearch:true})));
});
