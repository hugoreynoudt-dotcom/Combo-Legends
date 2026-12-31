/* ===== Onglet Événements > Mini-jeux : carte de présentation de « Qui est-ce ? » ===== */
function miniJeux(){
 const st=gStats(),en=gResume(),dj=SV.gdaily&&SV.gdaily.d==today()?SV.gdaily:null;
 const rec=MIS.filter(m=>mty(m)=="Qui est-ce"&&mok(m)&&mvis(m)).length;
 /* trois persos en silhouette pour le côté « mystère » */
 const ids=["goku","zxixgvglsv8","0y0bj1pnzek"].filter(i=>IMG[i]);
 const jour=dj?(dj.w?`✔ Gagné en ${dj.n} essai${dj.n>1?"s":""}`:"✖ Perdu · revenez demain"):"Disponible aujourd’hui !";
 return`<div class="mjc">
 <div class="mjh"><div class="mjsil">${ids.map(i=>`<img src="${IMG[i]}" alt="">`).join("")}</div><span class="mjq">?</span>
  <div class="mjt"><b>Qui est-ce ?</b><small>Devine le personnage mystère de Dragon Ball parmi 109 en 5 essais. Chaque essai montre ce qui est identique (✔) ou différent (✖). Jusqu’à 150 pièces, ×2 au défi du jour !</small></div></div>
 <div class="mjst"><div><b>${st.p||0}</b>Parties</div><div><b>${st.w||0}</b>Victoires</div><div><b>${st.s||0}</b>Série</div><div><b>${st.b||"–"}</b>Record (essais)</div></div>
 <div class="mjday ${dj?(dj.w?"ok":"ko"):"go"}">📅 <b>Défi du jour</b> · ${jour}</div>
 <div class="mjb"><button class="mjgo" onclick="showGuess(!gResume())">${en?"▶ Reprendre la partie":"▶ Jouer"}</button>${dj?"":`<button onclick="showGuess(true);gDaily()">📅 Défi du jour</button>`}<button onclick="MT='Qui est-ce';showMis()">🎯 Missions${rec?` <i class="mjn">${rec}</i>`:""}</button></div>
 </div>
 ${unionCarte()}
 <div class="mjc mjlk">🔒 <b>D’autres mini-jeux arrivent bientôt…</b></div>`}

/* ===== Mini-jeu « Union des Guerriers » : les PV de chaque équipe sont regroupés en une seule barre =====
   Votre équipe (composée dans le Compositeur) contre 3 persos au hasard. Chaque coup reçu, sur n'importe quel perso,
   retire des PV à la barre commune ; un soin la remplit. Quand une barre tombe à 0, toute l'équipe tombe.
   Gains : ceux d'un combat normal. */
let UNION=false;
function unionCarte(){const w=SV.stats.unionW||0,p=SV.stats.unionP||0;
 return`<div class="mjc mju"><div class="mjub" style="background-image:url(images/modes/union-des-guerriers.webp)"></div>
 <div class="mjt mjut"><small>Les PV de chaque équipe sont <b>regroupés en une seule barre</b> : chaque coup reçu, sur n’importe quel perso, la fait baisser. Quand elle tombe à 0, toute l’équipe tombe !<br>Ton équipe du Compositeur contre 3 persos au hasard.</small></div>
 <div class="mjst mjst2"><div><b>${p}</b>Parties</div><div><b>${w}</b>Victoires</div></div>
 <div class="mjb"><button class="mjgo" onclick="unionGo()">⚔ Combattre</button></div></div>`}
function unionGo(){UNION=true;STG=null;EVF=null;EVT=SV.team.filter(i=>SV.owned.includes(i)).slice(0,3);if(EVT.length<3)EVT=null;startFight()}
(()=>{
 const pool=k=>G.union[k];
 /* au début : chaque équipe additionne ses PV ; chaque perso affiche la barre commune */
 const i0=init;init=function(){const r=i0.apply(this,arguments);if(UNION&&G&&!STG&&!EVF){G.union={};["P","E"].forEach(k=>{const t=G[k].team,s=t.reduce((a,c)=>a+c.hp,0);t.forEach(c=>{c.max=s;c.hp=s});G.union[k]={pv:s,last:t.map(c=>c.hp)}});L("🤝 Union des Guerriers : vos PV sont regroupés ("+G.union.P.pv+" PV pour toute l’équipe)");render()}return r};
 /* à chaque affichage : les pertes et soins de tous les persos s'additionnent sur la barre commune */
 function sync(){["P","E"].forEach(k=>{const u=G.union[k],t=G[k].team;let d=0;t.forEach((c,i)=>{d+=c.hp-u.last[i]});u.pv=Math.max(0,Math.min(t[0].max,u.pv+d));
  t.forEach(c=>{c.hp=u.pv;if(u.pv>0)c.alive=true});u.last=t.map(c=>c.hp);
  if(u.pv<=0&&!G.over){t.forEach(c=>{c.alive=false;c.hp=0});G.choose=false;G.over=opp(k);L(k=="P"?"💀 La barre commune de votre équipe est vide !":"💥 La barre commune adverse est vide !")}})}
 const r0=render;render=function(){try{if(typeof G!="undefined"&&G&&G.union&&!G.unEnd){sync();if(G.over){G.unEnd=1;SV.stats.unionP=(SV.stats.unionP||0)+1;if(G.over=="P")SV.stats.unionW=(SV.stats.unionW||0)+1;sv()}}}catch(e){}return r0.apply(this,arguments)};
 const m0=showMenu;showMenu=function(){UNION=false;return m0.apply(this,arguments)};
})();
