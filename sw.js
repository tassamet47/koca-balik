const CACHE='koca-balik-v2';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','lib/three.module.min.js','oda.js?v=2','peerjs.min.js',...['oyun','sahne','model','liman','gorsel','kol','ses','ortak','coop'].map(x=>'js/'+x+'.js'+(x==='oyun'?'?v=2':''))];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('koca-balik-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const koy=(q,r)=>{if(r.ok||r.type==='opaque'){const c=r.clone();caches.open(CACHE).then(x=>x.put(q,c))}return r};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||q.url.includes('abacus.'))return;
  if(q.url.includes('fonts.g')||q.url.includes('/lib/')){e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>koy(q,r))));return}
  e.respondWith(fetch(q,q.url.startsWith(self.location.origin)&&q.mode!=='navigate'?{cache:'no-cache'}:{}).then(r=>koy(q,r)).catch(()=>caches.match(q,{ignoreSearch:true})))});
