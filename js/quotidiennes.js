/* ===== Missions quotidiennes : se renouvellent chaque jour à 8 h du matin (heure de l'appareil) ===== */
const DQ_H=8,dqDate=()=>new Date(Date.now()-DQ_H*36e5),dqKey=()=>{const d=dqDate();return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate()};
const DQ=[
 {id:"dq_play1",t:"Jouer 1 combat",k:"dq_fights",n:1,r:"pieces",get q(){return weekEnd()?100:50}},
 {id:"dq_dodge3",t:"Esquiver 3 attaques",k:"dq_dodges",n:3,r:"orbs",q:1},
 {id:"dq_win3",t:"Gagner 3 combats",k:"dq_wins",n:3,r:"orbs",q:4} /* total quotidiennes : 5 pièces Dragon par jour */
];
DQ.forEach(m=>{MIS.push(m);MTY[m.id]="Quotidiennes"});
TABS.unshift("Quotidiennes");MT="Quotidiennes";
/* week-end bonus : du samedi 8 h au lundi 8 h, +50 % de pièces dorées sur les victoires */
function weekEnd(){const j=dqDate().getDay();return j==0||j==6}
const dqNow=()=>{const S=SV.stats;return{wins:S.wins||0,fights:S.fights||0,dodges:S.dodges||0}};
function dqSync(){
 const k=dqKey();let nouveau=false;
 if(!SV.dq||SV.dq.d!=k){SV.dq={d:k,b:dqNow()};SV.claimed=SV.claimed.filter(x=>!DQ.some(m=>m.id==x));nouveau=true}
 const c=dqNow(),b=SV.dq.b;
 SV.stats.dq_wins=Math.max(0,c.wins-b.wins);SV.stats.dq_fights=Math.max(0,c.fights-b.fights);SV.stats.dq_dodges=Math.max(0,c.dodges-(b.dodges||0));
 if(nouveau)sv()}
function dqLeft(){const n=new Date(),r=new Date(n.getFullYear(),n.getMonth(),n.getDate(),DQ_H);if(r<=n)r.setDate(r.getDate()+1);const m=Math.max(1,Math.ceil((r-n)/6e4));return Math.floor(m/60)+" h "+String(m%60).padStart(2,"0")}
const _showMis=showMis;
showMis=function(){dqSync();_showMis();if(MT=="Quotidiennes"){const tb=document.querySelector("#menu .tabs");if(tb)tb.insertAdjacentHTML("afterend",`<div class="inf">Missions renouvelées chaque jour · prochain renouvellement dans <b>${dqLeft()}</b></div>`)}};
const _misN=misN;misN=function(){dqSync();return _misN()};
const _claimMany=claimMany;claimMany=function(ids){dqSync();return _claimMany(ids)};
