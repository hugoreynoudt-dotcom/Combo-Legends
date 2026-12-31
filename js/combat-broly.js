/* ===== Événement « Le Super Saiyan Légendaire » (Broly) =====
   Broly est intouchable (Réduction 100 %) : les dégâts que vous lui infligez sont STOCKÉS,
   puis il vous les RENVOIE (sans esquive possible) lors de ses tours de renvoi.
   Chaque attaque remplit aussi votre jauge de protection : une fois pleine, activez-la
   pour réduire fortement le prochain renvoi. Il faut tenir jusqu'au tour 8.
   Si vous n'attaquez pas pendant un tour de charge ou de repos, Broly en profite pour attaquer.

   RÉGLAGES D'ÉQUILIBRAGE : tout se règle dans l'objet « broly » ci-dessous.
     ratio  : part des dégâts stockés renvoyée (0.6 = 60 %)
     cap    : dégâts maximum d'un renvoi (avant protection)
     gauge  : nombre d'attaques nécessaires pour remplir la jauge de protection
     shield : part du renvoi absorbée quand la protection est active (0.75 = -75 %)
     script : ce que fait Broly à chaque tour (le dernier tour répété si le combat dépasse)
              cards  = n cartes d'attaque
              charge = pas d'attaque (annonce un renvoi) ; idle = cartes jouées si vous n'avez pas attaqué
              rest   = repos ; idle = idem
              return = renvoi des dégâts stockés */
IMG.brolyboss="images/ennemis/brolyboss.webp";
BOSSD.push({id:"brolyboss",n:"Broly",hp:300,atk:55,def:35,col:"Rouge",eff:"Permanent :\n- Réduction 100%",rar:"Mythic Boss",cats:["Saiyan","Super Saiyan Légendaire","Ennemi Puissant","DBZ","Saga des Films"],saga:"Saga des Films"});

EVENTS.push({id:"sslegendaire",n:"Le Super Saiyan Légendaire",from:"2026-12-08",to:null,
 info:"Broly est intouchable : vos dégâts sont stockés, puis il vous les renvoie sans que vous puissiez esquiver. Tenez jusqu’au tour 8 ! Chaque attaque remplit votre jauge de protection : activez-la avant un renvoi pour l’encaisser. Si vous n’attaquez pas pendant un tour de charge ou de repos, Broly en profite pour attaquer. Vous commencez.",
 c1:"#0b3d12",c2:"#9bd400",img:"images/evenements/le-super-saiyan-legendaire.webp",
 fight:{id:"bl1",team:["brolyboss"],ia:2,boost:0,starts:"P",first:{pieces:100,res:"violet",n:1},
  broly:{turns:8,ratio:1.5,cap:150,gauge:4,shield:.75,script:[
   {t:"cards",n:1},{t:"cards",n:1},{t:"charge",idle:1},{t:"return"},
   {t:"rest",idle:2},{t:"cards",n:2},{t:"charge",idle:2},{t:"return"}]}}});

/* Missions */
MIS.push(
 {id:"sl1",t:"Le Super Saiyan Légendaire : gagner sans qu’aucun de vos personnages ne tombe KO",k:"slKO",n:1,r:"pieces",q:40},
 {id:"sl2",t:"Le Super Saiyan Légendaire : terminer avec 3 personnages de couleur Rouge",k:"slRed",n:1,r:"pieces",q:50},
 {id:"sl3",t:"Le Super Saiyan Légendaire : activer la protection avant chaque renvoi",k:"slShield",n:1,r:"pieces",q:40});
["sl1","sl2","sl3"].forEach(id=>{MTY[id]="Événements";MGRP[id]="Le Super Saiyan Légendaire"});

(()=>{
const isB=()=>!!(typeof G!=="undefined"&&G&&G.ev&&G.ev.broly);
const cfg=()=>G.ev.broly;

/* mise en place du combat */
const oi=init;
init=function(){oi.apply(this,arguments);
 if(!isB())return;
 G.ev=Object.assign({},G.ev);
 G.br={res:0,gauge:0,shield:false,pAtk:0,returns:0,shOk:0,cur:cfg().script[0],idle:0,said:false,done:false};
 L("Broly est intouchable : vos dégâts sont stockés puis renvoyés. Tenez jusqu’au tour "+cfg().turns+" !");
};

/* Réduction 100 % : les dégâts sont stockés au lieu d'être infligés */
const ored=redu;
redu=function(k,c,v){const r=ored(k,c,v);
 if(k==="E"&&isB()&&G.br&&c.id==="brolyboss"){G.br.res+=r;FX.push({k:"E",i:G.E.act,t:"buff",txt:"+"+r+" stocké"});return 0}
 return r};

/* pas d'esquive possible pour Broly */
const oa=askDodge;
askDodge=function(k,i){if(isB()&&k==="P"){G.dodge=false;return doPlay(k,i)}return oa.apply(this,arguments)};

/* chaque attaque du joueur remplit la jauge de protection */
const od=doPlay;
doPlay=function(k,i){
 if(isB()&&G.br&&k==="P"){const t=G.P.hand[i];if(t&&t!=="renf"){G.br.pAtk++;if(G.br.gauge<cfg().gauge){G.br.gauge++;if(G.br.gauge>=cfg().gauge){L("🛡 Jauge de protection pleine : vous pouvez l’activer !")}}}}
 return od.apply(this,arguments)};

/* déroulé des tours */
const osp=startPhase;
startPhase=function(k){
 if(isB()&&G.br){
  if(k==="P")G.br.pAtk=0;
  else{const sc=cfg().script,a=sc[Math.min(G.turn,sc.length)-1];
   G.br.cur=a;G.br.idle=0;G.br.said=false;G.br.done=false;
   if(a.t==="cards")G.ev.cards=a.n;
   else if(a.t==="return")G.ev.cards=1;
   else if(G.br.pAtk===0){G.br.idle=a.idle||1;G.ev.cards=G.br.idle}
   else G.ev.cards=1}}
 return osp.apply(this,arguments)};

function preview(){const c=cfg();return Math.min(c.cap,Math.round(G.br.res*c.ratio))}

function returnHit(){
 const b=G.br,c=cfg(),raw=preview(),sh=b.shield,d=sh?Math.round(raw*(1-c.shield)):raw,t=G.P.team[G.P.act];
 b.returns++;if(sh)b.shOk++;b.shield=false;b.res=0;G.stop=true;
 FX.push({t:"big",txt:"RENVOI !",cls:"sp"});
 if(d<=0){L("💥 Broly n’a rien à renvoyer.");render();return next()}
 t.hp=Math.max(0,t.hp-d);
 FX.push({k:"P",i:G.P.act,t:"hit",txt:"-"+d,sp:true});
 L("💥 Broly renvoie les dégâts stockés"+(sh?" (protection active : "+raw+" → "+d+")":"")+" : "+d+" dégâts à "+t.n+" !");
 if(t.hp<=0)ko("P",t);
 render();next()}

const oas=aiStep;
aiStep=function(){
 if(!isB()||!G.br||G.over||G.att!=="E"||G.choose||G.defq)return oas.apply(this,arguments);
 const a=G.br.cur;
 if(a.t==="return"){if(G.br.done)return endPhase();G.br.done=true;return returnHit()}
 if((a.t==="charge"||a.t==="rest")&&!G.br.idle){
  if(!G.br.said){G.br.said=true;L(a.t==="charge"?"⚡ Broly concentre son énergie… un renvoi se prépare !":"💤 Broly se repose : il n’attaque pas ce tour-ci.");render();return setTimeout(endPhase,900)}
  return endPhase()}
 if(G.br.idle&&!G.br.said){G.br.said=true;L("😠 Vous n’avez pas attaqué : Broly en profite pour attaquer !")}
 return oas.apply(this,arguments)};

/* victoire : tenir jusqu'au dernier tour */
const oe=endPhase;
endPhase=function(){
 if(isB()&&G.br&&!G.over&&!G.choose&&G.phase===1&&G.turn>=cfg().turns){
  L("🏁 Vous avez tenu jusqu’au tour "+cfg().turns+" : Broly s’épuise, victoire !");G.over="P";G.brWin=true;render();return}
 return oe.apply(this,arguments)};

/* bouton « Activer la protection » */
window.brolyShield=function(){
 if(!isB()||!G.br||G.over||G.choose||G.defq||G.att!=="P")return;
 if(G.br.gauge<cfg().gauge||G.br.shield)return;
 G.br.gauge=0;G.br.shield=true;
 FX.push({k:"P",i:G.P.act,t:"buff",txt:"PROTECTION !"});
 L("🛡 Protection activée : le prochain renvoi sera réduit de "+Math.round(cfg().shield*100)+" %.");
 render()};

/* missions */
const oc=evClear;
evClear=function(){oc.apply(this,arguments);
 if(EVF&&EVF.id==="bl1"&&G.br){const S=SV.stats,t=G.P.team;
  if(t.every(c=>c.alive))S.slKO=1;
  if(t.every(c=>c.col==="Rouge"))S.slRed=1;
  if(G.br.returns>0&&G.br.shOk>=G.br.returns)S.slShield=1;
  sv()}};

/* affichage : réserve, jauge, prochaine action de Broly */
function nextText(){
 const sc=cfg().script,a=G.att==="E"?G.br.cur:sc[Math.min(G.turn,sc.length)-1];
 if(!a)return"";
 const who=G.att==="E"?"Broly ce tour":"Broly après vous";
 if(a.t==="cards")return who+" : attaque ("+a.n+" carte"+(a.n>1?"s":"")+")";
 if(a.t==="return")return who+" : ⚠ RENVOI (esquive impossible)";
 if(a.t==="charge")return who+" : charge un renvoi (attaque seulement si vous n’attaquez pas)";
 return who+" : repos (attaque seulement si vous n’attaquez pas)"}
const oren=render;
render=function(){oren.apply(this,arguments);
 if(!isB()||!G.br||G.over)return;
 const mid=document.querySelector("#app .mid"),st=mid&&mid.querySelector(".st");
 if(!mid||!st)return;
 const c=cfg(),b=G.br,full=b.gauge>=c.gauge;
 let cells="";for(let i=0;i<c.gauge;i++)cells+=`<i style="display:inline-block;width:22px;height:14px;margin:0 2px;border-radius:4px;border:2px solid ${full?"#ffd54f":"#fff6"};background:${i<b.gauge?"linear-gradient(#4fc3f7,#0277bd)":"#0004"}"></i>`;
 const can=G.att==="P"&&!G.choose&&!G.defq&&full&&!b.shield;
 const d=document.createElement("div");
 d.id="brp";d.style.cssText="margin:6px 0;padding:8px;border-radius:10px;background:rgba(0,0,0,.45);border:1px solid #fff4;font-size:13px;line-height:1.45;text-align:center";
 d.innerHTML=`<div>🔥 <b>Réserve de Broly : ${b.res}</b> · renvoi prévu : ~${preview()}${b.shield?" → "+Math.round(preview()*(1-c.shield)):""}</div>
<div>🛡 Protection ${cells} ${b.shield?"<b style='color:#4fc3f7'>ACTIVE</b>":b.gauge+"/"+c.gauge}${can?` <button class="main" onclick="brolyShield()">Activer la protection</button>`:""}</div>
<div style="margin-top:4px;padding:4px;border-radius:6px;background:#1b5e20;color:#fff"><b>${nextText()}</b></div>`;
 st.after(d)};
})();
