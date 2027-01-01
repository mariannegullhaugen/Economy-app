'use strict';
// Lagring på enheten (IndexedDB). Ingenting sendes noe sted.
// Alt holdes også i minnet, og en endring regnes først som lagret når den er skrevet til disk.
const lager=(()=>{
 const NAVN='min-okonomi',SAMLINGER=['utgifter','kategorier','innstillinger','sparing'];
 const minne=new Map(),lyttere=new Set(),kanal='BroadcastChannel'in self?new BroadcastChannel(NAVN):null;
 let db;
 const nyId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),b=>b.toString(16).padStart(2,'0')).join('');
 const aapne=()=>new Promise((ok,feil)=>{const r=indexedDB.open(NAVN,1);
  r.onupgradeneeded=()=>r.result.createObjectStore('docs');
  r.onerror=()=>feil(r.error);r.onblocked=()=>feil(new Error('blokkert'));
  r.onsuccess=()=>{db=r.result;db.onclose=()=>db=null;db.onversionchange=()=>{db.close();db=null};ok()}});
 const les=()=>new Promise((ok,feil)=>{const t=db.transaction('docs'),s=t.objectStore('docs'),k=s.getAllKeys(),v=s.getAll();
  t.oncomplete=()=>{minne.clear();k.result.forEach((n,i)=>minne.set(n,v.result[i]));ok()};t.onerror=t.onabort=()=>feil(t.error)});
 const skrivEn=par=>new Promise((ok,feil)=>{const t=db.transaction('docs','readwrite',{durability:'strict'}),s=t.objectStore('docs');
  for(const[n,v]of par)v===undefined?s.delete(n):s.put(v,n);
  t.oncomplete=ok;t.onerror=t.onabort=()=>feil(t.error||new Error('avbrutt'))});
 // par: [sti, data], der undefined betyr slett. Alt i ett kall lagres samlet eller ikke i det hele tatt.
 async function skriv(par){
  if(par.some(([n])=>!n.startsWith('meta/')))par=[...par,['meta/endret',Date.now()]];
  try{
   // iOS kan koble fra databasen mens appen ligger i bakgrunnen, så vi prøver én gang til med ny tilkobling.
   try{if(!db)await aapne();await skrivEn(par)}catch(x){if(x?.name==='QuotaExceededError')throw x;try{db?.close()}catch{}db=null;await aapne();await skrivEn(par)}
  }catch(x){if(x?.name==='QuotaExceededError')throw Object.assign(new Error('fullt'),{code:'quota_exceeded'});throw x}
  for(const[n,v]of par)v===undefined?minne.delete(n):minne.set(n,v);
  varsle();kanal?.postMessage(1)}
 const varsle=()=>lyttere.forEach(f=>f());
 if(kanal)kanal.onmessage=async()=>{try{if(!db)await aapne();await les();varsle()}catch{}};
 const lytt=f=>{let paa=true;const g=()=>paa&&f();lyttere.add(g);queueMicrotask(g);return()=>{paa=false;lyttere.delete(g)}};
 const doc=sti=>({id:sti.split('/')[1],set:v=>skriv([[sti,structuredClone(v)]]),delete:()=>skriv([[sti,undefined]]),
  onSnapshot:f=>lytt(()=>{const v=minne.get(sti);f({exists:v!==undefined,data:()=>v})})});
 const docs=(s,ok=()=>true)=>[...minne].filter(([n,v])=>n.startsWith(s+'/')&&ok(v)).map(([n,v])=>({id:n.slice(s.length+1),data:()=>v}));
 const collection=s=>({doc:(id=nyId())=>doc(s+'/'+id),onSnapshot:f=>lytt(()=>f({docs:docs(s)})),
  // Appen trenger bare «fra og med»
  where:(felt,_,fra)=>({onSnapshot:f=>lytt(()=>f({docs:docs(s,v=>v[felt]>=fra)}))})});

 // --- Sikkerhetskopi og innhenting ---
 const feilFil=t=>Object.assign(new Error(t),{brukertekst:t});
 const dato=d=>{if(typeof d!=='string'||!/^(19|20)\d\d-\d\d-\d\d$/.test(d))return false;const x=new Date(d+'T12:00:00Z');return!isNaN(x)&&x.toISOString().slice(0,10)===d};
 const belop=a=>Number.isInteger(a)&&a>0&&a<1e11,tekst=(v,n)=>String(v??'').slice(0,n),tall=v=>Number.isFinite(v)?v:0;
 const sjekk={
  utgifter:(id,v)=>belop(v.a)&&dato(v.d)&&typeof v.c==='string'?{a:v.a,c:tekst(v.c,100),d:v.d,m:v.d.slice(0,7),n:tekst(v.n,120),t:tall(v.t)}:null,
  kategorier:(id,v)=>v.name?{name:tekst(v.name,40),ref:tekst(v.ref,20),order:tall(v.order),...(v.hidden?{hidden:true}:{})}:null,
  sparing:(id,v)=>belop(v.a)&&dato(v.d)?{a:v.a,d:v.d,t:tall(v.t),g:tekst(v.g,40)}:null,
  innstillinger:(id,v)=>id==='profil'?{sex:tekst(v.sex,1),age:tall(v.age),car:tall(v.car)}:id==='mal'&&belop(v.target)?{name:tekst(v.name,40),target:v.target,g:tekst(v.g,40)}:null};
 const eksporter=()=>JSON.stringify({app:NAVN,versjon:1,laget:new Date().toISOString(),data:Object.fromEntries(SAMLINGER.map(s=>[s,Object.fromEntries(docs(s).map(d=>[d.id,d.data()]))]))},null,1);
 function fraJson(t){let j;try{j=JSON.parse(t)}catch{throw feilFil('Filen kunne ikke leses. Den kan være ufullstendig.')}
  if(j?.app!==NAVN||!j.data)throw feilFil('Dette er ikke en sikkerhetskopi fra Min økonomi.');
  if(j.versjon!==1)throw feilFil('Kopien er laget av en nyere utgave av appen. Oppdater appen først.');
  const par=[];let feil=0;
  for(const s of SAMLINGER)for(const[id,v]of Object.entries(j.data[s]||{})){const r=v&&typeof v==='object'&&/^[\w-]{1,100}$/.test(id)?sjekk[s](id,v):null;r?par.push([s+'/'+id,r]):feil++}
  return{par,feil}}
 function celler(t){const rader=[];let rad=[],c='',q=false;
  for(let i=0;i<t.length;i++){const x=t[i];
   if(q){if(x==='"'){if(t[i+1]==='"'){c+='"';i++}else q=false}else c+=x}
   else if(x==='"')q=true;else if(x===';'){rad.push(c);c=''}else if(x==='\n'){rad.push(c);rader.push(rad);rad=[];c=''}else if(x!=='\r')c+=x}
  if(c||rad.length){rad.push(c);rader.push(rad)}return rader}
 const hash=s=>{let a=0xdeadbeef,b=0x41c6ce57;for(const ch of s){const k=ch.codePointAt(0);a=Math.imul(a^k,2654435761);b=Math.imul(b^k,1597334677)}return(a>>>0).toString(16).padStart(8,'0')+(b>>>0).toString(16).padStart(8,'0')};
 // CSV-filen har ikke id-er. Id lages av innholdet, slik at samme fil kan hentes inn to ganger uten dobbeltføring.
 function fraCsv(t,kategorier){const[,...rader]=celler(t),par=[],sett={},navn=new Map(kategorier.map(k=>[k.name.toLowerCase(),k.id]));let feil=0;
  for(const r of rader){if(r.length<2&&!r[0])continue;
   const[d,k0,b='',n0='']=r,uten=s=>String(s??'').replace(/^'(?=[=+@-])/,''),k=uten(k0).trim().slice(0,40),a=/^\d+,\d\d$/.test(b)?+b.replace(',',''):NaN;
   if(!dato(d)||!belop(a)||!k){feil++;continue}
   let c=navn.get(k.toLowerCase());if(!c){c='csv'+hash(k.toLowerCase());navn.set(k.toLowerCase(),c);par.push(['kategorier/'+c,{name:k,ref:'',order:Date.now(),hidden:false}])}
   const nokkel=[d,k.toLowerCase(),a,n0].join('|'),nr=sett[nokkel]=(sett[nokkel]||0)+1;
   par.push(['utgifter/csv'+hash(nokkel+'|'+nr),{a,c,d,m:d.slice(0,7),n:tekst(uten(n0),120),t:0}])}
  return{par,feil}}
 async function importer(t,kategorier){t=t.replace(/^\ufeff/,'');
  const{par,feil}=t.trimStart().startsWith('{')?fraJson(t):t.startsWith('Dato;Kategori;Beløp;Notat')?fraCsv(t,kategorier):(()=>{throw feilFil('Filen er ikke fra Min økonomi.')})();
  // Det som finnes på enheten fra før, overskrives aldri.
  const nye=par.filter(([n])=>!minne.has(n)),u=l=>l.filter(([n])=>n.startsWith('utgifter/'));
  if(nye.length)await skriv(nye);
  return{nye:u(nye).length,fantes:u(par).length-u(nye).length,feil,siste:u(nye).map(([,v])=>v.m).sort().pop()}}

 return{collection,doc,importer,eksporter,alle:s=>docs(s).map(d=>d.data()),
  kopi:()=>({sist:minne.get('meta/sist')||0,endret:minne.get('meta/endret')||0,utsatt:minne.get('meta/utsatt')||0}),
  merk:(hva,t)=>skriv([['meta/'+hva,t]]),
  async start(){await aapne();await les();navigator.storage?.persist?.().catch(()=>{})}};
})();
