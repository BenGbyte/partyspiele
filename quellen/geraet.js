/* ===== Gerät: Version, Updates, Installation, Android-App =====
   Kennungen: Schreibweise genau so lassen, App und GitHub lesen die Zahlen per Textsuche.
   APPV bei jeder Auslieferung + 1. NATV (= NAT in LiveUpdatePlugin.java) nur bei Änderungen am Android-Teil. */
const APPV=26,NATV=1,VN='1.11.1',BETA=0;
const SITE='https://bengbyte.github.io/partyspiele/',RAW='https://raw.githubusercontent.com/BenGbyte/partyspiele/main/',APKU='https://github.com/BenGbyte/partyspiele/releases/download/latest/Partyspiele.apk';
const CAP=window.Capacitor,APK=()=>!!(CAP&&CAP.getPlatform&&CAP.getPlatform()=='android'),plug=n=>CAP&&CAP.Plugins&&CAP.Plugins[n];
const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform=='MacIntel'&&navigator.maxTouchPoints>1;
const STD=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const WEB=!EMB&&!APK()&&/^https?:$/.test(location.protocol),UPOK=APK()||WEB;
/* st: '' unbekannt, chk sucht, ok aktuell, off keine Verbindung, new neue Seite, apk neue App-Datei nötig */
const UPD={st:'',v:0,vn:'',nat:0,html:'',my:0,last:0,armed:false,dl:null,perm:false,told:false};
const vOf=h=>+((h.match(/const APPV=(\d+),/)||[])[1]||0);
async function upFetch(u){const r=await fetch(u,{cache:'no-store'});if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}
/* Die Android-App fragt Website und GitHub gleichzeitig und nimmt die höhere Nummer. */
async function upGet(){const q='index.html?u='+Date.now(),good=h=>{if(vOf(h)&&h.includes('</html>'))return h;throw new Error('Unerwartete Antwort')};
 if(!APK())return good(await upFetch(new URL(q,location.href.split(/[?#]/)[0]).href));
 const one=async b=>{try{return good((await plug('LiveUpdate').get({url:b+q})).data)}catch(e){return good(await upFetch(b+q))}};
 const r=(await Promise.allSettled([SITE,RAW].map(one))).filter(x=>x.status=='fulfilled').map(x=>x.value);if(!r.length)throw new Error('Keine Verbindung');return r.sort((a,b)=>vOf(b)-vOf(a))[0]}
const upUi=()=>{if(V=='settings'&&!sheets.length)refresh()};
/* Nie mitten in einer Runde, bei offenem Fenster oder beim Schreiben eigener Fragen neu laden */
const upIdle=()=>!sheets.length&&!R&&!netz()&&V!='own'&&!H;
async function upCheck(man){if(!UPOK||UPD.st=='chk'||UPD.dl!=null)return;UPD.st='chk';upUi();
 try{if(APK()&&!UPD.my)try{UPD.my=(await plug('LiveUpdate').info()).nat||0}catch(e){}
  const h=await upGet(),v=vOf(h);UPD.last=Date.now();
  if(v>APPV){UPD.v=v;UPD.html=h;UPD.vn=(h.match(/VN='([\d.]+)'/)||[])[1]||'';UPD.nat=+((h.match(/NATV=(\d+),/)||[])[1]||1);UPD.st=APK()&&UPD.nat>UPD.my?'apk':'new'}else UPD.st='ok'}
 catch(e){UPD.st='off'}
 upUi();
 if(UPD.st=='new'){if(!man&&S.upd)UPD.armed=true;else if(man)upApply()}
 else if(UPD.st=='apk'){if(!man&&!UPD.told&&V=='home'&&upIdle()){UPD.told=true;open('apk')}else if(man)open('apk')}
 else if(man)toast(UPD.st=='ok'?'Du hast die neueste Version':'Keine Verbindung')}
async function upApply(){if(UPD.st!='new')return;UPD.armed=false;
 if(APK()){try{await plug('LiveUpdate').install({html:UPD.html,v:UPD.v})}catch(e){UPD.st='';toast('Update hat nicht geklappt');upUi()}return}
 try{const r=await navigator.serviceWorker.getRegistration();if(r)await r.update()}catch(e){}location.reload()}
/* Neue APK laden. Android fragt danach selbst, ob es aktualisieren soll. */
async function upApk(){const P=plug('LiveUpdate');if(UPD.dl!=null)return;UPD.dl=0;refresh();
 try{upRes(await P.apk({url:APKU+'?u='+Date.now()}))}
 catch(e){const m=String(e&&e.message||e);toast(m.includes('notnewer')?'Die neue App wird gerade noch gebaut. Versuch es in ein paar Minuten nochmal.':'Download hat nicht geklappt. Versuch es nochmal.')}
 UPD.dl=null;refresh()}
function upRes(r){UPD.perm=!!r&&r.state=='perm';toast(UPD.perm?'Erlaube „Apps installieren“ und komm dann zurück':'Tippe im nächsten Fenster auf „Aktualisieren“')}
document.addEventListener('visibilitychange',()=>{
 if(UPD.perm&&!document.hidden){UPD.perm=false;setTimeout(()=>plug('LiveUpdate').apkInstall().then(upRes).catch(()=>toast('Starte das Update bitte nochmal')),400);return}
 if(UPD.armed&&upIdle()&&document.hidden==APK())return upApply();
 if(!document.hidden&&Date.now()-UPD.last>18e5)upCheck()});
if(UPOK)setTimeout(upCheck,2500);
/* ===== Installieren ===== */
let bip=null;addEventListener('beforeinstallprompt',e=>{e.preventDefault();bip=e;upUi()});addEventListener('appinstalled',()=>{bip=null;closeAll();upUi()});
const ANDR=/Android/.test(navigator.userAgent);
const step=(n,t)=>`<div class="step"><b>${n}</b><span>${t}</span></div>`;
SH.install=()=>top_('App installieren')+`<div class="body">${IOS?`${step(1,'Tippe unten in Safari auf das Teilen-Symbol.')}${step(2,'Wähle „Zum Home-Bildschirm“.')}${step(3,'Tippe auf „Hinzufügen“. Fertig!')}<p class="note">Danach läuft die App auch ohne Internet.</p>`
 :`<p class="note">Beide Wege funktionieren auch ohne Internet.</p>${ANDR?`<button class="btn sm tap" data-act="getApk">${ic('down')}Android-App laden</button><p class="note" style="margin-top:10px">Android fragt einmal, ob du Apps aus dem Browser installieren möchtest. Tippe dann in den Downloads auf Partyspiele.apk.</p>`:''}${bip?`<button class="btn sm pl2 tap" data-act="addHome">${ic('plus')}Als Web-App hinzufügen</button>`:`<p class="note">Als Web-App: Öffne das Menü deines Browsers und wähle „App installieren“ oder „Zum Startbildschirm hinzufügen“.</p>`}`}</div>`;
SH.apk=()=>top_('Update verfügbar')+`<div class="body"><p class="note">Version ${esc(UPD.vn)} ist da. Dafür wird die App einmal neu installiert. Deine Daten bleiben erhalten.</p><button class="btn sm tap" data-act="upApk" ${UPD.dl!=null?'disabled':''}>${ic('down')}<span id="dlp">${UPD.dl!=null?`Wird geladen … ${UPD.dl} %`:'Jetzt aktualisieren'}</span></button></div>`;
const appRows=()=>{const t={chk:'Sucht …',ok:'Aktuell',off:'Offline',new:'Update da',apk:'Update da'}[UPD.st]||'';
 return`<div class="lab"><span>App</span></div><div class="grp">${UPOK?row('upd','',UPD.st=='new'||UPD.st=='apk'?'Jetzt aktualisieren':'Nach Updates suchen',t)+rowT('upd',S.upd,'Automatisch aktualisieren','Nie während einer Runde'):''}${WEB&&!STD()?row('sheet','install','App installieren'):''}${EMB?'':row('shareApp','','App an Freunde schicken')}<div class="ln"><b>Version</b><span>${VN}${BETA?' Beta '+BETA:''}</span></div></div>`};
Object.assign(A,{
 upd(){UPD.st=='new'?upApply():UPD.st=='apk'?open('apk'):upCheck(true)},upApk,
 getApk(){location.href=APKU},
 async addHome(){const e=bip;if(!e)return;bip=null;close();e.prompt();try{await e.userChoice}catch(x){}upUi()},
 async shareApp(){if(await shareText(SITE))return;try{await navigator.clipboard.writeText(SITE);toast('Link kopiert')}catch(e){toast(SITE)}}});
/* ===== Teilen und Speichern: In der Android-App gibt es dafür nur den Weg über das System ===== */
const gone=e=>/cancel|abort/i.test(String(e&&(e.name+' '+e.message)||e));
async function shareText(t){try{if(APK())await plug('Share').share({text:t});else if(navigator.share)await navigator.share({text:t});else return false;return true}catch(e){return gone(e)}}
async function saveNative(name,data){try{const f=await plug('Filesystem').writeFile({path:name,data,directory:'CACHE',encoding:'utf8'});await plug('Share').share({files:[f.uri],dialogTitle:'Sicherung speichern'})}catch(e){if(!gone(e))toast('Nicht gespeichert')}}
/* ===== Start ===== */
if(APK()){
 try{plug('LiveUpdate').addListener('apkProgress',e=>{UPD.dl=e.p;const s=$('#dlp');if(s)s.textContent=`Wird geladen … ${e.p} %`})}catch(e){}
 try{plug('App').addListener('backButton',()=>sheets.length||V!='home'?back():plug('App').minimizeApp())}catch(e){}
}
/* Zurück-Geste im Browser */
else if(!EMB)try{history.replaceState({r:1},'');history.pushState({p:1},'');addEventListener('popstate',()=>{if(location.hash.startsWith('#r='))return netz()||R?0:netzStart();if(sheets.length||V!='home'){back();history.pushState({p:1},'')}else history.back()})}catch(e){}
if(WEB&&'serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
document.body.dataset.game=G;theme();go('home','up');resume();netzStart();
/* Erst jetzt ist alles durchgelaufen. Ohne diese Meldung nimmt die App beim nächsten Start wieder die eingebaute Fassung. */
if(APK())try{plug('LiveUpdate').ok()}catch(e){}
