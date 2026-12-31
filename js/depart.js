/* ===== Choix de l'équipe de départ, juste après le tutoriel ===== */
/* SV.depart : absent (nouveau joueur), "attente" (tuto fini, choix à faire), "saiyan", "royale" ou "ancien" (compte d'avant cette option) */
(()=>{
const EQ={
 saiyan:{n:"Saga Z - Saiyan",tag:"Simple et puissante",ids:["goku","ten","yaj"],
  txt:"Son Goku gagne <b>ATK +10 par allié Saga Z - Saiyan</b>, et Yajirobé frappe plus fort au Contact. Idéale pour débuter : il suffit d’attaquer."},
 royale:{n:"Lignée Royale",tag:"Plus stratégique",ids:["zxixgvglsv8","ivy1rsrqdkg","bulma"],
  txt:"Vegeta gagne <b>ATK +15</b> et Bulma renforce ses Énergies. Garde le <b>Roi Vegeta en retrait jusqu’au 3e tour</b> pour booster toute l’équipe."}
};
const ALL=Object.values(EQ).flatMap(e=>e.ids);
/* Comptes existants : ils gardent leur équipe, pas de choix imposé */
if(!SV.depart&&((SV.tuto&&SV.tuto.fight)||(SV.stats.fights||0)>0||(SV.story.cleared||[]).length)){SV.depart="ancien";sv()}

const nom=id=>(D.find(c=>c.id==id)||{}).n||id;
function show(){if(document.getElementById("dpov"))return;const o=document.createElement("div");o.id="dpov";o.className="tuov dpov";
 o.innerHTML=`<div class="tubx dpbx"><h2>🐉 Choisis ton équipe de départ</h2><p class="dpin">Elle sera ta première équipe. L’autre reste à gagner plus tard avec les <b>invocations</b>.</p><div class="dpl">${Object.entries(EQ).map(([k,e])=>`<div class="dpe"><h3>${e.n}</h3><span class="dptg">${e.tag}</span><div class="dpc">${e.ids.map(i=>`<figure><img src="${IMG[i]}" alt="${nom(i)}"><figcaption>${nom(i)}</figcaption></figure>`).join("")}</div><p>${e.txt}</p><div class="tuac"><button onclick="dpChoisir('${k}')">Choisir</button></div></div>`).join("")}</div></div>`;
 document.body.appendChild(o)}
window.dpChoisir=k=>{const e=EQ[k];if(!e)return;
 /* on retire les persos de départ de l'autre équipe : ils restent invocables */
 SV.owned=[...new Set(SV.owned.filter(i=>!ALL.includes(i)||e.ids.includes(i)).concat(e.ids))];
 SV.team=e.ids.slice();SV.depart=k;sv();document.getElementById("dpov")?.remove();
 if(typeof showMenu=="function")showMenu();if(typeof mgToast=="function")mgToast("🎉 Équipe "+e.n+" prête !")};
window.dpAttente=()=>{if(!SV.depart){SV.depart="attente";sv()}};
/* l'écran s'ouvre dès qu'on est sur le menu, sans autre fenêtre du tuto par-dessus */
setInterval(()=>{try{if(SV.depart!="attente")return;const m=document.getElementById("menu");if(!m||m.style.display!="flex")return;if(document.getElementById("tuov")||document.getElementById("tutip"))return;show()}catch(e){}},600);
})();
