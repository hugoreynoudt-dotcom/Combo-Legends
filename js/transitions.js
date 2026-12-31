/* ===== Transitions : glissement entre les menus, zoom à l'entrée en combat ===== */
const TR={prev:"",dir:"fwd"};
/* on retient si on avance (glisse depuis la droite) ou si on revient (depuis la gauche) */
document.addEventListener("click",e=>{const el=e.target.closest&&e.target.closest("button,[onclick]");if(!el)return;TR.dir=/^(Retour|Fermer|Annuler|Quitter)/i.test((el.textContent||"").trim())?"back":"fwd"},true);
new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes){if(n.nodeType!=1)continue;
 if(n.classList.contains("mp")){
  const t=(n.querySelector("h2")||{}).textContent||"";
  /* même titre = simple rafraîchissement (changement d'onglet, achat…) : pas de glissement */
  n.classList.add(t&&t==TR.prev?"trsame":TR.dir=="back"?"trback":"trfwd");TR.prev=t;TR.dir="fwd"}
 else if(n.classList.contains("mb")){n.classList.add("trhub");TR.prev="";TR.dir="fwd"}}}).observe($("menu"),{childList:true});
/* entrée en combat : zoom + petit flash */
let _trApp=false;
new MutationObserver(()=>{const a=$("app"),on=a.style.display=="flex";
 if(on&&!_trApp){a.classList.remove("trbattle");void a.offsetWidth;a.classList.add("trbattle");const f=document.createElement("div");f.className="trflash";document.body.appendChild(f);setTimeout(()=>f.remove(),500)}
 _trApp=on}).observe($("app"),{attributes:true,attributeFilter:["style"]});
