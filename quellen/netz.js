/* ===== WLAN-Modus: Eine Runde auf mehreren Handys =====
   Der Host führt die Runde und schickt nach jeder Änderung den ganzen Stand (snap) an alle. Gäste zeigen ihn an und melden nur,
   was sie antippen. PeerJS bringt die Handys über das Internet zusammen, danach reden sie direkt miteinander (WebRTC).
   N.role: '' aus, 'h' Host, 'g' Gast. N.st: 'verb' verbindet, 'da' verbunden, 'weg' unterbrochen. NV bei unverträglichen Änderungen erhöhen. */
const NV=6,NKEY=KEY+'n',PRE='partyspiele-wlan-',ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'}]};
const N={role:'',st:'',code:'',me:'h',peer:null,conn:null,devs:new Map,pl:[],sc:{},stage:'',last:0,since:0,try:0,want:'',sent:new Map,raw:'',neu:false,wer:{},pi:[],dn:{}};
const netz=()=>!!N.role,gast=()=>N.role=='g',punkte=()=>gast()?N.sc:S.scores;
const nDevs=()=>[...N.devs.values()].filter(d=>d.c).length;
/* Wer spielt an welchem Handy? N.wer: Spieler -> Gerät. Kommt vom Host, vom Antippen in der Lobby und vom Antworten, das Letzte zählt.
   Dort kommt der Spieler beim Voting von selbst dran (p.dev), abstimmen kann er aber an jedem Handy. */
const typ=()=>IOS?(/iPhone/.test(navigator.userAgent)?'iPhone':'iPad'):ANDR?'Android-Handy':'Computer';
const nHandys=()=>nDevs()+1,handyT=()=>nHandys()==1?'Nur dieses Handy':nHandys()+' Handys';
const spielt=(id,dev)=>{if(netz()&&!gast())N.wer[id]=dev};
function handys(){const z={},t0=S.geraet||'Host-Handy';z[t0]=1;
 return[{id:'h',t:t0,da:true},...[...N.devs].map(([id,d])=>{const t=d.name||d.typ||'Handy';z[t]=(z[t]||0)+1;return{id,t:z[t]>1?t+' '+z[t]:t,da:!!d.c}})]}
const namenT=()=>Object.fromEntries(handys().map(h=>[h.id,h.t]));
const devT=id=>(gast()?N.dn:namenT())[id]||'';
/* Stimmt hier jemand ab, der eigentlich an einem anderen Handy spielt? */
const fremd=p=>netz()&&p.dev!=N.me;
const geraetF=()=>`<input class="field" id="gname" value="${esc(S.geraet)}" placeholder="Zum Beispiel Annas Handy" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Gerätename">`;
const ziffern=()=>String(100000+rnd(900000));
/* Gemeinsamer Stand: 'lobby', 'l:' + Phase (Namensliste), 'talk', 'voted', 'guess' oder 'reveal' */
const lage=()=>!R||!inGame()&&V!='reveal'?'lobby':['talk','voted','guess','reveal'].includes(V)?V:'l:'+R.phase;
const snap=()=>({t:'s',nv:NV,g:G,st:lage(),r:R&&{...R,cur:0,aend:0,open:false,lt:0,bew:false},sc:S.scores,pl:S.players.map(pname),pi:S.players.map(p=>p.id),wer:N.wer,dn:namenT(),now:Date.now()});
let pt=0;const push=()=>{if(N.role=='h'&&!pt)pt=setTimeout(()=>{pt=0;const s=snap();for(const d of N.devs.values())raus_(d.c,s)},20)};
const raus_=(c,m)=>{try{if(c&&c.open)c.send(m)}catch(e){}};
const melde=(t,o={})=>raus_(N.conn,{t,rid:R&&R.rid,ph:R&&R.phase,...o});
const sende=(id,o)=>{const m={rid:R.rid,ph:R.phase,id,...o,at:Date.now()};N.sent.set(id,m);raus_(N.conn,m)};
const netUi=()=>{if(sheets.some(s=>s.n=='net')||['setup','join'].includes(V)||N.role=='h'&&R&&['pass','talk','vote'].includes(V))refresh();
 let b=$('#netz');const an=gast()&&N.st=='weg';if(an&&!b){b=mk('<div id="netz" role="status">Verbindung unterbrochen. Neuer Versuch …</div>');document.body.append(b)}else if(!an&&b)b.remove()};
function trenne(){const p=N.peer;N.peer=N.conn=null;if(p)try{p.destroy()}catch(e){}}
function netAus(){trenne();N.role=N.st=N.code=N.want=N.raw=N.stage='';N.devs.clear();N.sent.clear();N.me='h';N.pl=[];N.pi=[];N.wer={};N.dn={};try{localStorage.removeItem(NKEY)}catch(e){}netUi()}
/* ----- Host ----- */
function hoste(code){trenne();N.role='h';N.me='h';N.neu=!code&&!N.code;N.code=code||N.code||ziffern();N.st='verb';N.try=Date.now();
 const p=N.peer=new Peer(PRE+N.code,{config:ICE,debug:0});
 p.on('open',()=>{if(N.peer!==p)return;N.neu=false;N.st='da';netUi()});
 p.on('connection',c=>{const id=str(c.metadata&&c.metadata.d,20);if(!id)return c.close();
  const weg=()=>{const d=N.devs.get(id);if(d&&d.c===c){d.c=null;d.last=Date.now();netUi()}};
  c.on('open',()=>{const d=N.devs.get(id);if(d&&d.c&&d.c!==c)try{d.c.close()}catch(e){}const t=str(c.metadata.typ,20),name=str(c.metadata.name,20);N.devs.set(id,{c,typ:t,name,last:Date.now()});raus_(c,snap());netUi();if(!d)toast(`${name||t||'Handy'} ist dabei. Ihr spielt mit ${nHandys()} Handys.`)});
  c.on('data',m=>{const d=N.devs.get(id);if(!d||d.c!==c||!m)return;d.last=Date.now();if(m.t=='tschau'){frei(id);N.devs.delete(id);netUi();return}if(m.t!='p')vonGast(id,m)});
  c.on('close',weg);c.on('error',weg)});
 p.on('disconnected',()=>{if(N.peer===p&&N.st=='da')N.try=Date.now()});
 p.on('error',e=>{if(N.peer!==p)return;if(e.type=='unavailable-id'&&N.neu){N.code='';return hoste()}if(!p.open&&N.st!='da'){N.st='weg';netUi()}})}
/* Vergebene, noch nicht fertige Namen eines Geräts wieder freigeben */
function frei(dev){if(!R)return;let x=false;for(const p of R.players)if(p.lock==dev){p.lock='';x=true}if(x)geaendert()}
/* Die Stimme, die beim Host gerade offen ist, hat ein anderes Handy übernommen oder schon abgegeben */
function vergeben(){if(N.role!='h'||!R||V!='vote')return false;const p=R.players[R.cur];if(p&&!fertig(p)&&p.lock=='h')return false;
 U.sel=[];R.cur=0;stimmen('back');if(p)toast(woandersT(p));return true}
const woandersT=p=>fertig(p)?`${p.label} hat schon abgestimmt`:`${p.label} stimmt jetzt an einem anderen Handy ab`;
/* Host ordnet einen Spieler einem Handy zu, auch mitten in der Runde */
function zuordnen(id,dev){N.wer[id]=dev;const p=R&&R.players.find(x=>x.id==id);if(p){p.dev=dev;if(p.lock&&p.lock!=dev)p.lock=R.phase=='vote'?dev:'';geaendert()}push()}
/* Host entfernt ein Handy, seine Spieler kommen auf das Handy des Hosts */
function geraetWeg(id){const d=N.devs.get(id);if(!d)return;raus_(d.c,{t:'raus'});N.devs.delete(id);const c=d.c;setTimeout(()=>{try{c&&c.close()}catch(e){}},400);
 for(const k in N.wer)if(N.wer[k]==id)N.wer[k]='h';if(R){for(const p of R.players){if(p.dev==id)p.dev='h';if(p.lock==id)p.lock=''}geaendert()}push()}
const geaendert=()=>{if(vergeben()||nachholen())return;if(V=='pass')refresh();else push()};
function vonGast(dev,m){
 if(m.t=='name'){N.devs.get(dev).name=str(m.v,20);netUi();return push()}
 if(m.t=='wer'){if(!S.players.some(p=>p.id==m.id)||devT(N.wer[m.id])&&N.wer[m.id]!=dev)return push();if(m.an)N.wer[m.id]=dev;else delete N.wer[m.id];netUi();return push()}
 if(!R||m.rid!==R.rid||m.ph!==R.phase)return push();
 const p=R.players.find(x=>x.id==m.id),liste=lage().startsWith('l:'),darf=p&&liste&&!fertig(p)&&(!p.lock||p.lock==dev);
 if(m.t=='nimm'){if(darf||m.los&&p&&R.phase=='vote'&&liste&&!fertig(p)){for(const x of R.players)if(x.lock==dev)x.lock='';p.lock=dev}return geaendert()}
 if(m.t=='frei')return frei(dev);
 if(m.t=='ans'&&darf&&R.phase!='vote'){if(R.phase=='read')p.read=true;else{p.ans=str(m.ans,140);p.done=true;gab(p,dev)}p.lock='';spielt(p.id,dev);return vorbei()||geaendert()}
 if(m.t=='cast'&&p&&liste&&!fertig(p)&&R.phase=='vote'){const v=Array.isArray(m.sel)?[...new Set(m.sel)].filter(x=>x!=p.id&&R.players.some(y=>y.id==x)):[];if(!wahlOk(v))return push();R.votes[p.id]=v;p.lock='';return vorbei()||geaendert()}
 if(m.t=='skip'&&liste&&R.phase!='vote'){closeAll(true);if(deal()){go('pass','back');toast(neuT())}return}
 if(m.t=='next'&&V=='talk'&&G=='w'&&m.k==ringK())return A.next();
 if(m.t=='tipp'&&V=='guess'&&str(m.v,60))return tippe(m.v);
 push()}
const ringK=()=>R.t+'/'+R.go,neuT=()=>G=='q'?'Neue Frage für alle':'Neues Wort für alle';
/* Sind alle fertig, geht es auf jedem Handy gleichzeitig weiter */
function vorbei(){if(!R.players.every(fertig))return false;closeAll(true);if(R.phase=='vote')go('voted','burst');else if(R.phase=='read'){R.phase='ans';go('pass','burst')}else{if(G=='q'&&S.timer)R.end=Date.now()+S.timer*6e4;go('talk','burst')}return true}
/* Mitspieler während der Runde entfernen oder dazunehmen */
function mitRaus(id){if(nR()<=3)return toast('Mindestens 3 Spieler braucht ihr.');
 const j=R.players.findIndex(p=>p.id==id);if(j<0)return;const p=R.players[j],k=nR(),pos=R.t%k,rd=Math.floor(R.t/k),pj=(j-R.first+k)%k,zwei=picks();
 (R.weg=R.weg||{})[id]=p.label;if(p.imp)R.wegI=[...(R.wegI||[]),p.label];
 R.players.splice(j,1);S.players=S.players.filter(x=>x.id!=id);delete S.scores[id];
 if(j<R.first)R.first--;R.first%=k-1;R.t=rd*(k-1)+(pj<pos?pos-1:pos);if(!R.fin&&R.rounds&&R.t>=R.rounds*(k-1))R.fin=true;
 delete R.votes[id];if(picks()!=zwei||Object.values(R.votes).some(v=>v.includes(id)))R.votes={};
 save();if(R.phase=='vote'&&!abst()){R.votes={};R.phase='ans';for(const x of R.players)x.lock='';go('talk','back');return refresh()}
 if((V=='pass'||V=='vote')&&vorbei())return;if(V=='vote'){U.sel=[];R.cur=0;stimmen('back')}refresh()}
function mitRein(name){if(S.players.some((p,i)=>pname(p,i).toLowerCase()==str(name,18).toLowerCase()))return toast(`„${str(name,18)}“ spielt schon mit.`);
 if(nP()>=20)return toast('Mehr als 20 passen nicht um ein Handy.');
 const h=S.players.map(p=>p.hat);let i=0;while(h.includes(i)&&i<23)i++;const p={id:uid(),name:str(name,18),hat:i};S.players.push(p);save();
 if(V=='pass'&&R.phase!='vote')R.players.push({id:p.id,label:pname(p,nP()-1),hat:i,imp:false,read:false,done:false,ans:'',lock:'',mix:Math.random()});else toast(`${p.name} ist ab der nächsten Runde dabei`);refresh()}
/* ----- Gast ----- */
function beitreten(code,neu=true){trenne();if(neu){let alt;try{alt=JSON.parse(localStorage.getItem(NKEY))}catch(e){}N.role='g';N.me=alt&&/^\w+$/.test(alt.me)?alt.me:uid();N.code=code;N.st='verb';N.since=Date.now();N.raw='';N.stage='';N.sent.clear()}
 N.try=Date.now();const p=N.peer=new Peer(PRE+'g-'+uid()+uid(),{config:ICE,debug:0});
 const nein=t=>{if(N.peer!==p)return;if(N.st=='verb'){netAus();toast(t)}else trenne()};
 p.on('open',()=>{if(N.peer!==p)return;const c=N.conn=p.connect(PRE+N.code,{metadata:{d:N.me,typ:typ(),name:S.geraet},serialization:'json',reliable:true});
  c.on('data',m=>{if(N.conn===c&&m)vonHost(m)});c.on('close',()=>{if(N.conn===c)trenne()})});
 p.on('error',e=>nein(e.type=='peer-unavailable'?'Unter diesem Code läuft gerade keine Runde.':'Keine Verbindung. Seid ihr online?'));netUi()}
function vonHost(m){
 if(m.t=='ende'||m.t=='raus'){netAus();R=null;closeAll();awake(false);go('home','back');return toast(m.t=='raus'?'Der Host hat dieses Handy entfernt':'Der Host hat den WLAN-Modus beendet')}
 if(m.t!='s')return;
 if(m.nv!==NV){netAus();R=null;closeAll();if(V!='home')go('home','back');return toast('Bitte aktualisiert die App auf beiden Handys.')}
 N.last=Date.now();if(N.st!='da'){N.st='da';N.since=0;awake(true);try{localStorage.setItem(NKEY,JSON.stringify({code:N.code,me:N.me,at:Date.now()}))}catch(e){}netUi()}
 const{now,...rest}=m,raw=JSON.stringify(rest);
 if(m.r)for(const[id,x]of N.sent){const p=m.r.players.find(y=>y.id==id);if(x.rid!==m.r.rid||x.ph!==m.r.phase||!p||x.sel&&x.sel.some(y=>!m.r.players.some(z=>z.id==y)))N.sent.delete(id);else if(!(x.ph=='vote'?m.r.votes[id]:x.ph=='read'?p.read:p.done)&&Date.now()-x.at>1500){x.at=Date.now();raus_(N.conn,x)}}
 if(raw==N.raw)return;N.raw=raw;
 const alt=R,st0=N.stage,r=m.r,d=Date.now()-now,gleich=alt&&r&&alt.rid==r.rid&&alt.phase==r.phase&&st0==m.st;
 if(G!=m.g){G=m.g;document.body.dataset.game=G}
 N.stage=m.st;N.pl=m.pl;N.pi=m.pi||[];N.wer=m.wer||{};N.dn=m.dn||{};N.sc=m.sc;R=r;
 if(r){if(r.end)r.end+=d;if(r.tend)r.tend+=d;
  /* Eigene Antwort ist unterwegs: nicht noch einmal als frei zeigen */
  for(const[id,x]of N.sent){const p=r.players.find(y=>y.id==id);if(x.t=='ans')p[x.ph=='read'?'read':'done']=true;else r.votes[id]=x.sel}
  if(gleich){const me=alt.players[alt.cur];r.cur=me?r.players.findIndex(p=>p.id==me.id):0;r.aend=alt.aend;r.open=alt.open;r.bew=alt.bew}}
 if(m.st=='lobby'){N.want='';if(V=='lobby')return refresh();closeAll();return go('lobby','up')}
 if(m.st.startsWith('l:')){
  if(!gleich){const neu=alt&&st0==m.st&&alt.rid!=r.rid;closeAll(true);N.want='';U.ans='';U.pick=null;U.sel=[];if(r.phase=='vote'){r.cur=0;stimmen()}else go('pass',st0.startsWith('l:')&&!neu?'burst':'up');if(neu)toast(neuT());return}
  if(V=='pass'){const p=N.want&&r.players.find(x=>x.id==N.want);
   if(p&&p.lock==N.me&&!fertig(p)){N.want='';r.cur=r.players.indexOf(p);return r.phase=='vote'?waehlt(r.cur,'up'):go('hold','up')}
   if(p&&(p.lock&&r.phase!='vote'||fertig(p))){N.want='';toast(r.phase=='vote'?woandersT(p):`${p.label} ist schon vergeben`)}return nachholen()||refresh()}
  const p=r.players[r.cur];const wahl=r.phase=='vote'&&V=='vote';
  if(!p||fertig(p)||p.lock!=N.me&&(p.lock||!wahl)){closeAll(true);r.cur=0;if(r.phase=='vote'){stimmen('back');if(p&&wahl)toast(woandersT(p))}else go('pass','back')}
  else if(wahl){U.sel=U.sel.filter(x=>r.players.some(y=>y.id==x));refresh()}return}
 if(!gleich||V!=m.st){closeAll(true);U.ans='';go(m.st,'burst');if(m.st=='reveal')setTimeout(confetti,D(420));return}
 refresh();if(V=='talk'&&G=='w'&&alt.t!=r.t)A.hop()}
/* Lebenszeichen und neue Versuche, auch nach gesperrtem Bildschirm */
setInterval(()=>{const t=Date.now();
 if(N.role=='h'){const p=N.peer;
  if(p.destroyed){if(t-N.try>4e3)hoste(N.code)}else if(p.disconnected&&t-N.try>4e3){N.try=t;try{p.reconnect()}catch(e){}}
  for(const[id,d]of N.devs){if(d.c&&t-d.last>12e3){const c=d.c;d.c=null;d.last=t;try{c.close()}catch(e){}netUi()}else if(!d.c&&t-d.last>2e4){N.devs.delete(id);frei(id)}}
  nachholen();push()}
 else if(gast()){raus_(N.conn,{t:'p'});
  if(N.st=='verb'){if(t-N.try>15e3){netAus();toast('Keine Verbindung. Seid ihr im selben WLAN?')}}
  else if(!N.conn&&t-N.try>2500||t-N.last>9e3&&t-N.try>9e3){if(N.st!='weg'){N.st='weg';N.since=t;netUi()}
   if(t-N.since>18e4){verlasse();toast('Der Host ist nicht mehr erreichbar')}else beitreten(N.code,false)}}},2500);
function verlasse(){raus_(N.conn,{t:'tschau'});const p=N.peer;N.peer=N.conn=null;setTimeout(()=>{try{p&&p.destroy()}catch(e){}},300);netAus();R=null;awake(false);go('home','back')}
/* Link aus dem QR-Code öffnen oder nach einem Neustart wieder einsteigen */
function netzStart(){const c=(location.hash.match(/^#r=(\d{6})$/)||[])[1];if(c){try{history.replaceState(history.state,'',location.pathname+location.search)}catch(e){}closeAll();U.jc=c;go('join');return beitreten(c)}
 let o;try{o=JSON.parse(localStorage.getItem(NKEY))}catch(e){}
 if(o&&CODE.test(o.code)&&Date.now()-o.at<108e5&&!sheets.length)ask('Wieder beitreten?','Du warst gerade bei einer Runde auf mehreren Handys dabei.','Beitreten',()=>{U.jc=o.code;go('join');beitreten(o.code)},true,'Nein')}
/* ----- Ansichten ----- */
VIEW.lobby=()=>`<div class="screen two"><div class="main" style="padding-top:0"><div class="top"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button></div><h1 class="pt">Du bist dabei</h1><p class="vp">Der Host startet gleich die nächste Runde ${GAME[G]}.</p>
<div class="lab"><span>Gerätename</span></div>${geraetF()}
<div class="lab"><span>${N.pi.length?'Wer spielt an diesem Handy?':N.pl.length+' Spieler'}</span></div><div class="chips wer">${N.pl.map((n,i)=>{const id=N.pi[i],w=N.dn[N.wer[id]]&&N.wer[id],ich=w==N.me;return id?`<button class="chip tap${ich?' on':w?' weg':''}" data-key="n${id}" data-act="ich" data-arg="${id}" aria-pressed="${ich}" ${w&&!ich?'disabled':''}>${ic(ich?'check':'plus')}${esc(n)}</button>`:`<span class="chip" data-key="n${i}">${esc(n)}</span>`}).join('')}</div>${N.pi.length?'<p class="note" style="margin-top:14px">Sie kommen beim Voting an diesem Handy dran. Der Host kann das ändern. Ihr könnt es auch weglassen, dann zählt, wo jemand antwortet.</p>':''}</div></div>`;
const netRow=()=>`<button class="ln tap netr${netz()?' on':''}" data-key="net" data-act="netz">${ic('wifi')}<b>WLAN-Modus</b><span>${!netz()?'Aus':N.st=='da'?nDevs()?handyT():codeT(N.code):N.st=='verb'?'Verbinde …':'Offline'}</span>${ic('next')}</button>`;
const netB=()=>N.role=='h'?`<button class="bare tap" data-act="sheet" data-arg="net" aria-label="Mitspieler und Code">${ic('users')}<u>${nHandys()}</u></button>`:'';
const warteT=t=>`<p class="empty" style="padding:4px 0 12px">${t}</p>`;
/* Code: ein unsichtbares Eingabefeld liegt über den sechs Kästchen */
const CODE=/^\d{6}$/,codeT=c=>c.slice(0,3)+' '+c.slice(3);
VIEW.join=()=>{const c=U.jc||'',v=N.st=='verb';return`<div class="screen two"><div class="head"><button class="round tap" data-act="back" aria-label="Zurück">${ic('back')}</button><h1>Beitreten</h1></div>
<div class="main"><p class="cl">Code</p><div class="cbx">${[0,1,2,3,4,5].map(i=>`<i class="${i==c.length?'cur':''}${c[i]?' da':''}">${c[i]||''}</i>`).join('')}<input id="ncode" value="${esc(c)}" maxlength="6" inputmode="numeric" pattern="[0-9]*" autocomplete="off" enterkeyhint="go" aria-label="Code mit 6 Ziffern"></div>
<p class="cl">Gerätename</p>${geraetF()}
<p class="note">Der Code steht beim Host unter „WLAN-Modus“. Ein Handy kann für mehrere Leute antworten.</p></div>
<div class="foot"><button class="btn tap" data-keep data-act="join" ${c.length<6||v?'disabled':''}>${v?'Verbinde …':'Beitreten'}</button></div></div>`};
/* Spieler eines Handys als Knöpfe. Antippen verschiebt sie auf ein anderes. */
const leuteL=f=>S.players.map((p,i)=>f(N.wer[p.id])?`<button class="chip tap" data-key="z${p.id}" data-act="wem" data-arg="${p.id}">${esc(pname(p,i))}${ic('swap')}</button>`:'').join('');
const leute=id=>{const l=leuteL(w=>w==id);return l?`<div class="chips">${l}</div>`:''};
const ohne=()=>{const n=namenT(),l=leuteL(w=>!n[w]);return l?`<div class="hy" data-key="ohne"><div class="hyk"><div><b>Noch keinem Handy zugeordnet</b><small>Tippe auf einen Namen. Sonst zählt, wo jemand antwortet.</small></div></div><div class="chips">${l}</div></div>`:''};
SH.wohin=()=>{const i=S.players.findIndex(p=>p.id==U.wem);return i<0?top_('Handy'):top_('Wo spielt '+esc(pname(S.players[i],i))+'?','Abbrechen')+`<div class="body"><p class="note" style="margin-bottom:12px">Beim Voting kommt der Name dort dran.</p><div class="grp">${handys().filter(h=>h.da).map(h=>`<button class="ln tap" data-act="wohin" data-arg="${h.id}"><b>${esc(h.t)}</b>${N.wer[U.wem]==h.id?`<span style="color:var(--a)">${ic('check')}</span>`:''}</button>`).join('')}</div></div>`};
SH.net=()=>{const lauf=R&&inGame();return top_('WLAN-Modus')+`<div class="body">${N.st=='da'?`<div class="qrb" data-key="qr"><div class="qr">${qrSvg(SITE+'#r='+N.code)}</div><div><small>Code</small><b>${codeT(N.code)}</b></div></div>
<div class="lab"><span>Wer ist dabei?</span><span>${handyT()}</span></div>${handys().map(h=>`<div class="hy${h.da?'':' weg'}" data-key="h${h.id}"><div class="hyk">${ic(h.da?'check':'wifi')}<div><b>${esc(h.t)}</b><small>${h.id=='h'?'Dieses Handy, Host':h.da?'Verbunden':'Verbindung weg'}</small></div>${h.id=='h'?'':`<button class="ib tap" data-act="geraetWeg" data-arg="${h.id}" aria-label="${esc(h.t)} entfernen">${ic('x')}</button>`}</div>${leute(h.id)}</div>`).join('')}${ohne()}<p class="note">Die anderen tippen auf der Startseite auf „Beitreten“ und geben den Code ein. Oder sie scannen den QR-Code. Nicht jeder braucht ein eigenes Handy.</p>`:`<p class="note">${N.st=='verb'?'Verbinde …':'Keine Verbindung. Zum Verbinden braucht ihr kurz Internet. Ich versuche es weiter.'}</p>`}
${lauf?`<div class="lab"><span>${nR()} Spieler</span></div>${R.players.map(p=>`<div class="item" data-key="m${p.id}"><b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${esc(p.label)}</b><button class="ib tap" data-act="mitRaus" data-arg="${p.id}" aria-label="${esc(p.label)} entfernen">${ic('x')}</button></div>`).join('')}<div class="add"><input id="nadd" placeholder="Spieler hinzufügen" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"><button class="sq tap" data-keep data-act="mitRein" aria-label="Hinzufügen">${ic('plus')}</button></div>`:''}
<button class="txt tap" style="display:block;margin:12px auto 0;color:var(--red)" data-act="netEnde">WLAN-Modus beenden</button></div>`};
Object.assign(A,{
 wem(a){U.wem=a;open('wohin')},wohin(a){zuordnen(U.wem,a);close();refresh()},
 geraetWeg(a){const h=handys().find(x=>x.id==a);if(h)ask('Handy entfernen?',`${esc(h.t)} fliegt aus der Runde. Wer dort spielt, kommt auf dein Handy.`,'Entfernen',()=>{geraetWeg(a);refresh()})},
 netz(){if(!netz())hoste();refresh();open('net')},
 netEnde(){const f=()=>{for(const d of N.devs.values())raus_(d.c,{t:'ende'});const p=N.peer;N.peer=null;setTimeout(()=>{try{p&&p.destroy()}catch(e){}},400);if(R)for(const x of R.players)x.lock='';netAus();closeAll();refresh();toast('WLAN-Modus beendet')};nDevs()?ask('WLAN-Modus beenden?','Die anderen Handys fliegen aus der Runde.','Beenden',f):f()},
 join(){const c=U.jc||'';if(!CODE.test(c)){shake($('.cbx'));return toast('Der Code hat 6 Ziffern.')}$('#ncode').blur();if(!gast())beitreten(c)},
 ich(a){const an=N.wer[a]!=N.me;if(an)N.wer[a]=N.me;else delete N.wer[a];buzz(8);melde('wer',{id:a,an});refresh()},gastBew(){bewerten(refresh)},mitRaus,mitRein(){const i=$('#nadd'),v=i.value.trim();if(!v)return shake(i);i.value='';mitRein(v)},
 freigeben(a){const p=R.players[+a];ask('Namen freigeben?',`Jemand hat gerade auf ${esc(p.label)} getippt. Gib den Namen nur frei, wenn das ein Versehen war.`,'Freigeben',()=>{if(R&&p.lock){p.lock='';geaendert()}},true)}});
/* QR-Code, Version 3-L (bis 53 Zeichen), Maske 0 */
function qrSvg(t){const n=29,b=[...new TextEncoder().encode(t)],bits=[],put=(v,l)=>{for(let i=l-1;i>=0;i--)bits.push(v>>i&1)};
 put(4,4);put(b.length,8);b.forEach(x=>put(x,8));put(0,Math.min(4,440-bits.length));while(bits.length%8)bits.push(0);
 const w=[];for(let i=0;i<bits.length;i+=8)w.push(parseInt(bits.slice(i,i+8).join(''),2));for(let i=0;w.length<55;i++)w.push(i%2?17:236);
 const E=[],L=[];let x=1;for(let i=0;i<255;i++){E[i]=x;L[x]=i;x<<=1;if(x>255)x^=285}const mul=(a,c)=>a&&c?E[(L[a]+L[c])%255]:0;
 let g=[1];for(let i=0;i<15;i++){const h=[...g,0];g.forEach((c,j)=>h[j+1]^=mul(c,E[i]));g=h}
 const r=[...w,...Array(15).fill(0)];for(let i=0;i<55;i++){const f=r[i];g.forEach((c,j)=>r[i+j]^=mul(c,f))}
 const all=[...w,...r.slice(55)].flatMap(v=>[7,6,5,4,3,2,1,0].map(i=>v>>i&1)),m=Array.from({length:n},()=>Array(n).fill(null)),set=(y,x,v)=>{if(y>=0&&x>=0&&y<n&&x<n)m[y][x]=v?1:0};
 for(const[Y,X]of[[0,0],[0,n-7],[n-7,0]])for(let y=-1;y<8;y++)for(let x=-1;x<8;x++){const d=Math.max(Math.abs(y-3),Math.abs(x-3));set(Y+y,X+x,d<4&&d!=2)}
 for(let y=-2;y<3;y++)for(let x=-2;x<3;x++)set(22+y,22+x,Math.max(Math.abs(y),Math.abs(x))!=1);
 for(let i=8;i<n-8;i++){set(6,i,i%2==0);set(i,6,i%2==0)}
 const F='111011111000100',ein=[0,1,2,3,4,5,7,8];for(let i=0;i<15;i++){const v=+F[i];if(i<8)set(8,ein[i],v);else set(i==8?7:14-i,8,v);if(i<7)set(n-1-i,8,v);else set(8,n-15+i,v)}set(n-8,8,1);
 let k=0,up=true;for(let c=n-1;c>0;c-=2){if(c==6)c--;for(let i=0;i<n;i++){const y=up?n-1-i:i;for(const x of[c,c-1])if(m[y][x]===null){const v=all[k++]||0;m[y][x]=v^((y+x)%2==0?1:0)}}up=!up}
 let d='';m.forEach((z,y)=>z.forEach((v,x)=>{if(v)d+=`M${x} ${y}h1v1h-1z`}));return`<svg viewBox="-3 -3 35 35" role="img" aria-label="QR-Code zum Beitreten"><path d="${d}"/></svg>`}
