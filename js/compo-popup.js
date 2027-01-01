/* ===== Compositeur d'équipe : pop-up « Composition d'équipe actuelle » =====
   Quand on appuie sur « Ajouter à l’équipe » dans la fiche d'un perso, une pop-up montre les 3 emplacements
   de l'équipe en cours (les emplacements libres sont affichés vides).
   « Fermer » ferme la pop-up et ramène à la librairie de personnages, à l'endroit exact où on était
   avant d'ouvrir la fiche (plus besoin de redescendre). « Retour » dans la fiche ramène aussi à cet endroit.

   Rien n'est enregistré tant qu'on n'appuie pas sur « Enregistrer » dans le compositeur (comme avant).
   POUR RETIRER : supprimer la ligne <script src="js/compo-popup.js"></script> dans index.html (et ce fichier). */
(()=>{
const mp=()=>document.querySelector("#menu .mp");

/* 1. on retient la position dans la librairie juste avant d'ouvrir la fiche d'un perso
      (V est remis à zéro à chaque ouverture du compositeur, donc la position ne traîne pas) */
const basePick=pick;
pick=function(id){if(V.mode=="team"){const m=mp();V._pos=m?m.scrollTop:0}return basePick.apply(this,arguments)};

/* 2. en revenant à la librairie (Fermer ou Retour), on se replace à cette position */
const baseDraw=drawPanel;
drawPanel=function(){const r=baseDraw.apply(this,arguments);
 const y=V.mode=="team"?V._pos:null,m=mp();
 if(y&&m){m.scrollTop=y;
  /* les images se chargent après : on se recale quand elles ont pris leur place */
  m.querySelectorAll("#grid img").forEach(i=>{if(!i.complete)i.addEventListener("load",()=>{if(m.isConnected&&m.scrollTop<y)m.scrollTop=y},{once:true})})}
 return r};

/* 3. après un ajout réussi : la pop-up */
const baseToggle=toggle;
toggle=function(id){const avant=V.sel.length,etait=V.sel.includes(id);
 const r=baseToggle.apply(this,arguments);
 if(V.mode=="team"&&!etait&&V.sel.length>avant)cpOuvrir();
 return r};

function cpOuvrir(){
 document.getElementById("cpov")?.remove();
 const o=document.createElement("div");o.id="cpov";o.className="coin-ov";
 o.innerHTML=`<div class="rcp cpbx"><h2>Composition d’équipe actuelle</h2>${teamSlots(V.sel)}<div class="cpn">${V.sel.length}/3</div><button class="cpf" onclick="cpFermer()">Fermer</button></div>`;
 document.body.appendChild(o)}
window.cpFermer=()=>{document.getElementById("cpov")?.remove();drawPanel()};

document.head.insertAdjacentHTML("beforeend",`<style>
.cpbx{width:min(92%,420px)}.cpbx h2{margin:0 0 12px;font-size:20px}
.cpbx .tsl{margin:0 auto;width:100%;align-self:stretch}
.cpbx .tsl .sl{flex:1 1 0;min-width:0}.cpbx .tsl .sl img{width:100%;height:auto;vertical-align:top}.cpn{margin:8px 0 14px;opacity:.8;font-size:13px}
.cpbx .cpf{display:block;margin:0 auto;min-width:140px}
</style>`);
})();
