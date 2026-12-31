/* ===== Bibliothèque : tomes de manga à collectionner (icône 📚 de l'accueil) =====

   AJOUTER LES IMAGES : dépose les couvertures dans le dossier de la série,
   nommées tome-1.webp, tome-2.webp… (ex. images/manga/bbm/tome-1.webp).
   Tant qu'une image manque, le jeu affiche une couverture de remplacement « Tome N ».

   CHAQUE TOME A SON DÉFI (dans « defis », un par tome, dans l'ordre des tomes) :
   - d : le texte affiché sous la couverture tant que le tome est verrouillé ;
   - ok : la condition pour l'obtenir ; p : la progression affichée (facultatif).
   Le tome est donné tout seul dès que la condition est remplie, dans n'importe quel ordre.
   Chaque tome obtenu devient aussi un fond d'écran (Réglages > Fonds d'écran).

   SÉRIE COMPLÈTE : la récompense « rw » se récupère dans la Bibliothèque
   (pieces = pièces dorées, orbs = Pièces Dragon, tickets). rw:null = pas encore de récompense.

   Défis déjà prêts à réutiliser : chap("c2") chapitre terminé, MG_RUSH() Boss du Rush Battle,
   MG_DB7() 7 Dragon Balls, MG_LOGIN(n) capsule quotidienne n jours de suite. */
const chap=id=>({ok:()=>{const c=typeof STORY!="undefined"&&STORY.find(x=>x.id==id);return!!c&&chapFini(c)},
 p:()=>{const c=typeof STORY!="undefined"&&STORY.find(x=>x.id==id);if(!c||!c.stages)return"";return c.stages.filter(x=>SV.story.cleared.includes(x.id)).length+"/"+c.stages.length+" niveaux"}});
const MG_RUSH=()=>({ok:()=>!!mgSv().rush,p:()=>""});
const MG_DB7=()=>({ok:()=>(SV.dbballs||[]).length>=7,p:()=>Math.min(7,(SV.dbballs||[]).length)+"/7 Dragon Balls"});
const MG_LOGIN=n=>({ok:()=>((SV.login||{}).best||0)>=n,p:()=>"Record : "+Math.min(n,(SV.login||{}).best||0)+"/"+n+" jours"});

/* toutes les missions listées terminées (récupérées ou prêtes à l'être) */
const MG_MIS=(ids,lbl)=>{const fait=id=>{const m=typeof MIS!="undefined"&&MIS.find(x=>x.id==id);return!!m&&(SV.claimed.includes(id)||mv(m)>=m.n)};
 return{ok:()=>ids.every(fait),p:()=>ids.filter(fait).length+"/"+ids.length+" "+lbl}};
/* tome sans défi pour l'instant : verrouillé, avec « Défi bientôt disponible » */
const MG_BIENTOT=()=>({d:"Défi bientôt disponible",soon:true,ok:()=>false});

/* séries dans l'ordre de sortie officiel (série principale de Yoshitaka Nagayama), puis Avatars!! à part */
const MANGA=[
 {id:"um",n:"SDBH · Universe Mission",dossier:"images/manga/um/",rw:null,defis:[MG_BIENTOT(),MG_BIENTOT()]},
 {id:"bbm",n:"SDBH · Big Bang Mission",dossier:"images/manga/bbm/",rw:{orbs:25,pieces:500},defis:[
  {d:"Terminer le Chapitre 1 de l’Histoire",...chap("c1")},
  {d:"Battre le Boss du Rush Battle",...MG_RUSH()},
  {d:"Réunir les 7 Dragon Balls",...MG_DB7()}]},
 {id:"ugm",n:"SDBH · Ultra God Mission",dossier:"images/manga/ugm/",rw:null,defis:[MG_BIENTOT(),MG_BIENTOT(),MG_BIENTOT(),MG_BIENTOT()]},
 {id:"meteor",n:"SDBH · Meteor Mission",dossier:"images/manga/meteor/",rw:null,defis:[MG_BIENTOT(),MG_BIENTOT()]},
 {id:"avatars",n:"SDBH · Avatars!!",dossier:"images/manga/avatars/",rw:{orbs:10,pieces:150},defis:[
  {d:"Terminer toutes les missions de Duo de fan",...MG_MIS(["df_m1","df_m2","df_m3","df_m4"],"missions de Duo de fan")}]}
];
/* POUR LE MOMENT, seule la série Avatars!! est disponible : les autres sont affichées « Bientôt disponible »
   (défis désactivés). Pour en rouvrir une, retire son id de MG_FERMEES. */
const MG_FERMEES=["um","bbm","ugm","meteor"];
const mgFerme=s=>MG_FERMEES.includes(s.id);

const chapFini=c=>!!(c.stages&&c.stages.length&&c.stages.every(x=>SV.story.cleared.includes(x.id)));
const mgKey=(s,i)=>s.id+"-"+i;
function mgSv(){if(!SV.manga||typeof SV.manga!="object")SV.manga={};const m=SV.manga;m.got=m.got||[];m.rw=m.rw||[];m.vu=m.vu||0;
 /* anciennes versions (29/12/2026) : tomes comptés « dans l'ordre » → on garde les tomes déjà obtenus */
 if(m.n){const n=m.n;if(n.sdbh!=null){n.bbm=(n.bbm||0)+n.sdbh;delete n.sdbh}
  MANGA.forEach(s=>{for(let i=1;i<=Math.min(n[s.id]||0,s.defis.length);i++)if(!m.got.includes(mgKey(s,i)))m.got.push(mgKey(s,i))});delete m.n;delete m.chap;
  const f=SV.fonds;if(f&&f.u&&/^manga-sdbh-/.test(f.u.tous||""))f.u={tous:f.u.tous.replace("sdbh","bbm")}}
 return m}
const mgA=(s,i)=>mgSv().got.includes(mgKey(s,i));                 /* tome i de la série s obtenu ? */
const mgNb=s=>s.defis.filter((_,k)=>mgA(s,k+1)).length;
const mgTotal=()=>MANGA.reduce((a,s)=>a+mgNb(s),0);
const mgImg=(s,i)=>s.dossier+"tome-"+i+".webp";
const mgFini=s=>mgNb(s)>=s.defis.length;
const mgRwOk=s=>!!s.rw&&!mgFerme(s)&&mgFini(s)&&!mgSv().rw.includes(s.id);
const mgNouv=()=>Math.max(0,mgTotal()-mgSv().vu)+MANGA.filter(mgRwOk).length; /* pastille « ! » */
const mgRwTxt=r=>[r.pieces?r.pieces+" pièces":"",r.orbs?r.orbs+" Pièces Dragon":"",r.tickets?r.tickets+" tickets":""].filter(Boolean).join(" · ");

/* donne tous les tomes dont le défi est rempli (toast sauf au chargement) */
function mgCheck(muet){const m=mgSv();let neuf=0;
 MANGA.forEach(s=>s.defis.forEach((d,k)=>{const i=k+1;if(mgA(s,i)||mgFerme(s))return;let ok=false;try{ok=d.ok()}catch(e){}
  if(ok){m.got.push(mgKey(s,i));neuf++;if(!muet)mgToast(`📚 Nouveau tome : ${s.n} · Tome ${i}<small>Défi réussi : ${d.d}</small>`)}}));
 if(neuf)sv();return neuf}
function mgToast(html){const t=document.createElement("div");t.className="mgtoast";t.innerHTML=html;document.body.appendChild(t);setTimeout(()=>t.classList.add("off"),3800);setTimeout(()=>t.remove(),4400)}

/* couverture + défi en dessous tant que le tome est verrouillé */
function mgCouv(s,i){const ok=mgA(s,i),d=s.defis[i-1];let p="";if(!ok){try{p=d.p?d.p():""}catch(e){}}
 return`<div class="mgt"><div class="mgcv${ok?"":" lk"}" ${ok?`onclick="mgVoir('${s.id}',${i})"`:""}><img src="${mgImg(s,i)}" alt="" onerror="this.remove()"><span class="mgph"><b>${s.n}</b>Tome ${i}</span>${ok?"":"<i>🔒</i>"}</div>
 <div class="mgd">${ok?"✔ Obtenu":mgFerme(s)?"⏳ Bientôt disponible":d.soon?`⏳ ${d.d}`:`🎯 ${d.d}${p?`<b>${p}</b>`:""}`}</div></div>`}

function showManga(msg){openMenu();mgCheck();const m=mgSv();m.vu=mgTotal();sv();
 $("menu").innerHTML=`<div class="mp wide mgp"><h2>📚 Bibliothèque</h2><div class="rb2">${resBar()}</div>
 <div class="inf">Chaque tome a son <b>défi</b> : réussis-le pour l’obtenir, dans l’ordre que tu veux. Touche un tome obtenu pour le voir en grand ou le mettre en <b>fond d’écran</b>.</div>
 ${msg?`<div class="inf mgmsg">${msg}</div>`:""}
 ${MANGA.filter(s=>!mgFerme(s)).concat(MANGA.filter(mgFerme)).map(s=>{const nb=mgNb(s),t=s.defis.length;return`<div class="mgs${mgFerme(s)?" mgf":""}"><div class="mgst"><b>${s.n}</b><span>${mgFerme(s)?"🔒 Bientôt":nb+" / "+t}</span></div>
  <div class="mgbar"><i style="width:${100*nb/t}%"></i></div>
  <div class="mgg">${s.defis.map((_,k)=>mgCouv(s,k+1)).join("")}</div>
  <div class="mgrw">${mgFerme(s)?"⏳ Série bientôt disponible":s.defis.every(d=>d.soon)?"⏳ Défis et récompense bientôt disponibles":!s.rw?(nb>=t?"✔ Tous les tomes parus sont obtenus":"Récompense de série : bientôt"):mgRwOk(s)?`<button class="mggo" onclick="mgRecup('${s.id}')">🎁 Série complète : récupérer ${mgRwTxt(s.rw)}</button>`:m.rw.includes(s.id)?`✔ Série complète : récompense récupérée`:`🎁 Série complète : ${mgRwTxt(s.rw)}`}</div></div>`}).join("")}
 <div class="act"><button onclick="showMenu()">Retour</button></div></div>`}

function mgRecup(id){const s=MANGA.find(x=>x.id==id);if(!s||!mgRwOk(s))return;const r=s.rw;
 if(r.pieces)SV.pieces+=r.pieces;if(r.orbs)SV.orbs+=r.orbs;if(r.tickets)addTickets(r.tickets);
 mgSv().rw.push(id);sv();showManga("🎉 Récompense récupérée : "+mgRwTxt(r))}

/* grand aperçu d'un tome + bouton « fond d'écran » */
function mgVoir(id,i){const s=MANGA.find(x=>x.id==id);if(!s||!mgA(s,i))return;const fid="manga-"+id+"-"+i,f=SV.fonds||(SV.fonds={a:[],u:{}}),on=f.u&&f.u.tous==fid;
 const o=document.createElement("div");o.className="mgov";o.onclick=e=>{if(e.target==o)o.remove()};
 o.innerHTML=`<div class="mgbig"><div class="mgcv big"><img src="${mgImg(s,i)}" alt="" onerror="this.remove()"><span class="mgph"><b>${s.n}</b>Tome ${i}</span></div>
 <b>${s.n} · Tome ${i}</b><div class="act"><button onclick="this.closest('.mgov').remove()">Fermer</button><button class="mggo" onclick="mgFond('${fid}');this.closest('.mgov').remove()">${on?"Retirer le fond d’écran":"🖼️ Mettre en fond d’écran"}</button></div></div>`;
 document.body.appendChild(o)}
function mgFond(fid){const f=SV.fonds||(SV.fonds={a:[],u:{}});f.u=f.u&&f.u.tous==fid?{}:{tous:fid};sv();showManga(f.u.tous?"🖼️ Fond d’écran appliqué partout.":"Fond d’écran retiré.")}

/* pour js/fonds-menus.js : les tomes obtenus sont des fonds d'écran possédés */
function mangaFonds(){const l=[];MANGA.forEach(s=>s.defis.forEach((_,k)=>{if(mgA(s,k+1))l.push(["manga-"+s.id+"-"+(k+1),s.n+" · Tome "+(k+1),0,mgImg(s,k+1)])}));return l}

/* ---- icône 📚 sur l'accueil (sous l'icône 🔑 Code) ---- */
function mgIcone(){const menu=$("menu");if(!menu.querySelector(":scope>.mb"))return;let b=menu.querySelector(":scope>.mgi");
 if(!b){b=document.createElement("button");b.className="dbi mgi"+(typeof advOn=="function"&&advOn()?"":" noadv");b.setAttribute("aria-label","Bibliothèque de mangas");b.onclick=()=>showManga();menu.appendChild(b)}
 const n=mgNouv(),h=`<span class="tree">📚</span><span>Manga</span>${n?"<b>!</b>":""}`;if(b.innerHTML!=h)b.innerHTML=h}
/* à chaque changement d'écran : on regarde si un défi vient d'être réussi */
new MutationObserver(()=>{mgCheck();mgIcone()}).observe($("menu"),{childList:true});

/* Rush Battle : le Boss (dernier niveau) vaincu une fois suffit pour le défi */
if(typeof rushGive=="function"&&typeof RUSH_LEVELS!="undefined"){const base=rushGive;rushGive=function(r){base.apply(this,arguments);if(r===RUSH_LEVELS[RUSH_LEVELS.length-1].rw){mgSv().rush=1;sv();mgCheck()}}}
/* Rush Battle déjà battu cette semaine avant la mise à jour */
if(typeof RUSH_LEVELS!="undefined"&&SV.rush&&(SV.rush.claimed||[]).includes(RUSH_LEVELS.length-1)&&!mgSv().rush){mgSv().rush=1;sv()}

/* au chargement : tomes des défis déjà réussis, sans message */
mgCheck(true);mgIcone();
