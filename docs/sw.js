// Gjør at appen åpner uten nett. Viser alltid den lagrede utgaven, og henter en ny i bakgrunnen til neste gang.
// Nye filer i appen må legges til i listen.
const LAGER='min-okonomi-app',FILER=['./','index.html','stil.css','lager.js','app.js','manifest.webmanifest','fonter/figtree.woff2','fonter/unbounded.woff2','ikoner/ikon-180.png','ikoner/ikon-192.png','ikoner/ikon-512.png'];
// Alle filene må komme fram før noe byttes, så gamle og nye filer aldri blandes.
async function hent(){const svar=await Promise.all(FILER.map(f=>fetch(f,{cache:'no-cache'})));
 if(svar.some(s=>!s.ok||s.redirected))throw new Error('Fikk ikke hentet alle filene');
 const c=await caches.open(LAGER);await Promise.all(svar.map((s,i)=>c.put(FILER[i],s)))}
self.addEventListener('install',e=>e.waitUntil(hent().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data==='oppdater')e.waitUntil(hent().catch(()=>{}))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const c=await caches.open(LAGER);return await c.match(e.request,{ignoreSearch:true})||fetch(e.request)})())});
