/* ===== Rush Battle : mode de fin de jeu hebdomadaire (Événements > onglet Rush Battle) =====
   Règles :
   - 5 niveaux à battre dans l'ordre. Les PV perdus par les ennemis restent tant qu'ils ne sont pas battus.
   - Seulement les persos de sa box. Chaque perso ne combat qu'UNE fois par Rush (gagnant ou perdant).
   - Il faut au moins RUSH_MIN persos pour entrer.
   - Tout se remet à zéro chaque lundi. « Abandonner » remet le Rush à zéro tout de suite,
     mais les récompenses déjà gagnées cette semaine ne sont pas redonnées.

   Pour modifier un niveau : change la ligne dans RUSH_LEVELS ci-dessous.
   team : ids des persos (voir js/cartes.js) · hp : multiplicateur de PV · atk : ATK en plus
   Récompense : UNE seule, quand les 5 niveaux sont battus (RUSH_RW ci-dessous), une fois par semaine et par Rush.
   (pieces, orbs = Pièces Dragon, res = cristal "bleu" / "violet" / "irise", nres = nombre de cristaux) */
const RUSH_RW={pieces:150,orbs:10};
const RUSH_IMG="images/modes/rush-battle.webp",RUSH2_IMG="images/modes/rush-battle-2.webp",
 /* Rush Battle à venir (Rush 2, 3, 4…) : affichés grisés avec un cadenas, dans cet ordre */
 RUSH_LOCK=["images/modes/rush-battle-3.webp","images/modes/rush-battle-4.webp"],RUSH_MIN=18,RUSH_RECO=35; /* RUSH_RECO : simple conseil (environ 6 persos par niveau), pas obligatoire */
/* Chaque Rush a ses propres niveaux et sa propre progression (k = nom de la sauvegarde).
   Un perso utilisé dans le Rush 1 reste utilisable dans le Rush 2, et inversement. */
const RUSHES=[
 {k:"rush",n:"Rush Battle 1",img:RUSH_IMG,levels:[
  {n:"Niveau 1",team:["goku","ten","yaj"],hp:1.5,atk:0},
  {n:"Niveau 2",team:["ginyu","butta","recum"],hp:2,atk:0},
  {n:"Niveau 3",team:["pcz9exyb20a","c17","c18"],hp:2.5,atk:0},
  {n:"Niveau 4",team:["piccoloz","nail","daimao"],hp:3,atk:5},
  {n:"Niveau 5 · Boss",team:["0y0bj1pnzek"],hp:5,atk:10,boss:true}]},
 {k:"rush2",n:"Rush Battle 2",img:RUSH2_IMG,levels:[
  {n:"Niveau 1",team:["ibma1iehq4q","gwg4e1jikqb","o4j6aa3j8d6"],hp:1.5,atk:0},   /* Bardock, Toma, Sélipa */
  {n:"Niveau 2",team:["zxixgvglsv8","ivy1rsrqdkg","2kak2f97v9j"],hp:2,atk:0},  /* Vegeta, Roi Vegeta, Raditz */
  {n:"Niveau 3",team:["chronoa","gokuxeno","gohanxeno"],hp:2.5,atk:0},     /* Chronoa, Goku Xeno, Gohan Xeno */
  {n:"Niveau 4",team:["gohanboo","gotenboo","trunksfutur"],hp:3,atk:5},        /* Son Gohan, Son Goten, Trunks (Futur) */
  {n:"Niveau 5 · Boss",team:["vegetto"],hp:5,atk:10,boss:true}]}        /* Vegetto */
];
let RI=0,RUSH_LEVELS=RUSHES[0].levels;
function rushSel(i){RI=i;RUSH_LEVELS=RUSHES[i].levels;RSEL=[]}
let RUSHON=false,RSEL=[];

/* ---- semaine (du lundi au dimanche) ---- */
function rushMon(){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7));return d}
const rushWk=()=>{const d=rushMon();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
function rushLeft(){const n=rushMon();n.setDate(n.getDate()+7);const ms=n-Date.now(),j=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);return j>0?j+" j "+h+" h":h+" h"}
function rushSt(i){const k=RUSHES[i==null?RI:i].k,w=rushWk();if(!SV[k]||SV[k].wk!=w){SV[k]={wk:w,lv:0,hp:null,used:[],claimed:[],fights:0};sv()}return SV[k]}
const rushOwned=()=>(SV.owned||[]).filter(id=>D.some(c=>c.id==id));
const rushFree=()=>rushOwned().filter(id=>!rushSt().used.includes(id));
const rushOk=()=>rushOwned().length>=RUSH_MIN;
const rushTodo=()=>rushOk()&&RUSHES.some((r,i)=>rushSt(i).lv<r.levels.length&&rushSt(i).fights==0);
const rushChar=id=>D.find(c=>c.id==id)||BOSSD.find(c=>c.id==id);
function rushRwTxt(r){const o=[];if(r.pieces)o.push(r.pieces+" pièces");if(r.orbs)o.push(r.orbs+" Pièces Dragon");if(r.res&&r.nres){const x=RES.find(z=>z[0]==r.res);o.push(r.nres+" "+(x?x[1]:r.res))}return o.join(" · ")}
function rushGive(r){if(r.pieces)SV.pieces+=r.pieces;if(r.orbs)SV.orbs+=r.orbs;if(r.res&&r.nres){SV.res[r.res]=(SV.res[r.res]||0)+r.nres}}

/* ---- écran de l'onglet ---- */
const RUSH_TABS=[["cur","En cours"],["soon","À venir"],["mini","Mini-jeux"],["rush","⚔️ Rush Battle"]];
function rushTabs(){return`<div class="tabs">${RUSH_TABS.map(t=>`<button class="${ET==t[0]?"on":""}" onclick="ET='${t[0]}';RUSHV=0;showEvents()">${t[1]}${t[0]=="rush"&&rushTodo()?' <b class="rbdg">!</b>':""}</button>`).join("")}</div>`}
/* RUSHV : 0 = liste des Rush (bannières comme les autres onglets), 1 = Rush Battle 1 ouvert */
let RUSHV=0;
function rushList(){
 $("menu").innerHTML=`<div class="mp wide"><h2>Événements</h2>${rushTabs()}
${RUSHES.map((r,i)=>{const st=rushSt(i),dn=st.lv>=r.levels.length;return`<div class="evw rush-full" onclick="rushSel(${i});RUSHV=1;rushView()">${banner({img:r.img},`<span class="cp rush-cp">${!rushOk()?"🔒 "+RUSH_MIN+" persos requis":dn?"🏆 Terminé":"⚔ Niveau "+(st.lv+1)+" / "+r.levels.length}</span><button class="ib" onclick="event.stopPropagation();rushRules()">Info</button>`)}</div>`}).join("")}
${RUSH_LOCK.map((img,i)=>`<div class="evw rush-full rush-lk" onclick="if(typeof mgToast=='function')mgToast('🔒 Rush Battle ${i+1+RUSHES.length} : bientôt disponible !')">${banner({img})}<span class="cp rush-cp">🔒 Bientôt disponible</span></div>`).join("")}
<div class="act"><button onclick="showMenu()">Retour</button></div></div>`}
function rushView(){if(!RUSHV)return rushList();
 const st=rushSt(),L=RUSH_LEVELS,done=st.lv>=L.length,lv=L[Math.min(st.lv,L.length-1)],free=rushFree();
 RSEL=RSEL.filter(id=>free.includes(id));
 let body="";
 if(!rushOk())body=`<div class="inf rush-lock">🔒 Il faut au moins <b>${RUSH_MIN} persos</b> dans ta box pour entrer dans le Rush.<br>Tu en as <b>${rushOwned().length}</b>.<br><small>Pour aller jusqu’au bout, on conseille plutôt ${RUSH_RECO} persos.</small></div>`;
 else if(done)body=`<div class="inf rush-done">🏆 <b>Rush terminé cette semaine !</b><br>Reviens après le reset pour un nouveau Rush.</div>`;
 else{
  const hp=lv.team.map((id,i)=>{const c=rushChar(id),mx=Math.round(c.hp*lv.hp),h=st.hp?st.hp[i]:mx;return{c,mx,h:Math.max(0,h)}});
  const enemies=`<div class="rush-foes">${hp.map(x=>`<div class="rush-foe ${x.h<=0?"ko":""}"><img src="${IMG[x.c.id]}" alt=""><small>${x.c.n}</small><div class="rush-hp"><i style="width:${Math.round(x.h/x.mx*100)}%"></i></div><small>${x.h<=0?"KO":x.h+" / "+x.mx+" PV"}</small></div>`).join("")}</div>`;
  const grid=`<div class="flt rush-flt"><input placeholder="🔍 Rechercher un nom" value="${RF.q.replace(/"/g,"")}" oninput="RF.q=this.value;rushGrid()"><select onchange="RF.saga=this.value;rushGrid()">${opts(SAGAS,"Toutes les sagas",RF.saga)}</select><select onchange="RF.cat=this.value;rushGrid()">${opts(CATS,"Toutes les catégories",RF.cat)}</select><select onchange="RF.rar=this.value;rushGrid()">${opts(RARS,"Toutes les raretés",RF.rar)}</select><select onchange="RF.col=this.value;rushGrid()">${opts(COLS,"Toutes les couleurs",RF.col)}</select><label class="rush-hide"><input type="checkbox" ${RF.hide?"checked":""} onchange="RF.hide=this.checked;rushGrid()"> Masquer les persos déjà utilisés</label></div><div class="rush-grid" id="rushg"></div>`;
  const stuck=free.length<3;
  body=`<div class="inf"><b>${lv.n}</b>${lv.boss?" 👑":""}${lv.atk?` · Ennemis ATK +${lv.atk}`:""} · PV ×${lv.hp}${enemies}<small>Récompense en battant les ${L.length} niveaux : ${rushRwTxt(RUSH_RW)}${st.claimed.includes("fin")?" (déjà reçue cette semaine)":""}</small></div>
${stuck?`<div class="inf rush-lock">😵 Il ne te reste que <b>${free.length}</b> perso${free.length>1?"s":""} : impossible de former une équipe.<br>Abandonne le Rush pour tout remettre à zéro.</div>`:`<div class="sech"><b>Choix d’équipe</b><span class="cnt ${RSEL.length==3?"ok":""}">${RSEL.length}/3</span></div>${teamSlots(RSEL,"rushPick")}${RSEL.length?`<button class="rush-clr" onclick="RSEL=[];rushPick()">✖ Tout désélectionner</button>`:""}
${rushOwned().length<RUSH_RECO?`<div class="inf rush-reco">💡 <b>Conseil :</b> on recommande au moins <b>${RUSH_RECO} persos</b> pour finir le Rush (il en faut environ 6 par niveau). Tu en as <b>${rushOwned().length}</b> : tu peux quand même tenter ta chance !</div>`:""}<div class="small rush-cnt">Persos restants : <b>${free.length}</b> · Équipes possibles : <b>${Math.floor(free.length/3)}</b></div>${grid}`}`}
 $("menu").innerHTML=`<div class="mp wide"><h2>Événements</h2>${rushTabs()}<img class="rush-ban" src="${RUSHES[RI].img}" alt="${RUSHES[RI].n}">
<div class="rush-top"><span>Reset dans <b>${rushLeft()}</b></span><span>Combats cette semaine : <b>${st.fights}</b></span></div>
<div class="rush-lv">${L.map((x,i)=>`<span class="${i<st.lv?"ok":i==st.lv?"cur":""}">${i<st.lv?"✔":i==st.lv?"⚔":"🔒"} ${i+1}</span>`).join("")}</div>
${body}
<div class="act rush-act">${rushOk()&&!done&&free.length>=3?`<button class="rush-go" ${RSEL.length==3?"":"disabled"} onclick="rushGo()">Combattre</button>`:""}<button onclick="rushRules()">Règles</button>${rushOk()&&(st.fights>0||st.lv>0)&&!done?`<button onclick="rushQuit()">Abandonner</button>`:""}<button onclick="RUSHV=0;RSEL=[];rushView()">Retour</button></div></div>`;rushGrid()}
/* grille des persos avec recherche et filtres (mêmes filtres que le compositeur) */
let RF={q:"",saga:"",cat:"",rar:"",col:"",hide:false};
function rushGrid(){const g=$("rushg");if(!g)return;const st=rushSt(),q=RF.q.trim().toLowerCase();
 const l=rushOwned().map(id=>D.find(x=>x.id==id)).filter(c=>c&&(!q||c.n.toLowerCase().includes(q))&&(!RF.saga||c.saga==RF.saga)&&(!RF.cat||c.cats.includes(RF.cat))&&(!RF.rar||c.rar==RF.rar)&&(!RF.col||c.col==RF.col)&&!(RF.hide&&st.used.includes(c.id)))
  .sort((a,b)=>st.used.includes(a.id)-st.used.includes(b.id));
 g.innerHTML=l.map(c=>{const u=st.used.includes(c.id),s=RSEL.includes(c.id);return`<button class="rush-c ${u?"used":""} ${s?"sel":""}" ${u?"disabled":""} onclick="rushPick('${c.id}')" title="${c.n}"><img src="${IMG[c.id]}" alt="${c.n}"><span>${c.n}</span>${s?`<b class="bd">${RSEL.indexOf(c.id)+1}</b>`:""}</button>`}).join("")||`<div class="inf" style="grid-column:1/-1">Aucun résultat</div>`}
function rushPick(id){const i=id?RSEL.indexOf(id):-2;if(i==-2){}else if(i>=0)RSEL.splice(i,1);else if(RSEL.length<3&&rushFree().includes(id))RSEL.push(id);const y=$("menu").querySelector(".mp")?.scrollTop||0;rushView();const m=$("menu").querySelector(".mp");if(m)m.scrollTop=y}
function rushRules(){const o=document.createElement("div");o.className="coin-ov";o.innerHTML=`<div class="rcp"><h2>⚔️ Rush Battle</h2><div class="rush-rules">
• ${RUSH_LEVELS.length} niveaux à battre dans l’ordre.<br>• Les PV perdus par les ennemis <b>restent</b> jusqu’à leur défaite.<br>• Seulement les persos de ta box.<br>• Chaque perso ne combat <b>qu’une seule fois</b> par Rush, qu’il gagne ou qu’il perde.<br>• Il faut au moins ${RUSH_MIN} persos pour entrer.<br>• Conseillé : <b>${RUSH_RECO} persos</b> ou plus pour aller au bout (environ 6 par niveau).<br>• Récompense : <b>${rushRwTxt(RUSH_RW)}</b>, seulement quand les ${RUSH_LEVELS.length} niveaux sont battus.<br>• Tout se remet à zéro <b>chaque lundi</b>.<br>• « Abandonner » remet le Rush à zéro, sans redonner la récompense si elle a déjà été gagnée cette semaine.</div><button onclick="this.closest('.coin-ov').remove()">OK</button></div>`;document.body.appendChild(o)}
function rushQuit(){if(!confirm("Abandonner le Rush ?\nTous tes persos redeviennent disponibles et les ennemis retrouvent leurs PV.\nLa récompense, si elle a déjà été gagnée cette semaine, ne sera pas redonnée."))return;const st=rushSt();st.lv=0;st.hp=null;st.used=[];RSEL=[];sv();rushView()}

/* ---- combat ---- */
function rushGo(){const st=rushSt();if(RSEL.length!=3||st.lv>=RUSH_LEVELS.length)return;const lv=RUSH_LEVELS[st.lv];
 STG=null;EVF={id:"rush",team:lv.team,ia:2,boost:0};/* boost:0 obligatoire, sinon l'ATK ennemie devient NaN */EVT=[...RSEL];RUSHON=true;
 $("menu").style.display="none";$("app").style.display="flex";$("app").animate([{opacity:0,transform:"scale(.97)"},{opacity:1,transform:"none"}],{duration:350,easing:"ease-out"});init()}
{const base=init;init=function(){if(!RUSHON&&EVF&&EVF.id=="rush"){EVF=null;ET="rush";openMenu();return showEvents()}/* pas de « Rejouer » gratuit */base.apply(this,arguments);if(!RUSHON||!G||!EVF||EVF.id!="rush")return;const st=rushSt(),lv=RUSH_LEVELS[st.lv];
 G.rw=true;/* pas la récompense normale de victoire : le Rush a ses propres récompenses */
 G.E.team.forEach((c,i)=>{c.max=Math.round(c.max*lv.hp);c.hp=st.hp?Math.min(c.max,st.hp[i]):c.max;c.atk+=lv.atk;if(c.hp<=0){c.hp=0;c.alive=false}});
 const a=G.E.team.findIndex(c=>c.alive);if(a>=0)G.E.act=a;
 if(st.hp)L("⚔️ Rush : les ennemis gardent les PV perdus lors des combats précédents.");
 if(typeof render=="function")render()}}
{const base=endScreen;endScreen=function(){if(!RUSHON||!EVF||EVF.id!="rush")return base.apply(this,arguments);if($("endov"))return;
 const st=rushSt(),lv=RUSH_LEVELS[st.lv],w=G.over=="P";RUSHON=false;
 EVT.forEach(id=>{if(!st.used.includes(id))st.used.push(id)});st.fights++;
 let rw="";
 if(w){st.lv++;st.hp=null;
  if(st.lv<RUSH_LEVELS.length)rw=`Encore ${RUSH_LEVELS.length-st.lv} niveau${RUSH_LEVELS.length-st.lv>1?"x":""} pour gagner la récompense !`;
  else if(!st.claimed.includes("fin")){st.claimed.push("fin");rushGive(RUSH_RW);rw="Récompense : "+rushRwTxt(RUSH_RW)}
  else rw="Récompense déjà reçue cette semaine."}
 else st.hp=G.E.team.map(c=>c.alive?c.hp:0);
 sv();
 const left=G.E.team.filter(c=>c.alive).map(c=>c.n+" : "+c.hp+" PV").join(" · "),fin=w&&st.lv>=RUSH_LEVELS.length;
 let cf="";if(w)for(let i=0;i<50;i++)cf+=`<i style="left:${Math.random()*100}%;background:hsl(${Math.random()*360},90%,60%);animation-delay:${Math.random()*1.5}s;animation-duration:${2+Math.random()*2}s"></i>`;
 const o=document.createElement("div");o.id="endov";o.className="coin-ov end "+(w?"win":"lose");
 o.innerHTML=`${cf}<div class="et">${fin?"RUSH TERMINÉ !":w?lv.n.toUpperCase()+" BATTU !":"DÉFAITE…"}</div><div class="es">${w?rw:"Les ennemis gardent leurs blessures : "+left}<br><small>Tes 3 persos ne peuvent plus combattre dans ce Rush.</small></div><div class="act2"><button onclick="$('endov').remove();ET='rush';EVF=null;openMenu();showEvents()">Retour au Rush</button></div>`;
 document.body.appendChild(o)}}

/* ---- onglet + badges ---- */
{const base=showEvents;showEvents=function(){if(ET=="rush"){openMenu();return rushView()}base.apply(this,arguments);const t=document.querySelector("#menu .tabs");if(t&&!t.querySelector(".rush-tab")){const b=document.createElement("button");b.className="rush-tab";b.innerHTML="⚔️ Rush Battle"+(rushTodo()?' <b class="rbdg">!</b>':"");b.onclick=()=>{ET="rush";RUSHV=0;showEvents()};t.appendChild(b)}}}
{const base=showMenu;showMenu=function(){RUSHON=false;if(EVF&&EVF.id=="rush")EVF=null;base.apply(this,arguments);if(rushTodo()){const b=[...document.querySelectorAll("#menu .mb button")].find(x=>/mAct\('events'\)/.test(x.getAttribute("onclick")||""));if(b&&!b.querySelector(".bdg"))b.insertAdjacentHTML("beforeend",'<b class="bdg">!</b>')}}}

/* ---- style ---- */
document.head.insertAdjacentHTML("beforeend",`<style>
.rush-ban{width:100%;height:auto;aspect-ratio:1762/315;object-fit:cover;border-radius:14px;display:block;border:1px solid rgba(255,255,255,.15);box-shadow:0 6px 18px rgba(0,0,0,.45)}
.evw{position:relative}.evw .cp.rush-cp{left:auto;right:10px;top:8px;bottom:auto}.evw.rush-full .bn{aspect-ratio:4.8/1;min-height:0;background-size:cover!important;background-position:center!important}.evw.rush-lk{cursor:not-allowed}.evw.rush-lk:hover{transform:none}
.evw.rush-lk .bn{filter:grayscale(1) brightness(.5)}
.rush-top{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:8px 2px;font-size:13px;opacity:.9}
.rush-lv{display:flex;gap:6px;margin:6px 0 10px}.rush-lv span{flex:1;text-align:center;padding:6px 0;border-radius:10px;background:rgba(255,255,255,.08);font-weight:700;font-size:13px}
.rush-lv .ok{background:#1d6b3a}.rush-lv .cur{background:linear-gradient(180deg,#ffb347,#e0661b);color:#fff}
.rush-foes{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}
.rush-foe{width:calc(33% - 8px);max-width:120px;text-align:center;font-size:12px}.rush-foe img{width:100%;border-radius:8px;display:block}.rush-foe.ko img{filter:grayscale(1) brightness(.5)}
.rush-hp{height:8px;border-radius:4px;background:rgba(0,0,0,.5);overflow:hidden;margin:3px 0}.rush-hp i{display:block;height:100%;background:linear-gradient(90deg,#e53935,#ffb300)}
.rush-cnt{margin:8px 0 6px;font-size:13px}
.rush-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(17cqw,78px),1fr));gap:6px}
.rush-c{padding:0;border:2px solid transparent;border-radius:8px;background:none;overflow:hidden;cursor:pointer;min-height:0!important}
.rush-c img{width:100%;display:block}.rush-c{position:relative;color:#fff}.rush-c span{display:block;font-size:10px;line-height:1.2;padding:2px 1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:rgba(0,0,0,.55)}
.rush-c .bd{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#ffd54a;color:#1a1f3a;display:grid;place-items:center;font-size:12px}
.rush-flt{margin:6px 0 8px}.rush-clr{display:block;margin:6px auto 0;min-height:36px!important;padding:6px 14px;font-size:13px;background:rgba(255,255,255,.1)}.rush-hide{display:flex;align-items:center;gap:6px;font-size:13px;width:100%}.rush-c.sel{border-color:#ffd54a;box-shadow:0 0 10px #ffd54a}
.rush-c.used{cursor:not-allowed;position:relative}.rush-c.used img{filter:grayscale(1) brightness(.35)}
.rush-c.used:after{content:"✖";position:absolute;inset:0;display:grid;place-items:center;color:#ff6b6b;font-size:26px;font-weight:900}
.act.rush-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-right:0}
.rush-act button{min-width:0!important;width:100%;padding:10px 6px!important;font-size:15px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rush-act .rush-go{grid-column:1/-1}
.rush-go{background:linear-gradient(180deg,#ffb347,#e0661b)!important;color:#fff;font-weight:800}
.rush-lock{border:1px solid rgba(255,120,120,.5)}.rush-done{border:1px solid rgba(255,213,74,.6);text-align:center}
.rush-rules{text-align:left;line-height:1.6;max-width:420px;background:rgba(255,255,255,.06);border-radius:12px;padding:12px 14px}
.rbdg{display:inline-grid;place-items:center;background:#e53935;color:#fff;border-radius:50%;width:20px;height:20px;font-size:13px;margin-left:4px}
</style>`);
