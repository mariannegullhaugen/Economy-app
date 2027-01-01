'use strict';{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const p2=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),today=()=>iso(new Date()),mon=()=>today().slice(0,7);
const shift=(m,n)=>{const[y,k]=m.split('-').map(Number);return iso(new Date(y,k-1+n,1)).slice(0,7)};
const mname=(m,o={month:'long',year:'numeric'})=>{const[y,k]=m.split('-').map(Number),s=new Date(y,k-1,1).toLocaleDateString('nb-NO',o);return s[0].toUpperCase()+s.slice(1)};
const kr=o=>(o/100).toLocaleString('nb-NO',{minimumFractionDigits:o%100?2:0,maximumFractionDigits:2})+'\u00a0kr',kr0=o=>Math.round(o/100).toLocaleString('nb-NO')+'\u00a0kr';
const gap=(a,b)=>kr0((Math.round(a/100)-Math.round(b/100))*100);
// SIFO 2026, kroner per måned. Rekkefølge: 18–24, 25–50, 51–66, 67–70, over 70
const F={k:{mat:[4445,4280,3900,3900,3915],klar:[1090,1090,1090,1090,1090],pleie:[1020,1020,980,980,980]},m:{mat:[4945,4760,4355,4355,4290],klar:[1120,1120,1120,1120,1120],pleie:[820,820,820,820,820]}};
const KOLL=[1019,1019,1019,510,510];
const G=[['mat','Mat og drikke'],['klar','Klær og sko'],['pleie','Helse og pleie'],['fritid','Fritid og medier'],['koll','Kollektivtransport'],['hjem','Hjem og husholdning'],['bil','Bil']];
const DEF=[['mat','Mat og drikke','mat'],['godteri','Godteri','mat'],['klar','Klær og sko','klar'],['reise','Reise og ferie',''],['ute','Restaurant og uteliv',''],['fritid','Fritid og medier','fritid'],['koll','Kollektivtransport','koll'],['pleie','Helse og pleie','pleie'],['hjem','Hjem og husholdning','hjem'],['bolig','Bolig og strøm',''],['bil','Bil','bil'],['annet','Annet','']].map(([id,name,ref],o)=>({id,name,ref,order:o}));
const IC={mat:'M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2 2-3 5-3 10h3',godteri:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM8.5 10 3 7l1 5-1 5 5.5-3M15.5 10 21 7l-1 5 1 5-5.5-3',klar:'M8 4 3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 4 0 0 1-8 0z',reise:'M4 8h16v12H4zM9 8V4h6v4M9 12v4M15 12v4',ute:'M5 4h14l-7 8zM12 12v8M8 20h8',fritid:'M4 4h16v13H4zM10 8v5l4-2.5zM8 21h8',koll:'M5 4h14v13H5zM5 11h14M8 17v3M16 17v3',pleie:'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z',hjem:'M5 11V6h14v5M3 11h3v4h12v-4h3v7H3zM6 18v2M18 18v2',bolig:'M3 11 12 4l9 7M6 9v11h12V9M10 20v-6h4v6',bil:'M3 16v-4l3-1 2-5h8l2 5 3 1v4zM7 16v3M17 16v3M6 11h12',annet:'M5 12h.01M12 12h.01M19 12h.01'};
const svg=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[id]||'M4 4h8l8 8-8 8-8-8zM8.5 8.5h.01'}"/></svg>`,tile=id=>`<span class="ic${id==='godteri'?' godteri':''}">${svg(id)}</span>`;
const INFO={mat:'Mat og drikke hjemme, etter vanlige kostholdsråd. Godteri telles med her.',klar:'Klær, sko og tilbehør. Fordelt jevnt over året, så enkeltmåneder svinger.',pleie:'Hygiene, frisør, ett tannlegebesøk og ett legebesøk i året.',fritid:'Fritidsaktiviteter, internett, strømming og innboforsikring.',koll:'En 30-dagersbillett i Oslo. Student- og ungdomspris er lavere.',hjem:'Møbler, husholdningsartikler og andre dagligvarer, fordelt over året.',bil:'Løpende kostnader, uten lån og verditap.'};
const open=new Set();
let view=mon(),rows=[],cats=DEF,prof={sex:'s',age:1,car:0},chosen=false,cat='',edit=null,base=null,E,C,P,got={},start='',stop,slow,touched=false,busy=false,day=0,goal0=null,deps=[],GD,SD,gmode='',ci=0,lines=[];
const refs=()=>{const{sex,age,car}=prof,v=k=>sex==='s'?(F.k[k][age]+F.m[k][age])/2:F[sex][k][age];return{mat:v('mat')*100,klar:v('klar')*100,pleie:v('pleie')*100,fritid:365000,koll:KOLL[age]*100,hjem:154000,...(car?{bil:car*100}:{})}};
const cOf=id=>cats.find(c=>c.id===id)||{id,name:'Annet',ref:''};
const sum=a=>a.reduce((s,e)=>s+e.a,0),opts=s=>'<option value="">Ingen referanse</option>'+G.map(([k,n])=>`<option value="${k}"${k===s?' selected':''}>${n}</option>`).join('');
const ready=()=>got.e&&got.c&&got.p;

function toast(t,b,f){const x=$('toast');x.firstChild.textContent=t;const k=x.lastChild;k.hidden=!b;k.textContent=b||'';k.onclick=()=>{x.hidden=true;f()};x.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>x.hidden=true,8000)}
const why=e=>e?.code==='quota_exceeded'?'Telefonen har ikke plass til mer. Frigjør litt plass og prøv igjen.':'Det ble ikke lagret. Prøv igjen.';
function chips(){const v=cats.filter(c=>!c.hidden||c.id===cat);const f=document.activeElement?.closest?.('#chips')&&document.activeElement.id;
 $('chips').innerHTML=v.map(c=>`<label><input type="radio" name="cat" id="c-${esc(c.id)}" value="${esc(c.id)}"${c.id===cat?' checked':''}><span>${svg(c.id)}${esc(c.name)}</span></label>`).join('')+'<button type="button" id="newcat">+ Ny</button>';if(f)$(f)?.focus()}
function catRows(){if($('cats').contains(document.activeElement))return;
 $('cats').innerHTML=cats.map(c=>`<div class="cat" data-id="${esc(c.id)}"><input id="n-${esc(c.id)}" aria-label="Navn" maxlength="40" value="${esc(c.name)}"><select id="r-${esc(c.id)}" aria-label="Sammenlign med">${opts(c.ref)}</select><button type="button">${c.hidden?'Vis':'Skjul'}</button></div>`).join('')}
function draw(){
 const here=rows.filter(e=>e.m===view),R=refs(),T=sum(here),ok=got.e;
 $('month').textContent=mname(view);$('today').hidden=view===mon();$('total').textContent=ok?kr(T):'…';
 const by={};here.forEach(e=>by[e.c]=(by[e.c]||0)+e.a);
 const gs=G.filter(([k])=>R[k]).map(([k,n])=>{const cs=Object.keys(by).filter(i=>cOf(i).ref===k);return{k,n,ref:R[k],use:cs.reduce((s,i)=>s+by[i],0),sub:cs.length>1||(cs[0]&&cOf(cs[0]).name!==n)?cs.map(i=>cOf(i).name+' '+kr0(by[i])).join(', '):''}});
 const use=gs.reduce((s,g)=>s+g.use,0),ref=gs.reduce((s,g)=>s+g.ref,0);
 const left=ref-use;$('sum').textContent=!ok?'Henter …':left<0?gap(use,ref)+' over budsjettet':gap(ref,use)+(here.length?' igjen':' å bruke');
 $('t-sum').textContent=`${kr0(use)} av forbruket kan måles mot SIFOs referanse på ${kr0(ref)}.${T>use?` De andre ${gap(T,use)} er i kategorier uten sats.`:''}`;
 $('limit').textContent='Budsjett '+kr0(ref);sea(ok?use/ref:0);
 $('whonote').textContent=chosen?'':'Dette er et snitt. Velg det som passer deg.';
 const ib=(k,l)=>`<button type="button" class="i" data-i="g-${k}" aria-controls="g-${k}" aria-expanded="${open.has('g-'+k)}" aria-label="Mer om ${esc(l)}">i</button>`;
 const row=(g,max,t='')=>{const o=g.use>g.ref,w=x=>x/max*100;return`<div class="row ${t}"><div class="h">${g.k?tile(g.k):''}<div>${esc(g.n)}</div>${g.k?ib(g.k,g.n):''}</div><div class="bar" title="${esc(g.n)}: brukt ${kr(g.use)}, referanse ${kr0(g.ref)}"><i class="ref" style="width:${w(g.ref)}%"></i><i class="use" style="width:${w(Math.min(g.use,g.ref))}%"></i>${o?`<i class="ex" style="left:${w(g.ref)}%;width:${w(g.use-g.ref)}%"></i>`:''}</div><div class="r"><b>${kr0(g.use)}</b><small class="${o?'over':''}">${o?gap(g.use,g.ref)+' over':'av '+kr0(g.ref)}</small></div>${g.k?`<p class="tip" id="g-${g.k}"${open.has('g-'+g.k)?'':' hidden'}>${INFO[g.k]} Referanse: ${kr0(g.ref)}.${g.sub?' Dine: '+esc(g.sub)+'.':''}</p>`:''}</div>`};
 const gc=cOf('godteri'),candy=gc.ref==='mat'&&(!gc.hidden||by.godteri),cu=by.godteri||0;
 const candyRow=mx=>`<div class="row part"><div class="h">${tile('godteri')}<div>${esc(gc.name)}<small>Inngår i mat og drikke</small></div></div><div class="bar"><i class="use" style="width:${cu/mx*100}%"></i></div><div class="r"><b>${kr(cu)}</b><small>Ingen egen sats</small></div></div>`;
 const mx=Math.max(...gs.map(g=>Math.max(g.use,g.ref)));
 const act=document.activeElement?.dataset?.i;
 $('cmp').innerHTML=row({n:'Samlet',use,ref},Math.max(use,ref),'tot')+gs.map(g=>row(g,mx)+(g.k==='mat'&&candy?candyRow(mx):'')).join('');
 if(act?.startsWith('g-'))document.querySelector(`[data-i="${act}"]`)?.focus({preventScroll:true});
 perDay(here,R,ref,use,ok);
 if(!gc.hidden&&!R[gc.ref])by.godteri=cu;
 const nr=Object.keys(by).filter(i=>!R[cOf(i).ref]).sort((a,b)=>by[b]-by[a]);
 $('noref').innerHTML=nr.length?nr.map(i=>`<div class="row"><div class="h">${tile(i)}<div>${esc(cOf(i).name)}</div></div><div class="bar"></div><div class="r"><b>${kr(by[i])}</b></div></div>`).join(''):'<p class="empty">Ingenting her denne måneden.</p>';
 const q=$('q').value.trim().toLowerCase(),L=here.filter(e=>!q||(cOf(e.c).name+' '+(e.n||'')).toLowerCase().includes(q)).sort((a,b)=>b.d.localeCompare(a.d)||(b.t||0)-(a.t||0));
 $('list').innerHTML=L.length?(q?`<p class="soft">${L.length} treff, ${kr(sum(L))}</p>`:'')+L.map(e=>`<div class="item">${tile(e.c)}<div>${esc(cOf(e.c).name)}<small>${+e.d.slice(8)}. ${esc(mname(e.m,{month:'short'}).toLowerCase())}${e.n?' · '+esc(e.n):''}</small></div><b>${kr(e.a)}</b><button data-e="${esc(e.id)}" aria-label="Endre ${esc(cOf(e.c).name)} ${kr(e.a)}">Endre</button></div>`).join(''):`<p class="empty">${!ok?'Henter …':q?'Ingen treff.':'Ingen utgifter ennå. Legg inn den første øverst.'}</p>`;
 const ms=[0,1,2,3,4,5].map(i=>shift(view,-i)),tt=ms.map(m=>sum(rows.filter(e=>e.m===m))),tm=Math.max(...tt,1);
 $('trend').innerHTML=ms.map((m,i)=>`<button class="m" data-m="${m}"${i?'':' aria-current="true"'}><span>${esc(mname(m,{month:'short',year:'2-digit'}))}</span><span class="bar"><i class="use" style="width:${tt[i]/tm*100}%"></i></span><span>${kr0(tt[i])}</span></button>`).join('');
}
function perDay(here,R,ref,use,ok){
 const[y,k]=view.split('-').map(Number),N=new Date(y,k,0).getDate(),now=mon(),past=view<now,cur=view===now,D=past?N:cur?new Date().getDate():0,lim=ref/N;
 if(!day||day>N)day=D||1;
 const has=e=>!!R[cOf(e.c).ref],dd=Array(N).fill(0),other=Array(N).fill(0);here.forEach(e=>(has(e)?dd:other)[+e.d.slice(8)-1]+=e.a);
 const avg=D?dd.slice(0,D).reduce((a,b)=>a+b,0)/D:0,left=N-D,rest=left?(ref-use)/left:0;
 const key=(v,t,o)=>`<div><div class="num${o?' over':''}">${v}</div><p>${t}</p></div>`;
 $('keys').innerHTML=key(kr0(lim),'kan du bruke i snitt')+(ok&&D?key(kr0(avg),`har du brukt i snitt. <b class="${avg>lim?'over':''}">${avg>lim?gap(avg,lim)+' over':gap(lim,avg)+' under'}</b>`,avg>lim):'')+(ok&&cur&&left?key(kr0(Math.max(rest,0)),rest>0?(left===1?'kan du bruke den siste dagen':`kan du bruke de siste ${left} dagene`):'igjen av budsjettet',rest<=0):'');
 motivate({here,dd,other,lim,avg,rest,left,N,D,past,cur,ref,use,ok});
 const mx=Math.max(lim*1.6,...dd)*1.05,f=document.activeElement?.closest?.('#days');
 $('days').innerHTML=dd.map((v,i)=>{const o=v>lim;return`<button type="button" data-day="${i+1}" aria-pressed="${i+1===day}" tabindex="${i+1===day?0:-1}" aria-label="${i+1}. ${esc(mname(view))}: ${kr(v)}">${o?`<i class="ex" style="height:${(v-lim)/mx*100}%"></i>`:''}${v?`<i style="height:${Math.min(v,lim)/mx*100}%"></i>`:''}</button>`}).join('')+`<div id="line" style="bottom:${lim/mx*100}%"><span>${kr0(lim)} per dag</span></div>`;
 if(f)$('days').querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 $('ax').innerHTML=`<span>1.</span><span>${Math.round(N/2)}.</span><span>${N}.</span>`;
 const v=dd[day-1],x=other[day-1];
 $('dayinfo').textContent=!ok?'':`${day}. ${mname(view,{month:'long'}).toLowerCase()}: ${kr(v)}${x?' + '+kr(x)+' uten sats':''}`;
 const ot=other.reduce((a,b)=>a+b,0);
 $('daynote').textContent=`${kr0(ref)} fra referansebudsjettet delt på ${N} dager. ${ot?kr(ot)+' uten sats er ikke med.':'Kategorier uten sats, som ferie og bolig, er ikke med.'} Trykk på en dag for å se beløpet.`}
const BI={one:'M5 12l5 5 9-10',fire:'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-5 1-9z',star:'M12 3l2.7 5.7 6.300.8-4.6 4.300 1.2 6.200L12 17l-5.6 3 1.2-6.200L3 9.5l6.300-.8z',bag:'M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0M4 4l16 17',flag:'M6 21V4h12l-3 4 3 4H6'};
const dayNo=d=>+d.slice(8);
function motivate(x){
 const{here,dd,other,lim,avg,rest,left,N,D,past,cur,ref,use,ok}=x,first=rows.reduce((m,e)=>!m||e.d<m?e.d:m,''),fm=first.slice(0,7);
 const s=!first||fm>view?0:fm===view?dayNo(first):1,e=past?N:cur?D-1:0,span=s?Array.from({length:Math.max(e-s+1,0)},(_,i)=>s+i):[];
 const run=f=>{let b=0,c=0;span.forEach(d=>{c=f(d)?c+1:0;b=Math.max(b,c)});return[b,c]};
 const candyDays=new Set(here.filter(q=>q.c==='godteri').map(q=>dayNo(q.d)));
 const[low,lowNow]=run(d=>dd[d-1]<=lim),[sweet,sweetNow]=run(d=>!candyDays.has(d)),free=span.filter(d=>!dd[d-1]&&!other[d-1]).length,full=past&&here.length&&first<=view+'-07';
 const B=[['one','Første utgift',here.length,1],['fire','3 dager på rad under snittet',low,3],['star','7 dager på rad under snittet',low,7],['godteri','Godterifri uke',sweet,7],['bag','5 kjøpefrie dager',free,5],['flag','Måned under budsjettet',full&&use<=ref?1:0,1,past?'Ikke denne gangen':'Avgjøres ved månedsslutt']];
 $('badges').innerHTML=B.map(([i,n,v,t,z])=>{const on=ok&&v>=t;return`<div class="${on?'on':''}"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${BI[i]||IC[i]}"/></svg></span>${n}<small>${on?'Klart!':z||(t>1?`${Math.min(v,t)} av ${t}`:'Venter på deg')}</small></div>`}).join('');
 const L=[],mn=mname(view,{month:'long'}).toLowerCase(),g=goal0&&sum(mine()),pc=goal0?Math.floor(g/goal0.target*100):0;
 if(!ok)return;
 if(cur){
  if(lowNow>=2)L.push(`${lowNow} dager på rad under snittet. Imponerende!`);
  if(here.length&&avg<=lim)L.push(`Så bra! Du bruker ${gap(lim,avg)} mindre per dag enn snittet.`);
  if(sweetNow>=3)L.push(`${sweetNow} dager uten godteri. Sterk vilje!`);
  if(free>=2)L.push(`${free} kjøpefrie dager denne måneden. Nydelig!`);
  if(here.length&&avg>lim){L.push('Bra at du følger med. Det er sånn vaner endres!');if(rest>0)L.push(`Du klarer dette! Med ${kr0(rest)} per dag lander du under budsjettet.`)}
  if(here.length)L.push(here.length===1?'Første utgift er på plass. Flott start!':`${here.length} utgifter ført. Du har skikkelig orden!`);
  else L.push('Ny måned, blanke ark. Dette blir bra!')
 }else if(past&&here.length){L.push(use<=ref?(full?`Sterkt! Du brukte ${gap(ref,use)} mindre enn budsjettet i ${mn}.`:`Flott at du kom i gang i ${mn}!`):`${mname(view,{month:'long'})} ble dyr, men du holdt oversikten. Det er bra jobba!`);if(low>=3)L.push(`${low} dager på rad under snittet i ${mn}. Så flinkt!`)}
 if(goal0&&g>0)(pc>=100?L.unshift.bind(L):L.push.bind(L))(pc>=100?`Du nådde målet: ${goal0.name}! Gratulerer!`:`${kr0(g)} satt av til ${goal0.name}. Det er du som har fått til!`);
 if(!L.length)L.push('Så fint at du tar en titt. Det er sånn oversikt bygges!');
 if(L[0]!==lines[0])ci=0;lines=L;cheer()}
function cheer(){const t=lines[ci%lines.length];if($('cheer').textContent!==t)$('cheer').textContent=t;$('more').hidden=lines.length<2}
const mine=()=>deps.filter(d=>d.g===goal0?.g).sort((a,b)=>b.t-a.t);
const PIG=['........cc........','......######.##...','...############...','..##############..','#.##########k####.','.################n','..###############n','..###############.','..##############..','...############...','...###....###.....','...###....###.....'];
function drawGoal(){const G=goal0,ds=mine(),g=sum(ds),f=G?g/G.target:0,cells=PIG.join('').split('').filter(c=>c==='#').length,on=g>0?Math.max(1,Math.floor(Math.min(f,1)*cells)):0;let k=cells;
 $('pig').innerHTML=PIG.join('').split('').map(c=>c==='.'?'<i></i>':c==='#'?`<i class="${k--<=on?'f':'e'}"></i>`:`<i class="${c}"></i>`).join('');
 const form=gmode||!G;$('gform').hidden=!form;$('gview').hidden=!!form;$('gcancel').hidden=!(gmode&&G);$('gsave').textContent=gmode==='edit'?'Lagre mål':'Lag sparemål';$('gsave').disabled=!(got.g&&got.s);$('gtitle').textContent=G&&!form?G.name:'Sparemål';
 if(!G)return;const rem=G.target-g;$('pct').textContent=`${kr(g)} av ${kr0(G.target)}`;$('gleft').textContent=rem<=0?'Du er i mål! Gratulerer!':`${Math.floor(f*100)} prosent av veien.`;
 const n=Math.ceil(rem/5000);$('gest').textContent=rem>0?`Med 50 kr om dagen er du i mål om ${n} ${n===1?'dag':'dager'}.`:'';
 $('deps').innerHTML=ds.length?ds.map(d=>`<div class="dep"><span>${esc(dayNo(d.d)+'. '+mname(d.d.slice(0,7),{month:'short',year:'numeric'}).toLowerCase())}</span><b>${kr(d.a)}</b><button type="button" data-del="${esc(d.id)}">Fjern</button></div>`).join(''):'<p class="soft">Ingenting ennå.</p>'}
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const C=['#ffc93c','#ff6fae','#5b35e8','#ff5a3c'];for(let i=0;i<48;i++){const e=document.createElement('i');e.className='conf';e.style.cssText=`left:${Math.random()*100}%;background:${C[i%4]};animation-delay:${Math.random()*.6}s;--dx:${Math.random()*160-80}px`;document.body.append(e);setTimeout(()=>e.remove(),3200)}}
let depBusy=false;
async function putDep(a){if(!goal0||!got.s||depBusy)return;if(!(a>0&&a<1e10)){toast('Skriv et beløp, for eksempel 150.');return $('dep').focus()}
 depBusy=true;const G=goal0,was=sum(mine()),now=was+a,step=v=>Math.min(4,Math.floor(v/G.target*4)),ref=SD.doc();
 try{await ref.set({a,d:today(),t:Date.now(),g:G.g});$('dep').value='';const up=step(now)>step(was);toast(up?(step(now)===4?'Du nådde målet! For en innsats!':`${step(now)*25} prosent nådd! Kjempebra!`):`${kr(a)} satt av. Bra jobba!`,'Angre',()=>ref.delete().catch(x=>toast(why(x))));if(up)confetti()}catch(x){toast(why(x))}depBusy=false}
$('more').onclick=()=>{ci++;cheer()};
document.querySelector('.quick').onclick=e=>{if(e.target.dataset.q)putDep(e.target.dataset.q*100);else if(e.target.id==='depbtn')putDep(parse($('dep').value))};
$('dep').onkeydown=e=>{if(e.key==='Enter')putDep(parse($('dep').value))};
$('deps').onclick=e=>{const d=deps.find(d=>d.id===e.target.dataset.del);if(!d)return;const{id,...b}=d;SD.doc(id).delete().then(()=>toast('Beløpet er fjernet.','Angre',()=>SD.doc(id).set(b).catch(x=>toast(why(x)))),x=>toast(why(x)))};
$('gedit').onclick=()=>{gmode='edit';$('gname').value=goal0.name;$('gtarget').value=String(goal0.target/100).replace('.',',');drawGoal();$('gname').focus()};
$('gnew').onclick=()=>{gmode='new';$('gname').value=$('gtarget').value='';drawGoal();$('gname').focus()};
$('gcancel').onclick=()=>{gmode='';drawGoal()};
$('gsave').onclick=async()=>{const name=$('gname').value.trim(),target=parse($('gtarget').value);if(!name)return $('gname').focus();if(!(target>0&&target<1e11)){toast('Skriv et beløp, for eksempel 10 000.');return $('gtarget').focus()}
 const ed=gmode==='edit';$('gsave').disabled=true;try{await GD.set({name,target,g:ed?goal0.g:'g'+Date.now()});gmode='';$('gname').value=$('gtarget').value='';toast(ed?'Målet er endret.':'Et mål å glede seg til. Dette får du til!')}catch(x){toast(why(x))}drawGoal()};
// Mosaikkhavet: overflaten viser hvor stor del av budsjettet som er brukt
let lvl=0,goal=0,raf=0;
function sea(f){goal=Math.min(f,1);red=f>1;if(matchMedia('(prefers-reduced-motion:reduce)').matches){lvl=goal;return paint()}cancelAnimationFrame(raf);const a=lvl,t0=performance.now();const st=t=>{const k=Math.min(Math.max((t-t0)/800,0),1);lvl=a+(goal-a)*(1-(1-k)**3);paint(k*3);if(k<1)raf=requestAnimationFrame(st)};st(t0)}
function paint(ph=3){const c=$('sea'),W=c.clientWidth,H=c.clientHeight,d=Math.min(devicePixelRatio||1,2);if(!W)return;if(c.width!==Math.round(W*d)||c.height!==Math.round(H*d)){c.width=Math.round(W*d);c.height=Math.round(H*d)}
 const x=c.getContext('2d');x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,W,H);const o=c.getBoundingClientRect(),z=$('zone').getBoundingClientRect(),zx=z.left-o.left,zy=z.top-o.top,S=12,col=COL;
 const sx=zx+z.width*.84,sy=Math.max(zy-95,70);x.fillStyle=col.sun;for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++)if(i*i+j*j<34)x.fillRect(Math.round(sx/S)*S+i*S,Math.round(sy/S)*S+j*S,S-1,S-1);
 const y0=zy+z.height*(1-lvl),top=X=>Math.round((y0+Math.sin(X*.42+ph)*9+Math.sin(X*.17+ph*.6)*7)/S)*S,P=red?col.r:col.s;
 for(let X=0;X*S<W;X++){const t=top(X);x.fillStyle=P[3];x.fillRect(X*S,t+S,S,H);for(let y=t;y<H;y+=S){const q=(y-t)/S,n=Math.abs(Math.sin(X*127.1+y*3.17)*43758.5)%1;x.fillStyle=q<1?col.foam:P[Math.min(3,Math.max(0,Math.floor(q/7+n*1.8)))];x.fillRect(X*S,y,S-1,S-1)}}
 const B=['....w.....','....ww....','....www...','....wwww..','....wwwww.','....k.....','rrrrrrrrrr','.rrrrrrrr.','..rrrrrr..'],u=7,bX=Math.round((zx+z.width*.62)/S),by=top(bX)-B.length*u+10;B.forEach((l,j)=>[...l].forEach((ch,i)=>{if(ch!=='.'){x.fillStyle=ch==='w'?'#fff':ch==='k'?'#21103f':red?'#21103f':'#ff5a3c';x.fillRect(bX*S-35+i*u,by+j*u,u+.3,u+.3)}}))}
let red=false,COL;function colors(){const e=document.createElement('i');document.body.append(e);const g=v=>{e.style.color=`var(${v})`;return getComputedStyle(e).color};COL={sun:g('--sun'),foam:'#fff',s:[1,2,3,4].map(i=>g('--s'+i)),r:[1,2,3,4].map(i=>g('--r'+i))};e.remove()}
colors();const seaSize=new ResizeObserver(()=>paint());seaSize.observe($('sea'));seaSize.observe($('zone'));
const reTheme=()=>{colors();paint()};matchMedia('(prefers-color-scheme:dark)').addEventListener('change',reTheme);const themeObs=new MutationObserver(reTheme);themeObs.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
document.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(!b)return;const k=b.dataset.i,t=$(k),on=t.hidden;t.hidden=!on;b.setAttribute('aria-expanded',on);on?open.add(k):open.delete(k)});
function status(){const s=$('status');if(ready()){s.hidden=true;clearTimeout(slow)}$('save').disabled=$('addcat').disabled=!ready()||busy;for(const i of['sex','age','car'])$(i).disabled=!got.p}
const dead=()=>{got={};clearTimeout(slow);$('status').hidden=false;$('status').textContent='Får ikke åpnet lagringen. Lukk appen helt og åpne den igjen.';status()};
function sub(){const s=[shift(mon(),-11),shift(view,-5)].sort()[0];if(stop&&s>=start)return;stop?.();start=s;got.e=false;status();
 stop=E.where('m','>=',s).onSnapshot(x=>{rows=x.docs.map(d=>({...d.data(),id:d.id})).filter(e=>Number.isFinite(e.a)&&/^\d{4}-\d\d-\d\d$/.test(e.d)&&e.m===e.d.slice(0,7));got.e=true;status();draw()},dead)}
function go(m){view=m;day=0;$('q').value='';if(E)sub();draw()}
function reset(){edit=null;cat='';$('amount').value=$('note').value='';touched=false;$('date').value=today();$('ftitle').textContent='Ny utgift';$('save').textContent='Lagre utgift';$('cancel').hidden=true;$('del')?.remove();$('err').hidden=true;chips()}
function startEdit(e){edit=e.id;base=e;cat=e.c;$('amount').value=String(e.a/100).replace('.',',');$('note').value=e.n||'';$('date').value=e.d;touched=true;editUi();chips();$('form').scrollIntoView({block:'start'});$('amount').focus({preventScroll:true})}
function editUi(){$('ftitle').textContent='Endre utgift';$('save').textContent='Lagre endring';$('cancel').hidden=false;if(!$('del')){const b=document.createElement('button');b.type='button';b.id='del';b.textContent='Slett';b.onclick=del;$('cancel').after(b)}}
function parse(s){s=s.replace(/[\s\u00a0]|kr/gi,'').replace(/,-$/,'');if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(/^\d{1,3}(\.\d{3})+$/.test(s))s=s.replace(/\./g,'');return/^\d+(\.\d{1,2})?$/.test(s)?Math.round(s*100):NaN}
const nice=e=>{const R=refs(),has=x=>!!R[cOf(x.c).ref],t=today();if(e.d!==t||!has(e))return'Bra at du følger med!';const[y,k]=e.m.split('-').map(Number);return sum(rows.filter(x=>x.d===t&&has(x)))<=Object.values(R).reduce((a,b)=>a+b,0)/new Date(y,k,0).getDate()?'Under snittet i dag, så bra!':'Bra at du følger med!'};
const body=({id,...e})=>e;
async function del(){const e=base;if(busy)return;busy=true;status();try{await E.doc(e.id).delete();reset();toast('Utgiften er slettet.','Angre',()=>E.doc(e.id).set(body(e)).catch(x=>toast(why(x))))}catch(x){toast('Utgiften ble ikke slettet. Prøv igjen.')}busy=false;status()}
$('form').onsubmit=async ev=>{ev.preventDefault();if(!ready()||busy)return;if(!touched)$('date').value=today();
 const a=parse($('amount').value),d=$('date').value,bad=t=>{$('err').textContent=t;$('err').hidden=false};
 if(!(a>0&&a<1e10)){bad('Skriv et beløp, for eksempel 249 eller 249,50.');return $('amount').focus()}
 if(!cat)return bad('Velg en kategori.');
 if(!/^(19|20)\d\d-\d\d-\d\d$/.test(d)){bad('Velg en dato.');return $('date').focus()}
 $('err').hidden=true;busy=true;status();
 const e={a,c:cat,d,m:d.slice(0,7),n:$('note').value.trim(),t:edit?base.t||0:Date.now()},was=edit;
 try{await(was?E.doc(was):E.doc()).set(e);reset();if(e.m!==view)toast('Lagret i '+mname(e.m).toLowerCase()+'.','Vis',()=>go(e.m));else toast(was?'Endringen er lagret.':kr(a)+' er lagret. '+nice(e));if(!was)$('amount').focus({preventScroll:true})}catch(x){bad(why(x))}
 busy=false;status()};
$('cancel').onclick=reset;$('date').oninput=()=>touched=true;
// Appen kan ligge åpen i dagevis på telefonen, så dato og måned må følge med når den hentes fram.
let lastDay=today();
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(!touched)$('date').value=today();const t=today();if(t===lastDay)return;const was=lastDay.slice(0,7);lastDay=t;day=0;if(view===was&&was!==mon())go(mon());else draw();reminder()});
$('chips').onchange=e=>{cat=e.target.value};
$('chips').onclick=e=>{if(e.target.id==='newcat'){$('addbox').hidden=!$('addbox').hidden;if(!$('addbox').hidden)$('newname').focus()}};
const putCat=(c,x)=>{const{id,...b}={...c,...x};return C.doc(id).set(b)};
$('addcat').onclick=async()=>{const n=$('newname').value.trim();if(!n)return $('newname').focus();const old=cats.find(c=>c.name.toLowerCase()===n.toLowerCase());
 try{if(old){if(old.hidden)await putCat(old,{hidden:false});cat=old.id}else{const r=C.doc();cat=r.id;await r.set({name:n,ref:$('newref').value,order:Date.now()})}$('newname').value='';$('newref').value='';$('addbox').hidden=true;chips()}catch(x){toast(why(x))}};
$('newname').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();$('addcat').click()}};
const catEv=(e,f)=>{const r=e.target.closest('.cat'),c=r&&cats.find(c=>c.id===r.dataset.id);if(c&&got.c)putCat(c,f(r,c)).catch(x=>toast(why(x)))};
$('cats').onchange=e=>catEv(e,(r,c)=>({name:r.querySelector('input').value.trim()||c.name,ref:r.querySelector('select').value}));
$('cats').onclick=e=>{if(e.target.tagName==='BUTTON'){e.target.blur();catEv(e,(r,c)=>({hidden:!c.hidden}))}};
$('cats').addEventListener('focusout',()=>setTimeout(catRows));
for(const i of['sex','age','car'])$(i).onchange=()=>{prof={sex:$('sex').value,age:+$('age').value,car:+$('car').value};chosen=true;draw();P.set(prof).catch(x=>toast(why(x)))};
$('prev').onclick=()=>go(shift(view,-1));$('next').onclick=()=>go(shift(view,1));$('today').onclick=()=>go(mon());
$('days').onclick=e=>{const b=e.target.closest('[data-day]');if(b){day=+b.dataset.day;draw()}};
$('days').onkeydown=e=>{const n={ArrowLeft:-1,ArrowRight:1}[e.key],b=n&&$('days').querySelector(`[data-day="${day+n}"]`);if(b){e.preventDefault();day+=n;draw()}};
$('q').oninput=draw;$('list').onclick=e=>{const r=rows.find(x=>x.id===e.target.dataset.e);if(r)startEdit(r)};
$('trend').onclick=e=>{const b=e.target.closest('[data-m]');if(b)go(b.dataset.m)};
$('csv').onclick=async()=>{const q=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"',s=lager.alle('utgifter');
 await giveFile('utgifter.csv','text/csv','\ufeffDato;Kategori;Beløp;Notat\r\n'+s.sort((a,b)=>a.d.localeCompare(b.d)).map(e=>[e.d,q(cOf(e.c).name),(e.a/100).toFixed(2).replace('.',','),q(e.n)].join(';')).join('\r\n'))};
$('newref').innerHTML=opts('');$('date').value=today();$('age').value='1';chips();catRows();draw();drawGoal();status();
// Gir brukeren en fil: delingsarket på telefon (derfra «Arkiver i Filer»), vanlig nedlasting på PC.
async function giveFile(name,type,data){
 const f=new File([data],name,{type});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]})){
  try{await navigator.share({files:[f]});return true}catch(x){if(x.name!=='AbortError')toast('Filen ble ikke lagret. Prøv igjen.');return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true}
const DAY=864e5;
function reminder(){const k=lager.kopi(),n=lager.alle('utgifter').length,late=k.sist?k.endret>k.sist&&Date.now()-k.sist>30*DAY:n>=10;
 $('remind').hidden=!(late&&Date.now()-k.utsatt>3*DAY);
 $('keepinfo').textContent='Alt ligger bare på denne enheten. '+(k.sist?`Siste sikkerhetskopi: ${new Date(k.sist).toLocaleDateString('nb-NO',{day:'numeric',month:'long',year:'numeric'})}.`:'Du har ikke tatt sikkerhetskopi ennå.')}
async function backup(){const t=Date.now();if(await giveFile(`min-okonomi-${today()}.json`,'application/json',lager.eksporter())){await lager.merk('sist',t).catch(()=>{});reminder();toast('Sikkerhetskopien er laget. Ta vare på filen.')}}
$('backup').onclick=$('rnow').onclick=backup;
$('rlater').onclick=()=>lager.merk('utsatt',Date.now()).catch(()=>{}).then(reminder);
$('restore').onclick=()=>$('file').click();
$('file').onchange=async()=>{const f=$('file').files[0];if(!f)return;
 try{const r=await lager.importer(await f.text(),cats);
  toast(`${r.nye} ${r.nye===1?'utgift':'utgifter'} hentet inn.${r.fantes?` ${r.fantes} hadde du fra før.`:''}${r.feil?` ${r.feil} kunne ikke leses.`:''}`);if(r.siste)go(r.siste);reminder()}
 catch(x){toast(x.brukertekst||why(x))}$('file').value=''};
if(/iPhone|iPad|iPod/.test(navigator.userAgent)&&!navigator.standalone)$('install').hidden=false;
(async()=>{
 try{await lager.start()}catch(x){return dead()}
 E=lager.collection('utgifter');C=lager.collection('kategorier');P=lager.doc('innstillinger/profil');GD=lager.doc('innstillinger/mal');SD=lager.collection('sparing');
 C.onSnapshot(x=>{const m=new Map(DEF.map(c=>[c.id,c]));x.docs.forEach(d=>{const v=d.data();m.set(d.id,{id:d.id,name:String(v.name||'Uten navn'),ref:G.some(g=>g[0]===v.ref)?v.ref:'',order:+v.order||0,hidden:!!v.hidden})});cats=[...m.values()].sort((a,b)=>a.order-b.order);got.c=true;status();chips();catRows();draw()});
 P.onSnapshot(x=>{if(x.exists){const v=x.data();prof={sex:F[v.sex]?v.sex:'s',age:KOLL[v.age]?v.age:1,car:[2245,3375].includes(v.car)?v.car:0};chosen=true;for(const k in prof)$(k).value=prof[k]}got.p=true;status();draw()});
 GD.onSnapshot(x=>{const v=x.exists&&x.data();goal0=v&&v.target>0?{name:String(v.name),target:+v.target,g:String(v.g)}:null;got.g=true;drawGoal();draw()});
 SD.onSnapshot(x=>{deps=x.docs.map(d=>({...d.data(),id:d.id})).filter(d=>Number.isFinite(d.a)&&/^\d{4}-\d\d-\d\d$/.test(d.d));got.s=true;drawGoal();draw()});
 sub();reminder();
})();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(r=>r.active.postMessage('oppdater')).catch(()=>{});
}
