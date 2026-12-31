/* ===== Vœux de Shenron (1 par mois) : modifie ici la liste des vœux ===== */
const shIc=(u,s)=>`<img src="${u}" alt="" style="height:${s||32}px;width:auto;max-width:56px;object-fit:contain;vertical-align:middle">`;
const SH_WISHES=[
 {id:"bv",t:"5 Bleus + 5 Violets",ic:()=>shIc(CRY.bleu)+shIc(CRY.violet),give:()=>{SV.res.bleu+=5;SV.res.violet+=5}},
 {id:"irise",t:"5 Cristaux Irisés",ic:()=>shIc(CRY.irise),give:()=>{SV.res.irise+=5}},
 {id:"orbs",t:"50 Pièces Dragon",ic:()=>ORB,give:()=>{SV.orbs+=50}},
 {id:"tickets",t:"15 tickets",ic:()=>TKI,give:()=>{addTickets(15)}},
 {id:"sleeve",t:"Protection Shenron doré",ic:()=>shIc((PROTECTIONS.find(s=>s.id=="shenron_or")||{}).img,44),owned:()=>SV.protections.includes("shenron_or"),give:()=>{SV.protections.push("shenron_or")}}
];
function shenronButtons(){return SH_WISHES.map(w=>{const off=w.owned&&w.owned();return`<button ${off?"disabled":""} onclick="shenronWish('${w.id}',this)" style="display:flex;align-items:center;gap:8px;text-align:left">${w.ic()}<span>${w.t}${off?" (déjà possédée)":""}</span></button>`}).join("")}
function shenronWish(id,el){if(shUsed())return;const w=SH_WISHES.find(x=>x.id==id);if(!w||(w.owned&&w.owned()))return;
 w.give();SV.shenron=moKey();SV.stats.shenron=1;sv();el.closest(".coin-ov").remove();
 const o=document.createElement("div");o.className="coin-ov";
 o.innerHTML=`${SHENRON_IMG?`<img src="${SHENRON_IMG}" alt="Shenron" style="width:min(92cqw,520px);max-height:22vh;object-fit:contain;filter:drop-shadow(0 0 18px #3cff7a)">`:`<div style="font-size:90px">🐉</div>`}<div class="rcp"><h2>Ton souhait est exaucé !</h2><p style="font-style:italic;margin:0;font-size:15px">« Adieu ! »</p><div>${w.ic()} ${w.t}</div><button onclick="this.closest('.coin-ov').remove();showDBalls()">OK</button></div>`;
 document.body.appendChild(o);shenronSay("Ton souhait est exaucé. Adieu !")}
