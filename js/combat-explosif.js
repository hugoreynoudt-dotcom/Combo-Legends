const CX_IMG="images/evenements/combat-explosif.jpg";
/* Événements du Combat Explosif : ajouter ici {n:"Nom",go:()=>openEvent("id")} */
const CX_LIST=[];
EVENTS.push({id:"broly",n:"Le terrifiant Saiyan Légendaire",from:"2026-12-08",to:null,bp:"65%",info:"Un combat 3 contre 3 contre Broly, Freezer et Slug.",c1:"#1c3d0a",c2:"#d4c017",img:"images/evenements/le-terrifiant-saiyan-legendaire.jpg",fight:{id:"br1",team:["0y0bj1pnzek","xk8jao593vx","1vzjb0b3que"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});
EVENTS.push({id:"legendes",n:"Les Légendes Ancestrale",from:"2026-12-08",to:null,info:"Un combat 3 contre 3 contre Bardock, Toma et Sélipa.",c1:"#7a1830",c2:"#d4a017",img:"images/evenements/les-legendes-ancestrale.jpg",fight:{id:"lg1",team:["ibma1iehq4q","gwg4e1jikqb","o4j6aa3j8d6"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});
EVENTS.push({id:"futur",n:"Futur désespéré",from:"2026-12-08",to:null,info:"Un combat 3 contre 3 contre Black Goku, C17 et C18.",c1:"#1f5a1a",c2:"#6a2a8c",img:"images/evenements/futur-desespere.jpg",fight:{id:"fu1",team:["pcz9exyb20a","c17","c18"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});
EVENTS.push({id:"commando",n:"Commando unifiée",from:"2026-12-08",to:null,info:"Un combat 3 contre 3 contre Ginyu, Guldo et Jeese.",c1:"#3a1a6e",c2:"#2f8c3a",img:"images/evenements/commando-unifiee.webp",fight:{id:"cm1",team:["ginyu","guldo","jeese"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});
EVENTS.push({id:"namek",n:"Pouvoir Namek",from:"2026-12-08",to:null,info:"Un combat 3 contre 3 contre Piccolo, Piccolo Daimao et Nail.",c1:"#2f7d32",c2:"#b9c4cc",img:"images/evenements/pouvoir-namek.webp",fight:{id:"pn1",team:["piccoloz","daimao","nail"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});
EVENTS.push({id:"guerrier",n:"Guerrier de la Terre",from:"2026-12-08",to:null,info:"Un combat 3 contre 3 contre Son Goku, Oob et Pan.",c1:"#c2528c",c2:"#e8a34a",img:"images/evenements/guerrier-de-la-terre.webp",fight:{id:"gt1",team:["gokugt","oob","pan"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});
EVENTS.push({id:"armee",n:"Combattant Armée",from:"2026-12-08",to:null,info:"Un combat 3 contre 3 contre Hyper Méga Rild, Guprei et Gyumao.",c1:"#1f7a9c",c2:"#7fd6e6",img:"images/evenements/combattant-armee.webp",fight:{id:"ca1",team:["rild","guprei","gyumao"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});
EVENTS.push({id:"patrouilleurs",n:"Les Patrouilleurs du temps",from:"2026-12-08",to:null,info:"Un combat 3 contre 3 contre Chronoa, Son Goku Xeno et Son Gohan Xeno.",c1:"#0b3a6e",c2:"#e8a34a",img:"images/evenements/les-patrouilleurs-du-temps.webp",fight:{id:"pv1",team:["chronoa","gokuxeno","gohanxeno"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});
EVENTS.push({id:"descend",n:"Guerrier descend",from:"2026-12-01",to:null,info:"Un combat 3 contre 3 contre Son Gohan, Son Goten et Pan.",c1:"#4a2a8c",c2:"#3fa3e8",img:"images/evenements/guerrier-descend.webp",fight:{id:"gd1",team:["gohanboo","gotenboo","pandbs"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});
const CX_IDS=["protecteur","sangroyale","broly","legendes","futur","commando","namek","guerrier","armee","patrouilleurs","descend"];let CXF=false;
/* Protecteur de la Terre : niveau 1 dans la liste principale, niveau 2 dans Combat Explosif */
const PT=EVENTS.find(e=>e.id=="protecteur"),PT_LV=PT.levels.slice(),cxOpen=openEvent;
PT.info=PT.info.replace(/ Choisissez le niveau 1.*$/,"");
const PT_V=[{img:PT.img,info:PT.info},{img:"images/evenements/protecteur-niveau-2.jpg",info:"Un combat 3 contre 3 classique."}];
const ptSet=cx=>Object.assign(PT,PT_V[cx?1:0]);
openEvent=function(id){if(id=="protecteur")ptSet(CXF),PT.levels=[PT_LV[CXF?1:0]];return cxOpen(id)};
const cxBase=showEvents,cxMenu=showMenu;
function showCX(){CXF=true;ptSet(true);$("menu").innerHTML=`<div class="mp wide"><h2>💥 Combat Explosif</h2>${CX_IDS.map(id=>{const e=EVENTS.find(x=>x.id==id);return`<div class="evw" onclick="openEvent('${id}')">${banner(e,`<button class="ib" onclick="event.stopPropagation();evInfo('${id}')">Info</button>`)}</div>`}).join("")}${CX_LOCK.map(e=>`<div class="evw" style="position:relative;cursor:not-allowed" aria-label="${e.n} (verrouillé)"><div style="filter:grayscale(.8) brightness(.45)">${banner(e)}</div><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px">🔒</span></div>`).join("")}<div class="act"><button onclick="CXF=false;showEvents()">Retour</button></div></div>`}
/* Combat Explosif à venir (verrouillés) : créer l’entrée EVENTS + l’ajouter à CX_IDS pour ouvrir */
const CX_LOCK=[
 {n:"Le Tyran et ses Sbires",img:"images/evenements/le-tyran-et-ses-sbires.webp"},
 {n:"Élève et maître de la tortue",img:"images/evenements/eleve-et-maitre-de-la-tortue.webp"},
 {n:"Pouvoirs des Démons",img:"images/evenements/pouvoirs-des-demons.webp"}
];
showMenu=function(m){CXF=false;return cxMenu(m)};
/* Missions du Combat Explosif, regroupées dans un seul dossier */
const cxClear=evClear;
evClear=function(){if(EVF)SV.stats["cx_"+EVF.id]=1;return cxClear()};
(()=>{const out=[];
[["Protecteur de la Terre",null,["pt_m2","pt_m4"]],["Sang Royale","sr1",["e1","e2","e3"]],["Le terrifiant Saiyan Légendaire","br1",[]],["Les Légendes Ancestrale","lg1",[]],["Futur désespéré","fu1",[]],["Commando unifiée","cm1",[]],["Pouvoir Namek","pn1",[]],["Guerrier de la Terre","gt1",[]],["Combattant Armée","ca1",[]],["Les Patrouilleurs du temps","pv1",[]],["Guerrier descend","gd1",[]]].forEach(([n,f,old],lv)=>{
if(f){const id="cx_"+f;MIS.push({id,t:n+" – terminer l’événement",k:id,n:1,r:"pieces",q:50});MTY[id]="Événements";old=[id,...old]}
old.forEach(id=>{const m=MIS.find(x=>x.id==id);if(!m)return;m.r=lv%2==0?"orbs":"tickets";m.q=5;
if(id=="pt_m2")m.t=n+" – terminer l’événement";else if(id=="pt_m4")m.t=n+" – gagner sans esquiver";else if(!id.startsWith("cx_"))m.t=m.t.replace(" : "," – ");
MGRP[id]="💥 Combat Explosif";out.push(m)})});
out.forEach(m=>MIS.splice(MIS.indexOf(m),1));MIS.push(...out)})();
showEvents=function(){if(CXF)return showCX();ptSet(false);cxBase();if(ET!="cur")return;document.querySelectorAll("#menu .evw").forEach(d=>{if(CX_IDS.filter(i=>i!="protecteur").some(id=>(d.getAttribute("onclick")||"").includes("'"+id+"'")))d.remove()});const t=document.querySelector("#menu .tabs");if(t)t.insertAdjacentHTML("afterend",`<div class="evw" onclick="showCX()" style="margin-bottom:10px"><img src="${CX_IMG}" alt="Combat Explosif" style="width:100%;height:auto;aspect-ratio:4/1;object-fit:cover;display:block;border-radius:14px;border:1px solid rgba(255,255,255,.12);box-shadow:0 6px 18px rgba(0,0,0,.45)"></div>`)};

/* Ancien nom de rareté : conserver la progression des achats */
{const o="buy_Exclusif aux "+"événements",k="buy_Common Limited";if(SV.stats[o]){SV.stats[k]=(SV.stats[k]||0)+SV.stats[o];delete SV.stats[o];sv()}}

/* Événements verrouillés (boss et missions à venir) : retirer la ligne et créer l’entrée EVENTS pour ouvrir */
const EV_LOCK=[
 {n:"Combat Explosif 2",tab:"soon",img:"images/evenements/combat-explosif-2.webp"}
];
{const base=showEvents;showEvents=function(){base();if(CXF)return;const l=EV_LOCK.filter(e=>e.tab==ET),a=document.querySelector("#menu .act");if(!l.length||!a)return;
 document.querySelectorAll("#menu .inf").forEach(d=>{if(d.textContent=="Aucun événement.")d.remove()});
 a.insertAdjacentHTML("beforebegin",l.map(e=>`<div class="evw" style="position:relative;cursor:not-allowed" aria-label="${e.n} (verrouillé)"><div style="filter:grayscale(.8) brightness(.45)">${banner(e)}</div><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px">🔒</span></div>`).join(""))}}

/* Onglets défilants : garder l’onglet actif visible après un changement de page */
new MutationObserver(()=>document.querySelectorAll("#menu .tabs:not(.ivt):not([data-vu])").forEach(t=>{t.dataset.vu=1;const b=t.querySelector(".on");if(b)t.scrollLeft=b.offsetLeft-t.offsetLeft-(t.clientWidth-b.offsetWidth)/2})).observe(document.getElementById("menu"),{childList:true,subtree:true});
