/* ===== Rangées d'onglets qui défilent (Marché, Événements, Missions…) =====
   Quand les onglets dépassent de l'écran :
   - téléphone : on glisse du doigt (déjà le cas) ;
   - PC : la molette fait défiler la rangée, et on peut la faire glisser à la souris ;
   - un fondu sur les bords montre qu'il reste des onglets à gauche ou à droite (css/ajouts.css). */
(()=>{
const SEL="#menu .tabs:not(.ivt)";
let glisse=null; /* rangée en train d'être glissée à la souris */

function bords(t){const m=t.scrollWidth-t.clientWidth;t.classList.toggle("og",t.scrollLeft>2);t.classList.toggle("od",t.scrollLeft<m-2)}

function prepare(t){
 if(t.dataset.ong)return;t.dataset.ong=1;
 t.addEventListener("scroll",()=>bords(t),{passive:true});
 t.addEventListener("wheel",e=>{
  if(t.scrollWidth<=t.clientWidth)return;
  const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
  if(!d)return;
  const avant=t.scrollLeft;t.scrollLeft+=d;
  if(t.scrollLeft!==avant)e.preventDefault(); /* au bout de la rangée, la page défile normalement */
 },{passive:false});
 t.addEventListener("pointerdown",e=>{
  if(e.pointerType!="mouse"||e.button!==0||t.scrollWidth<=t.clientWidth)return;
  glisse={t,x:e.clientX,s:t.scrollLeft,bouge:false};
 });
 /* après un glissement, le relâchement ne doit pas cliquer sur un onglet */
 t.addEventListener("click",e=>{if(t.dataset.glisse){delete t.dataset.glisse;e.stopPropagation();e.preventDefault()}},true);
 bords(t);
 requestAnimationFrame(()=>bords(t)); /* après le placement sur l'onglet actif */
}

addEventListener("pointermove",e=>{
 if(!glisse)return;
 const dx=e.clientX-glisse.x;
 if(!glisse.bouge&&Math.abs(dx)>6){glisse.bouge=true;glisse.t.classList.add("glisse")}
 if(glisse.bouge)glisse.t.scrollLeft=glisse.s-dx;
});
addEventListener("pointerup",()=>{
 if(glisse&&glisse.bouge){const t=glisse.t;t.dataset.glisse=1;t.classList.remove("glisse");setTimeout(()=>delete t.dataset.glisse,0)}
 glisse=null;
});
addEventListener("resize",()=>document.querySelectorAll(SEL).forEach(bords));

const menu=document.getElementById("menu");
new MutationObserver(()=>document.querySelectorAll(SEL).forEach(prepare)).observe(menu,{childList:true,subtree:true});
document.querySelectorAll(SEL).forEach(prepare);
})();
