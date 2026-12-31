/* ===== Boutique du Marché : tickets et capsule mystère (payés en pièces dorées) ===== */
const SHOP={ticketPrice:150,ticketDaily:3,capsulePrice:100,
 /* [chance en %, type, quantité] — le total fait 100 */
 capsule:[[35,"p",50],[30,"p",100],[8,"p",200],[12,"cry",1],[14,"ticket",1],[1,"orb",5]],
 crystals:[["bleu",60],["violet",37],["irise",3]]};
/* limite d'achat : 3 capsules par jour en semaine, 5 le week-end (renouvelée à 8 h) */
const capDaily=()=>typeof weekEnd=="function"&&weekEnd()?5:3;
function capSt(){const k=typeof dqKey=="function"?dqKey():dayKey();if(!SV.capd||SV.capd.d!=k)SV.capd={d:k,c:0};return SV.capd}
const capLeft=()=>Math.max(0,capDaily()-capSt().c);
const dayKey=()=>{const d=new Date();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
function shopSt(){const k=dayKey();if(!SV.shop||SV.shop.d!=k)SV.shop={d:k,t:0};return SV.shop}
function drawShop(){
 const fl=document.querySelector(".flt");if(fl)fl.style.display="none";
 const s=shopSt(),left=SHOP.ticketDaily-s.t,okT=SV.pieces>=SHOP.ticketPrice&&left>0,okC=SV.pieces>=SHOP.capsulePrice&&capLeft()>0;
 const g=$("grid");g.style.display="block";
 g.innerHTML=`<div class="shp"><div class="shc"><div class="shi">${TKI}</div><div class="sht"><b>Ticket</b><small>Pour le Portail à Tickets</small><small>Reste aujourd’hui : ${left}/${SHOP.ticketDaily}</small></div><button ${okT?"":"disabled"} onclick="buyTicket()"><img src="${COIN}" alt="">${SHOP.ticketPrice}</button></div>
 <div class="shc"><div class="shi"><img src="images/ressources/capsule.webp" alt=""></div><div class="sht"><b>Capsule mystère</b><small>Pièces, cristaux, tickets… et très rarement des Pièces Dragon</small><small>Reste aujourd’hui : ${capLeft()}/${capDaily()}</small></div><button id="capbuy" ${okC?"":"disabled"} onclick="openCapsule()"></button></div>
 ${prsBuyCard()}
 <div class="shq"><button onclick="setCap(capQty-1)" aria-label="Moins">−</button><input id="capn" type="number" inputmode="numeric" min="1" aria-label="Quantité de capsules" onchange="setCap(this.value)"><button onclick="setCap(capQty+1)" aria-label="Plus">+</button><button onclick="setCap(capMax())">Max</button></div></div>`;
 setCap(capQty);
}
function buyTicket(){const s=shopSt();if(SV.pieces<SHOP.ticketPrice||s.t>=SHOP.ticketDaily)return;SV.pieces-=SHOP.ticketPrice;addTickets(1);s.t++;sv();drawPanel()}
function capsuleRoll(){let r=Math.random()*100;for(const[p,t,n]of SHOP.capsule){if((r-=p)<0)return{t,n}}return{t:"p",n:50}}
let capQty=1;
const capMax=()=>Math.max(1,Math.min(capLeft(),Math.floor(SV.pieces/SHOP.capsulePrice)));
function setCap(n){capQty=Math.min(capMax(),Math.max(1,Math.floor(+n)||1));
 const i=$("capn"),b=$("capbuy");if(i)i.value=capQty;if(b)b.innerHTML=`<img src="${COIN}" alt="">${capQty*SHOP.capsulePrice}`}
function openCapsule(){
 const i=$("capn");if(i)setCap(i.value);
 const q=capQty;if(q>capLeft()||SV.pieces<q*SHOP.capsulePrice)return;capSt().c+=q;SV.pieces-=q*SHOP.capsulePrice;
 const G=new Map();
 for(let j=0;j<q;j++){
  const r=capsuleRoll();let k=r.t;
  if(r.t=="p")SV.pieces+=r.n;
  else if(r.t=="ticket")addTickets(r.n);
  else if(r.t=="orb")SV.orbs+=r.n;
  else{let x=Math.random()*100;k="bleu";for(const[c,w]of SHOP.crystals){if((x-=w)<0){k=c;break}}SV.res[k]=(SV.res[k]||0)+r.n}
  G.set(k,(G.get(k)||0)+r.n);
 }
 sv();capQty=1;
 const view=([k,n])=>k=="p"?[`<img src="${COIN}" alt="">`,`+${n} pièces`]:k=="ticket"?[TKI,`+${n} ticket${n>1?"s":""}`]:k=="orb"?[ORB,`+${n} Pièces Dragon`]:[`<img src="${CRY[k]}" alt="">`,`+${n} ${RES.find(a=>a[0]==k)[1]}`];
 const o=document.createElement("div");o.className="shopov";
 o.innerHTML=[...G].map(e=>{const[img,txt]=view(e);return`<div class="shr${G.size>1?" shmini":""}">${img}</div><div class="shx">${txt}</div>`}).join("")+"<button>OK</button>";
 o.querySelector("button").onclick=()=>{o.remove();drawPanel()};
 document.body.appendChild(o);
}
/* Emplacements d'équipe préfaite en plus (2 achetables, prix en pièces dorées) */
const PRS_PRICE=[500,1000];
function prsBuyCard(){const n=SV.prsx||0;if(n>=PRS_PRICE.length)return`<div class="shc"><div class="shi">👥</div><div class="sht"><b>Emplacement d’équipe</b><small>Tous les emplacements sont achetés (${3+n} équipes)</small></div><button disabled>✔</button></div>`;const p=PRS_PRICE[n];return`<div class="shc"><div class="shi">👥</div><div class="sht"><b>Emplacement d’équipe</b><small>Une équipe préfaite en plus (${3+n} → ${4+n})</small><small>Achetés : ${n}/${PRS_PRICE.length}</small></div><button ${SV.pieces>=p?"":"disabled"} onclick="buyPrsSlot()"><img src="${COIN}" alt="">${p}</button></div>`}
function buyPrsSlot(){const n=SV.prsx||0,p=PRS_PRICE[n];if(p==null||SV.pieces<p)return;SV.pieces-=p;SV.prsx=n+1;prs();sv();drawPanel()}
