/* ================================================================
   MODE EN LIGNE (combats entre amis) + SAUVEGARDE GOOGLE
   Firebase, formule Spark (gratuite) — projet combo-legends-df369.
   La configuration ci-dessous n'est PAS secrète : elle est faite pour
   être dans le code du site. La sécurité vient des règles de la base.

   Principe des combats : le joueur qui crée le salon (« hôte ») fait
   tourner le moteur de combat ; l'autre (« invité ») envoie ses choix
   (carte jouée, changement de perso, esquive…) et reçoit l'état du
   combat après chaque action. Le hasard n'est tiré qu'à un seul
   endroit, donc les deux écrans montrent toujours la même chose.
   ================================================================ */
(()=>{
const FBV="13.5.1",FB="https://www.gstatic.com/firebasejs/"+FBV+"/";
const CFG={apiKey:"AIzaSyBb_sYEWmDmzKPB04pgomvYn0tPIb361A8",authDomain:"combo-legends-df369.firebaseapp.com",databaseURL:"https://combo-legends-df369-default-rtdb.europe-west1.firebasedatabase.app",projectId:"combo-legends-df369",storageBucket:"combo-legends-df369.firebasestorage.app",messagingSenderId:"494545133123",appId:"1:494545133123:web:fbcc9addb4038655c17ef6"};
const DC_MAX=60; /* secondes de déconnexion avant défaite */

/* ---------- Firebase (chargé seulement quand on en a besoin) ---------- */
let fb=null,fbP=null;
function fbInit(){if(fb)return Promise.resolve(fb);if(fbP)return fbP;
 fbP=Promise.all([import(FB+"firebase-app.js"),import(FB+"firebase-auth.js"),import(FB+"firebase-database.js")]).then(async([A,Au,Db])=>{
  const app=A.initializeApp(CFG),auth=Au.getAuth(app),db=Db.getDatabase(app);
  await (auth.authStateReady?auth.authStateReady():new Promise(r=>{const u=Au.onAuthStateChanged(auth,()=>{u();r()})}));
  fb={Au,Db,auth,db};return fb}).catch(e=>{fbP=null;throw e});return fbP}
const R=p=>fb.Db.ref(fb.db,p);
async function user(){const f=await fbInit();if(!f.auth.currentUser)await f.Au.signInAnonymously(f.auth);return f.auth.currentUser}
const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const pname=()=>((SV.profile&&SV.profile.name)||"Joueur").slice(0,16);
const nm=id=>(D.find(c=>c.id==id)||{}).n||id;
function dlg(html,btns){const o=document.createElement("div");o.className="coin-ov";o.innerHTML=`<div class="rcp"><div style="font-size:15px;max-width:420px;text-align:center;line-height:1.5;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:14px 16px">${html}</div><div class="pvdb"></div></div>`;
 const box=o.querySelector(".pvdb");(btns||[["OK"]]).forEach(([t,f])=>{const b=document.createElement("button");b.textContent=t;b.onclick=()=>{o.remove();f&&f()};box.appendChild(b)});document.body.appendChild(o);return o}

/* ---------- style ---------- */
document.head.insertAdjacentHTML("beforeend",`<style>
.pvt{display:flex;gap:8px;justify-content:center;margin:8px 0}.pvt div{width:30%;max-width:96px;text-align:center}.pvt img{width:100%;border-radius:8px;display:block}.pvt small{font-size:11px;line-height:1.2;display:block;margin-top:3px}
.pvcode{font-size:40px;font-weight:900;letter-spacing:8px;color:#ffd54a;text-shadow:0 2px 6px #000;margin:10px 0;-webkit-user-select:all;user-select:all}
#pvc{font:inherit;font-size:22px;font-weight:800;letter-spacing:5px;text-transform:uppercase;text-align:center;width:8.5em;max-width:100%;padding:8px;border-radius:10px;border:2px solid #fff6;background:#0006;color:#fff}
.pvb{position:fixed;top:calc(6px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);z-index:60;background:rgba(10,30,70,.88);color:#fff;border:1px solid #7fb2ff;border-radius:999px;padding:4px 12px;font-size:12px;font-weight:700;white-space:nowrap;pointer-events:none;max-width:92vw;overflow:hidden;text-overflow:ellipsis}
.pvb.w{background:rgba(120,70,0,.9);border-color:#ffd54a}.pvb.dc{background:rgba(140,20,20,.92);border-color:#ff8a8a}
.pvdb{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.cs{margin:10px 0;padding:10px;border-radius:12px;background:rgba(255,255,255,.08);font-size:13px;line-height:1.4;text-align:center}.cs button{margin:6px 4px 0}
</style>`);

/* =================================================================
   COMBAT EN LIGNE
   ================================================================= */
const PV={on:false,role:null,code:null,opp:"",unsub:[],n:0,seen:0,fly:[],coined:false,fighting:false,done:false,dc:0,dcT:null,boot:false,ov:false};
window.PVP=PV;
const H=()=>PV.on&&PV.role=="h",GU=()=>PV.on&&PV.role=="g";
const live=()=>PV.on&&PV.fighting&&typeof G!="undefined"&&G&&!G.over&&!PV.done;

/* --- menu principal : bouton « Combat en ligne » --- */
MI.splice(2,0,["⚔️ Combat en ligne","pvp"]);
{const m0=mAct;mAct=function(a){if(a=="pvp")return showPvp();return m0.apply(this,arguments)}}
/* le menu a déjà été affiché au démarrage : on y ajoute le bouton tout de suite */
{const mb=document.querySelector("#menu>.mb");if(mb&&!mb.querySelector("[onclick*=pvp]")){const ev=[...mb.children].find(b=>/'events'/.test(b.getAttribute("onclick")||"")),b=document.createElement("button");b.setAttribute("onclick","mAct('pvp')");b.textContent="⚔️ Combat en ligne";ev?ev.after(b):mb.prepend(b)}}

function showPvp(msg){openMenu();const tm=SV.team;
 $("menu").innerHTML=`<div class="mp wide"><h2>⚔️ Combat en ligne</h2>
 <div class="inf"><b>Ton équipe</b><div class="pvt">${tm.map(id=>`<div><img src="${IMG[id]}" alt=""><small>${esc(nm(id))}</small></div>`).join("")}</div><button onclick="mAct('team')">✏️ Modifier l’équipe</button></div>
 <div class="inf"><b>Créer un salon</b><br><small>Tu reçois un code de 5 lettres à donner à ton adversaire.</small><br><button onclick="pvpCreate()">Créer un salon</button></div>
 <div class="inf"><b>Rejoindre un salon</b><br><small>Tape le code que ton adversaire t’a donné.</small><br><input id="pvc" maxlength="5" autocomplete="off" autocapitalize="characters" placeholder="CODE" aria-label="Code du salon"> <button onclick="pvpJoin()">Rejoindre</button></div>
 <div class="inf"><small>Combat amical : chacun joue avec son équipe, sans récompense ni limite de temps. Si un joueur reste déconnecté plus de ${DC_MAX} secondes, l’autre gagne.</small></div>
 <div class="mmsg" id="pvm" style="text-align:center">${msg||""}</div>
 <div class="act"><button onclick="showMenu()">Retour</button></div></div>`;
 const i=$("pvc");if(i)i.onkeydown=e=>{if(e.key=="Enter")pvpJoin()}}
const pmsg=t=>{const m=$("pvm");if(m)m.innerHTML=t};
const netErr=e=>{console.warn(e);const cd=e&&e.code||"";pmsg(/admin-restricted|operation-not-allowed/.test(cd)?"⚠ La connexion anonyme n’est pas activée dans Firebase (Authentication → Méthode de connexion → Anonyme).":/permission/i.test(cd+(e&&e.message))?"⚠ Accès refusé par la base : vérifie les règles de la Realtime Database.":"⚠ Connexion impossible. Vérifie ta connexion Internet et réessaie.")};

const ABC="ABCDEFGHJKLMNPQRSTUVWXYZ";
const mkCode=()=>Array.from({length:5},()=>ABC[Math.floor(Math.random()*ABC.length)]).join("");
const me=()=>({uid:fb.auth.currentUser.uid,name:pname(),team:[...SV.team]});

window.pvpCreate=async function(){pmsg("Connexion…");try{await user();
 let code,ok=false;for(let n=0;n<8&&!ok;n++){code=mkCode();const s=(await fb.Db.get(R("salons/"+code))).val();ok=!s||!s.t||Date.now()-s.t>6*3600e3}
 await fb.Db.set(R("salons/"+code),{h:me(),etat:"attente",t:Date.now()});
 PV.code=code;PV.role="h";PV.on=true;PV.done=false;PV.fighting=false;presence();
 waitScreen();
 const off=fb.Db.onValue(R("salons/"+code+"/g"),s=>{const g=s.val();if(g&&PV.on&&PV.role=="h"&&!PV.fighting)startHost(g)});PV.unsub.push(off);
 }catch(e){netErr(e)}};

function waitScreen(){openMenu();$("menu").innerHTML=`<div class="mp wide"><h2>⚔️ Salon créé</h2><div class="inf" style="text-align:center">Donne ce code à ton adversaire :<div class="pvcode">${PV.code}</div><small>Il doit aller dans <b>Combat en ligne → Rejoindre un salon</b>.</small><br><br>⏳ En attente de ton adversaire…</div><div class="act"><button onclick="pvpCancel()">Annuler</button></div></div>`}
window.pvpCancel=function(){pvpLeave();showPvp()};

window.pvpJoin=async function(){const c=(($("pvc")||{}).value||"").trim().toUpperCase();if(!/^[A-Z]{5}$/.test(c))return pmsg("Le code fait 5 lettres.");
 pmsg("Connexion…");try{await user();const s=(await fb.Db.get(R("salons/"+c))).val();
 if(!s||!s.h)return pmsg("❌ Aucun salon avec le code "+c+".");
 if(s.etat!="attente"||s.g)return pmsg("❌ Ce salon est déjà en combat.");
 if(s.h.uid==fb.auth.currentUser.uid)return pmsg("❌ C’est ton propre salon : le code doit être tapé sur un autre appareil.");
 PV.code=c;PV.role="g";PV.on=true;PV.done=false;PV.fighting=false;PV.opp=s.h.name||"Adversaire";PV.seen=0;PV.coined=false;PV.ov=false;
 presence();await fb.Db.set(R("salons/"+c+"/g"),me());
 pmsg("✔ Salon rejoint ! Le combat contre "+esc(PV.opp)+" va commencer…");
 const off=fb.Db.onValue(R("salons/"+c+"/st"),x=>{const v=x.val();if(!PV.on||PV.role!="g")return;if(v)applyState(v);else if(PV.fighting&&live())localEnd(true,"Ton adversaire a quitté le combat.")});PV.unsub.push(off);
 }catch(e){netErr(e)}};

/* --- présence et déconnexions --- */
function presence(){const C=PV.code,mi=PV.role,ot=mi=="h"?"g":"h";
 PV.unsub.push(fb.Db.onValue(R(".info/connected"),s=>{if(s.val()===true&&PV.on&&PV.code==C){const r=R(`salons/${C}/pres/${mi}`);fb.Db.onDisconnect(r).remove();fb.Db.set(r,true)}}));
 PV.unsub.push(fb.Db.onValue(R(`salons/${C}/pres/${ot}`),s=>{if(s.val())stopDc();else if(live())startDc()}))}
function startDc(){if(PV.dcT)return;PV.dc=DC_MAX;deco();PV.dcT=setInterval(()=>{if(!live())return stopDc();PV.dc--;deco();if(PV.dc<=0){stopDc();if(H())hostEnd("P",{P:"Ton adversaire s’est déconnecté.",E:"Tu as été déconnecté trop longtemps."});else localEnd(true,"Ton adversaire s’est déconnecté.")}},1000)}
function stopDc(){if(PV.dcT)clearInterval(PV.dcT);PV.dcT=null;PV.dc=0;if(PV.on&&typeof G!="undefined"&&G)deco()}

function pvpLeave(){const C=PV.code,role=PV.role;stopDc();PV.unsub.forEach(f=>{try{f()}catch(e){}});PV.unsub=[];
 if(fb&&C){try{fb.Db.onDisconnect(R(`salons/${C}/pres/${role}`)).cancel();if(role=="h")fb.Db.remove(R("salons/"+C));else fb.Db.remove(R(`salons/${C}/pres/g`))}catch(e){}}
 Object.assign(PV,{on:false,role:null,code:null,fighting:false,done:false,fly:[],coined:false,ov:false});if(EVF&&EVF.id=="pvp")EVF=null}
window.pvpLeave=pvpLeave;

/* --- démarrage du combat (hôte) --- */
function startHost(g){const ok=id=>D.some(c=>c.id==id);let gt=(g.team||[]).filter(ok).slice(0,3);if(gt.length!=3)gt=["goku","ten","yaj"];
 PV.opp=g.name||"Adversaire";PV.fighting=true;PV.n=0;PV.fly=[];
 fb.Db.update(R("salons/"+PV.code),{etat:"combat"});
 PV.unsub.push(fb.Db.onChildAdded(R(`salons/${PV.code}/act`),s=>{const a=s.val();fb.Db.remove(s.ref);try{onAct(a)}catch(e){console.warn(e)}}));
 STG=null;EVT=[...SV.team];EVF={id:"pvp",team:gt,ia:2,boost:0,starts:Math.random()<.5?"P":"E"};DU=0;
 $("menu").style.display="none";$("app").style.display="flex";
 PV.boot=true;try{init()}finally{PV.boot=false}
 G.cn=true;G.rw=true;G.why=null;render()}

/* --- l'hôte envoie l'état après chaque affichage --- */
function pushState(fx){if(!H()||!fb||typeof G=="undefined"||!G)return;
 const st={n:++PV.n,s:JSON.stringify(G),fx:JSON.stringify(fx||[]),fly:JSON.stringify(PV.fly)};PV.fly=[];
 fb.Db.set(R(`salons/${PV.code}/st`),st).catch(e=>console.warn(e))}

/* --- l'invité reçoit l'état et l'affiche « vu de son côté » --- */
const FL=[["▶ Votre phase offensive","▶ Phase offensive adverse"],["Vous : ","Adversaire : "],["Vous changez pour","L’adversaire change pour"],["Vous envoyez","L’adversaire envoie"],["vous commencez","l’adversaire commence"],["vous piochez","l’adversaire pioche"],["Choisissez un remplaçant","L’adversaire choisit un remplaçant"]];
function flip(t){let r=String(t);FL.forEach(([a,b],n)=>{r=r.split(a).join("\u0001"+n+"a\u0002").split(b).join("\u0001"+n+"b\u0002")});return r.replace(/\u0001(\d+)([ab])\u0002/g,(m,n,x)=>FL[n][x=="a"?1:0])}
function mirror(v){[v.P,v.E]=[v.E,v.P];v.att=opp(v.att);v.first=opp(v.first);if(v.over)v.over=opp(v.over);
 const ch=!!v.choose;v.choose=!!v.chooseE;v.chooseE=ch;
 if(v.defq){const d=v.defq.d||"P";v.defq={k:opp(v.defq.k),i:v.defq.i,dg:v.defq.dg,d:opp(d)}}
 if(v.why)v.why={P:v.why.E,E:v.why.P};v.log=(v.log||[]).map(flip);return v}
function applyState(v){if(PV.done||!v||v.n<=PV.seen)return;PV.seen=v.n;
 const s=mirror(JSON.parse(v.s)),fx=JSON.parse(v.fx||"[]"),fly=JSON.parse(v.fly||"[]");
 STG=null;EVT=null;if(!EVF||EVF.id!="pvp")EVF={id:"pvp",ia:2,boost:0};
 const first=!PV.fighting;PV.fighting=true;
 if(first){$("menu").style.display="none";$("app").style.display="flex"}
 s.ov=PV.ov;G=s;fx.forEach(f=>{if(f.k)f.k=opp(f.k);FX.push(f)});
 render();PV.ov=!!G.ov;
 fly.forEach(([k,t])=>{try{fc0(opp(k),t)}catch(e){}});
 if(!PV.coined){PV.coined=true;coin(G.first,()=>{})}
 if(G.over)PV.done=true}
function send(a){if(!GU()||!fb)return;fb.Db.push(R(`salons/${PV.code}/act`),a).catch(e=>console.warn(e))}

/* --- fin de combat --- */
function hostEnd(win,why){if(!G||G.over)return;G.defq=null;G.choose=false;G.chooseE=false;G.stop=true;G.why=why;G.over=win;render()}
function localEnd(win,why){if(!G||G.over)return;PV.done=true;G.defq=null;G.choose=false;G.chooseE=false;G.why={P:why,E:""};G.over=win?"P":"E";render()}
function quit(){if(H())hostEnd("E",{P:"Tu as abandonné.",E:"Ton adversaire a abandonné."});else{send({a:"quit"});localEnd(false,"Tu as abandonné.")}}

/* --- actions de l'invité, appliquées par l'hôte --- */
function onAct(a){if(!H()||!a||typeof G=="undefined"||!G||G.over)return;
 const my=G.att=="E"&&!G.choose&&!G.chooseE&&!G.stop&&!G.defq,s=G.E;
 switch(a.a){
 case "play":{if(!my)return;const t=s.hand[a.i];if(!t)return;const cm=(EFF[s.team[s.act].id]||{}).combo||0;if(t!="renf"&&G.cc>=1+cm)return;if(t=="renf"&&G.cc>0)return;return pl0("E",a.i)}
 case "ch":{const c=s.team[a.i];if(!c)return;
  if(G.chooseE){if(c.alive&&a.i!=s.act){s.act=a.i;G.chooseE=false;enter("E");L("L’adversaire envoie "+c.n);render();next()}return}
  if(my&&c.alive&&c.cd==0&&a.i!=s.act){giveEff("E",s.team[s.act],"onRetreat");s.team[s.act].cd=1;s.team[s.act].cdk=G.att;s.act=a.i;G.cc=0;enter("E");FX.push({k:"E",i:a.i,t:"swap"});L("L’adversaire change pour "+c.n);render()}return}
 case "def":{const q=G.defq;if(!q||q.d!="E"||q.dg)return;if(a.j>=0){const x=s.team[a.j];if(!x||!x.alive||x.cd||a.j==s.act)return}G.defq=null;if(a.j>=0)swapAct("E",a.j);return askE(q.k,q.i)}
 case "dodge":{const q=G.defq;if(!q||q.d!="E"||!q.dg)return;G.defq=null;G.dodge=!!a.b;return doPlay(q.k,q.i)}
 case "end":{if(my)endPhase();return}
 case "act":{if(my&&canMain("E"))activate("E");return}
 case "heal":{if(my)healAlly("E",a.i);return}
 case "quit":{hostEnd("P",{P:"Ton adversaire a abandonné.",E:"Tu as abandonné."});return}}}

/* l'hôte attaque : c'est l'invité qui décide de changer de perso / d'esquiver */
function askE(k,i){const t=G[k].hand[i],tg=G.E.team[G.E.act];G.dodge=false;
 if(t!="renf"&&!tg.stun&&!tg.dg&&G.hits==0){G.defq={k,i,dg:true,d:"E"};render();return}
 doPlay(k,i)}

/* =================================================================
   BRANCHEMENTS SUR LE MOTEUR (actifs seulement en combat en ligne)
   ================================================================= */
const pl0=play;
play=function(k,i){
 if(GU())return send({a:"play",i});
 if(!H()||k!="P")return pl0.apply(this,arguments);
 const t=G.P.hand[i];if(!t||G.defq||(t=="renf"&&G.cc>0))return;const c=G.P.team[G.P.act];
 if(t!="renf"&&(EFF[c.id]||{}).noAtk){L("🚫 "+c.n+" ne peut pas attaquer.");render();return}
 if(t!="renf"&&c.stun){L("💫 "+c.n+" est Stun : attaque impossible.");render();return}
 if(t!="renf"&&G.combo>=1&&canSw("E")){G.defq={k:"P",i,d:"E"};render();return}
 askE("P",i)};
{const f0=aiStep;aiStep=function(){if(PV.on)return;return f0.apply(this,arguments)}}
{const f0=clickCh;clickCh=function(i){if(GU())return send({a:"ch",i});return f0.apply(this,arguments)}}
{const f0=dodgeAns;dodgeAns=function(b){if(GU())return send({a:"dodge",b:!!b});return f0.apply(this,arguments)}}
{const f0=defAns;defAns=function(j){if(GU())return send({a:"def",j});return f0.apply(this,arguments)}}
{const f0=activate;activate=function(k){if(GU())return send({a:"act"});return f0.apply(this,arguments)}}
{const f0=healAlly;healAlly=function(k,i){if(GU())return send({a:"heal",i});return f0.apply(this,arguments)}}
{const f0=endPhase;endPhase=function(){if(GU())return send({a:"end"});if(H()&&G&&G.chooseE)return;return f0.apply(this,arguments)}}
{const f0=next;next=function(){if(H()&&G&&G.chooseE)return;return f0.apply(this,arguments)}}
{const f0=init;init=function(){if(PV.on&&!PV.boot)return;return f0.apply(this,arguments)}}
/* le perso actif de l'invité tombe KO : c'est lui qui choisit le remplaçant */
{const f0=ko;ko=function(k,c){if(!H()||k!="E")return f0.apply(this,arguments);
 const s=G.E,was=s.team[s.act]===c,old=s.act;if(was)s.act=-1;
 let r;try{r=f0.apply(this,arguments)}finally{if(was&&s.act==-1)s.act=old}
 if(was&&!G.over&&s.team.some(x=>x.alive)){G.chooseE=true;L("L’adversaire choisit un remplaçant")}return r}}
const fc0=flyCard;flyCard=function(k,t){if(H())PV.fly.push([k,t]);return fc0.apply(this,arguments)};
{const f0=render;render=function(){const fx=H()?FX.map(f=>Object.assign({},f)):null;const r=f0.apply(this,arguments);if(H())pushState(fx);if(PV.on)deco();return r}}
{const f0=endScreen;endScreen=function(){if(!PV.on||!EVF||EVF.id!="pvp")return f0.apply(this,arguments);if($("endov"))return;
 const w=G.over=="P",o=document.createElement("div");o.id="endov";o.className="coin-ov end "+(w?"win":"lose");let cf="";
 if(w)for(let i=0;i<50;i++)cf+=`<i style="left:${Math.random()*100}%;background:hsl(${Math.random()*360},90%,60%);animation-delay:${Math.random()*1.5}s;animation-duration:${2+Math.random()*2}s"></i>`;
 const why=G.why&&G.why.P?G.why.P:w?"Tu as battu "+PV.opp+" !":PV.opp+" a gagné cette fois.";
 o.innerHTML=`${cf}<div class="et">${w?"VICTOIRE !":"DÉFAITE…"}</div><div class="es">${esc(why)}<br><small>Combat amical en ligne</small></div><div class="act2"><button onclick="$('endov').remove();showMenu()">Menu</button></div>`;document.body.appendChild(o)}}
{const f0=showMenu;showMenu=function(){if(PV.on){if(live()){if(!confirm("Abandonner le combat en ligne ?"))return;quit()}pvpLeave()}return f0.apply(this,arguments)}}

/* petit bandeau « en ligne » + on cache les questions destinées à l'autre joueur */
function deco(){const a=$("app");if(!a||typeof G=="undefined"||!G)return;let b=document.querySelector(".pvb");
 if(!PV.on||!PV.fighting||a.style.display=="none"){if(b)b.remove();return}
 if(G.defq&&G.defq.d=="E"){a.querySelectorAll(".cmb-pop").forEach(x=>x.remove());a.querySelectorAll(".mid>div").forEach(x=>{if(x.querySelector('button[onclick^="dodgeAns"],button[onclick^="defAns"]'))x.remove()})}
 if(!b){b=document.createElement("div");b.className="pvb";document.body.appendChild(b)}
 const wait=!G.over&&((G.att=="E"&&!G.defq&&!G.choose)||(G.defq&&G.defq.d=="E")||G.chooseE);
 const tx=G.over?"":PV.dc?` · 📡 déconnecté… ${PV.dc} s`:G.chooseE?" · choisit un remplaçant…":G.defq&&G.defq.d=="E"?" · choisit sa défense…":wait?" · à son tour…":G.choose?" · choisis ton remplaçant !":G.defq?" · à toi de te défendre !":G.att=="P"?" · à toi de jouer !":"";
 b.className="pvb"+(PV.dc?" dc":wait?" w":"");b.textContent="🌐 vs "+PV.opp+tx}
new MutationObserver(()=>{if($("app").style.display=="none"){const b=document.querySelector(".pvb");if(b)b.remove()}}).observe($("app"),{attributes:true,attributeFilter:["style"]});

/* =================================================================
   SAUVEGARDE GOOGLE (retrouver sa partie sur un autre appareil)
   ================================================================= */
const CK="cl_cloud",CS={known:0,timer:null,busy:false,ask:false,last:0};
const cloudOn=()=>localStorage.getItem(CK)=="1";
const gUser=()=>fb&&fb.auth.currentUser&&!fb.auth.currentUser.isAnonymous?fb.auth.currentUser:null;
{const f0=sv;sv=function(){SV._t=Date.now();f0.apply(this,arguments);if(cloudOn())cloudSoon()}}
function cloudSoon(){if(CS.timer)clearTimeout(CS.timer);CS.timer=setTimeout(()=>{CS.timer=null;upload()},5000)}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState=="hidden"&&CS.timer){clearTimeout(CS.timer);CS.timer=null;upload()}});
const sumSave=s=>{const d=s&&s.t?new Date(s.t):null;return`${d?d.toLocaleDateString("fr-FR")+" à "+d.toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}):"date inconnue"} · ${s.no||0} personnages · ${s.pc||0} pièces`};
const meta=()=>({no:(SV.owned||[]).length,pc:SV.pieces||0,nom:pname()});
async function upload(force){if(!cloudOn()||CS.busy||CS.ask||(!force&&!CS.checked))return;const u=gUser();if(!u)return;CS.busy=true;
 try{const r=R("sauvegardes/"+u.uid),c=(await fb.Db.get(r)).val();
  if(!force&&c&&c.t>CS.known&&c.t!=(SV._t||0)){CS.busy=false;return conflict(c)}
  SV._t=SV._t||Date.now();const t=SV._t;
  await fb.Db.set(r,Object.assign({t,d:JSON.stringify(SV)},meta()));CS.known=t;CS.last=Date.now();pfRefresh()}
 catch(e){console.warn(e)}CS.busy=false}
function conflict(c){if(CS.ask)return;CS.ask=true;const loc=Object.assign({t:SV._t},meta());
 dlg(`<b>☁️ Une autre sauvegarde est en ligne</b><br><br>En ligne : ${sumSave(c)}<br>Sur cet appareil : ${sumSave(loc)}<br><br>Laquelle veux-tu garder ?<br><small>L’autre sera remplacée.</small>`,[["Charger celle en ligne",()=>{CS.ask=false;loadCloud(c)}],["Garder celle-ci",()=>{CS.ask=false;CS.known=c.t;upload(true)}]])}
function loadCloud(c){try{JSON.parse(c.d);localStorage.setItem("cl_save",c.d);location.reload()}catch(e){dlg("⚠ La sauvegarde en ligne est illisible.")}}
async function cloudCheck(){if(!cloudOn())return;try{await fbInit();const u=gUser();if(!u)return;const c=(await fb.Db.get(R("sauvegardes/"+u.uid))).val();CS.checked=true;
 if(!c)return upload(true);
 if(c.t==(SV._t||0)){CS.known=c.t;CS.last=Date.now();return pfRefresh()}
 if(c.t>(SV._t||0))return conflict(c);
 CS.known=c.t;upload()}catch(e){console.warn(e)}}
async function gLogin(){try{const f=fb||await fbInit();const p=new f.Au.GoogleAuthProvider();p.setCustomParameters({prompt:"select_account"});
 await f.Au.signInWithPopup(f.auth,p);localStorage.setItem(CK,"1");CS.known=0;pfRefresh();
 const c=(await f.Db.get(R("sauvegardes/"+f.auth.currentUser.uid))).val();CS.checked=true;
 if(c&&c.d!==JSON.stringify(SV))conflict(c);else upload(true)}
 catch(e){console.warn(e);const cd=e&&e.code||"";if(/popup-closed|cancelled-popup/.test(cd))return;
  dlg(/popup-blocked/.test(cd)?"⚠ La fenêtre Google a été bloquée. Autorise les fenêtres pop-up pour ce site puis réessaie.":/unauthorized-domain/.test(cd)?"⚠ Ce site n’est pas autorisé dans Firebase (Authentication → Paramètres → Domaines autorisés).":"⚠ Connexion Google impossible ("+esc(cd||"erreur")+").")}}
async function gLogout(){if(!confirm("Se déconnecter de Google ?\nTa partie reste sur cet appareil, mais elle ne sera plus sauvegardée en ligne."))return;localStorage.removeItem(CK);try{const f=await fbInit();await f.Au.signOut(f.auth)}catch(e){}pfRefresh()}

/* bloc dans la fenêtre Profil */
function pfBlock(){const u=gUser();
 if(cloudOn()&&u)return`<b>☁️ Sauvegarde en ligne</b><br>Connecté : ${esc(u.email||u.displayName||"compte Google")}<br><small>${CS.last?"Dernière sauvegarde à "+new Date(CS.last).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}):"Sauvegarde automatique activée"}</small><br><button data-cs="sync">🔄 Sauvegarder maintenant</button><button data-cs="out">Se déconnecter</button>`;
 if(cloudOn()&&!fb)return`<b>☁️ Sauvegarde en ligne</b><br><small>Connexion…</small>`;
 return`<b>☁️ Sauvegarde en ligne</b><br><small>Connecte ton compte Google pour retrouver ta partie sur un autre appareil (téléphone, PC…).</small><br><button data-cs="in" ${fb?"":"disabled"}>${fb?"Se connecter avec Google":"Chargement…"}</button>`}
function pfRefresh(){const p=$("pf");if(!p)return;let b=p.querySelector(".cs");if(!b){const close=p.querySelector(".bx>button:last-of-type");if(!close)return;b=document.createElement("div");b.className="cs";close.before(b)}
 b.innerHTML=pfBlock();b.querySelectorAll("[data-cs]").forEach(x=>x.onclick=()=>{const k=x.dataset.cs;if(k=="in")gLogin();else if(k=="out")gLogout();else{x.disabled=true;x.textContent="Sauvegarde…";upload(true).then(pfRefresh)}})}
new MutationObserver(()=>{const p=$("pf");if(p&&!p.querySelector(".cs")){pfRefresh();if(!fb)fbInit().then(pfRefresh).catch(()=>{const b=p.querySelector(".cs");if(b)b.innerHTML="<b>☁️ Sauvegarde en ligne</b><br><small>⚠ Connexion impossible pour le moment.</small>"})}}).observe(document.body,{childList:true});

if(cloudOn())setTimeout(cloudCheck,2500);
})();
