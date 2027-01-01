// 한 번 본 화면은 인터넷이 끊겨도 다시 열린다.
// 게임 본문은 늘 새 것을 먼저 받고, 그림과 글꼴은 저장해 둔 것을 먼저 보여 준 뒤 뒤에서 새로 받는다.
const CACHE='mukhae-v1'
const CORE=['./','assets/fonts/hahmlet-500.woff2','assets/fonts/hahmlet-700.woff2','assets/harbor.webp','assets/night.webp']
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))))})
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('mukhae-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 const r=e.request,url=new URL(r.url)
 // 음악은 나눠 받는 요청을 쓰므로 브라우저에 그대로 맡긴다.
 if(r.method!=='GET'||url.origin!==location.origin||r.headers.has('range')||url.pathname.endsWith('.mp3'))return
 const keep=res=>{if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r.mode==='navigate'?'./':r,copy)))}return res}
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(keep).catch(()=>caches.match('./').then(hit=>hit||Response.error())));return}
 if(!url.pathname.includes('/assets/'))return
 const fresh=()=>fetch(r).then(keep)
 e.respondWith(caches.match(r).then(hit=>{if(hit){e.waitUntil(fresh().catch(()=>{}));return hit}return fresh()}))
})
