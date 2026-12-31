/* ===== Événement « Combat jusqu'à la mort » : l'Équipe de Bardock en 4 phases =====
   Phase 1 Pumbukim → 2 Sélipa → 3 Toma → 4 Bardock (comme l'Armée de Saibaman : phases:true).
   À chaque nouvelle phase, vos persos encore en vie récupèrent SOIN PV.
   Bardock : tant que PV ≥ 50 → ATK +20 (EFF hpAtk, géré dans jeu.js). */
(()=>{
const SOIN=20,N="Combat jusqu’à la mort",CAT=["Saiyan","Equipe de Bardock","Guerrier Inférieur","DBZ"];
BOSSD.push(
 {id:"cjpum",n:"Pumbukim",hp:70,atk:40,def:10,col:"Vert",eff:"",rar:"Mythic Boss 1",cats:CAT,saga:""},
 {id:"cjsel",n:"Sélipa",hp:90,atk:40,def:10,col:"Bleu",eff:"",rar:"Mythic Boss 2",cats:CAT,saga:""},
 {id:"cjtom",n:"Toma",hp:90,atk:40,def:10,col:"Violet",eff:"",rar:"Mythic Boss 3",cats:CAT,saga:""},
 {id:"cjbar",n:"Bardock",hp:110,atk:40,def:25,col:"Jaune",eff:"Tant que PV ≥ 50 :\n- ATK +20",rar:"Mythic Boss 4",cats:["Saiyan","Famille Goku","Equipe de Bardock","Guerrier Inférieur","DBZ"],saga:""});
Object.assign(IMG,{cjpum:"images/ennemis/cj-pumbukim.webp",cjsel:"images/ennemis/cj-selipa.webp",cjtom:"images/ennemis/cj-toma.webp",cjbar:"images/ennemis/cj-bardock.webp"});
EFF.cjbar={hpAtk:{min:50,atk:20}};

EVENTS.push({id:"cjmort",n:N,from:"2026-12-01",to:null,
 info:"Un combat en 4 phases contre l’Équipe de Bardock : Pumbukim, Sélipa, Toma puis Bardock.<br><br>Aide : à chaque phase, vous récupérez "+SOIN+" PV sur chacun de vos persos, sauf ceux déjà KO.",
 c1:"#5a0f0f",c2:"#d4a017",img:"images/evenements/combat-jusqu-a-la-mort.webp",
 fight:{id:"cjm1",team:["cjpum","cjsel","cjtom","cjbar"],ia:2,boost:0,phases:true,cards:2}});

const isCJ=()=>typeof G!="undefined"&&G&&G.ev&&G.ev.id=="cjm1";
const i0=init;init=function(){const r=i0.apply(this,arguments);if(isCJ()){G.phT=1;G.slow=0}return r};
/* boss KO : durée de la phase (mission « 3 tours ou moins ») puis soin à l'arrivée du boss suivant */
const k0=ko;ko=function(k,c){const a=isCJ()&&k=="E"?G.E.act:-1,r=k0.apply(this,arguments);
 if(a>=0){if(G.turn-(G.phT||1)+1>3)G.slow=1;
  if(!G.over&&G.E.act!=a){G.phT=G.turn;G.P.team.forEach((x,i)=>{if(x.alive&&x.hp<x.max){const h=Math.min(SOIN,x.max-x.hp);x.hp+=h;FX.push({k:"P",i,t:"heal",txt:"+"+h})}});L("💚 Nouvelle phase : vos persos encore en vie récupèrent "+SOIN+" PV")}}
 return r};

/* missions */
const c0=evClear;evClear=function(){if(EVF&&EVF.id=="cjm1"){const s=SV.stats,t=G.P.team;s.cjWin=1;
 if(t.every(c=>has(c,"Equipe de Bardock")))s.cjBard=1;if(!G.slow)s.cjFast=1;if(t.every(c=>c.col==t[0].col))s.cjCol=1}
 return c0.apply(this,arguments)};
MIS.push(
 {id:"cj_m1",t:N+" : Gagner avec 3 perso Equipe de Bardock",k:"cjBard",n:1,r:"pieces",q:50},
 {id:"cj_m2",t:N+" : Terminer 1 fois",k:"cjWin",n:1,r:"orbs",q:10},
 {id:"cj_m3",t:N+" : Terminer chaque phase en 3 tours ou moins",k:"cjFast",n:1,r:"violet",q:2},
 {id:"cj_m4",t:N+" : Terminer avec 3 perso de la même couleur",k:"cjCol",n:1,r:"pieces",q:50});
["cj_m1","cj_m2","cj_m3","cj_m4"].forEach(id=>{MTY[id]="Événements";MGRP[id]=N});
})();
