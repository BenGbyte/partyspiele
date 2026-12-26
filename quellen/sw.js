// Seite zuerst aus dem Netz laden (Updates sofort), ohne Netz oder bei sehr langsamem Netz aus dem Speicher.
// Unter bengbyte.github.io liegen mehrere Apps: Der Cache-Name trägt deshalb App und Ordner.
const P=new URL('./',self.location).pathname,C='partyspiele-v%%APPV%%'+P,FILES=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-192.png','icon-maskable-512.png','apple-touch-icon.png'];
const alt=x=>x!=C&&x.startsWith('partyspiele-')&&x.endsWith(P);
// Safari zeigt offline eine weiße Seite, wenn die gespeicherte Antwort über eine Umleitung kam
const clean=r=>r&&r.redirected?r.blob().then(b=>new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})):Promise.resolve(r);
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>r.ok?clean(r).then(x=>c.put(f,x)):0).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(alt).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
// Seitenaufrufe („./“, „?app=1“, „index.html“) teilen sich einen Eintrag, sonst käme offline eine ältere Fassung
const fromCache=q=>caches.open(C).then(c=>q.mode=='navigate'?c.match('index.html'):c.match(q,{ignoreSearch:true}));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  // ?u= ist die Update-Suche: immer frisch, nie speichern
  if(q.method!='GET'||u.origin!=location.origin||u.searchParams.has('u'))return;
  const net=fetch(q,{cache:'no-cache'}).then(clean).then(r=>{
    if(r&&r.ok){const a=r.clone();e.waitUntil(caches.open(C).then(c=>q.mode=='navigate'?c.put('index.html',a):c.put(q,a)))}
    else if(r&&q.mode=='navigate')return fromCache(q).then(h=>h||r);
    return r});
  // Hängt die Verbindung, kommt nach 3 Sekunden die gespeicherte Fassung
  e.respondWith(new Promise(res=>{let done=0;const t=setTimeout(()=>fromCache(q).then(h=>{if(h&&!done){done=1;res(h)}}),3000);
    net.then(r=>{if(!done){done=1;clearTimeout(t);res(r)}}).catch(()=>{clearTimeout(t);fromCache(q).then(h=>{if(!done){done=1;res(h||Response.error())}})})}));
});
