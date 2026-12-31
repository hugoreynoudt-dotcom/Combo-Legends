/* ===== Événement « Plan 0 Mortel » : combat contre Black Goku (boss) =====
   Effet : à chaque carte encaissée → ATK +5, et la jauge monte de 1.
   Jauge pleine (JAUGE cartes) → « attaque accumulée » : 20 dégâts à tous vos personnages, puis la jauge repart de 0.
   (géré dans jeu.js par EFF[id].hitGrow ; atk = bonus par carte, gauge = taille de la jauge, dmg = dégâts) */
(()=>{
const JAUGE=6;
BOSSD.push({id:"blackgokuboss",n:"Black Goku",hp:420,atk:25,def:25,col:"Vert",eff:"A chaque carte encaissée :\n- ATK +5",rar:"Mythic Boss",cats:["Saiyan","Potalas","Futur","Ennemi Puissant","Voyageur du Temps","DBS","DBS - Futur"],saga:""});
IMG.blackgokuboss="images/ennemis/blackgokuboss.webp";
EFF.blackgokuboss={hitGrow:{atk:5,gauge:JAUGE,dmg:20}};

const N="Plan 0 Mortel";
EVENTS.push({id:"plan0",n:N,from:"2026-12-01",to:null,
 info:"Un combat contre Black Goku.<br><br>Aide : plus on attaque Black Goku, plus il devient fort, et il accumule une jauge ("+JAUGE+" cartes encaissées). Si elle est remplie, il inflige 20 dégâts à tous les persos.",
 c1:"#3b0a2a",c2:"#c2185b",img:"images/evenements/plan-0-mortel.webp",
 fight:{id:"p01",team:["blackgokuboss"],ia:2,boost:0,cards:1}}); /* cards:1 → Black Goku n'attaque qu'une fois par tour */

/* missions */
const nb=(t,tag)=>t.filter(c=>has(c,tag)).length;
const c0=evClear;evClear=function(){if(EVF&&EVF.id=="p01"){const s=SV.stats,t=G.P.team;
 if(!G.accu)s.p0NoAccu=1;if(nb(t,"Saiyan")>=2)s.p0Saiyan=1;if(nb(t,"Saiyan Métis")>=1)s.p0Metis=1;if(nb(t,"Terrien")>=1)s.p0Terrien=1}
 return c0.apply(this,arguments)};
MIS.push(
 {id:"p0_m1",t:N+" : Terminer sans avoir subi l’attaque accumulée",k:"p0NoAccu",n:1,r:"orbs",q:10},
 {id:"p0_m2",t:N+" : Terminer avec 2 Saiyan ou plus",k:"p0Saiyan",n:1,r:"pieces",q:50},
 {id:"p0_m3",t:N+" : Terminer avec 1 Saiyan Métis ou plus",k:"p0Metis",n:1,r:"pieces",q:50},
 {id:"p0_m4",t:N+" : Terminer avec 1 Terrien ou plus",k:"p0Terrien",n:1,r:"pieces",q:50});
["p0_m1","p0_m2","p0_m3","p0_m4"].forEach(id=>{MTY[id]="Événements";MGRP[id]=N});
})();
