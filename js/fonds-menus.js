/* ===== Fonds d'écran par menu (téléphone) =====
   Pour changer un fond : modifier l'image ou les réglages sur sa ligne.
   [titre du menu, image, position, taille, couleur d'ambiance] */
(()=>{
/* TES PROPRES IMAGES : dépose-les dans images/fonds/perso/
   puis écris leur chemin, par exemple "images/fonds/perso/mon-fond.jpg".
   Accueil : remplis la ligne ci-dessous (vide = fond d'origine). */
const ACCUEIL="images/fonds/accueil-mobile.webp";
const I="images/invocation/",H="images/histoire/";
const FONDS=[
 [/invocation|invocables|portail/i, I+"chronoa.webp","62% center","cover","#3b2470"],
 [/dragon balls|shenron/i,          "images/fonds/shenron.webp","center bottom","100% auto","#0d3b22"],
 [/alternative/i,                   I+"fu.webp","center","cover","#2a1a66"],
 [/histoire|chapitre/i,             H+"z11.webp","60% center","cover","#3a1460"],
 [/événement|explosif/i,            I+"vegetto-xeno.webp","center bottom","auto 62%","#5a1420"],
 [/mission/i,                       I+"ssj.webp","right bottom","auto 62%","#5c4308"],
 [/boutique|marché|protection/i,    I+"aeos.webp","68% center","cover","#0c3355"],
 [/équipe|personnage/i,             I+"goku-xeno.webp","center bottom","auto 62%","#4a1040"],
 [/capsule|cadeau|code|avent/i,     I+"ssj3.webp","right bottom","auto 58%","#5a3208"],
 [/réglage|fonds d.écran|musique|règles|qui est/i,I+"ssj4.webp","right bottom","auto 58%","#1d2b45"]
];
const menu=document.getElementById("menu");
/* FONDS À ACHETER : [identifiant, nom, prix en pièces dorées]
   Image : images/fonds/boutique/identifiant.webp */
const VENTE=[
 ["bardock","Bardock",400],
 ["goku-coucher-de-soleil","Goku au couchant",400],
 ["gohan-kamehameha","Gohan Kamehameha",400],
 ["heroes-pop","Heroes Pop",400],
 ["trio-heroes","Trio des héros",400],
 ["goku-ultra-instinct","Goku Ultra Instinct",400],
 ["equipe-heroes","Équipe Heroes",400],
 ["tournoi-du-pouvoir","Choc des titans",400],
 ["universe-mission","Universe Mission",400],
 ["ultra-god-mission","Ultra God Mission",400],
 ["big-bang-mission","Big Bang Mission",400],
 ["meteor-mission","Meteor Mission",400]
];
/* FONDS OFFERTS (jamais vendus) : [identifiant, nom]. Image : images/fonds/boutique/identifiant.webp
   noel-2026 : offert avec le personnage du 24 décembre (calendrier de l'Avent). */
const OFFERTS=[
 ["noel-2026","Super Dragon Ball Heroes"]
];
/* + les tomes de manga obtenus (js/manga.js) : [identifiant, nom, 0, image] */
const MANGAF=()=>typeof mangaFonds=="function"?mangaFonds():[];
const TOUS_=()=>VENTE.concat(OFFERTS,MANGAF());
const possede=id=>etat().a.includes(id)||MANGAF().some(v=>v[0]==id);
const MENUS=["Invocations","Dragon Balls","Histoires alternatives","Histoire","Événements","Missions","Marché","Équipe et personnages","Capsule, cadeaux, code","Réglages"];
const img=id=>{const m=MANGAF().find(v=>v[0]==id);return m?m[3]:`images/fonds/boutique/${id}.webp`};
const etat=()=>{const e=SV.fonds||(SV.fonds={a:[],u:{}});return e};
/* un seul fond choisi, appliqué partout */
function choix(){const id=etat().u.tous;return id&&possede(id)?id:null}
function style(el,nom,val){if(el.style.getPropertyValue(nom)!==val)el.style.setProperty(nom,val)}
function maj(){
 const mb=menu.querySelector(":scope>.mb");
 const wb=menu.querySelector(":scope>.wkb");
 if(mb&&weekEnd()&&!wb){const d=document.createElement("div");d.className="wkb";d.textContent="🎉 Week-end bonus : +50 % de pièces dorées";menu.appendChild(d)}
 else if(wb&&(!mb||!weekEnd()))wb.remove();
 const p=menu.querySelector(":scope>.mp");
 if(mb||!p){const acc=mb?(choix("accueil")?img(choix("accueil")):ACCUEIL):"";
  menu.classList.toggle("fda",!!acc);
  if(acc)style(menu,"--fd-acc",`url("../${acc}")`)}
 if(!p)return;
 const h=p.querySelector("h2"),titre=h?h.textContent:"";
 /* un écran sans titre reconnu (détail d'un événement…) garde le fond précédent */
 let i=FONDS.findIndex(x=>x[0].test(titre));
 if(i<0)i=maj.dernier;
 if(i!==undefined)maj.dernier=i;
 const f=FONDS[i]||["","","center","cover","#1d2b45"],c=choix(String(i));
 /* pas de fond par défaut : seuls les fonds achetés et choisis s'affichent */
 /* le fond choisi couvre aussi tout l'écran derrière le menu */
 menu.classList.toggle("fda",!!c);
 if(c)style(menu,"--fd-acc",`url("../${img(c)}")`);
 if(!c){p.classList.remove("fd");return}
 p.classList.add("fd");
 style(p,"--fd-img",`url("../${c?img(c):f[1]}")`);
 style(p,"--fd-pos",c?"center":f[2]);
 style(p,"--fd-taille",c?"cover":f[3]);
 style(p,"--fd-teinte",f[4]);
}
/* Marché : onglet « Fonds d'écran » (acheter), comme les Protections.
   Réglages : bouton « Fonds d'écran » pour choisir où afficher les fonds possédés. */
function fondsMarket(){
 const e=etat(),g=document.getElementById("grid");if(!g)return;
 g.classList.add("fdm");/* aperçus tous de la même taille (voir css/fonds-menus.css) */
 const l=VENTE.filter(v=>!e.a.includes(v[0]));
 g.innerHTML=l.map(([id,n,prix])=>`<div><img src="${img(id)}" alt="${n}"><span>${n}<br><img class="ri" src="${COIN}">${prix}</span><button ${SV.pieces>=prix?"":"disabled"} data-buy="${id}">Acheter</button></div>`).join("")||"Aucun fond d’écran disponible pour le moment.";
 g.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{const [id,n,prix]=VENTE.find(v=>v[0]==b.dataset.buy);if(e.a.includes(id)||SV.pieces<prix)return;SV.pieces-=prix;e.a.push(id);sv();V.msg=n+" ajouté à vos fonds d’écran ! Choisissez-le dans Réglages.";drawPanel()});
 drawSel();
}
function showFonds(msg){
 const e=etat(),l=TOUS_().filter(v=>possede(v[0])),on=choix();
 menu.innerHTML=`<div class="mp wide"><h2>🖼️ Fonds d’écran</h2><div class="rb2">${resBar()}</div><div class="inf">${msg||(l.length?"Touchez un fond pour l’appliquer partout. Touchez-le de nouveau pour le retirer.":"Vous n’avez aucun fond d’écran. Achetez-en dans le Marché, onglet Fonds d’écran.")}</div><div class="fdg">${l.map(([id,n])=>`<button type="button" class="fdc${on==id?" on":""}" data-id="${id}" aria-pressed="${on==id}"><img src="${img(id)}" alt=""><b>${on==id?"✔ ":""}${n}</b></button>`).join("")}</div><div class="act"><button type="button" data-retour>Retour</button></div></div>`;
 menu.querySelectorAll(".fdc").forEach(b=>b.onclick=()=>{const id=b.dataset.id,n=TOUS_().find(v=>v[0]==id)[1];if(choix()==id){e.u={};sv();showFonds(n+" retiré.")}else{e.u={tous:id};sv();showFonds(n+" appliqué partout.")}});
 menu.querySelector("[data-retour]").onclick=()=>showSettings();
}
{const dp=drawPanel;drawPanel=function(){dp();
 if(V.mode!="market")return;
 const t=menu.querySelector(".tabs");if(!t||t.querySelector("[data-fonds]"))return;
 const b=document.createElement("button");b.type="button";b.dataset.fonds=1;b.textContent="Fonds d’écran";
 b.className=V.mt=="fonds"?"on":"";b.onclick=()=>{V.mt="fonds";V.msg="";drawPanel()};
 const sl=[...t.children].find(x=>x.textContent=="Protections");
 if(sl)sl.after(b);else t.appendChild(b);
}}
{const dg=drawGrid;drawGrid=function(){if(V.mode=="market"&&V.mt=="fonds")return fondsMarket();const g=document.getElementById("grid");if(g)g.classList.remove("fdm");return dg.apply(this,arguments)}}
{const ss=showSettings;showSettings=function(){ss.apply(this,arguments);
 const l=menu.querySelector(".setl");if(!l||l.querySelector("[data-fonds]"))return;
 const b=document.createElement("button");b.type="button";b.dataset.fonds=1;b.textContent="🖼️ Fonds d’écran";b.onclick=()=>showFonds();
 const p=[...l.children].find(x=>/Protections/.test(x.textContent));
 if(p)p.after(b);else l.prepend(b);
}}
/* joueurs qui ont déjà le personnage du 24 décembre : on leur donne aussi son fond d'écran */
if(typeof ADV_CHAR!="undefined"&&SV.owned.includes(ADV_CHAR)&&!etat().a.includes("noel-2026")){etat().a.push("noel-2026");sv()}
new MutationObserver(maj).observe(menu,{childList:true,subtree:true});
maj();
})();
