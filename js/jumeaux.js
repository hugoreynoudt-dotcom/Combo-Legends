/* ===== Événement « Les Jumeaux Cyborg » : combat contre C18 et C17 (boss) =====
   Effet des deux boss : toutes les 3 cartes d'Énergie encaissées → PV -20 et DEF -10 pendant 1 tour
   (géré dans jeu.js par EFF[id].nrjHit). */
(()=>{
const NRJ={nrjHit:{n:3,hp:20,def:10}},EFF_TXT="Toute les 3 cartes d’Energie subit :\n- PV -20\n- Pendant 1 tour : DEF -10";
BOSSD.push(
 {id:"c18boss",n:"C18",hp:170,atk:40,def:20,col:"Jaune",eff:EFF_TXT,rar:"Mythic Boss",cats:["Cyborg","Ennemi Puissant","Futur","Fille","DBZ"],saga:"Saga Z - Cell"},
 {id:"c17boss",n:"C17",hp:180,atk:40,def:20,col:"Vert",eff:EFF_TXT,rar:"Mythic Boss",cats:["Cyborg","Ennemi Puissant","Futur","DBZ"],saga:"Saga Z - Cell"});
IMG.c18boss="images/ennemis/c18boss.webp";IMG.c17boss="images/ennemis/c17boss.webp";
EFF.c18boss=NRJ;EFF.c17boss=NRJ;

const N="Les Jumeaux Cyborg";
EVENTS.push({id:"jumeaux",n:N,from:"2026-12-01",to:null,
 info:"Un combat contre C18 et C17.<br><br>Aide : après avoir subi 3 cartes d’Énergie, ils surchargent : ils perdent 20 PV ainsi que de la DEF pendant 1 tour, et sont bloqués, ce qui vous permet de leur mettre un enchaînement.",
 c1:"#0b4f6c",c2:"#2fbf71",img:"images/evenements/les-jumeaux-cyborg.webp",
 fight:{id:"jc1",team:["c18boss","c17boss"],ia:2,boost:0,first:{pieces:100,res:"violet",n:1}}});

/* missions */
const S=()=>SV.stats;
/* victoire : 2 Saiyan Métis ou plus / aucun perso KO */
const c0=evClear;evClear=function(){if(EVF&&EVF.id=="jc1"){const s=S(),t=G.P.team;if(t.filter(c=>has(c,"Saiyan Métis")).length>=2)s.jcMetis=1;if(t.every(c=>c.alive))s.jcKO=1}return c0.apply(this,arguments)};
/* défaite : « Terminer en perdant » */
const r0=render;render=function(){const x=r0.apply(this,arguments);try{if(G&&G.over=="E"&&G.ev&&G.ev.id=="jc1"&&!G.jcL){G.jcL=1;S().jcLose=1;sv()}}catch(e){}return x};
MIS.push(
 {id:"jc_m1",t:N+" : Terminer avec 2 perso Saiyan Métis ou plus",k:"jcMetis",n:1,r:"violet",q:2},
 {id:"jc_m2",t:N+" : Terminer sans être KO",k:"jcKO",n:1,r:"orbs",q:10},
 {id:"jc_m3",t:N+" : Terminer en perdant",k:"jcLose",n:1,r:"pieces",q:50});
["jc_m1","jc_m2","jc_m3"].forEach(id=>{MTY[id]="Événements";MGRP[id]=N});
})();
