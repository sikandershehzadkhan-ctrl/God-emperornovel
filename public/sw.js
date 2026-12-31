const CACHE='imperial-novel-v17.24.0';
const CORE=['/','/offline.html','/manifest-17.24.0.webmanifest','/style-17.24.0.css','/app-17.24.0.css','/imperial-luxury-17.24.0.css','/imperial-formats-17.24.0.css','/imperial-comic-reader-17.24.0.css','/imperial-glass.css','/homepage-redesign-17.25.css','/reader-comfort.css','/app-17.24.0.js','/imperial-novel-app-icon.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('imperial-novel-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||new URL(event.request.url).pathname.startsWith('/api/'))return;
  event.respondWith(fetch(event.request).catch(async()=>{
    const cached=await caches.match(event.request);
    if(cached)return cached;
    if(event.request.mode==='navigate')return (await caches.match('/offline.html'))||Response.error();
    return Response.error();
  }));
});
