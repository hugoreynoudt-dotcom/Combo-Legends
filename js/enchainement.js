/* ===== Événement « Enchaînement » : la Punch Machine =====
   - 5 niveaux, une Punch Machine par niveau (une couleur chacune).
   - Le joueur commence et n'a qu'UN tour : à la fin de sa phase offensive, le combat s'arrête.
   - On garde le record du combo le plus long et des dégâts en un seul combat (SV.stats.ench_combo / ench_dmg).
   - Pas de gain de victoire classique (pièces / Pièce Dragon) : les récompenses viennent des missions.
   Missions : combo de 1 à 10, dégâts de 100 à 5000 (de 50 en 50). */
(()=>{
const EN_N="Enchaînement";
const PM=[["bleu","Bleu"],["jaune","Jaune"],["violet","Violet"],["rouge","Rouge"],["vert","Vert"]];
PM.forEach(([k,col])=>{const id="punch_"+k;
 BOSSD.push({id,n:"Punch Machine",hp:999,atk:0,def:0,col,eff:"Ne peut pas être mis KO.",rar:"Mythic Boss",cats:[],saga:""});
 IMG[id]="images/ennemis/punch-machine-"+k+".webp";EFF[id]={noKO:true}});

EVENTS.push({id:"enchainement",n:EN_N,from:"2026-12-01",to:null,
 info:"Tu n’as qu’<b>un seul tour</b> pour frapper la Punch Machine : elle ne riposte pas et ne peut pas être mise KO.<br><br>Aide : fais le <b>combo le plus long</b> avec le <b>plus de dégâts possible</b>. Ton record est gardé pour les missions.",
 c1:"#1f4fa8",c2:"#d4a017",img:"images/evenements/enchainement.webp",
 levels:PM.map(([k,col],i)=>({n:"Niveau "+(i+1)+" · "+col,fight:{id:"en"+(i+1),team:["punch_"+k],ia:2,boost:0,starts:"P",ench:1}}))});

/* --- le combat : la Punch Machine n'esquive pas, et tout s'arrête après le tour du joueur --- */
const i0=init;init=function(){const r=i0.apply(this,arguments);if(G&&G.ev&&G.ev.ench){G.dmgP=0;G.E.team.forEach(c=>c.dg=true);render()}return r};
function fin(){const S=SV.stats,c=G.combo||0,d=G.dmgP||0,rc=S.ench_combo||0,rd=S.ench_dmg||0;
 S.ench_combo=Math.max(rc,c);S.ench_dmg=Math.max(rd,d);
 G.over="P";G.cn=true;G.rw=true;/* pas de victoire comptée ni de gain classique : seulement les missions */
 if(EVF)evClear();sv();
 const rec=[];if(c>rc)rec.push("combo");if(d>rd)rec.push("dégâts");
 G.rwm="Combo x"+c+" · "+d+" dégâts"+(rec.length?" · 🎉 Nouveau record ("+rec.join(" et ")+") !":" · Record : combo x"+S.ench_combo+", "+S.ench_dmg+" dégâts");
 L("🥊 Fin du tour : combo x"+c+", "+d+" dégâts infligés à la Punch Machine.");
 FX.push({t:"big",txt:d+" DÉGÂTS !"});render()}
const e0=endPhase;endPhase=function(){if(typeof G!="undefined"&&G&&G.ev&&G.ev.ench&&G.att=="P"&&!G.over&&!G.choose&&!G.defq)return fin();return e0.apply(this,arguments)};

/* --- missions : combo 1 à 10, dégâts 100 à 5000 en un seul combat --- */
const CR={1:["pieces",50],2:["pieces",100],3:["orbs",5],4:["orbs",5],5:["orbs",10],6:["orbs",10],7:["orbs",15],8:["orbs",15],9:["orbs",20],10:["orbs",25]};
for(let n=1;n<=10;n++){const id="en_c"+n;MIS.push({id,t:EN_N+" : Faire un combo de "+n,k:"ench_combo",n,r:CR[n][0],q:CR[n][1]});MTY[id]="Événements";MGRP[id]=EN_N}
for(let n=100;n<=5000;n+=50){const id="en_d"+n,big=n%500==0;MIS.push({id,t:EN_N+" : Infliger "+n+" dégâts en un combat",k:"ench_dmg",n,r:big?"orbs":"pieces",q:big?5:20+Math.floor(n/1000)*10});MTY[id]="Événements";MGRP[id]=EN_N}
/* dans le dossier, on n'affiche que les missions prêtes et la prochaine de chaque série (sinon 109 lignes) */
const vis=m=>{if(MGRP[m.id]!=EN_N)return true;if(SV.claimed.includes(m.id))return false;if(mok(m))return true;
 const nx=MIS.filter(x=>MGRP[x.id]==EN_N&&x.k==m.k&&!SV.claimed.includes(x.id)).sort((a,b)=>a.n-b.n)[0];return nx===m};
const l0=mlist;mlist=function(ls){return l0(ls.filter(vis))};

/* ordre de l'onglet « En cours » : Saiyan Masqué puis Duo de fan, et Enchaînement tout en dernier */
["xenoboss","duofan","jumeaux","plan0","cjmort","gokupossede","enchainement"].forEach(id=>{const i=EVENTS.findIndex(e=>e.id==id);if(i>=0)EVENTS.push(EVENTS.splice(i,1)[0])});
})();
