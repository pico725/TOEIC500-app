const CACHE='toeic3000-v24-bgm-preload-20261231';const FILES=['./','./index.html','./style.css','./app.js','./audio.js','./sounds.js','./select.wav','./correct.wav','./wrong.wav','./study-bgm.mp3','./bgmer-rainydays.mp3','./bgmer-nightttime.mp3','./bgmer-melodrift.mp3','./bgmer-doubts.mp3','./words.js','./questions.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./LICENSE-DATA.txt','./TATOEBA-ATTRIBUTION.tsv','./CMU-LICENSE.txt','./WORDNET-LICENSE.txt','./hud-bold-italic.ttf','./HUD-FONT-LICENSE.txt','./streak-04.jpg','./streak-01.webp','./streak-02.webp','./streak-06.webp','./streak-07.webp','./streak-09.webp','./streak-10.webp','./streak-13.webp','./streak-theme-spring.mp4','./streak-theme-spring-poster.jpg','./streak-theme-summer.mp4','./streak-theme-summer-poster.jpg','./streak-theme-autumn.mp4','./streak-theme-autumn-poster.jpg','./streak-theme-winter.mp4','./streak-theme-winter-poster.jpg','./streak-theme-stars.mp4','./streak-theme-stars-poster.jpg','./streak-theme-letters.mp4','./streak-theme-letters-poster.jpg','./streak-theme-orange.mp4','./streak-theme-orange-poster.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE&&/^toeic(?:1000|3000)-/.test(k)).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Safari/iOS media requests use byte ranges even for local, cached video.
async function mediaRange(request){
 const cache=await caches.open(CACHE);
 const full=await cache.match(request.url);
 if(!full)return fetch(request);
 const blob=await full.blob(),size=blob.size;
 const m=/^bytes=(\d*)-(\d*)$/.exec(request.headers.get('range')||'');
 if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 let start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2]));
 let end=m[1]&&m[2]?Math.min(Number(m[2]),size-1):size-1;
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||start>=size||end<start)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
 const mime=full.headers.get('Content-Type')||(request.url.endsWith('.mp3')?'audio/mpeg':request.url.endsWith('.wav')?'audio/wav':'video/mp4');
 return new Response(blob.slice(start,end+1,mime),{status:206,headers:{'Content-Type':mime,'Content-Length':String(end-start+1),'Content-Range':'bytes '+start+'-'+end+'/'+size,'Accept-Ranges':'bytes'}});
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==self.location.origin||!u.pathname.startsWith(new URL('./',self.location.href).pathname))return;
 if(/\/(?:streak-theme-(?:spring|summer|autumn|winter|stars|letters|orange)\.mp4|(?:study-bgm|bgmer-(?:rainydays|nightttime|melodrift|doubts))\.mp3|(?:select|correct|wrong)\.wav)$/.test(u.pathname)&&e.request.headers.has('range')){e.respondWith(mediaRange(e.request));return;}
 e.respondWith(caches.match(e.request,{cacheName:CACHE}).then(hit=>hit||fetch(e.request).then(res=>{if(res.ok&&res.status===200){const copy=res.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));}return res;})).catch(()=>e.request.mode==='navigate'?caches.match('./index.html',{cacheName:CACHE}):Response.error()));
});
