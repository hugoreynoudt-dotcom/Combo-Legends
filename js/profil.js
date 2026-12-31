(()=>{
const esc=t=>String(t).replace(/[&<>"]/g,c=>"&#"+c.charCodeAt(0)+";");
const BD={none:"",or:"#f5b800",bleu:"#3d7bff",rouge:"#e63946",violet:"#9b5de5",vert:"#2ecc71",rose:"#ff5fa2",arc:"conic-gradient(#ff3b3b,#ffd23b,#3bff6a,#3bd2ff,#6a3bff,#ff3bd2,#ff3b3b)"};
function applyBd(e,k){if(!e)return;const c=BD[k];e.style.border=c?"4px solid "+(c[0]=="#"?c:"transparent"):"";e.style.background=c&&c[0]!="#"?c+" border-box":"";e.style.boxSizing="border-box"}
const PIC={"icone4": "images/icones/icone-4.webp", "icone5": "images/icones/icone-5.webp", "icone6": "images/icones/icone-6.webp", "icone7": "images/icones/icone-7.webp", "icone1": "images/icones/icone-1.webp", "icone2": "images/icones/icone-2.webp", "icone3": "images/icones/icone-3.webp", "icone8": "images/icones/icone-8.webp", "icone9": "images/icones/icone-9.webp", "icone10": "images/icones/icone-10.webp", "icone11": "images/icones/icone-11.webp", "icone12": "images/icones/icone-12.webp", "icone13": "images/icones/icone-13.webp"};
const PICN={"icone4": "Goku Super Saiyan", "icone5": "Vegito Blue", "icone6": "Goku Ultra Instinct", "icone7": "Goku SSJ4", "icone1": "Black Goku Rosé", "icone2": "Chronoa", "icone3": "Gohan SSJ2", "icone8": "Broly Légendaire", "icone9": "Broly SSJ3", "icone10": "C21 Majin", "icone11": "Saiyan Masqué SSJ3", "icone12": "Goku SSJ4 Limit Breaker", "icone13": "Vegetto Pixel"};
function open(){const p=SV.profile=SV.profile||{name:"Joueur",av:SV.team[0]},S=SV.stats,
own=D.filter(c=>SV.owned.includes(c.id)),av=PIC[p.av]?p.av:"icone4",
st=[["Combats",S.fights||0],["Victoires",S.wins||0],["Taux de victoire",S.fights?Math.round(100*S.wins/S.fights)+" %":"–"],["Esquives",S.dodges||0],["Meilleur combo",S.combo||0],["Personnages",own.length]];
document.getElementById("pf")?.remove();
const o=document.createElement("div");o.id="pf";
o.innerHTML=`<div class="bx"><h2>Profil</h2><img class="av" src="${PIC[av]||IMG[av]}" alt=""><input maxlength="16" aria-label="Pseudo" value="${esc(p.name)}"><select aria-label="Avatar">${Object.keys(PIC).map((k,n)=>`<option value="${k}" ${k==av?"selected":""}>${PICN[k]||"Icône "+(n+1)}</option>`).join("")}</select><div class="bdr" style="display:flex;justify-content:center;flex-wrap:wrap;gap:8px;margin:10px 0">${Object.keys(BD).map(k=>`<button data-bd="${k}" aria-label="Contour ${k}" style="width:30px;min-width:0;height:30px;min-height:0;padding:0;margin:0;border-radius:50%;font-size:13px;color:#fff;background:${BD[k]||"#222"};border:2px solid ${k==(p.bd||"none")?"#fff":"rgba(255,255,255,.25)"}">${k=="none"?"✕":""}</button>`).join("")}</div><div class="st">${st.map(s=>`<div>${s[0]}<b>${s[1]}</b></div>`).join("")}</div><button>Fermer</button></div>`;
o.querySelector("input").oninput=e=>{p.name=e.target.value;sv()};
o.querySelector("select").onchange=e=>{p.av=e.target.value;sv();o.querySelector(".av").src=PIC[p.av]||IMG[p.av];const i=m.querySelector(".pfi img");if(i)i.src=PIC[p.av]||IMG[p.av]};
o.querySelector(".bx>button").onclick=()=>o.remove();
applyBd(o.querySelector(".av"),p.bd);
o.querySelectorAll("[data-bd]").forEach(b=>b.onclick=()=>{p.bd=b.dataset.bd;sv();o.querySelectorAll("[data-bd]").forEach(x=>x.style.borderColor=x==b?"#fff":"rgba(255,255,255,.25)");applyBd(o.querySelector(".av"),p.bd);applyBd(m.querySelector(".pfi"),p.bd)});
document.body.appendChild(o)}
const m=document.getElementById("menu");
function icon(){const a=SV.profile&&SV.profile.av;return PIC[a]||PIC.icone4}
function add(){if(!m.querySelector(".gift")||m.querySelector(".pfi"))return;const b=document.createElement("button");b.className="pfi";const i=document.createElement("img");i.alt="";i.style.transform="none";i.style.objectPosition="50% 50%";i.src=icon();applyBd(b,SV.profile&&SV.profile.bd);b.appendChild(i);b.setAttribute("aria-label","Profil");b.onclick=open;m.appendChild(b)}
new MutationObserver(add).observe(m,{childList:true});add();
})();
