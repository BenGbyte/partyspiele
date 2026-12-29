'use strict';
/* EMB: läuft in einem fremden Rahmen (Vorschau im Chat). Dort sind Teilen, Verlauf und direkter Download gesperrt. */
const EMB=(()=>{try{return self!==top}catch(e){return true}})();
/* ===== Daten ===== */
const I=%%ICONS%%,RAWQ=%%FRAGEN%%,RAWW=%%WOERTER%%;
const parse=(t,g)=>{const o=[];let d;for(const z of t.split('\n')){const l=z.trim();if(!l)continue;if(l[0]=='#'){const[a,b,c]=l.slice(1).split('|').map(x=>x.trim());d={id:g+':'+a,name:b,sec:c,items:[]};o.push(d)}else d.items.push(l.split('|').map(x=>x.trim()))}return o};
const DECKS={q:parse(RAWQ,'q'),w:parse(RAWW,'w')};
const SECS=[['klassiker','Klassiker'],['party','Party'],['liebe','Liebe'],['ab18','Ab 18'],['jung','Jung & Online'],['boomer','Boomer'],['popkultur','Popkultur'],['unterwegs','Unterwegs'],['kopfkino','Kopfkino'],['feste','Feste']];
const MAX=5,START={q:['q:alltag','q:kennenlernen','q:party'],w:['w:essen','w:alltag','w:orte']};
const GAME={q:'Fragenspiel',w:'Imposter'},KEY='partyspiele1';
/* ===== Speicher ===== */
const uid=()=>Math.random().toString(36).slice(2,9);
const cfg=know=>({mode:'fest',n:1,w:{},show:false,know,each:false,skip:false,cat:false,hint:false,nofirst:false,read:false,anon:false,anon2:false,guess:true,decks:[...START[know?'w':'q']]});
const fresh=()=>({v:2,players:[0,1,2].map(i=>({id:uid(),name:'',hat:i})),recent:[],groups:[],q:cfg(false),w:cfg(true),timer:0,answer:0,turn:0,rounds:2,vote:true,calm:false,upd:true,scores:{},theme:'dark',vib:true,seen:{},ban:{},own:[],bew:true,rate:[],geraet:''});
/* Auswahl für die Zeiten. Ältere Werte rutschen beim Laden auf den nächstliegenden, bei Gleichstand auf den längeren. */
const ZEIT={answer:[0,20,40,60,90],turn:[0,20,40,60,90],timer:[0,2,3,5,10,15]};
const nah=(l,x)=>x>0?l.slice(1).reduce((a,b)=>Math.abs(b-x)<=Math.abs(a-x)?b:a):0;
const str=(x,n)=>typeof x=='string'?x.trim().slice(0,n):'';
function cleanDeck(d){if(!d||(d.type!='q'&&d.type!='w')||!Array.isArray(d.items))return null;
 return{id:/^own:\w+$/.test(d.id)?d.id:'own:'+uid(),type:d.type,name:str(d.name,30)||'Eigenes Deck',items:d.items.filter(Array.isArray).map(i=>{const a=i.slice(0,3).map(x=>str(x,200));return d.type=='w'?[a[0],(a.length>2?a[2]:a[1])||'']:[a[0],a[1]]}).filter(i=>i[0]&&(i[1]||d.type=='w')).slice(0,500)}}
function load(o){const s=fresh();if(!o||typeof o!='object')return s;
 for(const k of['timer','answer','turn','rounds','vote','theme','vib','calm','upd','bew'])if(typeof o[k]==typeof s[k])s[k]=o[k];
 for(const k in ZEIT)s[k]=nah(ZEIT[k],s[k]);
 if(!['dark','light','auto'].includes(s.theme))s.theme='dark';
 for(const g of['q','w'])if(o[g]&&typeof o[g]=='object'){for(const k in s[g])if(typeof o[g][k]==typeof s[g][k]&&o[g][k]!==null)s[g][k]=o[g][k];s[g].decks=Array.isArray(s[g].decks)?s[g].decks.filter(x=>typeof x=='string'):[];s[g].n=Math.max(1,Math.round(s[g].n)||1);if(!['fest','zufall','chaos','eigen'].includes(s[g].mode))s[g].mode='fest'}
 if(Array.isArray(o.players)){const p=o.players.filter(x=>x&&typeof x=='object').slice(0,20).map((x,i)=>({id:/^\w+$/.test(x.id)?x.id:uid(),name:str(x.name,18),hat:Math.abs(x.hat|0)%HATS.length}));if(p.length>=3)s.players=p}
 if(Array.isArray(o.recent))s.recent=o.recent.map(x=>str(x,18)).filter(Boolean).slice(0,14);
 if(Array.isArray(o.groups))s.groups=o.groups.filter(x=>x&&Array.isArray(x.players)).map(x=>({id:uid(),players:x.players.map(y=>str(y,18)).slice(0,20)})).filter(x=>x.players.length>2);
 s.geraet=str(o.geraet,20);
 if(Array.isArray(o.own))s.own=o.own.map(cleanDeck).filter(Boolean);
 if(Array.isArray(o.rate))s.rate=o.rate.filter(x=>x&&typeof x=='object'&&str(x.q,410)&&x.s>=1&&x.s<=5).map(x=>({q:str(x.q,410),k:str(x.k,30),s:Math.round(x.s),w:str(x.w,200),f:x.f==1||x.f==2?x.f:0})).slice(-500);
 if(o.v!==2){s.w.hint=false;s.w.know=true}
 if(o.scores&&typeof o.scores=='object')for(const k in o.scores)if(Number.isFinite(o.scores[k]))s.scores[k]=o.scores[k];
 for(const g of['q','w']){const all=[...s.own.filter(d=>d.type==g),...DECKS[g]].map(d=>d.id),d=[...new Set(s[g].decks)].filter(x=>all.includes(x)).slice(0,MAX);s[g].decks=d.length?d:[...START[g]]}
 if(o.ban&&typeof o.ban=='object')for(const k in o.ban)if(typeof o.ban[k]=='string')s.ban[k]=o.ban[k].slice(0,410);
 if(o.seen&&typeof o.seen=='object')for(const k in o.seen)s.seen[k]=1;
 return s}
const ST=['#7ed1bf','#b99cf2','#ef8a7a','#f2e4c9','#7eb2ea','#e9bd62'];
const HATS=[
 (a,b)=>`<path fill="${a}" d="M9 27C8 12 17 6 25 6s15 7 14 21z"/><path fill="${b}" d="M22 6c-5 5-6 13-5 21h3c-1-9 1-16 5-21zM36 22c7 0 11 2 11 5s-5 4-12 3L8 28c-1-3 1-5 4-5z"/>`,
 (a,b)=>`<path fill="${a}" d="M12 5h24l-2 25H14z"/><path fill="${b}" d="M13 21h22l-1 6H14z"/><rect fill="${a}" x="3" y="28" width="42" height="6" rx="3"/>`,
 (a,b)=>`<path fill="${a}" d="M6 32 3 11l12 9 9-15 9 15 12-9-3 21z"/><rect fill="${b}" x="6" y="29" width="36" height="6" rx="2"/><circle fill="${b}" cx="24" cy="21" r="3"/>`,
 (a,b)=>`<path fill="${a}" d="M13 27c0-12 3-20 7-20 2 0 3 2 4 2s2-2 4-2c4 0 7 8 7 20z"/><path fill="${b}" d="M13 22h22v5H13z"/><path fill="${a}" d="M2 22c5 5 13 6 22 6s17-1 22-6c0 7-8 13-22 13S2 29 2 22z"/>`,
 (a,b)=>`<path fill="${a}" d="M24 4 38 34H10z"/><path fill="${b}" d="m19 15 13 6 2 5-17-7zM14 25l18 9h-9l-11-5z"/><circle fill="${b}" cx="24" cy="4" r="4"/>`,
 (a,b)=>`<path fill="${a}" d="M9 28C9 14 15 8 24 8s15 6 15 20z"/><path fill="${b}" d="M9 23h30v5H9z"/><path fill="${a}" d="M2 27c8 3 36 3 44 0 1 5-7 7-22 7S1 32 2 27z"/>`,
 (a,b)=>`<path fill="${a}" d="M12 33V22C5 21 5 11 13 11c2-7 20-7 22 0 8 0 8 10 1 11v11z"/><path fill="${b}" d="M12 27h24v7H12z"/>`,
 (a,b)=>`<path fill="${a}" d="M5 26C2 13 17 7 28 9c12 2 18 10 14 15-3 4-10 3-15 5z"/><path fill="${b}" d="M8 25c6-3 14-3 21 0l-1 6c-6-2-12-2-18 0z"/><path stroke="${a}" stroke-width="3" stroke-linecap="round" d="m26 9 2-5"/>`];
const hat=h=>`<svg class="hat" viewBox="0 0 48 38" aria-hidden="true"><g transform="rotate(-7 24 20)">${HATS[h%HATS.length](ST[h%ST.length],ST[(h+3)%ST.length])}</g></svg>`;
let S,mem=null;try{S=load(JSON.parse(localStorage.getItem(KEY)))}catch(e){S=load(null)}
/* Laufende Runde getrennt merken, falls das Handy die App zwischendurch schließt */
const RKEY=KEY+'r',keep=()=>{push();if(!gast())try{if(R&&inGame())localStorage.setItem(RKEY,JSON.stringify({g:G,v:V,at:Date.now(),r:R,n:N.code}));else if(V!='home')localStorage.removeItem(RKEY)}catch(e){}};
function resume(){let o;try{o=JSON.parse(localStorage.getItem(RKEY));localStorage.removeItem(RKEY)}catch(e){}
 if(!o||!GAME[o.g]||!o.r||!Array.isArray(o.r.players)||Date.now()-o.at>108e5)return;
 ask('Runde fortsetzen?',`Beim letzten Mal lief noch eine Runde ${GAME[o.g]}.`,'Fortsetzen',()=>{G=o.g;document.body.dataset.game=G;R=o.r;if(R.end)R.end+=Date.now()-o.at;R.aend=R.tend=0;R.go=!R.tsec;R.players.forEach(p=>p.lock='');U.sel=[];U.ans='';U.pick=null;awake(true);if(o.n){hoste(o.n);R.players.forEach(p=>{if(p.dev)N.wer[p.id]=p.dev})}if(o.v=='vote'||o.v=='voted')R.phase='vote';else if(!R.phase)R.phase='ans';if(R.phase=='vote'&&o.v!='voted')stimmen();else go(['talk','voted','guess'].includes(o.v)?o.v:'pass','up')},true,'Nein')}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
/* ===== Helfer ===== */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const rnd=n=>Math.floor(Math.random()*n),shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=matchMedia('(prefers-reduced-motion:reduce)'),still=()=>calm.matches||S.calm,D=t=>still()?1:t;
const buzz=p=>{if(S.vib&&navigator.vibrate)try{navigator.vibrate(p)}catch(e){}};
const pname=(p,i)=>p.name.trim()||'Spieler '+(i+1);
/* Gleicher Name bei zwei Spielern? Dann wüsste beim Antippen niemand, wer gemeint ist */
const doppelt=()=>{const l=S.players.map(pname);return l.find((n,i)=>l.findIndex(x=>x.toLowerCase()==n.toLowerCase())<i)};
const hash=s=>{let h=5381;for(const c of s)h=(h*33^c.codePointAt(0))>>>0;return h.toString(36)};
const size=(t,big,mid,small)=>t.length<=58?big:t.length<=95?mid:small;
const hyph=s=>esc(s);
let G='q',V='',R=null,U={info:false,editChips:false,editBars:false,own:null,edit:-1,tab:{q:'klassiker',w:'klassiker'},how:'q'};
const C=()=>S[G],nP=()=>S.players.length;
const allDecks=g=>[...S.own.filter(d=>d.type==g),...DECKS[g]];
const chosen=()=>{const a=allDecks(G);return a.filter(d=>C().decks.includes(d.id)&&d.items.length)};
/* Fragt die Frage nach jemandem aus der Runde („Wer von euch“, „Mit wem hier“, „Welcher Mitspieler“)? Dann wählt man einen Namen,
   aber nur, wenn beide Seiten so fragen. Sonst verriete das Eingabefeld den Imposter. Dieselbe Regel steht in texte.py. */
const WER=/^(?:(?:an|auf|bei|für|gegen|hinter|mit|nach|neben|über|um|von|vor|zu)\s+)?(?:(?:wer|wen|wem|wessen)(?!\s+oder\s+was)\s.*?(?:\bhier\b|\b(?:von|unter)\s+(?:euch|uns)\b|\b(?:dieser|der|eurer|unserer)\s+(?:gruppe|runde)\b|\bam\s+tisch\b|\bim\s+raum\b)|welche[rmns]?\s+(?:von\s+(?:euch|uns)|mitspieler(?:in|n)?\s|(?:gegner|person)\s+(?:hier|von\s+euch|in\s+dieser)))/i;
const isWho=t=>WER.test(t.trim());
/* Passt nicht zu anonymen Antworten: Namenswahl aus der Runde und Fragen, deren Antwort den Schreiber verrät (eigener Name, Spitzname, Beruf, Alter, Sitznachbar) */
const VERRAT=/\bperson\s+(?:links|rechts|neben|gegenüber)\b|\bspitznamen?\s+(?:hat|hast|hatte|hattest)\s+(?:du|man\s+dir)\b|\bzu\s+deinem\s+(?:beruf|job)\b|^wie\s+(?:heißt|hieß|heißen|hießen)\s+(?:du|dein)|^wie\s+(?:alt|groß|schwer)\s+bist\s+du\s*\?|^(?:was|wo|welche[rsn]?)\s+(?:ist|sind)\s+dein\S*\s+(?:beruf|job|sternzeichen|\S*name|wohnort|heimat\S*|geburts\S*|schuhgröße|haarfarbe|augenfarbe)\b|^(?:wo|in\s+welche\S+\s+\S+)\s+(?:wohnst|arbeitest)\s+du\s*\?|\bhast\s+du\s+(?:heute|gerade)\s+an\b/i;
const verrat=t=>isWho(t)||VERRAT.test(t.trim());
/* Mindestens die Hälfte ist nie Imposter. Sonst wäre die Frage der Imposter die häufigere, und beim Voting käme kein klares Ergebnis heraus */
const maxI=()=>Math.max(1,Math.floor(nP()/2)),count=()=>Math.min(C().n,maxI());
const weights=()=>{const n=nP();return Array.from({length:n+1},(_,i)=>{const w=C().w[i];return Number.isFinite(w)?Math.min(1,Math.max(0,w)):i<=maxI()?1:0})};
const pct=()=>{const w=weights(),s=w.reduce((a,b)=>a+b,0);return w.map(x=>s?x/s:1/w.length)};
const knows=()=>G=='w'||C().know&&C().mode!='chaos';
const mates=()=>knows()&&C().each&&C().mode!='chaos';
const best=()=>nP()<7?1:nP()<11?2:3;
const active=()=>{const c=C(),m=c.mode,q=G=='q';return[q&&knows(),mates(),c.show&&(m=='zufall'||m=='eigen'),q&&(c.skip||c.anon),!q&&c.cat,!q&&c.hint,!q&&c.nofirst&&m!='chaos',!q&&c.guess,q&&c.read,q&&c.anon,q&&c.anon&&c.anon2,q&&S.answer>0,q&&S.timer>0,!q&&S.turn>0,S.vote].filter(Boolean).length};
/* ===== Abgleich statt Neuaufbau: so laufen alle Übergänge weich ===== */
function morph(a,b){
 if(a.nodeType==3){if(a.data!==b.data)a.data=b.data;return}
 if(a.nodeType!=1)return;
 for(const t of[...a.attributes])if(!b.hasAttribute(t.name)&&!(t.name=='style'&&a.dataset.live))a.removeAttribute(t.name);
 for(const t of b.attributes)if(a.getAttribute(t.name)!==t.value)a.setAttribute(t.name,t.value);
 if(a.nodeName=='INPUT'){if(a!==document.activeElement){const v=b.getAttribute('value')||'';if(a.value!==v)a.value=v}return}
 const pool=[...a.childNodes],k=n=>n.nodeType==1?n.dataset.key:undefined;
 const out=[...b.childNodes].map(n=>{const j=pool.findIndex(p=>p&&p.nodeName==n.nodeName&&k(p)===k(n));if(j<0)return n;const m=pool[j];pool[j]=null;morph(m,n);return m});
 pool.forEach(p=>p&&p.remove());let ref=a.firstChild;
 for(const n of out)if(n===ref)ref=ref.nextSibling;else a.insertBefore(n,ref)}
function flip(root,html){
 const old=new Map($$('[data-key]',root).map(e=>[e.dataset.key,[e,e.getBoundingClientRect()]]));
 const t=document.createElement(root.tagName);t.innerHTML=html;const inner=root.cloneNode(false);inner.append(...t.childNodes);morph(root,inner);
 const now=$$('[data-key]',root),seen=new Set();
 for(const e of now){seen.add(e.dataset.key);const o=old.get(e.dataset.key);
  if(!o)e.animate([{opacity:0,scale:.8},{opacity:1,scale:1}],{duration:D(380),easing:'cubic-bezier(.34,1.5,.64,1)'});
  else{const r=e.getBoundingClientRect(),x=o[1].left-r.left,y=o[1].top-r.top;if(Math.abs(x)+Math.abs(y)>1)e.animate([{translate:`${x}px ${y}px`},{translate:'0 0'}],{duration:D(420),easing:'cubic-bezier(.2,.85,.25,1)'})}}
 for(const[k,[e,r]]of old)if(!seen.has(k)&&r.width){const g=e;g.removeAttribute('data-key');g.inert=true;Object.assign(g.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:0,pointerEvents:'none',zIndex:30});document.body.append(g);g.animate([{opacity:1,scale:1},{opacity:0,scale:.75}],{duration:D(220),easing:'ease-out',fill:'forwards'}).onfinish=()=>g.remove()}}
/* ===== Ansichten ===== */
const VIEW={};
const link=(act,txt,arg='')=>`<button class="link tap" data-act="${act}" data-arg="${arg}">${txt}</button>`;
const FAN={w:[['Döner','?','Döner'],['Sauna','?','Sauna'],['Vampir','?','Vampir'],['Karaoke','?','Karaoke']],q:[['Tequila','Wasser','Wodka'],['Bett','Küche','Sofa'],['Nie','Täglich','Selten'],['Sekt','Aspirin','Bier']]};let fi=0;
const fan=(g,k)=>`<div class="fan" data-fan="${g}"><i><b>${FAN[g][k][0]}</b></i><i><b>${FAN[g][k][2]}</b></i><i><em>?</em><b${g=='w'?' style="font-size:26px"':''}>${FAN[g][k][1]}</b></i></div>`;
VIEW.home=()=>`<div class="screen"><div class="homehead"><h1>Partyspiele</h1><button class="round tap" style="background:var(--tile2);color:var(--lilac)" data-act="go" data-arg="settings" aria-label="Einstellungen">${ic('gear')}</button></div>
<button class="joinc tap" data-act="go" data-arg="join"><div><b>Code von einem Freund?</b><small>Spielt auf mehreren Handys</small></div><i>Beitreten</i></button>
<div class="games"><button class="game tap" data-game="w" data-act="game" data-arg="w">${fan('w',fi)}<div><h2>Imposter</h2><p>Alle kennen das Wort. Außer einem.</p></div></button>
<button class="game tap" data-game="q" data-act="game" data-arg="q">${fan('q',fi)}<div><h2>Fragenspiel</h2><p>Einer von euch hat eine andere Frage bekommen.</p></div></button></div></div>`;
const row=(act,arg,t,v='',cls='')=>`<button class="ln tap ${cls}" data-act="${act}" data-arg="${arg}"><b>${t}</b>${v?`<span>${v}</span>`:''}${cls=='red2'?'':ic('next')}</button>`;
const rowT=(k,on,t,sub)=>`<button class="ln tap${on?' on':''}" data-act="tog" data-arg="${k}" role="switch" aria-checked="${!!on}"><div><b>${t}</b>${sub?`<small>${sub}</small>`:''}</div><i class="sw2"></i></button>`;
VIEW.settings=()=>{const T=[['dark','Dunkel'],['light','Hell'],['auto','System']],n=S.own.length;return`<div class="screen"><div class="head"><button class="round tap" data-act="back" aria-label="Zurück">${ic('back')}</button><h1>Einstellungen</h1></div><div class="main">
<div class="lab" style="margin-top:0"><span>Gerätename</span></div>${geraetF()}<p class="note sm" style="margin-top:0">So heißt dieses Handy bei den anderen im WLAN-Modus.</p><div class="lab"><span>Spiel</span></div><div class="grp">${row('how','','So wird gespielt')}${row('sheet','mine','Deine eigenen Fragen und Wörter',n?String(n):'')}${row('sheet','code','Deck von Freunden importieren')}${rowT('bew',S.bew,'Fragen bewerten','Wird ohne Namen hochgeladen, damit die Fragen besser werden')}${S.rate.length?row('sheet','rates','Noch nicht hochgeladen',String(S.rate.length)):''}</div>
<div class="lab"><span>Aussehen</span></div><div class="grp"><div class="ln col"><b>Design</b><div class="seg in"><i style="width:calc((100% - 8px)/3);transform:translateX(${T.findIndex(x=>x[0]==S.theme)*100}%)"></i>${T.map(([k,t])=>`<button class="tap${S.theme==k?' on':''}" data-act="theme" data-arg="${k}">${t}</button>`).join('')}</div></div>${rowT('calm',S.calm,'Bewegung reduzieren','Weniger Animationen in der ganzen App')}${navigator.vibrate?rowT('vib',S.vib,'Vibration','Beim Halten und Antippen'):''}</div>
<div class="lab"><span>Daten</span></div><div class="grp">${row('export','','Sicherung speichern')}${row('import','','Sicherung einspielen')}${row('unseen','','Gespielte Fragen zurücksetzen')}${Object.keys(S.ban).length?row('sheet','bans','Aussortiert',String(Object.keys(S.ban).length)):''}${row('sheet','stored','Was gespeichert wird')}${row('wipe','','Meine Daten löschen','','red2')}</div>${appRows()}</div></div>`};
const HOW={q:['Einer von euch hat eine andere Frage bekommen.','Die Crew bekommt eine Frage. Der Imposter eine andere.','Alle schreiben heimlich eine Antwort.','Erklärt eure Antworten und stimmt dann ab.'],w:['Alle kennen das Wort. Außer einem.','Alle sehen dasselbe Wort. Der Imposter nicht.','Nennt reihum ein Wort, das zum geheimen Wort passt.','Stimmt gemeinsam ab. Liegt ihr falsch, gewinnt der Imposter.','Zum Schluss darf der Imposter das Wort erraten.']};
VIEW.how=()=>{const g=U.how,t=HOW[g];return`<div class="screen" data-game="${g}"><div class="head"><button class="round tap" data-act="back" aria-label="Zurück">${ic('back')}</button><h1>${U.from2=='settings'?'So wird gespielt':GAME[g]}</h1></div>
${U.from2=='settings'?`<div class="seg big"><i style="width:calc(50% - 4px);transform:translateX(${g=='q'?100:0}%)"></i>${['w','q'].map(k=>`<button class="tap${g==k?' on':''}" data-act="howTab" data-arg="${k}">${GAME[k]}</button>`).join('')}</div>`:''}
<div class="main howm"><div class="howc">${fan(g,fi)}<p>${t[0]}</p></div><div class="hows">${t.slice(1).map((x,i)=>`<div class="hs"><b>${i+1}</b><span>${x}</span></div>`).join('')}</div></div></div>`};
VIEW.setup=()=>{const c=C(),names=S.players.map(p=>p.name.trim().toLowerCase()),rec=S.recent.filter(n=>!names.includes(n.toLowerCase()));
 const big={fest:count(),zufall:'Zufall',chaos:'Chaos',eigen:'Eigene'}[c.mode],nd=allDecks(G).filter(d=>c.decks.includes(d.id)).length;
 return`<div class="screen two"><div class="head"><button class="round tap" data-act="back" aria-label="Zurück">${ic('back')}</button><i class="dot"></i><h1>${GAME[G]}</h1><button class="round tap" data-act="how" aria-label="Anleitung">${ic('help')}</button></div>
<div class="main">${netRow()}<div class="lab" style="margin-top:10px"><span>${nP()} Spieler</span>${link('sheet',ic('users')+'Gruppen'+ic('next'),'groups')}</div>
<div class="g2 pls">${S.players.map((p,i)=>`<div class="pl" data-key="p${p.id}"><input data-name="${p.id}" value="${esc(p.name)}" placeholder="Spieler ${i+1}" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done" aria-label="Name Spieler ${i+1}"><button class="ht tap" data-act="hat" data-arg="${p.id}" aria-label="Hut wechseln">${hat(p.hat)}</button>${p.name||nP()>3?`<button class="del tap" data-keep data-act="del" data-arg="${p.id}" aria-label="Spieler entfernen">${ic('x')}</button>`:''}</div>`).join('')}</div>
<div class="add" data-key="add"><input id="add" placeholder="Spieler hinzufügen" maxlength="18" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="next"><button class="sq tap" data-keep data-act="add" aria-label="Hinzufügen">${ic('plus')}</button></div>
${rec.length?`<div data-key="rec"><div class="lab"><span>Zuletzt dabei</span>${link('chips',U.editChips?'Fertig':'Bearbeiten')}</div></div><div class="chips">${rec.map(n=>`<button class="chip tap${U.editChips?' rm':''}" data-key="c${esc(n)}" data-act="${U.editChips?'forget':'recall'}" data-arg="${esc(n)}">${ic(U.editChips?'x':'plus')}${esc(n)}</button>`).join('')}</div>`:''}</div>
<div class="foot"><div class="g3"><button class="st tap" data-act="sheet" data-arg="rules"><b class="${c.mode=='fest'?'':'w'}">${big}</b><span>Imposter${ic('next')}</span></button><button class="st tap" data-act="go" data-arg="decks"><b>${nd}</b><span class="nar">${G=='w'?(nd==1?'Kategorie':'Kategorien'):nd==1?'Deck':'Decks'}${ic('next')}</span></button><button class="st tap" data-act="sheet" data-arg="extra"><b>${active()}</b><span>Regeln aktiv${ic('next')}</span></button></div>
<button class="btn tap" data-act="start">Spiel starten</button></div></div>`};
const deckBtn=(d,on)=>`<button class="deck tap${on?' on':''}${d.sec=='ab18'?' hot':''}" lang="de" data-act="deck" data-long="peek" data-arg="${d.id}" aria-pressed="${on}"><span>${hyph(d.name)}</span><em>${esc([...d.name][0].toUpperCase())}</em><i class="ck">${ic('check')}</i></button>`;
const secsOf=()=>[['eigene','Eigene'],...SECS.filter(([k])=>DECKS[G].some(d=>d.sec==k))];
const slotFs=t=>Math.min(12.5,Math.max(8.5,((innerWidth>=560?innerWidth*.62:innerWidth)-110)/3/(Math.max(...t.split(/[ -]/).map(x=>x.length))*.59))).toFixed(1);
VIEW.decks=()=>{const sel=C().decks,all=allDecks(G),ch=sel.map(x=>all.find(d=>d.id==x)).filter(Boolean),n=ch.reduce((a,d)=>a+d.items.length,0),q=G=='q',tab=U.tab[G],own=S.own.filter(d=>d.type==G),l=DECKS[G].filter(d=>d.sec==tab);
 return`<div class="screen decks"><div class="head"><button class="round tap" data-act="back" aria-label="Zurück">${ic('back')}</button><div style="flex:1;min-width:0"><h1>${q?'Decks':'Kategorien'}</h1><p>${ch.length?`${n} ${q?'Fragenpaare':'Wörter'}`:'Wähle 1 bis 5 aus'}</p></div><button class="link tap" data-act="mix">${ic('mix')}Zufällig</button></div>
<div class="slots">${Array.from({length:MAX},(_,i)=>ch[i]?`<button class="slot on tap" lang="de" data-key="s${ch[i].id}" data-act="deck" data-arg="${ch[i].id}" aria-label="${esc(ch[i].name)} entfernen"><span style="font-size:${slotFs(ch[i].name)}px">${esc(ch[i].name)}</span>${ic('x')}</button>`:`<i class="slot" data-key="e${i}">${ic('plus')}</i>`).join('')}</div>
<div class="tabs" role="tablist">${secsOf().map(([k,t])=>{const c=(k=='eigene'?own:DECKS[G].filter(d=>d.sec==k)).filter(d=>sel.includes(d.id)).length;return`<button class="tab tap${k==tab?' on':''}" role="tab" aria-selected="${k==tab}" data-act="tab" data-arg="${k}">${k=='eigene'?ic('plus'):''}${t}${c?`<i>${c}</i>`:''}</button>`}).join('')}</div>
<div class="main"><div id="tabc"><div class="g2">${tab=='eigene'?own.map(d=>`<div class="own" data-key="${d.id}">${deckBtn(d,sel.includes(d.id))}<button class="pen tap" data-act="editDeck" data-arg="${d.id}" aria-label="Bearbeiten">${ic('pen')}</button></div>`).join('')+`<button class="newdeck tap" data-key="new" data-act="newDeck" data-arg="${G}">${ic('plus')}<span>${q?'Eigenes Deck':'Eigene Kategorie'}</span></button><button class="newdeck tap" data-key="imp" data-act="sheet" data-arg="code">${ic('down')}<span>Importieren</span></button>`:l.map(d=>deckBtn(d,sel.includes(d.id))).join('')}</div></div></div></div>`};
VIEW.own=()=>{const d=U.own,q=d.type=='q',e=d.items[U.edit]||[];
 return`<div class="screen two" data-game="${d.type}"><div class="head"><button class="round tap" data-act="back" aria-label="Zurück">${ic('back')}</button><h1>${q?'Dein Deck':'Deine Kategorie'}</h1><button class="round tap" style="color:var(--red)" data-act="askDelDeck" aria-label="Löschen">${ic('trash')}</button></div>
<div class="main"><input class="field" id="dname" value="${esc(d.name)}" placeholder="${q?'Name des Decks':'Name der Kategorie'}" maxlength="30" autocomplete="off">
<div class="rowb io"><button class="btn sm pl2 tap" data-act="sheet" data-arg="code">${ic('down')}Importieren</button><button class="btn sm pl2 tap" data-act="shareDeck">${ic('up')}Exportieren</button></div>
<div class="lab"><span>${d.items.length} ${q?(d.items.length==1?'Fragenpaar':'Fragenpaare'):(d.items.length==1?'Wort':'Wörter')}</span></div>
${d.items.map((x,i)=>`<div class="pair${U.edit==i?' on':''}" data-key="i${hash(x.join('|'))}"><button class="tap" data-act="editItem" data-arg="${i}"><b>${esc(x[0])}</b><span>${x[1]?ic(q?'mask':'bulb').replace('class="i"','class="i" style="display:inline;vertical-align:-3px;font-size:12px;margin-right:6px"'):''}${esc(x[1])}</span></button><button class="ib tap" data-act="delItem" data-arg="${i}" aria-label="Löschen">${ic('x')}</button></div>`).join('')||`<div class="empty" data-key="empty">${q?'Gute Paare haben ähnliche, aber nicht gleiche Antworten. So wie: „Was sagt man nie beim ersten Date?“ und „Was sagt man nie beim Vorstellungsgespräch?“':'Gute Hinweise helfen dem Imposter, ohne das Wort zu verraten. So wie „Schwitzen“ für „Sauna“.'}</div>`}</div>
<div class="foot" style="gap:0"><input class="field" id="f0" value="${esc(e[0]||'')}" placeholder="${q?'Frage für alle':'Geheimes Wort'}" maxlength="200" autocomplete="off" enterkeyhint="next"><input class="field" id="f1" value="${esc(e[1]||'')}" placeholder="${q?'Frage für den Imposter':'Hinweis (freiwillig)'}" maxlength="200" autocomplete="off" enterkeyhint="done"><button class="btn sm tap" data-keep data-act="saveItem">${U.edit<0?'Hinzufügen':'Änderung speichern'}</button></div></div>`};
const holdT='Zum Ansehen halten';
VIEW.hold=()=>{const p=R.players[R.cur],n=p.label,w=Math.min(innerWidth,600)-56,big=Math.max(...n.split(' ').map(x=>x.length)),f=Math.min(58,n.length<=11?w/(n.length*.56):Math.max(w/(big*.6),20));
 return`<div class="screen hold" data-hold="reveal" role="button" tabindex="0" aria-label="${esc(n)}: ${holdT}"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button><div class="mid"><h1 style="font-size:${Math.min(58,f).toFixed(1)}px">${esc(n)}</h1><p>${ic('finger')}<span id="ht">${holdT}</span></p></div></div>`};
const others=p=>R.players.filter(x=>x.imp&&x!==p).map(x=>x.label);
const HOOD=`<svg class="hood" viewBox="0 0 200 200" aria-hidden="true"><defs><linearGradient id="hg" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#1c070c"/><stop offset="1" stop-color="#1c070c" stop-opacity="0"/></linearGradient><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset=".6" stop-color="#f0465c"/><stop offset="1" stop-color="#f0465c" stop-opacity="0"/></linearGradient></defs><path fill="url(#hg)" stroke="url(#hs)" stroke-width="3" d="M4 196c2-34 16-46 40-52 12-3 12-10 6-20C32 92 50 34 100 34s68 58 50 90c-6 10-6 17 6 20 24 6 38 18 40 52"/><path fill="#060204" stroke="#f0465c" stroke-opacity=".55" stroke-width="1.6" d="M100 56c-28 0-42 20-42 44 0 26 26 44 42 56 16-12 42-30 42-56 0-24-14-44-42-44z"/></svg>`;
const wordSize=t=>Math.min(54,(Math.min(innerWidth,560)-44)/(Math.max(...t.split(/[ -]/).map(x=>x.length))*.6));
VIEW.card=()=>{const p=R.players[R.cur],imp=p.imp,kn=R.know&&imp,mt=kn&&R.each?others(p):[],solo=kn&&R.each&&R.mode!='fest'&&!mt.length;
 if(G=='w'){const h=[R.cat&&`<span>${ic('tag')}${esc(R.cat)}</span>`,R.hint&&`<span>${ic('bulb')}${esc(R.hint)}</span>`,mt.length?`<span>${ic('users')}Mit dir: ${esc(mt.join(', '))}</span>`:solo&&`<span>${ic('users')}Du bist der einzige Imposter</span>`].filter(Boolean);
  return imp?`<div class="screen wc im"><div class="np">${esc(p.label)}</div><div class="wm"><div class="fig">${HOOD}${hat(p.hat)}</div><h1>Imposter</h1><div class="hb${h.length?' has':''}">${h.join('')||'Diese Runde keine Hinweise'}</div></div><div class="foot"><button class="btn wh tap" data-act="answer">Verstanden!</button></div></div>`
  :`<div class="screen wc"><div class="np">${esc(p.label)}</div><div class="wm"><h1 lang="de" style="font-size:${wordSize(R.crew).toFixed(1)}px">${esc(R.crew)}</h1></div><div class="foot"><button class="btn wh tap" data-act="answer">Verstanden!</button><button class="txt tap" data-act="skip">Wort überspringen</button></div></div>`}
 const t=imp?R.imp:R.crew,head=`<div class="top"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button>${R.aend?`<div class="clock${zeitUm()?' low':''}">${ic('clock')}<span id="clk">${clock()}</span></div>`:''}</div><div class="who"><span>${esc(p.label)}</span>${hat(p.hat)}</div>`;
 const q=`<div class="q"><em>?</em>${kn?`<div class="tag imp">${ic('mask')}Du bist Imposter</div>`:''}<div class="tag">${ic('layers')}${esc(R.deck)}</div><h2 lang="de" style="font-size:${size(t,28,25,22)}px">${esc(t)}</h2>${mt.length?`<p>Mit dir: ${esc(mt.join(', '))}</p>`:solo?'<p>Du bist der einzige Imposter</p>':''}</div>`;
 if(R.phase=='read')return`<div class="screen two"><div class="main" style="padding-top:0">${head}${q}<p class="note rd">Überleg dir schon mal deine Antwort. Eingeben kannst du sie in der nächsten Runde.</p></div><div class="foot" style="gap:6px"><button class="btn tap" data-act="done">Gelesen</button><button class="txt tap" data-act="skip">Frage überspringen</button></div></div>`;
 if(R.who)return`<div class="screen two whoq"><div class="main" style="padding-top:0">${head}${q}<div class="tiles"><h3>Tippe auf einen Spieler</h3><div class="g2">${[...R.players.filter(x=>x!==p),p].map(x=>`<button class="pick tap${U.pick==x.id?' on':''}" data-act="pick" data-arg="${x.id}">${x===p?'<small>Du</small>':''}<span>${esc(x.label)}</span><em>${esc([...x.label][0].toUpperCase())}</em></button>`).join('')}</div></div></div><div class="foot" style="gap:4px"><button class="btn tap" data-act="answer" ${U.pick?'':'disabled'}>Antwort senden</button><button class="txt tap" data-act="skip">Frage überspringen</button></div></div>`;
 return`<div class="screen two"><div class="main" style="padding-top:0">${head}${q}</div><div class="foot" style="gap:6px"><div class="ans${U.ans.trim()?' ok':''}"><input id="ans" value="${esc(U.ans)}" placeholder="Deine Antwort" maxlength="140" autocomplete="off" enterkeyhint="send"><button class="sq tap" data-act="answer" aria-label="Antwort senden">${ic('arrow')}</button></div><button class="txt tap" data-act="skip">Frage überspringen</button></div></div>`};
/* Namensliste: In der Antwortrunde tippt jeder auf seinen Namen. Beim Voting sieht man sie nur im WLAN-Modus, wenn dieses Handy fertig ist. R.phase: 'read' Leserunde, 'ans' Antworten, 'vote' Voting */
const fertig=p=>R.phase=='vote'?!!R.votes[p.id]:R.phase=='read'?p.read:p.done;
/* Voting ohne Namensliste: Es geht in der Reihenfolge weiter, in der geantwortet wurde (p.nr), im WLAN-Modus an dem Handy, an dem es war (p.dev) */
const gab=(p,dev)=>{p.dev=dev;p.nr=1+Math.max(0,...R.players.map(x=>x.nr||0))};
const dran=()=>{const l=R.players.filter(p=>!fertig(p)&&(!netz()||p.dev==N.me&&(!p.lock||p.lock==N.me))).sort((a,b)=>(a.nr||0)-(b.nr||0));return l.length?R.players.indexOf(l[0]):-1};
function waehlt(i,how){const p=R.players[i];R.cur=i;U.sel=[];if(gast())melde('nimm',{id:p.id});else if(netz())for(const x of R.players)if(x.lock==N.me)x.lock='';p.lock=netz()?N.me:'';go('vote',how)}
function stimmen(how='up'){const i=dran();if(i<0)go('pass',how);else waehlt(i,how)}
/* Wartet dieses Handy, obwohl hier wieder jemand abstimmen muss? */
const nachholen=()=>{if(!R||V!='pass'||R.phase!='vote'||sheets.length||N.want||dran()<0)return false;stimmen();return true};
/* Warten beim Voting: Wer fehlt noch? Antippen holt die Stimme auf dieses Handy, auch wenn sie anderswo gerade offen ist. */
const warteV=()=>{const w=R.players.filter(p=>!fertig(p)),n=nR()-w.length;return`<div class="screen"><div class="main" style="padding-top:0"><div class="top"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button><div class="topr">${netB()}</div></div><h1 class="pt">Warten auf ${w.length==1?'eine Stimme':w.length+' Stimmen'}</h1><p class="vp">${n} von ${nR()} haben abgestimmt. Dauert es zu lange? Tippt auf einen Namen und stimmt hier ab.</p>
${w.map(p=>{const da=devT(p.lock||p.dev);return`<button class="ps tap" data-key="w${p.id}" data-act="turn" data-arg="${R.players.indexOf(p)}"><i class="c">${esc([...p.label][0].toUpperCase())}</i><span class="n">${esc(p.label)}<small>${da?(p.lock?'Stimmt gerade ab: ':'Kommt noch dran: ')+esc(da):'Handy nicht verbunden'}</small></span>${ic('next')}</button>`}).join('')}</div></div>`};
VIEW.pass=()=>{if(R.phase=='vote'&&netz())return warteV();const v=R.phase=='vote',lz=R.phase=='read',w=R.players.filter(p=>!fertig(p)),frei=w.some(p=>!p.lock),nt=netz();
 return`<div class="screen"><div class="main" style="padding-top:0"><div class="top"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button>${nt?`<div class="topr">${netB()}</div>`:''}</div><h1 class="pt">${v?'Gleich geht’s weiter':!nt?'Handy weitergeben':frei?'Wer ist dran?':'Gleich geht’s weiter'}</h1>${R.read&&!v?`<p class="note pn"><b>${lz?'Leserunde':'Antwortrunde'}</b>${lz?'Jeder liest erst nur seine Frage.':'Jetzt gibt jeder seine Antwort ein.'}</p>`:''}${nt?`<p class="vp">${!frei?`Warten auf ${esc(w.map(p=>p.label).join(', '))}`:'Tippt auf einen freien Namen. Ein Handy reicht auch für mehrere.'}</p>`:''}
${R.players.map((p,i)=>{const d=fertig(p),l=!d&&p.lock&&p.lock!=N.me;return`<button class="ps${d||l?' done':' tap'}" ${d||l&&gast()?'disabled':`data-act="${l?'freigeben':'turn'}" data-arg="${i}"`}><i class="c">${d?ic('check'):esc([...p.label][0].toUpperCase())}</i><span class="n">${esc(p.label)}</span>${hat(p.hat)}${d||l?'':ic('next')}</button>`}).join('')}</div></div>`};
/* Antwortzeit im Fragenspiel vorbei: nur ein Hinweis, antworten geht weiter */
const zeitUm=()=>R.aend&&R.aend<=Date.now();
const clock=()=>{if(zeitUm())return'Zeit ist um';const s=Math.max(0,Math.ceil((R.aend?R.aend-Date.now():R.tend?R.tend-Date.now():R.tsec?R.tsec*1e3:R.pause??(R.end-Date.now()))/1000));return`${s/60|0}:${String(s%60).padStart(2,'0')}`};
const txtOf=p=>(R.who?(R.players.find(x=>x.id==p.ans)||{label:(R.weg||{})[p.ans]}).label:p.ans)||'Keine Antwort';
/* Anonyme Antworten: R.anon versteckt die Namen bis zur Auflösung, gewählt werden dann Texte. Mit R.anon2 bleiben die Namen auch dort weg, auch der vom Imposter, und es gibt keine Punkte. Die Reihenfolge ist gemischt (p.mix), sonst verriete sie die Namen. */
const antw=()=>R.anon?[...R.players].sort((a,b)=>a.mix-b.mix):R.players;
const nR=()=>R.players.length;
/* Abstimmung: Ist die Anzahl bekannt (fest eingestellt oder angezeigt), wählt jeder genau so viele, wie es Imposter gibt.
   Sonst wählt jeder frei, und gewählt ist, wen mehr als die Hälfte der anderen verdächtigt. Ausgestiegene Imposter zählen mit, sonst wären sie verraten. */
const freiW=()=>R.mode!='fest'&&!R.show,picks=()=>Math.min(nR()-1,R.players.filter(p=>p.imp).length+(R.wegI||[]).length);
/* Im Modus „Zufällig“ gibt es immer einen Imposter, dort muss man jemanden wählen */
const keinerT=()=>freiW()&&R.mode!='zufall',wahlOk=l=>freiW()?!!l.length||keinerT():l.length==picks();
/* Lohnt sich ein Voting? Nicht, wenn alle wissen, dass es keinen Imposter gibt oder dass jeder jeden wählen müsste */
const abst=()=>(R.o?R.o.vote:S.vote)&&(freiW()||picks()>0&&picks()<nR()-1);
function tally(votes=R.votes){const c={};Object.values(votes).flat().forEach(x=>c[x]=(c[x]||0)+1);const k=picks(),l=Object.entries(c).sort((a,b)=>b[1]-a[1]);if(freiW())return{n:c,out:l.filter(x=>x[1]*2>nR()-1).map(x=>x[0])};if(l.length<=k)return{n:c,out:l.map(x=>x[0])};const m=l[k][1];return{n:c,out:l.filter((x,i)=>i<k&&x[1]>m).map(x=>x[0])}}
const pill=()=>R.end||R.pause!=null?`<button class="clock tap" ${gast()?'disabled':''} data-act="pause">${ic('clock')}<span id="clk">${clock()}</span></button>`:'';
function ring(){const n=nR(),act=R.fin?-1:R.t%n,l=R.players.map((_,i)=>R.players[(i+R.first)%n]),land=innerWidth>=560&&innerHeight<=640,W=land?310:Math.min(innerWidth,360),H=land?Math.min(innerHeight-40,330):W*.98,big=n>8,rx=big?Math.min(W/2-66,H*.38):Math.min(96,H*.31,W/2-93),s=big?Math.max(24,Math.min(38,6.283*rx/n-5)):n>6?44:50,cx=W/2,cy=H/2;
 const at=(i,q=rx)=>{const a=-1.5708+6.2832*i/n;return[cx+Math.cos(a)*q,cy+Math.sin(a)*q,a]},off=(s/2+7)/rx,e=6.2832/n,A0=-1.5708+e*act+off*1.25,A1=-1.5708+e*(act+1)-off,pt=a=>`${(cx+Math.cos(a)*rx).toFixed(1)} ${(cy+Math.sin(a)*rx).toFixed(1)}`;
 return`<div class="ring" style="width:${W}px;height:${H}px"><svg viewBox="0 0 ${W} ${H}"><circle class="r1" cx="${cx}" cy="${cy}" r="${rx}"/><circle class="r2" cx="${cx}" cy="${cy}" r="${rx-15}"/>${act>=0&&A1>A0?`<path class="r3" pathLength="1" d="M${pt(A0)}A${rx} ${rx} 0 0 1 ${pt(A1)}"/>`:''}</svg>
${R.tsec&&!R.fin?`<div class="tim" style="left:${cx}px;top:${cy}px;font-size:${Math.min(44,rx*.52).toFixed(0)}px"><b id="clk">${clock()}</b></div>`:`<svg class="bub" viewBox="0 0 80 72" style="left:${cx-38}px;top:${cy-34}px;scale:${Math.min(1,rx/88).toFixed(2)}" aria-hidden="true"><path d="M20 4h40a16 16 0 0 1 16 16v18a16 16 0 0 1-16 16H40L24 68V54h-4A16 16 0 0 1 4 38V20A16 16 0 0 1 20 4z"/><circle cx="25" cy="29" r="4.5"/><circle cx="40" cy="29" r="4.5"/><circle cx="55" cy="29" r="4.5"/></svg>`}
${l.map((p,i)=>{const[x,y,a]=at(i),z=i!=act?s:Math.min(s*1.2,s+10),c=Math.cos(a),up=Math.sin(a),side=Math.abs(c)>.33,lw=side?(c<0?x-z/2-11:W-x-z/2-11):big?Math.max(40,z+12):110;
 const pos=side?`${c<0?`right:${z+7}px;text-align:right`:`left:${z+7}px`};top:50%;translate:0 -50%;max-width:${lw}px`:`left:50%;translate:-50% 0;${up<0?`bottom:${z+(big?1:8)}px`:`top:${z+(big?1:5)}px`};max-width:${lw}px`;
 return`<div class="av${i==act?' f':''}${R.fin||i<act?' sp':''}" style="left:${x-z/2}px;top:${y-z/2}px;width:${z}px;height:${z}px;font-size:${z*.42}px">${esc([...p.label][0].toUpperCase())}${big?'':hat(p.hat)}<u>${i+1}</u><span style="${pos}${big?';font-size:10.5px':''}">${esc(p.label)}</span></div>`}).join('')}</div>`}
const RED=t=>`<button class="red" data-hold="who"><i></i><span>${t}</span></button>`;
VIEW.talk=()=>{const n=R.players.filter(p=>p.imp).length,cnt=`${ic('hash')}${n==1?'1 Imposter':n+' Imposter'} in dieser Runde`,mitVote=abst(),foot=gast()?warteT(mitVote?'Der Host startet das Voting.':'Der Host löst gleich auf.'):mitVote?`<button class="btn tap" data-act="toVote">${ic('vote')}Zum Voting</button>`:RED('Wer war’s? Halten');
 if(G=='w'){const k=nR(),p=R.players[(R.first+R.t)%k],rd=Math.floor(R.t/k)+1;
  return`<div class="screen two round2" ${R.fin?'':'data-act="next"'}><div class="top"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button><div class="topr">${(R.t||R.fin)&&!gast()?`<button class="bare tap" data-act="undo" aria-label="Einen zurück">${ic('undo')}</button>`:''}${netB()}</div></div><div class="main rm"><h1>${R.fin?'Jetzt wird diskutiert':`<em>${esc(p.label)}</em> ${R.go?'ist dran':'beginnt'}`}</h1><p>${R.fin?'Wer hat sich verdächtig gemacht?':R.go?'Wort sagen, dann aufs Display tippen':'Tippt aufs Display, dann läuft die Zeit'}</p><div class="tag rn">${R.fin?ic('users')+'Alle Runden gespielt':ic('again')+(R.rounds?`Runde ${rd} von ${R.rounds}`:`Runde ${rd}`)}</div>${R.show?`<div class="tag rn">${cnt}</div>`:''}${ring()}</div><div class="foot">${foot}</div></div>`}
 return`<div class="screen two"><div class="main" style="padding-top:0"><div class="top"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button>${pill()}${netB()}</div>
<div class="qs">${R.show?`<small>${cnt}</small>`:''}${esc(R.crew)}</div>
${antw().map(p=>R.anon?`<div class="an ano"><div class="av1"><b>${esc(txtOf(p))}</b></div></div>`:`<div class="an"><div class="av1"><small>${esc(p.label)}</small><b>${esc(txtOf(p))}</b></div>${hat(p.hat)}</div>`).join('')}</div>
<div class="foot"><p class="empty" style="padding:0">${R.anon?'Welche Antwort passt nicht zur Frage?':'Wessen Antwort passt nicht zur Frage?'}</p>${foot}</div></div>`};
VIEW.vote=()=>{const p=R.players[R.cur],k=picks(),an=R.anon;
 return`<div class="screen two"><div class="main" style="padding-top:0"><div class="top"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button><div class="topr">${netB()}</div></div><div class="who vw"><span><em>${esc(p.label)}</em> wählt</span>${hat(p.hat)}</div><p class="vp">${an&&(k||freiW())?(freiW()?'Welche Antworten sind vom Imposter? Tippe auf alle, die du verdächtigst.':k==1?'Welche Antwort ist vom Imposter? Tippe auf eine.':`Welche Antworten sind von Impostern? Tippe auf ${k}.`):freiW()?'Wer ist Imposter? Tippe auf alle, die du verdächtigst.':!k?'Diese Runde hat keinen Imposter.':k==1?'Wer ist der Imposter? Tippe auf eine Person.':`Wer ist Imposter? Tippe auf ${k} Personen.`}</p>
<div class="${an?'vt':'g2 vg'}">${antw().filter(x=>x!==p).map(x=>`<button class="pick tap${U.sel.includes(x.id)?' on':''}" data-act="sel" data-arg="${x.id}" aria-pressed="${U.sel.includes(x.id)}">${an?`<b>${esc(txtOf(x))}</b>`:`${G=='q'?`<small>${esc(txtOf(x))}</small>`:''}<span>${esc(x.label)}</span><em>${esc([...x.label][0].toUpperCase())}</em>`}<i class="ck">${ic('check')}</i></button>`).join('')}</div></div><div class="foot"><button class="btn tap" data-act="cast" ${wahlOk(U.sel)?'':'disabled'}>${keinerT()&&!U.sel.length?'Es gibt keinen Imposter':'Stimme abgeben'}</button>${fremd(p)?'<button class="txt tap" data-act="back">Doch nicht hier abstimmen</button>':''}</div></div>`};
VIEW.voted=()=>{const an=R.anon,t=tally(),o=t.out.map(x=>R.players.find(p=>p.id==x));
 return`<div class="screen two"><div class="main vd"><h1>${o.length?'Eure Wahl':freiW()?'Niemand gewählt':'Gleichstand'}</h1><p class="note">${freiW()?(o.length?`Mehr als die Hälfte der anderen verdächtigt ${an?(o.length==1?'diese Antwort':'diese Antworten'):o.length==1?'diese Person':'diese Personen'}. Lagt ihr richtig?`:(an?'Keine Antwort':'Keiner')+' wird von mehr als der Hälfte der anderen verdächtigt. '+(keinerT()?'Gibt es überhaupt einen Imposter?':'Wer Imposter ist, kommt davon.')):o.length?(an?(o.length==1?'Diese Antwort hat':'Diese Antworten haben'):o.length==1?'Diese Person hat':'Diese Personen haben')+' die meisten Stimmen. Lagt ihr richtig?':(an?'Keine Antwort':'Niemand')+' hat klar die meisten Stimmen.'}${!freiW()&&o.length<picks()?' Bei Gleichstand entscheiden gleich die Stimmen der Crew.':''}</p>${o.map(p=>`<div class="el${an?' ano':''}">${an?`<b>${esc(txtOf(p))}</b>`:`<em>${esc([...p.label][0].toUpperCase())}</em>${hat(p.hat)}<b>${esc(p.label)}</b>`}<span>${t.n[p.id]==1?'1 Stimme':t.n[p.id]+' Stimmen'}</span></div>`).join('')}</div><div class="foot">${gast()?warteT('Der Host löst gleich auf.'):RED('Auflösen? Halten')}</div></div>`};
const board=()=>{const v=R.vote;if(!v||R.anon2)return'';const nm=x=>(R.players.find(p=>p.id==x)||{}).label;return`<div class="lab"><span>Punkte</span></div>${[...R.players].sort((a,b)=>(punkte()[b.id]||0)-(punkte()[a.id]||0)).map(p=>`<div class="rw pt"><div><b>${esc(p.label)}</b><small>tippte auf ${(R.votes[p.id]||[]).map(x=>esc(nm(x))).join(', ').replace(/, ([^,]*)$/,' und $1')||'niemanden'}</small></div>${v.gain[p.id]?`<u class="${v.gain[p.id]<0?'neg':''}">${v.gain[p.id]<0?'−'+-v.gain[p.id]:'+'+v.gain[p.id]}</u>`:''}<i>${punkte()[p.id]||0}</i></div>`).join('')}`};
VIEW.reveal=()=>{const im=R.players.filter(p=>p.imp),n=im.length,a2=R.anon2,t=n?a2?antw().filter(p=>p.imp).map(p=>`„${txtOf(p)}“`).join(', '):im.map(p=>p.label).join(', '):'Niemand',L=!n?'0':a2?'?':esc([...im[0].label][0].toUpperCase()),v=R.vote;
 const tag=`<div class="tg">${n>1?n+' Imposter':'Imposter'}</div>`,out=v&&v.res?`<div class="tg ${v.good?'':'bad'}">${v.res}</div>`:'',bk=`<div class="top"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button></div>`;
 const wI=!n&&R.wegI?a2?'Der Imposter ist ausgestiegen.':`${esc(R.wegI.join(', '))} war Imposter und ist ausgestiegen.`:'',foot=gast()?`<div class="foot">${warteT('Der Host startet die nächste Runde.')}${G=='q'&&S.bew&&!R.own&&!R.bew?'<button class="txt tap" data-act="gastBew">Frage bewerten</button>':''}</div>`:`<div class="foot" style="gap:4px"><button class="btn tap" data-act="start">${ic('again')}Nochmal spielen</button><button class="txt tap" data-act="ban">${S.ban[R.id]?'Aussortiert. Rückgängig machen':G=='q'?'Diese Frage nie wieder zeigen':'Dieses Wort nie wieder zeigen'}</button></div>`;
 if(G=='w'){const cr=R.players.filter(p=>!p.imp);return`<div class="screen two"><div class="main" style="padding-top:0">${bk}<div class="res wr"><em>${L}</em><div>${tag}${out}${impT(t)}${n?'':`<p>${wI||'Ihr hattet alle dasselbe Wort.'}</p>`}</div></div>
<div class="sec"><div><small>Geheimes Wort</small><b style="font-size:${R.crew.length<9?31:R.crew.length<13?25:R.crew.length<18?19:17}px">${esc(R.crew)}</b></div><span class="tag">${ic('tag')}${esc(R.deck)}</span></div>
${R.tipp?`<div class="rw tip${R.hit?' im':''}"><div><small>Tipp vom Imposter</small><b>${esc(R.tipp)}</b></div>${ic(R.hit?'check':'x')}${gast()?'':`<button class="link tap" data-act="judge">${R.hit?'Doch falsch':'Doch richtig'}</button>`}</div>`:''}${cr.length?`<div class="crew">${ic('users')}${cr.map(p=>`<span class="chip">${esc(p.label)}</span>`).join('')}</div>`:''}${board()}</div>${foot}</div>`}
 return`<div class="screen two"><div class="main" style="padding-top:0">${bk}<div class="res"><em>${L}</em>${tag}${out}<h1 style="font-size:${t.length<13?32:t.length<30?26:t.length<90?21:18}px">${esc(t)}</h1><p>${n?esc(R.imp):wI||'Ihr hattet alle dieselbe Frage.'}</p></div>
<div class="qs cr"><small>${ic('users')}Crew</small>${esc(R.crew)}${n==nR()?'<small style="margin:6px 0 0">Hat niemand bekommen. Willkommen im Chaos.</small>':''}</div>
${antw().map(p=>`<div class="rw${p.imp?' im':''}">${a2?'':`<span>${esc(p.label)}</span>`}<b>${esc(txtOf(p))}</b>${v&&v.n[p.id]?`<s class="${v.out.includes(p.id)?'o':''}">${ic('vote')}${v.n[p.id]}</s>`:''}${p.imp?ic(R.know?'eye':'eyeoff'):''}</div>`).join('')}${a2?'<p class="empty" style="padding:4px 0 8px">Wer was geantwortet hat, bleibt geheim.</p>':''}${board()}</div>${foot}</div>`};
const impT=t=>`<h1 style="font-size:${t.length<9?50:t.length<16?36:t.length<34?28:21}px">${esc(t)}</h1>`;
VIEW.guess=()=>{const im=R.players.filter(p=>p.imp),n=im.length,v=R.vote;
 return`<div class="screen two"><div class="main" style="padding-top:0"><div class="top"><button class="bare tap" data-act="back" aria-label="Zurück">${ic('back')}</button></div><div class="res wr"><em>?</em><div><div class="tg">${n>1?n+' Imposter':'Imposter'}</div>${v&&v.res?`<div class="tg ${v.good?'':'bad'}">${v.res}</div>`:''}${impT(im.map(p=>p.label).join(', '))}</div></div>
<h3>Wie heißt das geheime Wort?</h3><p class="note">${n>1?'Beratet euch kurz, ihr habt zusammen einen Versuch.':`${netz()?`${esc(im[0].label)} tippt es auf irgendeinem Handy ein.`:`Gebt ${esc(im[0].label)} das Handy.`} Es gibt nur einen Versuch.`} Schreibfehler sind egal.</p></div>
<div class="foot" style="gap:6px"><div class="ans${U.ans.trim()?' ok':''}"><input id="tipp" value="${esc(U.ans)}" placeholder="Geheimes Wort" maxlength="60" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="send"><button class="sq tap" data-act="guess" aria-label="Tipp abgeben">${ic('arrow')}</button></div>${gast()?'':'<button class="txt tap" data-act="noGuess">Ohne Tipp auflösen</button>'}</div></div>`};
/* ===== Fenster ===== */
const SH={};
const top_=(t,r='Fertig',i='')=>`<div class="grab"><div><h1>${t}</h1>${i}${r?`<button class="link tap" style="font-size:16px;color:var(--s)" data-act="close">${r}</button>`:''}</div></div>`;
const tog=(act,on,icon,t,sub='',dis=false)=>`<button class="tg2 tap${on?' on':''}" data-act="tog" data-arg="${act}" role="switch" aria-checked="${!!on}" ${dis?'disabled':''}><i class="ic">${ic(icon)}</i><div>${t}${sub?`<small>${sub}</small>`:''}</div><i class="sw2"></i></button>`;
const togs=()=>{const c=C(),ch=c.mode=='chaos',off='Im Chaos-Modus aus';return G=='w'
 ?tog('cat',c.cat,'tag','Kategorie anzeigen')+tog('hint',c.hint,'bulb','Hinweis anzeigen')+tog('each',mates(),'users','Imposter kennen sich',ch?off:'',ch)+tog('nofirst',c.nofirst&&!ch,'flag','Imposter beginnt nie',ch?off:'',ch)+tog('guess',c.guess,'pen','Imposter darf das Wort erraten','Ein Versuch nach der Auflösung'+(S.vote?', richtig gibt 1 Punkt':''))
 :tog('know',knows(),'mask','Imposter kennt die eigene Rolle',ch?off:'',ch)+tog('each',mates(),'users','Imposter kennen sich',ch?off:c.know?'':'Erfordert „Imposter kennt die eigene Rolle“',!knows())+tog('read',c.read,'eye','Erst alle lesen, dann antworten','Eine Runde nur zum Lesen, damit jeder überlegen kann')+tog('skip',c.skip||c.anon,'useroff','Fragen über Mitspieler überspringen',c.anon?'Bei anonymen Antworten immer an':'',c.anon)+tog('anon',c.anon,'eyeoff','Anonyme Antworten','Bei Auswertung und Voting seht ihr nur die Antworten, ohne Namen')+(c.anon?`<div data-key="anon2">${tog('anon2',c.anon2,'mask',S.vote?'Auch nach dem Voting anonym':'Auch nach der Auflösung anonym','Ihr seht am Ende nur, welche Antwort vom Imposter war.'+(S.vote?' Punkte gibt es dann nicht, sie würden ihn verraten.':''))}</div>`:'')};
SH.rules=()=>{const c=C(),m=c.mode,ch=m=='chaos',w=weights(),p=pct();
 return top_('Imposter-Regeln','Fertig',`<button class="ib tap" data-act="info" aria-label="Erklärung">${ic('info')}</button>`)+`<div class="body"><div class="g2">${[['fest','Fest'],['zufall','Zufällig'],['chaos','Chaos'],['eigen','Benutzerdefiniert']].map(([k,t])=>`<button class="mode tap${m==k?' on':''}" data-act="mode" data-arg="${k}">${t}</button>`).join('')}</div>
<div class="exp${U.info?' on':''}"><div><p>${{fest:'Jede Runde gibt es genau so viele Imposter, wie du einstellst, höchstens die halbe Gruppe.',zufall:'Mindestens einer, höchstens die halbe Gruppe. '+(c.show?'Wie viele, steht in der Auswertung.':'Wie viele, weiß keiner.'),chaos:'Von niemandem bis zur halben Gruppe ist alles möglich. Beim Voting wählt jeder so viele, wie er will, auch niemanden.',eigen:'Du bestimmst, wie wahrscheinlich welche Anzahl ist. Tippe auf „Bearbeiten“ und zieh die Balken.'}[m]}</p></div></div>
${m=='fest'?`<div class="cnt" data-key="cnt"><span>Imposter${count()==best()?'<small>Empfohlen</small>':''}</span><button class="sq tap" data-act="num" data-arg="-1" ${count()<2?'disabled':''} aria-label="Weniger">${ic('minus')}</button><b>${count()}</b><button class="sq tap" data-act="num" data-arg="1" ${count()>=maxI()?'disabled':''} aria-label="Mehr">${ic('plus')}</button></div>`:''}
${m=='eigen'?`<div class="cnt" data-key="bh"><span>Imposter</span><button class="sq tap" style="width:auto;padding:0 14px;display:flex;align-items:center;gap:8px;font-size:15px;color:var(--s)" data-act="bars">${U.editBars?'Übernehmen':'Bearbeiten'}${ic(U.editBars?'check':'next')}</button></div><div class="bars${U.editBars?' ed':''}" data-key="bars">${w.map((x,i)=>`<div class="bar" data-bar="${i}"><small>${w.length<8?Math.round(p[i]*100)+' %':w.length<12?Math.round(p[i]*100):''}</small><div class="t"><i style="height:${Math.round(x*100)}%"></i></div>${i}</div>`).join('')}</div>`:''}
${m=='zufall'||m=='eigen'?`<div data-key="sh" style="${m=='zufall'?'padding-top:12px':''}">${tog('show',c.show,'hash','Imposter-Anzahl anzeigen')}</div>`:''}<hr style="${ch?'':'margin-top:16px'}">${togs()}</div>`};
const segT=(k,f,z='Aus',T=ZEIT[k]||[1,2,3,4,5,0])=>`<div class="seg"><i style="width:calc((100% - 8px)/${T.length});transform:translateX(${T.indexOf(S[k])*100}%)"></i>${T.map(t=>`<button class="tap${S[k]==t?' on':''}" data-act="time" data-arg="${k}:${t}">${t?f(t):z}</button>`).join('')}</div>`;
SH.extra=()=>top_('Spielregeln')+`<div class="body">${G=='q'?`<div class="lab" style="margin-top:0"><span>Antwortzeit</span></div>${segT('answer',t=>t+' s')}<p class="note sm">${S.answer?'Ist die Zeit um, vibriert das Handy. Antworten kannst du trotzdem noch.':'Jeder darf überlegen, so lange er will.'}</p><div class="lab"><span>Diskussionszeit in Minuten</span></div>${segT('timer',t=>t)}`
:`<div class="lab" style="margin-top:0"><span>Antwortzeit pro Wort</span></div>${segT('turn',t=>t+' s')}<p class="note sm">${S.turn?'Ist die Zeit um, vibriert das Handy und der Nächste ist dran.':'Jeder darf überlegen, so lange er will.'}</p><div class="lab"><span>Runden bis ${S.vote?'zum Voting':'zur Diskussion'}</span></div>${segT('rounds',t=>t,'<span aria-label="Beliebig viele" style="font-size:22px;line-height:1">∞</span>')}<p class="note sm">${S.rounds?(S.rounds==1?'Jeder sagt ein Wort':`Jeder sagt ${S.rounds} Wörter`)+(S.vote?', dann startet das Voting.':', dann diskutiert ihr.'):'Beliebig viele Runden, bis ihr auf den Knopf unten drückt.'}</p>`}<div style="height:16px"></div>
${tog('vote',S.vote,'vote','Voting mit Punkten',S.vote?C().mode!='fest'&&!(C().show&&C().mode!='chaos')?'Jeder wählt so viele, wie er will. Crew: 1 Punkt für jeden richtigen Tipp, 1 Minuspunkt für jeden falschen. Imposter: 2 Punkte, wenn er nicht gewählt wird.':'Crew: 1 Punkt für jeden richtig getippten Imposter. Imposter: 2 Punkte, wenn er nicht gewählt wird.':'Aus: Ihr diskutiert nur, das Handy zählt nichts.')}
${S.vote&&Object.values(S.scores).some(Boolean)?`<div data-key="sc">${[...S.players].map((p,i)=>[pname(p,i),S.scores[p.id]||0]).sort((a,b)=>b[1]-a[1]).map(([n,v])=>`<div class="rw"><b>${esc(n)}</b><i>${v}</i></div>`).join('')}<button class="txt tap" style="display:block;margin:4px auto 10px" data-act="zero">Punkte zurücksetzen</button></div>`:''}
<hr style="margin:10px 0 20px">${togs()}</div>`;
SH.stored=()=>top_('Was gespeichert wird')+`<div class="body"><p class="note" style="margin:0">Spielernamen, Gruppen, Punkte, deine Einstellungen, eigene Decks, eure Bewertungen und welche Fragen ihr schon hattet oder aussortiert habt. Eine laufende Runde wird nur gemerkt, bis sie vorbei ist. Alles bleibt auf diesem Gerät. Nur Bewertungen werden hochgeladen, ohne Namen und Antworten: Frage, Sterne und deine Begründung. Sie sind öffentlich lesbar und liegen bei Google (Firebase). Sonst fragt die App nur auf GitHub nach, ob es eine neue Version gibt.</p><p class="note" style="margin:12px 0 0">Im WLAN-Modus bringen die Dienste PeerJS und Google STUN eure Handys zusammen. Sie sehen dabei die Internetadressen, aber keine Namen, Fragen oder Antworten. Die gehen verschlüsselt direkt von Handy zu Handy.</p></div>`;
SH.bans=()=>top_('Aussortiert')+`<div class="body"><p class="note">Das kommt nicht mehr dran. Tippe auf das X, um etwas zurückzuholen.</p>${Object.entries(S.ban).map(([k,t])=>{const[a,b]=t.split(' | ');return`<div class="pair" data-key="b${k}"><div style="flex:1;min-width:0"><b>${esc(a)}</b>${b?`<span>${esc(b)}</span>`:''}</div><button class="ib tap" data-act="unban" data-arg="${k}" aria-label="Zurückholen">${ic('x')}</button></div>`}).join('')}${Object.keys(S.ban).length?`<button class="btn sm pl2 tap" data-act="copyBans">${ic('copy')}Liste kopieren</button>`:''}</div>`;
/* Bewerten: U.rate gehört zum offenen Fenster. Beim Überspringen (skip) geht es erst auf, wenn die neue Runde schon läuft. Vorher wären beide Fragen verraten. */
SH.rate=()=>{const r=U.rate;return top_('Wie war die Frage?','')+`<div class="body">${r.skip?'<p class="note">Übersprungen. Das waren die beiden Fragen:</p>':''}<div class="qs cr">${r.q.split(' | ').map(esc).join('<hr>')}</div>
<div class="stars" role="group" aria-label="Sterne">${[1,2,3,4,5].map(i=>`<button class="tap${i<=r.s?' on':''}" data-act="star" data-arg="${i}" aria-pressed="${i==r.s}" aria-label="${i} ${i>1?'Sterne':'Stern'}">${ic('star')}</button>`).join('')}</div>${r.s?`<input class="field" data-key="why" id="why" value="${esc(r.w)}" placeholder="Warum? (freiwillig, ohne Namen)" maxlength="200" autocomplete="off" enterkeyhint="done">`:''}
<div class="rowb"><button class="btn sm tap${r.s?'':' pl2'}" data-keep data-act="rated">${r.s?'Speichern und weiter':'Ohne Bewertung weiter'}</button></div></div>`};
SH.rates=()=>top_('Bewertungen')+`<div class="body"><p class="note">Diese Bewertungen sind noch auf dem Handy. Sie werden von selbst hochgeladen, sobald Internet da ist.</p>${S.rate.length?`<div class="rowb" style="margin:0 0 18px"><button class="btn sm pl2 tap" data-act="rateOut" data-arg="copy">${ic('copy')}Kopieren</button>${(navigator.share||APK())&&!EMB?`<button class="btn sm pl2 tap" data-act="rateOut" data-arg="send">${ic('share')}Teilen</button>`:''}</div>`:'<p class="note">Gerade ist nichts offen.</p>'}${S.rate.map((x,i)=>`<div class="pair"><div style="flex:1;min-width:0"><b>${'★'.repeat(x.s)} ${esc(x.q.split(' | ')[x.f==2?1:0])}</b>${x.w?`<span>${esc(x.w)}</span>`:''}</div><button class="ib tap" data-act="unrate" data-arg="${i}" aria-label="Löschen">${ic('x')}</button></div>`).reverse().join('')}</div>`;
SH.groups=()=>{const now=S.players.map(p=>p.name.trim()).filter(Boolean),ok=now.length>2,same=S.groups.some(g=>g.players.join('|')==now.join('|'));return top_('Gruppen')+`<div class="body">${S.groups.map(g=>`<div class="item" data-key="g${g.id}"><button class="tap" data-act="loadGroup" data-arg="${g.id}">${g.players.length} Spieler<small>${esc(g.players.join(', '))}</small></button><button class="ib tap" data-act="delGroup" data-arg="${g.id}" aria-label="Löschen">${ic('trash')}</button></div>`).join('')}${same?'':`<button class="savg tap" data-key="save" data-act="saveGroup" ${ok?'':'disabled'}><i class="sq">${ic('plus')}</i><div><b>${ok?`Diese ${now.length} Spieler speichern`:'Diese Spieler speichern'}</b><small>${ok?esc(now.join(', ')):'Erst mindestens 3 Namen eintragen'}</small></div></button>`}<button class="txt tap" data-key="ng" style="display:flex;align-items:center;gap:10px;margin:12px auto 0" data-act="newGroup">${ic('plus')}Neue Gruppe</button></div>`};
SH.mine=()=>top_('Deine eigenen')+`<div class="body">${S.own.map(d=>`<div class="item" data-key="${d.id}"><button class="tap" data-act="editDeck" data-arg="${d.id}">${esc(d.name)}<small>${GAME[d.type]} · ${d.items.length} ${d.type=='q'?(d.items.length==1?'Fragenpaar':'Fragenpaare'):(d.items.length==1?'Wort':'Wörter')}</small></button><span style="color:var(--mut);padding-right:8px">${ic('next')}</span></div>`).join('')||'<p class="note">Schreib eigene Fragen oder Wörter. Fertige Decks kannst du als Code an Freunde schicken.</p>'}<div class="rowb"><button class="btn sm tap" data-act="newDeck" data-arg="q">${ic('plus')}Fragen</button><button class="btn sm tap" data-game="w" data-act="newDeck" data-arg="w">${ic('plus')}Wörter</button></div></div>`;
SH.code=()=>top_('Deck importieren','Abbrechen')+`<div class="body"><p class="note">Hat dir jemand ein eigenes Deck geschickt? Füge den Code hier ein.</p><input class="field" id="code" placeholder="PARTY1…" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn sm tap" data-keep data-act="redeem">Deck übernehmen</button></div>`;
SH.share=()=>top_('Deck exportieren')+`<div class="body"><p class="note">Schick diesen Code einem Freund. Er tippt bei seinen eigenen Decks auf „Importieren“ und fügt ihn dort ein.</p><input class="field" id="shc" readonly value="${esc(U.code)}"><div class="rowb"><button class="btn sm pl2 tap" data-act="copy">${ic('copy')}Kopieren</button>${(navigator.share||APK())&&!EMB?`<button class="btn sm tap" data-act="send">${ic('share')}Senden</button>`:''}</div></div>`;
SH.peek=()=>{const d=U.peek;return top_(esc(d.name))+`<div class="body"><p class="note" style="margin-bottom:12px">${d.items.length} ${G=='q'?'Fragenpaare, zum Beispiel:':'Wörter, zum Beispiel:'}</p>${U.ex.map(x=>`<div class="pair" style="padding-right:15px"><b>${esc(x[0])}</b></div>`).join('')}<button class="btn sm tap" style="margin-top:6px" data-act="only" data-arg="${d.id}">Nur dieses Deck spielen</button></div>`};
SH.ask=()=>top_(U.ask.t,'')+`<div class="body"><p class="note">${U.ask.p}</p><div class="rowb"><button class="btn sm pl2 tap" data-act="close">${U.ask.n||'Abbrechen'}</button><button class="btn sm ${U.ask.safe?'':'dng '}tap" data-act="yes">${U.ask.y}</button></div></div>`;
/* ===== Wechsel zwischen Ansichten ===== */
const stage=$('#stage');let sheets=[];
const mk=h=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const MOVE={fwd:[{translate:'46px 0',opacity:0},{translate:'-46px 0',opacity:0}],back:[{translate:'-46px 0',opacity:0},{translate:'46px 0',opacity:0}],up:[{translate:'0 60px',opacity:0,scale:.97},{translate:'0 -40px',opacity:0,scale:.97}]};
function go(v,how='fwd'){
 stopHold();if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();
 const old=$('.screen:not([inert])',stage),n=mk(VIEW[v]());V=v;keep();stage.append(n);fx.set(v);
 if(old){old.inert=true;
  if(how=='burst'){if(!n.matches('.wc'))n.style.background='var(--bg)';n.animate([{clipPath:'circle(0% at 50% 48%)'},{clipPath:'circle(120% at 50% 48%)'}],{duration:D(620),easing:'cubic-bezier(.5,0,.2,1)'}).onfinish=()=>{n.style.background=''};old.animate([{opacity:1,scale:1},{opacity:0,scale:1.12}],{duration:D(480),fill:'forwards'}).onfinish=()=>old.remove()}
  else{const[a,b]=MOVE[how];n.animate([a,{translate:'0 0',opacity:1,scale:1}],{duration:D(460),easing:'cubic-bezier(.2,.85,.25,1)'});old.animate([{translate:'0 0',opacity:1,scale:1},b],{duration:D(230),easing:'ease-in',fill:'forwards'}).onfinish=()=>old.remove()}}
 $$('.slot,.el,.vp,.game,.grp,.howc,.hs,.pl,.add,.joinc,.cbx i,.chip,.st,.deck,.newdeck,.tab,.ps,.an,.rw,.res,.sec,.qs,.q,.pick,.pair,.av,.bub,.fig,.wm h1,.hb,.rm h1',n).slice(0,34).forEach((e,i)=>e.animate([{opacity:0,translate:'0 22px',scale:.96},{opacity:1,translate:'0 0',scale:1}],{duration:D(480),delay:D(how=='burst'?160+i*45:40+i*24),easing:'cubic-bezier(.2,1.1,.35,1)',fill:'backwards'}))}
function refresh(){if(zug)return;keep();const s=$('.screen:not([inert])',stage),n=mk(VIEW[V]());if(n.dataset.game)s.dataset.game=n.dataset.game;flip(s,n.innerHTML);sheets.forEach(x=>flip(x.el,SH[x.n]()))}
function open(n){if(document.activeElement)document.activeElement.blur();const sc=mk('<div class="scrim"></div>'),el=mk(`<div class="sheet${n=='rules'||n=='extra'?' full':''}" role="dialog" aria-modal="true">${SH[n]()}</div>`);
 document.body.append(sc,el);sheets.push({n,el,sc});sc.onclick=()=>close();
 sc.animate([{opacity:0},{opacity:1}],{duration:D(300)});el.animate([{translate:'0 100%'},{translate:'0 0'}],{duration:D(480),easing:'cubic-bezier(.2,.95,.25,1)'});
 $$('.body>*',el).slice(0,14).forEach((e,i)=>e.animate([{opacity:0,translate:'0 26px'},{opacity:1,translate:'0 0'}],{duration:D(440),delay:D(70+i*28),easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'}));
 stage.animate([{scale:1},{scale:.95}],{duration:D(420),easing:'cubic-bezier(.2,.85,.25,1)',fill:'forwards'})}
function close(){const s=sheets.pop();if(!s)return;s.el.inert=true;s.sc.style.pointerEvents='none';if(s.el.contains(document.activeElement))document.activeElement.blur();
 const y=s.el.style.translate||'0 0';s.el.animate([{translate:y},{translate:'0 100%'}],{duration:D(270),easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'}).onfinish=()=>s.el.remove();
 s.sc.animate([{opacity:1},{opacity:0}],{duration:D(270),fill:'forwards'}).onfinish=()=>s.sc.remove();
 if(!sheets.length)stage.animate([{scale:.95},{scale:1}],{duration:D(360),easing:'cubic-bezier(.2,.85,.25,1)'}).onfinish=()=>stage.getAnimations().forEach(a=>a.cancel());
 U.editBars=false;if(['rules','extra','groups','mine','code','peek','bans','net','rates'].includes(s.n)&&V!='card')refresh()}
/* bew: Bewertung einer übersprungenen Frage offen lassen, wenn im WLAN-Modus derweil die neue Runde kommt */
const closeAll=bew=>{while(sheets.length&&!(bew===true&&sheets[sheets.length-1].n=='rate'&&U.rate.skip))close()};
const ask=(t,p,y,f,safe,n)=>{U.ask={t,p,y,f,safe,n};open('ask')};
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2300)};
/* ===== Bewertungen =====
   Eine Zeile je Bewertung: Sterne, Kategorie, erste Seite des Paars (daran erkennt man es in fragen.txt), Begründung.
   Sie gehen ohne Konto und ohne Schlüssel in eine Firestore-Datenbank des Auftraggebers. Deren Regeln (ablage.rules) erlauben nur Anlegen und Lesen.
   ABLAGE ist die Projekt-ID. Ist sie leer, bleibt alles auf dem Gerät. */
let ABLAGE='partyspiele-bengbyte',laedt=false;
/* tests/ laufen unter 127.0.0.1 und dürfen nichts in die echte Datenbank schreiben. „localhost“ ist dagegen die Android-App. */
if(location.hostname=='127.0.0.1')ABLAGE='';
const rateZ=x=>`${x.s}/5 | ${x.k} | ${x.q.split(' | ')[0]}${x.f?` | übersprungen bei Seite ${x.f}`:''}${x.w?` | Grund: ${x.w}`:''}`;
/* Eine nach der anderen. Was nicht klappt, bleibt in S.rate und kommt beim nächsten Mal wieder dran. */
async function rateHoch(){if(!ABLAGE||laedt||EMB)return;laedt=true;const dran=new Set;let x;
 try{while(x=S.rate.find(y=>!dran.has(y))){dran.add(x);const t=v=>({stringValue:v}),n=v=>({integerValue:String(v)});
  const r=await fetch(`https://firestore.googleapis.com/v1/projects/${ABLAGE}/databases/(default)/documents/bewertungen`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({fields:{q:t(x.q.slice(0,410)),k:t(x.k.slice(0,30)),s:n(x.s),w:t(x.w),f:n(x.f),v:n(APPV)}})});
  if(r.ok){const y=x;S.rate=S.rate.filter(z=>z!==y);save()}else if(r.status==429||r.status>499)break}}catch(e){}
 laedt=false;if(V=='settings')refresh()}
addEventListener('online',rateHoch);setTimeout(rateHoch,4000);
/* Je Runde einmal fragen. Wer das Fenster wegwischt, wird nicht nochmal gefragt. */
function bewerten(then){if(G!='q'||!S.bew||R.own||R.bew)return then();R.bew=true;U.rate={q:R.txt,k:R.deck,s:0,w:'',f:0,then};open('rate')}
/* ===== Spielablauf ===== */
function pickItem(){const g=G,id=x=>g+hash(x[0]),skip=x=>S.ban[id(x)]||g=='q'&&(C().anon?x.some(verrat):C().skip&&x.some(isWho)),ds=chosen().map(d=>[d,d.items.filter(x=>!skip(x))]).filter(x=>x[1].length);
 if(!ds.length)return null;let f=ds.map(([d,l])=>[d,l.filter(x=>!S.seen[id(x)])]).filter(x=>x[1].length);
 if(!f.length){ds.forEach(x=>x[1].forEach(y=>delete S.seen[id(y)]));f=ds.map(([d,l])=>[d,l.length>1&&R?l.filter(y=>y[0]!==R.crew&&y[0]!==R.imp):l]).filter(x=>x[1].length);if(!f.length)f=ds}
 const[d,l]=f[rnd(f.length)],x=l[rnd(l.length)];S.seen[id(x)]=1;return[d,x]}
/* Zufall und Chaos: höchstens die halbe Gruppe, sonst wäre die Imposter-Frage die häufigere. Chaos kann auch niemanden treffen. */
function howMany(){const n=nP(),m=C().mode;if(m=='fest')return count();if(m=='chaos'&&!rnd(n+1))return 0;if(m=='zufall'||m=='chaos')return 1+rnd(maxI());
 let r=Math.random();const p=pct();for(let i=0;i<p.length;i++){r-=p[i];if(r<0)return i}return p.findLastIndex?Math.max(0,p.findLastIndex(x=>x>0)):0}
function deal(){const x=pickItem();if(!x)return false;let[a,b='']=x[1];const q=G=='q',who=q&&isWho(a)&&isWho(b);
 if(q&&Math.random()<.5)[a,b]=[b,a];
 const n=howMany(),im=new Set(shuf(S.players.map(p=>p.id)).slice(0,n)),c=C(),m=c.mode;
 R={rid:uid(),o:{vote:S.vote,answer:S.answer},read:q&&c.read,phase:q&&c.read?'read':'ans',guess:!q&&c.guess,id:G+hash(x[1][0]),txt:x[1].join(' | '),mode:m,crew:a,imp:b,hint:!q&&c.hint?b:'',cat:!q&&c.cat?x[0].name:'',deck:x[0].name,own:x[0].id.startsWith('own:'),who,know:knows(),each:mates(),anon:q&&c.anon,anon2:q&&c.anon&&c.anon2,show:c.show&&(m=='zufall'||m=='eigen'),cur:0,t:0,go:!S.turn,fin:false,tsec:q?0:S.turn,rounds:S.rounds,votes:{},first:rnd(nP()),players:S.players.map((p,i)=>({id:p.id,label:pname(p,i),hat:p.hat,imp:im.has(p.id),read:false,done:false,ans:'',lock:'',mix:Math.random()}))};
 if(!q&&c.nofirst&&m!='chaos'){const cr=R.players.map((p,i)=>p.imp?-1:i).filter(i=>i>=0);if(cr.length)R.first=cr[rnd(cr.length)]}
 U.ans='';U.pick=null;U.sel=[];save();return true}
let wl;const awake=async on=>{if(APK()){try{plug('LiveUpdate').wach({an:!!on})}catch(e){}return}try{if(on)wl=await navigator.wakeLock.request('screen');else if(wl){wl.release();wl=null}}catch(e){}};
const inGame=()=>['hold','card','pass','talk','vote','voted','guess'].includes(V);
/* Eigenen Namen wieder für andere freigeben */
function gibFrei(){const p=R.players[R.cur];if(!netz()||!p)return;p.lock='';if(gast())melde('frei')}
function finish(){R=null;awake(false);go('setup','back')}
function back(){if(sheets.length)return close();
 if(V=='hold'||V=='vote'&&fremd(R.players[R.cur])||V=='card'&&netz()){R.aend=0;U.ans='';U.pick=null;gibFrei();return go('pass','back')}
 if(V=='join'){if(gast())netAus();U.jc='';return go('home','back')}
 if(gast()&&(R||V=='lobby'))return ask('Runde verlassen?','Die anderen spielen ohne dieses Handy weiter.','Verlassen',verlasse);
 if(V=='pass'&&!R.open&&!(netz()&&R.players.some(p=>p.read||p.done||p.lock)))return finish();
 if(R&&R.phase=='vote'&&(V=='pass'||V=='vote'||V=='voted')){const f=()=>{R.votes={};R.players.forEach(p=>p.lock='');R.phase='ans';U.sel=[];go('talk','back')};return Object.keys(R.votes).length?ask('Voting abbrechen?','Die bisherigen Stimmen gehen verloren.','Abbrechen',f):f()}
 if(V=='guess')return ask('Runde beenden?','Das geheime Wort seht ihr dann nicht mehr.','Beenden',finish);
 if(inGame())return ask('Runde beenden?','Diese Runde geht dabei verloren.','Beenden',finish);
 if(V=='reveal')return bewerten(finish);
 if(V=='decks')return go('setup','back');
 if(V=='how')return go(U.from2||'setup','back');
 if(V=='settings')return go('home','back');
 if(V=='own'){const d=U.own;d.name=d.name.trim();if(!d.items.length){S.own=S.own.filter(x=>x!==d);['q','w'].forEach(g=>S[g].decks=S[g].decks.filter(x=>x!=d.id))}else if(!d.name)d.name=d.type=='q'?'Eigenes Deck':'Eigene Kategorie';save();return go(U.from||'decks','back')}
 if(V=='setup'){U.editChips=false;return go('home','back')}}
function addPlayer(name){if(nP()>=20)return toast('Mehr als 20 passen nicht um ein Handy.');const used=S.players.map(p=>p.hat);let h=0;while(used.includes(h)&&h<23)h++;S.players.push({id:uid(),name:str(name,18),hat:h%24});save();refresh();const m=$('.main');requestAnimationFrame(()=>{const a=$('#add');if(a){const r=a.getBoundingClientRect(),q=m.getBoundingClientRect();if(r.bottom>q.bottom-8)m.scrollBy({top:r.bottom-q.bottom+16,behavior:'smooth'})}})}
const enc=d=>'PARTY1.'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify({t:d.type,n:d.name,i:d.items})))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function dec(c){const m=String(c).replace(/\s+/g,'').match(/PARTY1\.([\w-]+)/);if(!m)return null;try{const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))));const d=cleanDeck({type:o.t,name:o.n,items:o.i});return d&&d.items.length?d:null}catch(e){return null}}
function theme(){const l=S.theme=='light'||S.theme=='auto'&&matchMedia('(prefers-color-scheme:light)').matches;document.documentElement.dataset.look=l?'light':'dark';document.documentElement.toggleAttribute('data-calm',!!S.calm);$('meta[name=theme-color]').content=l?'#f6f3fc':'#0d0b19';fx.colors()}
const blitz=()=>{const f=mk('<i class="flash"></i>');document.body.append(f);f.animate([{opacity:0},{opacity:.55,offset:.25},{opacity:0}],{duration:700}).onfinish=()=>f.remove()};
const shake=e=>{if(e)e.animate([{translate:'0'},{translate:'-8px'},{translate:'7px'},{translate:'-4px'},{translate:'0'}],{duration:320});buzz(30)};
/* ===== Aktionen ===== */
const A={
 back,close,sheet:a=>{U.info=false;open(a)},go:a=>go(a),
 how(){U.from2=V;U.how=V=='settings'?'w':G;go('how')},howTab(a){U.how=a;refresh();const c=$('.howc');c&&c.animate([{opacity:.2,scale:.96},{opacity:1,scale:1}],{duration:D(380),easing:'cubic-bezier(.2,.9,.3,1)'})},
 tab(a){const l=secsOf().map(x=>x[0]),d=Math.sign(l.indexOf(a)-l.indexOf(U.tab[G]));if(!d)return;U.tab[G]=a;refresh();const t=$('.tab.on'),b=t.parentNode;b.scrollTo({left:t.offsetLeft-(b.clientWidth-t.offsetWidth)/2,behavior:'smooth'});$$('#tabc .deck').forEach((e,i)=>e.animate([{translate:`${d*60}px 0`,opacity:0},{translate:'0 0',opacity:1}],{duration:D(400),delay:D(i*22),easing:'cubic-bezier(.2,.9,.25,1)',fill:'backwards'}))},
 game(a){G=a;document.body.dataset.game=a;go('setup')},
 hat(a){const p=S.players.find(x=>x.id==a);p.hat=(p.hat+1)%24;save();refresh();const e=$(`[data-key="p${a}"] .hat`);e.animate([{rotate:'-50deg',scale:.4},{rotate:'12deg',scale:1.2},{rotate:'0deg',scale:1}],{duration:D(460),easing:'cubic-bezier(.2,.9,.3,1)'})},
 del(a,el){if(nP()<=3){const p=S.players.find(x=>x.id==a);shake(el.closest('.pl'));if(p.name){p.name='';el.closest('.pl').querySelector('input').value='';save()}else toast('Mindestens 3 Spieler braucht ihr.');return}S.players=S.players.filter(p=>p.id!=a);delete S.scores[a];if(document.activeElement)document.activeElement.blur();save();refresh()},
 add(){const i=$('#add'),v=i.value;i.value='';addPlayer(v)},
 chips(){U.editChips=!U.editChips;refresh()},forget(a){S.recent=S.recent.filter(x=>x!=a);if(!S.recent.length)U.editChips=false;save();refresh()},
 recall(a){const f=S.players.find(p=>!p.name.trim());if(f){f.name=a;save();refresh();$(`[data-key="p${f.id}"]`).animate([{scale:1},{scale:1.07},{scale:1}],{duration:D(340)})}else addPlayer(a)},
 mode(a){C().mode=a;U.editBars=false;save();refresh()},info(){U.info=!U.info;refresh()},bars(){U.editBars=!U.editBars;refresh()},
 num(a){C().n=Math.max(1,Math.min(maxI(),count()+ +a));save();refresh();const b=$('.sheet .cnt b');b&&b.animate([{translate:`0 ${-a*14}px`,opacity:0},{translate:'0 0',opacity:1}],{duration:D(260),easing:'cubic-bezier(.34,1.5,.64,1)'})},
 tog(a){if(a=='vote'||a=='vib'||a=='calm'||a=='upd'||a=='bew'){S[a]=!S[a];if(a=='calm')theme()}else{const c=C();c[a]=!c[a]}save();buzz(8);refresh()},
 time(a){const[k,v]=a.split(':');S[k]=+v;save();refresh()},zero(){S.scores={};save();refresh()},theme(a){S.theme=a;save();theme();refresh()},
 deck(a,el){const c=C(),d=c.decks;if(d.includes(a)){c.decks=d.filter(x=>x!=a);save();buzz(6);return refresh()}
  if(d.length>=MAX){$$('.slot').forEach(shake);return toast('Alle 5 Plätze sind belegt. Tippe oben einen weg.')}
  const r=el&&el.getBoundingClientRect();c.decks=[...d,a];save();buzz(6);refresh();const n=$(`.slot[data-key="s${a}"]`);if(n&&r){const t=n.getBoundingClientRect();n.animate([{translate:`${r.left+r.width/2-t.left-t.width/2}px ${r.top-t.top}px`},{translate:'0 0'}],{duration:D(460),easing:'cubic-bezier(.2,.9,.25,1)'})}},
 mix(){C().decks=shuf(DECKS[G].filter(d=>d.sec!='feste')).slice(0,MAX).map(d=>d.id);save();buzz(12);refresh()},
 peek(a){const d=allDecks(G).find(x=>x.id==a);if(!d)return;U.peek=d;U.ex=shuf(d.items).slice(0,3);buzz(20);open('peek')},
 only(a){C().decks=[a];save();close();refresh()},
 newDeck(a){const d={id:'own:'+uid(),type:a,name:'',items:[]};S.own.unshift(d);A.editDeck(d.id)},
 editDeck(a){U.own=S.own.find(d=>d.id==a);U.edit=-1;U.from=V=='own'?U.from:V;closeAll();go('own')},
 editItem(a){U.edit=U.edit==+a?-1:+a;if(document.activeElement)document.activeElement.blur();refresh()},
 delItem(a){U.own.items.splice(+a,1);U.edit=-1;save();refresh()},
 saveItem(){const f=$$('#f0,#f1'),v=f.map(x=>x.value.trim());const d=U.own;if(!v[0]||!v[1]&&d.type=='q')return shake(f[v[0]?1:0]);
  if(d.type=='q'&&isWho(v[0])!=isWho(v[1]))return toast('Fragt entweder in beiden nach jemandem aus der Runde oder in keiner.');
  if(U.edit>=0)d.items[U.edit]=v;else d.items.push(v);U.edit=-1;f.forEach(x=>x.value='');save();const k=f.includes(document.activeElement);refresh();if(k)f[0].focus();const m=$('.main');requestAnimationFrame(()=>m.scrollTo({top:m.scrollHeight,behavior:'smooth'}))},
 askDelDeck(){ask('Deck löschen?','Alle Einträge darin sind dann weg.','Löschen',()=>{const id=U.own.id;U.own.items=[];S.own=S.own.filter(d=>d.id!=id);back()})},
 shareDeck(){if(!U.own.items.length)return toast('Erst etwas hinzufügen, dann exportieren.');U.code=enc(U.own);open('share')},
 async copy(){let ok=false;try{await navigator.clipboard.writeText(U.code);ok=true}catch(e){const i=$('#shc');if(!i)return toast('Kopieren hat nicht geklappt');i.focus();i.select();try{ok=document.execCommand('copy')}catch(e){}i.blur()}toast(ok?'Kopiert':'Bitte den Code markieren und kopieren.')},
 send(){shareText(U.code)},
 redeem(){const i=$('#code'),d=dec(i.value);if(!d){shake(i);return toast('Dieser Code stimmt nicht.')}if(V=='own'&&!U.own.items.length)S.own=S.own.filter(x=>x!==U.own);S.own.unshift(d);save();const w=V;close();if(w=='own')A.editDeck(d.id);else{if(w=='decks'&&d.type==G)U.tab[G]='eigene';refresh()}toast(`„${d.name}“ ist jetzt bei deinen Decks${w=='decks'&&d.type!=G?' im Spiel '+GAME[d.type]:''}`)},
 newGroup(){const n=S.players.map(p=>p.name.trim()).filter(Boolean);S.recent=[...new Set([...n,...S.recent])].slice(0,14);S.players=fresh().players;save();close();toast('Tragt jetzt eure Namen ein')},
 saveGroup(){const p=S.players.map(x=>x.name.trim()).filter(Boolean);if(p.length<3)return;S.groups.unshift({id:uid(),players:p});save();refresh()},
 delGroup(a){S.groups=S.groups.filter(g=>g.id!=a);save();refresh()},
 loadGroup(a){const g=S.groups.find(x=>x.id==a);const da=[...S.players];S.players=g.players.map((n,i)=>{const j=da.findIndex(p=>p.name.trim()==n);return j<0?null:da.splice(j,1)[0]}).map((p,i)=>p||{id:uid(),name:g.players[i],hat:i%24});save();close()},
 yes(){const f=U.ask.f;close();f()},
 ban(){if(S.ban[R.id])delete S.ban[R.id];else{S.ban[R.id]=R.txt;toast('Kommt nicht mehr dran')}save();buzz(8);refresh()},unban(a){delete S.ban[a];save();refresh()},copyBans(){U.code=Object.values(S.ban).join('\n');A.copy()},
 unseen(){S.seen={};save();toast('Alle Fragen sind wieder neu')},
 wipe(){ask('Alles löschen?','Spieler, Gruppen, Punkte und eigene Decks verschwinden für immer.','Löschen',()=>{S=fresh();save();theme();closeAll();refresh();toast('Alles gelöscht')})},
 async export(){if(EMB){try{const d=self.claude&&await Promise.race([claude.use('downloads'),new Promise(r=>setTimeout(r,5000,null))]);if(!d)return toast('Sichern geht in der Vorschau nicht');await d.save({filename:'partyspiele-sicherung.json',data:JSON.stringify(S)});toast('Sicherung gespeichert')}catch(e){toast('Nicht gespeichert')}return}
  if(APK())return saveNative('partyspiele-sicherung.json',JSON.stringify(S));
  const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='partyspiele-sicherung.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('Sicherung gespeichert')},
 import(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{try{const o=JSON.parse(await i.files[0].text());if(!o||![1,2].includes(o.v)||!o.q)throw 0;ask('Sicherung einspielen?','Deine jetzigen Daten werden dadurch ersetzt.','Einspielen',()=>{S=load(o);save();theme();closeAll();refresh();toast('Sicherung eingespielt')},true)}catch(e){toast('Diese Datei ist keine Sicherung.')}};i.click()},
 start(){if(V=='reveal'&&!R.bew)return bewerten(()=>{R.bew=true;A.start()});if(!C().decks.length){go('decks',V=='setup'?'fwd':'back');return toast('Wähle zuerst mindestens eine Kategorie')}const dop=doppelt();if(dop)return toast(`„${dop}“ gibt es zweimal. Beim Antworten und Wählen müsst ihr euch unterscheiden können.`);if(!deal())return toast(G=='q'&&C().anon?'Für anonyme Antworten passt keine Frage aus dieser Auswahl. Nimm ein anderes Deck dazu.':'In dieser Auswahl gibt es keine passenden Einträge.');U.editChips=false;const n=S.players.map(p=>p.name.trim()).filter(Boolean);S.recent=[...new Set([...n,...S.recent])].slice(0,14);save();awake(true);go('pass','up')},
 skip(){const q=G=='q';ask(q?'Frage überspringen?':'Wort überspringen?',`Alle bekommen ${q?'eine neue Frage':'ein neues Wort'}, und ihr fangt wieder von vorn an.`,'Überspringen',()=>{
  const seite=R.players[R.cur].imp?R.imp:R.crew,r=q&&S.bew&&!R.own&&{skip:true,q:R.txt,k:R.deck,s:0,w:'',f:R.txt.startsWith(seite+' | ')?1:2,then(){}};
  if(gast())melde('skip');else if(deal())go('pass','back');else return;if(r){U.rate=r;open('rate')}},true)},
 star(a){U.rate.s=+a;buzz(8);refresh()},
 rated(){const{q,k,s,w,f,then}=U.rate;if(s){S.rate=[...S.rate,{q,k,s,w:w.trim(),f}].slice(-500);save();rateHoch()}close();then()},
 unrate(a){S.rate.splice(+a,1);save();refresh()},
 rateOut(a){U.code=S.rate.map(rateZ).join('\n');A[a]()},
 pick(a){U.pick=U.pick==a?null:a;buzz(6);refresh()},
 answer(){const p=R.players[R.cur];if(G=='q'){if(R.who){if(!U.pick)return;p.ans=U.pick}else{const v=($('#ans').value||'').trim();if(!v){shake($('.ans'));return}p.ans=v}}A.done()},
 done(){const p=R.players[R.cur];p[R.phase=='read'?'read':'done']=true;if(R.phase!='read')gab(p,N.me);p.lock='';spielt(p.id,'h');R.aend=0;U.ans='';U.pick=null;buzz(12);if(gast())sende(p.id,{t:'ans',ans:p.ans});if(gast()||!vorbei())go('pass','up')},
 timeup(){if(gemahnt===R.aend)return;gemahnt=R.aend;shake($('.clock'));buzz([120,60,120]);blitz()},
 turn(a){const p=R.players[+a];if(R.phase=='vote'&&!gast())return waehlt(+a,'up');if(gast()){if(p.lock==N.me&&R.phase!='vote'){R.cur=+a;return go('hold','up')}N.want=p.id;return melde('nimm',{id:p.id,los:R.phase=='vote'})}
  if(netz())for(const x of R.players)if(x.lock==N.me)x.lock='';p.lock=netz()?N.me:'';R.cur=+a;go('hold','up')},
 next(a){if(R.fin)return;if(gast()){if(!a){buzz(14);melde('next',{k:ringK()})}return}const now=Date.now();if(!a&&now-(R.lt||0)<350)return;R.lt=now;buzz(a?[160,80,160]:14);
  if(!R.go)R.go=true;else{R.t++;if(R.rounds&&R.t>=R.rounds*nR()){R.tend=0;R.fin=true;if(abst())return A.toVote();refresh();return}}
  R.tend=R.tsec?now+R.tsec*1e3:0;refresh();A.hop()},
 hop(){const h=$('.rm h1'),e=$('.av.f');h&&h.animate([{opacity:0,translate:'34px 0'},{opacity:1,translate:'0 0'}],{duration:D(360),easing:'cubic-bezier(.2,.9,.25,1)'});e&&e.animate([{scale:.7},{scale:1.18},{scale:1}],{duration:D(480),easing:'cubic-bezier(.2,.9,.3,1)'})},
 undo(){if(R.fin)R.fin=false;R.t=Math.max(0,R.t-1);R.go=!R.tsec;R.tend=0;refresh();A.hop()},
 toVote(){R.votes={};R.phase='vote';U.sel=[];R.tend=0;R.players.forEach(p=>p.lock='');stimmen()},
 sel(a){U.sel=U.sel.includes(a)?U.sel.filter(x=>x!=a):freiW()?[...U.sel,a]:picks()?[...U.sel,a].slice(-picks()):[];buzz(8);refresh()},
 cast(){if(!wahlOk(U.sel))return;const p=R.players[R.cur],sel=U.sel;R.votes[p.id]=sel;p.lock='';U.sel=[];buzz(12);if(gast())sende(p.id,{t:'cast',sel});if(gast()||!vorbei())stimmen()},
 guess(){const v=$('#tipp').value.trim();if(!v)return shake($('.ans'));if(gast()){buzz(12);return melde('tipp',{v})}tippe(v)},
 noGuess(){go('reveal','burst');setTimeout(confetti,D(420))},judge(){urteil(!R.hit);buzz(8);refresh()},
 pause(){if(R.pause!=null){R.end=Date.now()+R.pause;R.pause=null}else R.pause=Math.max(0,R.end-Date.now());push();const c=$('.clock');c.style.opacity=R.pause!=null?.5:1;c.dataset.live=1}};
/* Stimmen auswerten, sobald aufgelöst wird */
function settle(){if(!abst()||!Object.keys(R.votes).length)return;const im=R.players.filter(p=>p.imp);let t=tally();
 /* Gleichstand: Nur die Crew zählt, sonst könnten sich Imposter mit ihren eigenen Stimmen retten */
 if(!freiW()&&t.out.length<picks())t={n:t.n,out:tally(Object.fromEntries(R.players.filter(p=>!p.imp).map(p=>[p.id,R.votes[p.id]||[]]))).out};
 const hit=im.filter(p=>t.out.includes(p.id)).length,n=im.length,v=R.vote={...t,good:false,res:'',gain:{}};
 /* Ist der einzige Imposter ausgestiegen, konnte niemand richtig tippen: keine Punkte */
 if(!n&&R.wegI);else if(!n){v.good=!t.out.length;v.res=v.good?'Gut erkannt':'Reingefallen';if(freiW())gibPunkte(p=>R.votes[p.id].length?-R.votes[p.id].length:1)}else if(n<nR()){v.good=hit==n;v.res=hit==n?'Enttarnt':hit?`${hit} von ${n} enttarnt`:'Entkommen';
  gibPunkte(p=>{if(p.imp)return t.out.includes(p.id)?0:2;const l=R.votes[p.id],r=l.filter(x=>im.some(y=>y.id==x)).length;return freiW()?r-(l.length-r):r})}}
function gibPunkte(f){if(R.anon2)return;for(const p of R.players){const g=f(p);if(g){R.vote.gain[p.id]=g;S.scores[p.id]=(S.scores[p.id]||0)+g}}save()}
/* Wort erraten: Groß- und Kleinschreibung, Leerzeichen, Bindestriche und Artikel zählen nicht. Danach wird nach Klang verglichen
   (Fux = Fuchs) und je nach Länge sind 1 bis 3 Tippfehler erlaubt. Ein anderes Wort aus der App gilt nie als Tippfehler. */
const glatt=t=>{const s=t.toLowerCase().trim().replace(/^(der|die|das|den|dem|ein|eine|einen)\s+(?=\S)/,'').replace(/&/g,'und').replace(/ß/g,'ss').replace(/ä/g,'ae').replace(/ö/g,'oe').replace(/ü/g,'ue').normalize('NFD').replace(/[^\p{L}\p{N}]/gu,'');return s||t.trim()};
const KLANG=[[/sch|sh/g,'$'],[/chs|x/g,'ks'],[/ch/g,'#'],[/ck|c/g,'k'],[/qu/g,'kw'],[/ph|v/g,'f'],[/tz/g,'z'],[/th|dt/g,'t'],[/rh/g,'r'],[/ae/g,'e'],[/oe/g,'o'],[/ue/g,'u'],[/ai/g,'ei'],[/ie|y/g,'i'],[/([aeiou])h/g,'$1'],[/(.)\1+/g,'$1']];
const klang=t=>KLANG.reduce((s,[a,b])=>s.replace(a,b=='$'?'$$':b),glatt(t));
function fehler(a,b){const d=Array.from({length:a.length+1},(_,i)=>[i]);for(let j=0;j<=b.length;j++)d[0][j]=j;
 for(let i=1;i<=a.length;i++)for(let j=1;j<=b.length;j++){const g=a[i-1]==b[j-1];d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+!g);if(i>1&&j>1&&a[i-1]==b[j-2]&&a[i-2]==b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1)}
 return d[a.length][b.length]}
const tippe=v=>{closeAll();R.tipp=str(v,60);urteil(erraten(R.tipp,R.crew));U.ans='';A.noGuess()};
function erraten(tipp,wort){const g=glatt(tipp),a=klang(tipp),b=klang(wort),n=b.length;if(g==glatt(wort)||a==b)return true;
 if(a[0]!=b[0]&&!(a[0]==b[1]&&a[1]==b[0])||fehler(a,b)>(n<4?0:n<7?1:n<11?2:3))return false;
 return!allDecks('w').some(d=>d.items.some(x=>glatt(x[0])==g))}
/* Gilt der Tipp? Jeder Imposter bekommt dafür 1 Punkt. Die Runde darf das Urteil der App umdrehen. */
function urteil(ok){if(!!R.hit==ok)return;R.hit=ok;const v=R.vote,im=R.players.filter(p=>p.imp);if(!v||im.length==nR())return;const k=ok?1:-1;for(const p of im){v.gain[p.id]=(v.gain[p.id]||0)+k;S.scores[p.id]=(S.scores[p.id]||0)+k}save()}
/* ===== Halten ===== */
let H=null;
function stopHold(){if(H){H.dead=true;H=null}}
function startHold(el,kind,ev){stopHold();const h=H={el,kind,p:0,down:true,last:performance.now(),v:0,buzz:0};const dur=kind=='who'?1150:950;
 el.classList.add('dn');buzz(10);const lab=$('#ht');if(lab&&kind=='reveal')lab.textContent='Weiter halten';
 const bar=$('i',el);
 (function f(t){if(h.dead)return;const dt=Math.min(50,t-h.last);h.last=t;h.p+=h.down?dt/dur:-dt/320;
  if(h.down&&h.p-h.buzz>.2){h.buzz=h.p;buzz(8)}
  if(h.p>=1){h.dead=true;H=null;buzz([20,40,45]);if(kind=='who'){bar.style.transform='translateX(0)';settle();U.ans='';if(R.guess&&R.players.some(p=>p.imp))go('guess','burst');else A.noGuess()}else{fx.p=1;R.open=true;const az=R.o?R.o.answer:S.answer;if(G=='q'&&az&&R.phase!='read')R.aend=Date.now()+az*1e3;go('card','burst');fx.p=0}return}
  if(h.p<=0&&!h.down){h.p=0;h.dead=true;H=null;if(lab)lab.textContent=holdT}
  const e=h.p;if(kind=='who')bar.style.transform=`translateX(${-101+101*e}%)`;else fx.p=e;
  if(!h.dead)requestAnimationFrame(f)})(h.last)}
function endHold(){if(H&&H.down){H.down=false;H.buzz=0;H.el.classList.remove('dn')}}
function confetti(){if(still()||V!='reveal')return;const c=getComputedStyle($('.res')||document.body),cols=[c.getPropertyValue('--a'),c.getPropertyValue('--s'),'#ef6875','#e9bd62'];
 for(let i=0;i<34;i++){const e=document.createElement('i');e.className='bit';const w=5+rnd(7);Object.assign(e.style,{left:'50%',top:'20%',width:w+'px',height:w*(i%3?1:2.2)+'px',background:cols[i%4],borderRadius:i%2?'50%':'3px'});document.body.append(e);const a=Math.random()*6.28,r=90+Math.random()*230,x=Math.cos(a)*r,y=Math.sin(a)*r*.7;
  e.animate([{translate:'0 0',scale:.2,opacity:1},{translate:`${x}px ${y-50}px`,scale:1,opacity:1,offset:.35,easing:'ease-in'},{translate:`${x*1.25}px ${y+260}px`,rotate:rnd(720)+'deg',scale:.7,opacity:0}],{duration:1300+rnd(700),easing:'cubic-bezier(.1,.8,.3,1)'}).onfinish=()=>e.remove()}}
/* ===== Hintergrund: Lichtpunkte, Ringe, Füllstand ===== */
const fx=(()=>{const c=$('#fx'),x=c.getContext('2d');let w,h,d,on=false,mode='',a='#7ed1bf',dot='255,255,255',al=0,raf=0,last=0,sp=0;const o={p:0};
 const P=Array.from({length:30},(_,i)=>({x:Math.random(),y:Math.random(),r:i%6?.5+Math.random()*1.2:3.2,b:i%6==0,s:.006+Math.random()*.016,q:Math.random()*6}));
 const rgb=s=>{s=s.trim().slice(1);return[0,2,4].map(i=>parseInt(s.slice(i,i+2),16)).join()};
 const fit=()=>{d=Math.min(2,devicePixelRatio||1);w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0)};
 function f(t){const dt=Math.min(50,t-last)/1000;last=t;const hold=mode=='hold',p=o.p,want=hold?1:0;al+=(want-al)*Math.min(1,dt*7);sp+=(p-sp)*.2;x.clearRect(0,0,w,h);
  const A=rgb(a),cx=w/2,cy=h*.41;
  if(al>.01){let g=x.createRadialGradient(cx,cy,0,cx,cy,Math.max(w,h)*.62);g.addColorStop(0,`rgba(${A},${.3*al})`);g.addColorStop(.55,`rgba(${A},${.11*al})`);g.addColorStop(1,`rgba(${A},0)`);x.fillStyle=g;x.fillRect(0,0,w,h);
   const R0=Math.min(w,h*.75)*.44;x.lineCap='round';
   for(let i=0;i<4;i++){const br=1+Math.sin(t/1100-i*.7)*.012,r=R0*(1+i*.3)*br*(1+p*(.25+i*.35)),al2=al*(.34-i*.075)*(1-p*.55);x.strokeStyle=`rgba(${A},${al2})`;x.lineWidth=1.5+p*2;const s=t/(5200+i*1500)*(i%2?-1:1),gap=.22+p*.9;for(let k=0;k<3;k++){x.beginPath();x.arc(cx,cy,r,s+k*2.094+gap/2,s+(k+1)*2.094-gap/2);x.stroke()}}
   if(p>0){x.strokeStyle=`rgba(${A},${al})`;x.lineWidth=5;x.beginPath();x.arc(cx,cy,R0,-1.571,-1.571+6.283*p);x.stroke();
    const y=h*(1-p*1.04),amp=9*Math.sin(Math.min(1,p*1.1)*3.14)+2,W=i=>y+Math.sin(i/62+t/230)*amp+Math.sin(i/31-t/310)*amp*.4;x.beginPath();x.moveTo(0,h);for(let i=0;i<=w+12;i+=12)x.lineTo(i,W(i));x.lineTo(w,h);x.closePath();g=x.createLinearGradient(0,y,0,h);g.addColorStop(0,`rgba(${A},${.5*al})`);g.addColorStop(1,`rgba(${A},${.05*al})`);x.fillStyle=g;x.fill();x.strokeStyle=`rgba(${A},${al})`;x.lineWidth=3;x.beginPath();for(let i=0;i<=w+12;i+=12)i?x.lineTo(i,W(i)):x.moveTo(0,W(0));x.stroke()}}
  const show=['home','hold','reveal','talk','voted','guess'].includes(mode);o.d=(o.d||0)+((show?1:0)-(o.d||0))*Math.min(1,dt*5);
  if(o.d>.02)for(const q of P){q.y-=q.s*dt*(1+p*26);q.x+=Math.sin(t/2600+q.q)*.00018;if(q.y<-.02){q.y=1.02;q.x=Math.random()}const X=q.x*w,Y=q.y*h,b=(.35+.3*Math.sin(t/900+q.q))*o.d;if(q.b){const g=x.createRadialGradient(X,Y,0,X,Y,q.r*1.7);g.addColorStop(0,`rgba(${dot},${b})`);g.addColorStop(1,`rgba(${dot},0)`);x.fillStyle=g}else x.fillStyle=`rgba(${dot},${b})`;x.beginPath();x.arc(X,Y,q.b?q.r*1.7:q.r,0,6.29);x.fill()}
  if(show||al>.01||o.d>.02)raf=requestAnimationFrame(f);else{raf=0;x.clearRect(0,0,w,h)}}
 const go=()=>{if(!raf){last=performance.now();raf=requestAnimationFrame(f)}};
 o.colors=()=>{const s=getComputedStyle(document.body);a=s.getPropertyValue('--a')||a;dot=s.getPropertyValue('--dot')||dot};
 o.set=m=>{mode=m;if(m!='hold')o.p=0;o.colors();go()};addEventListener('resize',()=>{fit();go()});fit();return o})();
/* ===== Eingaben ===== */
const UP={scale:1};
const ripple=ev=>{const e=mk(`<i class="rip" style="left:${ev.clientX}px;top:${ev.clientY}px"></i>`);document.body.append(e);e.animate([{scale:.2,opacity:.55},{scale:1,opacity:0}],{duration:D(620),easing:'cubic-bezier(.2,.8,.3,1)',fill:'forwards'}).onfinish=()=>e.remove()};
let pr=null,lt=0,skipClick=false;
function press(e,ev){const r=e.getBoundingClientRect(),k=Math.min(1,150/r.width),lo=1-.05*Math.max(.35,k)*(r.width<60?2:1);
 const a=e.animate([{scale:1},{scale:lo,offset:.22,easing:'ease-out'},{scale:lo-.025}],{duration:D(700),fill:'forwards',easing:'ease-out'});
 const bg=`radial-gradient(circle at ${ev.clientX-r.left}px ${ev.clientY-r.top}px,currentColor,transparent ${Math.max(60,r.width*.75)}px)`;
 e.animate([{opacity:0,background:bg},{opacity:.2,background:bg}],{duration:D(200),pseudoElement:'::after'});
 pr={e,a,bg}}
function release(){clearTimeout(lt);if(!pr)return;const{e,a,bg}=pr;pr=null;const s=getComputedStyle(e).scale;a.cancel();
 e.animate([{scale:s=='none'?1:s},{scale:1.018,offset:.55},{scale:1}],{duration:D(340),easing:'cubic-bezier(.2,.8,.3,1)'});
 e.animate([{opacity:.2,background:bg},{opacity:0,background:bg}],{duration:D(420),easing:'ease-out',pseudoElement:'::after'})}
document.addEventListener('pointerdown',ev=>{if(!ev.isPrimary||ev.button>0)return;skipClick=false;const t=ev.target,h=t.closest('[data-hold]'),b=t.closest('[data-act]');
 if(h&&(!b||b.contains(h))){try{h.setPointerCapture(ev.pointerId)}catch(e){}return startHold(h,h.dataset.hold,ev)}
 const bar=t.closest('.bars.ed .bar');if(bar)return dragBar(bar,ev);const gr=t.closest('.grab');if(gr&&!b)return dragSheet(gr,ev);
 const e=t.closest('.tap');if(b&&b.dataset.act=='next')ripple(ev);if(e&&!e.disabled){press(e,ev);if(e.dataset.long)lt=setTimeout(()=>{skipClick=true;release();A[e.dataset.long](e.dataset.arg,e)},480)}});
let px=0,py=0;document.addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY},true);
document.addEventListener('pointermove',e=>{if(pr&&Math.hypot(e.clientX-px,e.clientY-py)>12)release()});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>{endHold();release()});
addEventListener('blur',()=>{endHold();release()});
document.addEventListener('contextmenu',e=>{if(!e.target.closest('input'))e.preventDefault()});
document.addEventListener('mousedown',e=>{if(e.target.closest('[data-keep]')||e.target.closest('.pl')&&!e.target.closest('input,button'))e.preventDefault()});
document.addEventListener('click',ev=>{if(skipClick){skipClick=false;return}const b=ev.target.closest('[data-act]'),pl=!b&&ev.target.closest('.pl');if(pl&&ev.target.tagName!='INPUT'){const i=$('input',pl);i.focus();i.setSelectionRange(i.value.length,i.value.length);return}if(!b||b.disabled||b.closest('[inert]'))return;const hb=ev.target.closest('[data-hold]');if(hb&&b.contains(hb))return;A[b.dataset.act](b.dataset.arg||'',b)});
/* Spieler verschieben: lange drücken, dann ziehen. Das Namensfeld selbst reagiert erst, wenn es ausgewählt ist (app.css),
   sonst käme am Handy die Textauswahl dazwischen. Bewegt werden nur die anderen, damit der Finger sein Element nie verliert. */
let zug=null,zt=0;
document.addEventListener('pointerdown',ev=>{clearTimeout(zt);const e=ev.target.closest('.pls .pl');if(!e||!ev.isPrimary||ev.button>0||ev.target.closest('.del,input'))return;zt=setTimeout(()=>dragPlayer(e,ev.pointerId),380)});
document.addEventListener('pointermove',e=>{if(!zug&&Math.hypot(e.clientX-px,e.clientY-py)>9)clearTimeout(zt)});
for(const n of['pointerup','pointercancel'])document.addEventListener(n,()=>clearTimeout(zt));
document.addEventListener('touchmove',e=>{if(zug&&e.cancelable)e.preventDefault()},{passive:false});
function dragPlayer(e,id){if(V!='setup'||sheets.length||!e.isConnected||e.closest('[inert]'))return;release();skipClick=true;
 if(document.activeElement)document.activeElement.blur();
 const box=e.parentNode,main=e.closest('.main'),r=e.getBoundingClientRect(),gx=px-r.left,gy=py-r.top;let x=px,y=py;
 zug=e;e.classList.add('zug');buzz(25);
 const set=()=>{const b=box.getBoundingClientRect();e.style.translate=`${x-gx-b.left-e.offsetLeft}px ${y-gy-b.top-e.offsetTop}px`;
  const l=[...box.children],i=l.indexOf(e),mx=x-gx-b.left+e.offsetWidth/2,my=y-gy-b.top+e.offsetHeight/2;
  const j=l.map((o,k)=>[Math.hypot(o.offsetLeft+o.offsetWidth/2-mx,o.offsetTop+o.offsetHeight/2-my),k]).sort((a,b)=>a[0]-b[0])[0][1];if(i==j)return;
  const m=j>i?l.slice(i+1,j+1):l.slice(j,i),alt=m.map(o=>o.getBoundingClientRect());if(j>i)e.before(...m);else e.after(...m);
  m.forEach((o,k)=>{o.getAnimations().forEach(a=>a.cancel());const n=o.getBoundingClientRect();o.animate([{translate:`${alt[k].left-n.left}px ${alt[k].top-n.top}px`},{translate:'0 0'}],{duration:D(300),easing:'cubic-bezier(.2,.85,.25,1)'})});
  buzz(6);set()};
 const mv=v=>{if(v.pointerId==id){x=v.clientX;y=v.clientY;set()}};
 /* Am Rand der Liste mitrollen */
 (function roll(){if(zug!=e)return;const b=main.getBoundingClientRect(),v=y<b.top+44?-7:y>b.bottom-44?7:0,t=main.scrollTop;if(v){main.scrollTop+=v;if(main.scrollTop!=t)set()}requestAnimationFrame(roll)})();
 const up=v=>{if(v&&v.pointerId!=null&&v.pointerId!=id)return;document.removeEventListener('pointermove',mv);for(const n of['pointerup','pointercancel'])document.removeEventListener(n,up);removeEventListener('blur',up);
  const o=[...box.children].map(c=>c.dataset.key.slice(1)),t=e.style.translate;zug=null;e.style.translate='';e.classList.remove('zug');
  S.players.sort((a,b)=>o.indexOf(a.id)-o.indexOf(b.id));save();if(V=='setup')refresh();
  e.animate([{translate:t||'0 0',scale:1.05,zIndex:5},{translate:'0 0',scale:1,zIndex:5}],{duration:D(280),easing:'cubic-bezier(.2,.9,.3,1)'})};
 document.addEventListener('pointermove',mv);for(const n of['pointerup','pointercancel'])document.addEventListener(n,up);addEventListener('blur',up)}
function dragSheet(g,ev){const s=sheets[sheets.length-1];if(!s||!s.el.contains(g))return;const y0=ev.clientY,t0=performance.now();g.setPointerCapture(ev.pointerId);let y=0;
 const mv=e=>{y=e.clientY-y0;if(y<0)y=-Math.sqrt(-y)*2;s.el.style.translate=`0 ${y}px`;s.sc.style.opacity=Math.max(.2,1-Math.max(0,y)/500)};
 const up=()=>{g.removeEventListener('pointermove',mv);if(y>110||y>30&&y/(performance.now()-t0)>.5)close();else{s.el.animate([{translate:`0 ${y}px`},{translate:'0 0'}],{duration:D(380),easing:'cubic-bezier(.34,1.4,.64,1)'});s.el.style.translate='';s.sc.style.opacity=''}};
 g.addEventListener('pointermove',mv);g.addEventListener('pointerup',up,{once:true});g.addEventListener('pointercancel',up,{once:true})}
function dragBar(b,ev){const i=+b.dataset.bar,box=$('.t',b);b.setPointerCapture(ev.pointerId);const mv=e=>{const r=box.getBoundingClientRect();const v=Math.round(Math.max(0,Math.min(1,(r.bottom-e.clientY)/r.height))*20)/20;const w=weights();if(w[i]===v)return;if(!v&&w.every((x,j)=>j==i||!x))return;C().w=Object.fromEntries(w.map((x,j)=>[j,j==i?v:x]));buzz(4);refresh()};mv(ev);
 b.addEventListener('pointermove',mv);const up=()=>{b.removeEventListener('pointermove',mv);save()};b.addEventListener('pointerup',up,{once:true});b.addEventListener('pointercancel',up,{once:true})}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.name){const p=S.players.find(x=>x.id==t.dataset.name);if(p){p.name=t.value.slice(0,18);save()}}else if(t.id=='ans'||t.id=='tipp'){U.ans=t.value;$('.ans').classList.toggle('ok',!!t.value.trim())}else if(t.id=='ncode'){const v=t.value.replace(/\D/g,'').slice(0,6);if(t.value!=v)t.value=v;U.jc=v;refresh()}else if(t.id=='gname'){S.geraet=t.value.trim().slice(0,20);save();gast()?melde('name',{v:S.geraet}):push()}else if(t.id=='why')U.rate.w=t.value;else if(t.id=='dname'){U.own.name=t.value;save()}});
document.addEventListener('focusout',e=>{if(e.target.dataset&&e.target.dataset.name&&V=='setup')setTimeout(()=>{if(V=='setup'&&!document.activeElement.dataset.name)refresh()},260)});
document.addEventListener('keydown',e=>{const t=e.target;
 if(e.key=='Escape')return back();
 if((e.key==' '||e.key=='Enter')&&t.dataset&&t.dataset.hold){e.preventDefault();if(!e.repeat)startHold(t,t.dataset.hold);return}
 if(e.key!='Enter'||t.tagName!='INPUT')return;e.preventDefault();
 if(t.id=='add')t.value.trim()?A.add():t.blur();else if(t.id=='ans')A.answer();else if(t.id=='tipp')A.guess();else if(t.id=='ncode')A.join();else if(t.id=='nadd')A.mitRein();else if(t.id=='code')A.redeem();else if(t.id=='f0')$('#f1').focus();else if(t.id=='f1')A.saveItem();
 else if(t.dataset.name){const l=$$('[data-name]'),n=l[l.indexOf(t)+1];n&&!n.value?n.focus():t.blur()}else t.blur()});
document.addEventListener('keyup',endHold);
/* Tastatur: Pocket-Prinzip, sichtbarer Bereich statt 100vh */
const kb=px=>document.documentElement.style.setProperty('--kb',(px>60?px:0)+'px');window.__kb=kb;
/* iOS lässt die Seite gleich groß und schiebt sie nur hoch. Nach dem Zurückschieben kommt kein resize mehr, nur scroll: deshalb bei beidem
   und nach dem Antippen neu messen. Gemessen wird am body, weil innerHeight in der iPhone-Web-App mit der Tastatur schrumpfen kann. */
const feld=()=>{const t=document.activeElement;if(t&&t.tagName=='INPUT')t.scrollIntoView({block:'nearest',behavior:'smooth'})};
if(window.visualViewport){const vv=visualViewport;let alt=0;
 const f=()=>{if(vv.scale>1.01)return;scrollTo(0,0);const h=Math.round(document.body.getBoundingClientRect().bottom-vv.height-vv.offsetTop);kb(h);if(h!=alt){alt=h;if(h>60)requestAnimationFrame(feld)}};
 vv.addEventListener('resize',f);vv.addEventListener('scroll',()=>{if(!APK())f()});
 for(const n of ['focusin','focusout'])document.addEventListener(n,()=>{if(!APK())[120,400,800].forEach(t=>setTimeout(f,t))})}
document.addEventListener('focusin',()=>setTimeout(feld,320));
/* Wischen zwischen den Themen */
let sw=null;document.addEventListener('touchstart',e=>{const t=e.touches[0];sw=V=='decks'&&!sheets.length&&!e.target.closest('.tabs')?[t.clientX,t.clientY]:null},{passive:true});
document.addEventListener('touchend',e=>{if(!sw)return;const t=e.changedTouches[0],x=t.clientX-sw[0],y=t.clientY-sw[1];sw=null;if(Math.abs(x)<55||Math.abs(x)<Math.abs(y)*1.8)return;const l=secsOf().map(s=>s[0]),n=l[l.indexOf(U.tab[G])-Math.sign(x)];if(n){skipClick=true;setTimeout(()=>skipClick=false,60);A.tab(n)}});
let rs;addEventListener('resize',()=>{clearTimeout(rs);rs=setTimeout(()=>{if(V=='talk'&&G=='w'||V=='card'&&G=='w')refresh()},150)});
/* Uhr und Startkarten */
let rang=null,gemahnt=0;setInterval(()=>{if(V=='card'&&R&&R.aend){if(!zeitUm()&&sheets.some(x=>x.n=='ask')){R.aend+=250;return}const l=R.aend-Date.now(),c=$('#clk');if(c){c.textContent=clock();c.parentNode.classList.toggle('low',l<6e3)}if(l<=0)A.timeup();return}
 if(V=='talk'&&R&&R.tend){if(sheets.length&&!netz()){R.tend+=250;return}const l=R.tend-Date.now(),c=$('#clk');if(c){c.textContent=clock();c.parentNode.classList.toggle('low',l<5500)}if(l<=0&&!gast()){blitz();A.next('zeit');if(V=='talk'&&!R.fin)toast('Zeit ist um. Weiter geht’s.')}return}
 if(V=='talk'&&R&&R.end&&R.pause==null){const c=$('#clk');if(!c)return;c.textContent=clock();const l=R.end-Date.now();c.parentNode.classList.toggle('low',l<11e3);if(l<=0&&rang!==R.rid){rang=R.rid;buzz([200,100,200]);toast('Zeit ist um. Wer war’s?')}}},250);
setInterval(()=>{if(V!='home'&&V!='how'||document.hidden||still()||sheets.length)return;fi=(fi+1)%4;$$('.fan').forEach(f=>{const c=FAN[f.dataset.fan][fi];[c[0],c[2],c[1]].forEach((w,i)=>{const b=f.children[i].querySelector('b');if(b.textContent==w)return;b.animate([{opacity:1,scale:1,translate:'0 0'},{opacity:0,scale:.7,translate:'0 -8px'}],{duration:220,delay:i*70,fill:'both'}).onfinish=e=>{b.textContent=w;e.target.cancel();b.animate([{opacity:0,scale:.7,translate:'0 8px'},{opacity:1,scale:1,translate:'0 0'}],{duration:340,easing:'cubic-bezier(.34,1.5,.64,1)'})}})})},3200);
matchMedia('(prefers-color-scheme:light)').addEventListener('change',theme);
document.addEventListener('visibilitychange',()=>{if(document.hidden)endHold();else if(inGame()||netz())awake(true)});
