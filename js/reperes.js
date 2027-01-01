/* ===== Repères visuels du Compositeur d'équipe (outil de travail, AUCUN effet sur le jeu) =====
   Affiche un code lettre + chiffre (A1, A2 … A9, B1 … Z9, puis A1# … Z9#) sur chaque zone et chaque sprite
   de l'écran « Compositeur d'équipe », pour pouvoir en parler facilement (« déplace B3 sous A7 »).

   SANS RISQUE POUR LE JEU :
   - les repères sont dessinés sur un calque transparent posé par-dessus l'écran (#rp-calque) ;
   - ce calque ne capte aucun clic (pointer-events:none) et ne modifie, n'ajoute ni ne déplace
     aucun élément du jeu : il lit seulement leur position ;
   - aucune fonction du jeu n'est remplacée, rien n'est enregistré dans la sauvegarde.

   VISIBILITÉ (actuellement : MASQUÉS pour tout le monde) :
   - pour les réafficher pour tout le monde : mettre REPERES_ACTIF à true ci-dessous ;
   - pour les voir juste sur son appareil, sans rien changer au code : ouvrir le site avec ?reperes
     à la fin de l'adresse (ex : …/Combo-Legends/?reperes).
   POUR TOUT RETIRER : supprimer la ligne <script src="js/reperes.js"></script> dans index.html (et ce fichier).

   Dans la console du navigateur : REPERES.liste() affiche le tableau code → élément. */
(()=>{
const REPERES_ACTIF=false;
if(!REPERES_ACTIF&&!/[?&]reperes\b/.test(location.search))return;

/* ce qui reçoit un repère, dans l'ordre de lecture de l'écran.
   z = zone (cadre en pointillés, étiquette orange) · s = sprite / élément (étiquette cyan) */
const CIBLES=[
 ["h2","z","Titre de l'écran"],
 ["#sel","z","Bloc du haut (équipe + équipes préfaites)"],
 ["#sel > .inf","z","Encadré"],
 [".sech","z","Ligne de titre d'encadré"],
 [".sech b","s","Titre d'encadré"],
 [".sech .cnt,.sech small","s","Compteur"],
 [".tsl","z","Emplacements de l'équipe"],
 [".tsl > .sl","s","Emplacement d'équipe"],
 [".prs","z","Équipes préfaites"],
 [".prg","z","Carrousel des équipes préfaites"],
 [".prar","s","Flèche du carrousel"],
 [".prc","s","Équipe préfaite affichée"],
 [".prc button","s","Bouton d'équipe préfaite"],
 [".prdots","s","Points du carrousel"],
 [".flt","z","Filtres"],
 [".flt input","s","Recherche"],
 [".flt select","s","Filtre"],
 ["#grid","z","Librairie de personnages"],
 ["#grid > div","s","Carte de personnage"],
 [".act","z","Boutons du bas"],
 [".act button","s","Bouton"]
];
const LET="ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const code=i=>{const t=Math.floor(i/234),r=i%234;return LET[Math.floor(r/9)]+(r%9+1)+"#".repeat(t)};

const st=document.createElement("style");
st.textContent=`#rp-calque{position:fixed;pointer-events:none;z-index:2147483000;overflow:hidden}
#rp-calque .rpz{position:absolute;border:1.5px dashed rgba(255,150,40,.9);border-radius:6px;box-sizing:border-box}
#rp-calque .rpt{position:absolute;font:700 10px/1 system-ui,sans-serif;padding:2px 4px;border-radius:4px;white-space:nowrap;box-shadow:0 1px 3px #000a}
#rp-calque .rpt.z{background:#ff9628;color:#1a1000}
#rp-calque .rpt.s{background:#22d3ee;color:#00161a}`;
document.head.appendChild(st);
const calque=document.createElement("div");calque.id="rp-calque";calque.setAttribute("aria-hidden","true");

let liste=[];
const ouvert=()=>{const m=document.getElementById("menu"),h=m&&m.style.display!="none"&&m.querySelector(".mp h2");return h&&/Compositeur d.équipe/.test(h.textContent)?m.querySelector(".mp"):null};
function dessine(){
 const mp=ouvert();
 if(!mp){if(calque.isConnected)calque.remove();liste=[];return}
 if(!calque.isConnected)document.body.appendChild(calque);
 /* tous les éléments ciblés, sans doublon, dans l'ordre du document */
 const vus=new Map();
 CIBLES.forEach(([sel,t,nom])=>mp.querySelectorAll(sel).forEach(el=>{if(!vus.has(el))vus.set(el,{t,nom})}));
 const els=[...vus.keys()].filter(el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0})
  .sort((a,b)=>a===b?0:a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
 /* le calque couvre exactement le cadre de l'écran : rien ne dépasse dehors */
 const vue=mp.getBoundingClientRect();let h="";liste=[];
 Object.assign(calque.style,{left:vue.left+"px",top:vue.top+"px",width:vue.width+"px",height:vue.height+"px"});
 /* mode PC : le body est décalé (centré), on corrige l'écart mesuré */
 const cr=calque.getBoundingClientRect();
 if(Math.abs(cr.left-vue.left)>.5||Math.abs(cr.top-vue.top)>.5)Object.assign(calque.style,{left:(2*vue.left-cr.left)+"px",top:(2*vue.top-cr.top)+"px"});
 els.forEach((el,i)=>{const {t,nom}=vus.get(el),c=code(i),r=el.getBoundingClientRect();
  const txt=(el.querySelector("img")||{}).alt||el.textContent.trim().replace(/\s+/g," ").slice(0,30);
  liste.push({code:c,type:t=="z"?"zone":"sprite",nom,contenu:txt});
  if(r.bottom<vue.top||r.top>vue.bottom)return; /* hors de la partie visible de l'écran */
  const x=Math.round(r.left-vue.left),y=Math.round(r.top-vue.top),yt=Math.max(y,0);
  if(t=="z")h+=`<div class="rpz" style="left:${x}px;top:${y}px;width:${Math.round(r.width)}px;height:${Math.round(r.height)}px"></div>`;
  h+=`<div class="rpt ${t}" style="left:${x+(t=="z"?0:2)}px;top:${yt+(t=="z"?0:2)}px">${c}</div>`});
 calque.innerHTML=h}

/* redessine après chaque changement d'écran, défilement ou redimensionnement (regroupé, toutes les 30 ms au plus) */
let att=0;const bientot=()=>{if(!att)att=setTimeout(()=>{att=0;dessine()},30)};
new MutationObserver(bientot).observe(document.getElementById("menu"),{childList:true,subtree:true,attributes:true,attributeFilter:["style","class"]});
addEventListener("scroll",bientot,true);addEventListener("resize",bientot);
document.addEventListener("load",bientot,true); /* images chargées : les tailles changent */

window.REPERES={liste:()=>{dessine();console.table(liste);return liste.length+" repères"},redessine:dessine};
})();
