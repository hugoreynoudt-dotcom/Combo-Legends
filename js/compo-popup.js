/* ===== Compositeur d'équipe : pop-up « Composition d'équipe actuelle » =====
   Quand on appuie sur « Ajouter à l’équipe » dans la fiche d'un perso, une pop-up montre les 3 emplacements
   de l'équipe en cours (les emplacements libres sont affichés vides).
   « Fermer » ferme la pop-up et ramène à la librairie de personnages, à l'endroit exact où on était
   avant d'ouvrir la fiche (plus besoin de redescendre). « Retour » dans la fiche ramène aussi à cet endroit.

   Équipe DÉJÀ complète (3/3) + « Ajouter à l’équipe » sur un autre perso : la pop-up s'ouvre en mode échange.
   Toucher une des 3 cartes la remplace par le nouveau perso (même emplacement) ; « Fermer » ne change rien.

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
 /* 4. équipe DÉJÀ complète + « Ajouter » sur un perso possédé hors équipe : pop-up d'échange
       (à la place du message « 3 personnages maximum ») */
 if(V.mode=="team"&&!etait&&avant>=3&&SV.owned.includes(id)){V.msg="";showDetail(id);cpOuvrir(id);return}
 const r=baseToggle.apply(this,arguments);
 if(V.mode=="team"&&!etait&&V.sel.length>avant)cpOuvrir();
 return r};

/* nv : id du perso à faire entrer (mode échange) ; sans nv, simple affichage de l'équipe */
function cpOuvrir(nv){
 document.getElementById("cpov")?.remove();
 const o=document.createElement("div");o.id="cpov";o.className="coin-ov";
 const c=nv&&D.find(x=>x.id==nv);
 o.innerHTML=`<div class="rcp cpbx"><h2>Composition d’équipe actuelle</h2>`
  +(c?`<div class="cpnv"><img src="${IMG[nv]}" alt="${c.n}"><span>Ton équipe est complète.<br>Touche une carte pour la remplacer par <b>${c.n}</b>.</span></div>`:"")
  +`<div class="${c?"cpsw":""}">${teamSlots(V.sel)}</div><div class="cpn">${V.sel.length}/3</div><button class="cpf" onclick="cpFermer()">Fermer</button></div>`;
 document.body.appendChild(o);
 if(c)o.querySelectorAll(".tsl .sl").forEach((s,i)=>{s.title="Remplacer par "+c.n;s.insertAdjacentHTML("beforeend",'<b class="cpx">⇄</b>');s.onclick=()=>cpEchange(i,nv)})}
/* échange : le nouveau perso prend la place exacte de l'ancien, puis on montre l'équipe mise à jour */
function cpEchange(i,nv){if(V.sel.length<3||V.sel.includes(nv))return;V.sel[i]=nv;showDetail(nv);cpOuvrir()}
window.cpFermer=()=>{document.getElementById("cpov")?.remove();drawPanel()};

document.head.insertAdjacentHTML("beforeend",`<style>
.cpbx{width:min(92%,420px)}.cpbx h2{margin:0 0 12px;font-size:20px}
.cpbx .tsl{margin:0 auto;width:100%;align-self:stretch}
.cpbx .tsl .sl{flex:1 1 0;min-width:0}.cpbx .tsl .sl img{width:100%;height:auto;vertical-align:top}.cpn{margin:8px 0 14px;opacity:.8;font-size:13px}
.cpbx .cpf{display:block;margin:0 auto;min-width:140px}
.cpnv{display:flex;align-items:center;gap:10px;text-align:left;font-size:13px;line-height:1.35;margin:0 0 12px;align-self:stretch}
.cpnv img{width:46px!important;height:auto!important;border-radius:6px;flex:none}
.cpsw{width:100%;align-self:stretch}.cpsw .sl{cursor:pointer;position:relative;transition:transform .12s}
.cpsw .sl:hover,.cpsw .sl:active{transform:scale(1.04)}.cpsw .sl img{outline:2px dashed #ffd54a;outline-offset:2px;border-radius:6px}
.cpsw .cpx{position:absolute;top:38%;left:50%;transform:translate(-50%,-50%);width:34px;height:34px;border-radius:50%;background:#ffd54acc;color:#1a1f3a;display:grid;place-items:center;font-size:20px;box-shadow:0 2px 8px #000a}
</style>`);
})();
