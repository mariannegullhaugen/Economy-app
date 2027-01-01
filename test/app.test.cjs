// Kjør: node test/app.test.cjs (krever Playwright). Bruker bare oppdiktede tall.
const{chromium,devices}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const ROT=path.join(__dirname,'../docs'),T={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const tjener=http.createServer((q,s)=>{let f=new URL(q.url,'http://x').pathname.replace(/^\/app\//,'')||'index.html';fs.readFile(path.join(ROT,f),(e,d)=>{s.writeHead(e?404:200,{'content-type':T[f.split('.').pop()]||'text/plain'});s.end(d)})});
const BILDER=process.env.BILDER;
(async()=>{await new Promise(r=>tjener.listen(0,r));const url=`http://localhost:${tjener.address().port}/app/`,b=await chromium.launch();
 const ny=async(o={})=>{const c=await b.newContext({...devices['iPhone 14'],locale:'nb-NO',timezoneId:'Europe/Oslo',acceptDownloads:true,...o});c.setDefaultTimeout(5000);const p=await c.newPage();p.feil=[];p.on('pageerror',e=>p.feil.push(String(e)));p.on('console',m=>m.type()==='error'&&p.feil.push(m.text()));await p.goto(url);await p.waitForFunction(()=>document.getElementById('status').hidden);return[c,p]};
 const for1=async(p,a,k,n='')=>{await p.fill('#amount',a);await p.locator(`#chips label:has(#c-${k})`).click();await p.fill('#note',n);await p.click('#save');await p.waitForFunction(()=>document.getElementById('amount').value==='')};
 const total=p=>p.textContent('#total').then(s=>s.replace(/\s/g,' '));
 const fil=async(p,knapp)=>{const[d]=await Promise.all([p.waitForEvent('download'),p.click(knapp)]);return fs.readFileSync(await d.path(),'utf8')};
 const inn=async(p,navn,t)=>{await p.evaluate(()=>document.querySelector('#toast span').textContent='');await p.setInputFiles('#file',{name:navn,mimeType:'text/plain',buffer:Buffer.from(t)});await p.waitForFunction(()=>document.querySelector('#toast span').textContent);return p.textContent('#toast span')};

 const[c,p]=await ny();
 assert(await p.isVisible('#install'),'installasjonshjelp vises i Safari på iPhone');
 await for1(p,'249,50','mat','melk; "brød"\u00e5');await for1(p,'30','godteri','=1+1');await for1(p,'1 200','reise');
 await p.fill('#gname','Roma');await p.fill('#gtarget','10 000');await p.click('#gsave');await p.click('[data-q="100"]');await p.waitForFunction(()=>document.getElementById('pct').textContent.startsWith('100'));
 await p.selectOption('#sex','k');
 await p.click('#newcat');await p.fill('#newname','Hund');await p.click('#addcat');await p.waitForFunction(()=>[...document.querySelectorAll('#chips span')].some(s=>s.textContent==='Hund'));
 const hund=await p.evaluate(()=>document.querySelector('#chips input:checked').value);await for1(p,'99',hund);
 assert.equal(await total(p),'1 578,50 kr');
 if(BILDER){await p.waitForTimeout(900);await p.screenshot({path:BILDER+'/topp.png'});await p.screenshot({path:BILDER+'/alt.png',fullPage:true})}
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'ingen sidelengs rulling');
 // Uten nett, etter ny start
 await p.evaluate(()=>navigator.serviceWorker.ready);await c.setOffline(true);await p.reload();await p.waitForFunction(()=>document.getElementById('status').hidden);
 assert.equal(await total(p),'1 578,50 kr');await for1(p,'1','mat');assert.equal(await total(p),'1 579,50 kr');await c.setOffline(false);
 const kopi=await fil(p,'#backup'),csv=await fil(p,'#csv');
 // Ny telefon fra sikkerhetskopi
 const[,q]=await ny();assert.match(await inn(q,'k.json',kopi),/^5 utgifter hentet inn\.$/);assert.equal(await total(q),'1 579,50 kr');
 assert.match(await q.textContent('#pct'),/^100/);assert.equal(await q.inputValue('#sex'),'k');
 assert.match(await inn(q,'k.json',kopi),/^0 utgifter.*5 hadde du/);
 const uten=s=>{const j=JSON.parse(s);delete j.laget;return j};assert.deepEqual(uten(await fil(q,'#backup')),uten(kopi));
 // Fra CSV, slik artifacten lager den
 const[,r]=await ny();assert.match(await inn(r,'u.csv',csv),/^5 utgifter hentet inn\.$/);assert.equal(await total(r),'1 579,50 kr');
 await inn(r,'u.csv',csv);assert.equal(await total(r),'1 579,50 kr');const rader=s=>s.split('\r\n').sort();assert.deepEqual(rader(await fil(r,'#csv')),rader(csv));
 // Ødelagte filer endrer ingenting
 assert.match(await inn(r,'x.json',kopi.slice(0,200)),/kunne ikke leses/);assert.match(await inn(r,'x.txt','hei'),/ikke fra Min/);
 assert.match(await inn(r,'x.json','{"app":"min-okonomi","versjon":1,"data":{"utgifter":{"a":{"a":-5,"d":"2027-02-31","c":"mat"}}}}'),/1 kunne ikke leses/);assert.equal(await total(r),'1 579,50 kr');
 // Endre, slette og angre
 await r.locator('#list button').first().click();await r.click('#del');await r.click('#toast button');await r.waitForFunction(()=>document.getElementById('total').textContent.replace(/\s/g,' ')==='1 579,50 kr');
 // Påminnelse om kopi, og nytt månedsskifte mens appen ligger åpen
 for(let i=0;i<5;i++)await for1(r,'1','mat');await r.reload();await r.waitForSelector('#remind:not([hidden])');await fil(r,'#rnow');await r.waitForSelector('#remind',{state:'hidden'});
 const m=await r.textContent('#month');await r.clock.install({time:Date.now()+40*864e5});await r.evaluate(()=>document.dispatchEvent(new Event('visibilitychange')));assert.notEqual(await r.textContent('#month'),m);
 for(const x of[p,q,r])assert.deepEqual(x.feil,[]);
 await b.close();tjener.close();console.log('Alt i orden')})().catch(e=>{console.error(e);process.exit(1)});
