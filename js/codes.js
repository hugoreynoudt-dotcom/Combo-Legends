/* ===== Codes à entrer (bouton Code de l’accueil) =====
   Pour ajouter un code : copie une ligne dans CODES et change-la.
   - code  : ce que le joueur tape (majuscules, accents et espaces n'ont pas d'importance)
   - give  : orbs = Pièces Dragon, tickets, pieces = pièces dorées, res = cristaux { bleu, violet, irise }
   - from / to (facultatif) : dates "AAAA-MM-JJ" de début et de fin du code
   Un code ne peut être utilisé qu'une fois par appareil. */
const CODES=[
 {code:"Départ",give:{orbs:50,tickets:5,res:{violet:5}}},
 {code:"2027",from:"2026-12-31",to:"2027-01-07",give:{orbs:25,res:{irise:3}}}
 /* exemple de code de fête :
 ,{code:"Noel2026",from:"2026-12-24",to:"2027-01-02",give:{orbs:15,pieces:200}} */
];
const codeNorm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const codeDay=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function showCode(msg,ok){openMenu();
 $("menu").innerHTML=`<div class="mp wide"><h2>🎁 Entrer un code</h2><div class="inf">Saisis un code pour gagner des ressources.</div><div class="cdf"><input id="cdin" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ton code" maxlength="30" onkeydown="if(event.key=='Enter')useCode()"><button onclick="useCode()">Utiliser</button></div><div class="inf" id="cdmsg" style="min-height:1.4em;text-align:center;font-weight:700;color:${ok?"#7dff9a":"#ff8a8a"}">${msg||""}</div><div class="act"><button onclick="showMenu()">Retour</button></div></div>`}
function useCode(){
 const raw=($("cdin")||{}).value||"",n=codeNorm(raw);
 if(!n)return showCode("Entre un code.");
 const c=CODES.find(x=>codeNorm(x.code)==n);
 if(!c)return showCode("Code invalide.");
 const k=codeDay();
 if(c.from&&k<c.from)return showCode("Ce code n’est pas encore disponible.");
 if(c.to&&k>c.to)return showCode("Ce code a expiré.");
 SV.codes=SV.codes||[];
 if(SV.codes.includes(n))return showCode("Code déjà utilisé.");
 const g=c.give||{},lines=[];
 if(g.orbs){SV.orbs+=g.orbs;lines.push(`${ORB} +${g.orbs} Pièces Dragon`)}
 if(g.tickets){addTickets(g.tickets);lines.push(`${TKI} +${g.tickets} ticket${g.tickets>1?"s":""}`)}
 if(g.pieces){SV.pieces+=g.pieces;lines.push(`<img src="${COIN}" alt="" style="height:30px"> +${g.pieces} pièces`)}
 for(const r in (g.res||{})){SV.res[r]=(SV.res[r]||0)+g.res[r];const nm=(RESV.find(a=>a[0]==r)||RES.find(a=>a[0]==r)||[r,r])[1];lines.push(`<img src="${CRY[r]}" alt="" style="height:30px"> +${g.res[r]} ${nm}`)}
 SV.codes.push(n);sv();
 const o=document.createElement("div");o.className="shopov";
 o.innerHTML=`<div class="shx" style="font-size:22px">Code accepté !</div><div style="display:flex;flex-direction:column;gap:10px;font-size:20px;font-weight:800;text-align:left">${lines.map(l=>`<div style="display:flex;align-items:center;gap:10px">${l}</div>`).join("")}</div><button>OK</button>`;
 o.querySelector("button").onclick=()=>{o.remove();showCode("Code utilisé : "+c.code,true)};
 document.body.appendChild(o)}
