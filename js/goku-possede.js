/* ===== Événement « Goku possédé » : combat contre Ginyu =====
   Une jauge monte de 1 à chaque fin de tour complet (votre phase + celle de Ginyu).
   Jauge pleine (JAUGE tours) → Ginyu prend le corps de Goku : « Ginyu (Corps de Goku) », PV remis à neuf (210), ATK 55, Vert.
   Si Ginyu est battu avant → il se transforme en grenouille et vous gagnez.
   Battre Ginyu (Corps de Goku) fait aussi gagner le combat.
   Difficulté : modifier JAUGE (3 = très difficile, 2 = presque impossible, 4 = plus abordable). */
(()=>{
const JAUGE=3;
BOSSD.push(
 {id:"ginyuboss",n:"Ginyu",hp:200,atk:45,def:20,col:"Rouge",eff:"Jauge de changement de corps : +1 à chaque tour.\nJauge pleine ("+JAUGE+" tours) : il prend le corps de Goku.",rar:"Mythic Boss",cats:["Commando Ginyu","Ennemi Puissant","Armée de Freezer","DBZ","Saga Z - Namek"],saga:""},
 {id:"ginyugoku",n:"Ginyu (Corps de Goku)",hp:210,atk:55,def:20,col:"Vert",eff:"A pris le corps de Goku.",rar:"Mythic Boss",cats:["Commando Ginyu","Ennemi Puissant","Armée de Freezer","DBZ","Saga Z - Namek"],saga:""});
IMG.ginyuboss="images/ennemis/ginyu-boss.webp";
IMG.ginyugoku="images/ennemis/ginyu-goku.webp";

const N="Goku possédé",ID="gy1",on=()=>G&&G.ev&&G.ev.id==ID;
EVENTS.push({id:"gokupossede",n:N,from:"2026-12-01",to:null,
 info:"Un combat contre Ginyu.<br><br>Aide : si on ne bat pas Ginyu avant qu’il ne remplisse sa jauge ("+JAUGE+" tours), il prend le corps de Goku et devient plus fort. Si on le bat avant, Ginyu se transforme en grenouille et on gagne.",
 c1:"#4a1460",c2:"#e8590c",img:"images/evenements/goku-possede.webp",
 fight:{id:ID,team:["ginyuboss"],ia:2,boost:0,starts:"P"}});

/* jauge : +1 à chaque fin de tour complet, puis changement de corps */
function corps(){const b=G.E.team[0],g=BOSSD.find(x=>x.id=="ginyugoku");if(!b||!b.alive||b.id!="ginyuboss")return;
 Object.assign(b,{...g,max:g.hp,hp:g.hp,buffs:[],stun:false,hb:0,dg:false,cd:0});G.gyT=1;
 FX.push({t:"big",txt:"CHANGEMENT DE CORPS !",cls:"sp"});FX.push({k:"E",i:0,t:"buff",txt:"ATK "+g.atk});
 L("🔄 Jauge pleine : Ginyu prend le corps de Goku ! PV "+g.hp+", ATK "+g.atk)}
const e0=endPhase;endPhase=function(){
 if(on()&&!G.over&&!G.choose&&G.phase==1&&!G.gyT){G.gyj=(G.gyj||0)+1;L("⏳ Jauge de Ginyu : "+G.gyj+"/"+JAUGE);if(G.gyj>=JAUGE)corps()}
 return e0.apply(this,arguments)};
/* Ginyu battu avant la transformation → grenouille */
const k0=ko;ko=function(k,c){if(on()&&k=="E"&&c.id=="ginyuboss"){FX.push({t:"big",txt:"🐸 GRENOUILLE !"});L("🐸 Ginyu tente de changer de corps… et se retrouve dans le corps d’une grenouille !")}return k0.apply(this,arguments)};
/* affichage de la jauge */
const r0=render;render=function(){const x=r0.apply(this,arguments);try{const a=document.getElementById("app");if(a){let j=a.querySelector(".gyj");if(on()&&!G.over){if(!j){j=document.createElement("div");j.className="gyj";a.appendChild(j)}const n=G.gyT?JAUGE:(G.gyj||0);j.className="gyj"+(G.gyT?" plein":"");j.innerHTML=G.gyT?"🔄 Ginyu a pris le corps de Goku":"⏳ Changement de corps <b>"+n+"/"+JAUGE+"</b><i style=\"width:"+(n/JAUGE*100)+"%\"></i>"}else if(j)j.remove()}}catch(e){}return x};

/* missions */
const nb=(t,f)=>t.filter(f).length;
const c0=evClear;evClear=function(){if(EVF&&EVF.id==ID){const s=SV.stats,t=G.P.team;
 if(!G.gyT)s.gyNoT=1;
 if(nb(t,c=>has(c,"Saga Z - Namek")&&!has(c,"Commando Ginyu"))>=3)s.gyNamekSaga=1;
 if(nb(t,c=>has(c,"Namek"))>=1)s.gyNamek=1;
 if(t.every(c=>c.alive))s.gyKO=1}
 return c0.apply(this,arguments)};
MIS.push(
 {id:"gy_m1",t:N+" : Terminer sans que Ginyu se transforme",k:"gyNoT",n:1,r:"violet",q:2},
 {id:"gy_m2",t:N+" : Terminer avec 3 perso Saga Z - Namek (hors Commando Ginyu)",k:"gyNamekSaga",n:1,r:"pieces",q:50},
 {id:"gy_m3",t:N+" : Terminer avec 1 Namek ou plus",k:"gyNamek",n:1,r:"pieces",q:50},
 {id:"gy_m4",t:N+" : Terminer sans être KO",k:"gyKO",n:1,r:"orbs",q:10});
["gy_m1","gy_m2","gy_m3","gy_m4"].forEach(id=>{MTY[id]="Événements";MGRP[id]=N});
})();
