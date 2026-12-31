/* ===== Limite des cristaux gagnés en missions ===== 
   Total pour TOUTES les missions réunies : 5 Bleus, 5 Violets, 0 Irisé (en paliers de 5).
   Avec le code « Départ » (5 violets) et le vœu de Shenron (5 irisés), on arrive à 5 irisés / 10 violets / 5 bleus.
   Les autres missions à cristaux donnent des pièces dorées à la place (PIECES_PAR_CRISTAL par cristal retiré). */
(()=>{
const GARDER={w30:{r:"violet",q:5},w20:{r:"bleu",q:5}};   /* « Gagner 30 combats » : 5 violets · « Gagner 20 combats » : 5 bleus */
const PIECES_PAR_CRISTAL=20;
MIS.forEach(m=>{
 if(!["bleu","violet","irise"].includes(m.r))return;
 const g=GARDER[m.id];
 if(g){m.r=g.r;m.q=g.q}
 else{m.q=m.q*PIECES_PAR_CRISTAL;m.r="pieces"}
});
const gm=GIFTS.find(x=>x.id=="g_merci");
if(gm&&gm.res&&gm.res.bleu){gm.p=(gm.p||0)+gm.res.bleu*PIECES_PAR_CRISTAL;gm.res={}}
})();

/* ===== Dragon Balls ===== 
   1) Les missions ne donnent plus de Dragon Ball : leur récompense devient 100 pièces dorées.
   2) La boule à 4 étoiles s'obtient en gagnant 50 combats OU en se connectant 7 jours de suite
      (on affiche la progression de celui des deux défis le plus avancé). */
(()=>{
MIS.forEach(m=>{if(m.r=="ball"){m.r="pieces";m.q=100}});
const b4=DBBALLS_DATA.find(b=>b.n==4);
if(b4){
 const w=()=>(SV.stats.wins||0)/50,s=()=>lgStreak()/7;
 Object.defineProperties(b4,{
  task:{get:()=>"Gagner 50 combats ou se connecter 7 jours de suite",configurable:true},
  k:{get:()=>w()>=s()?"wins":"streak",configurable:true},
  v:{get:()=>w()>=s()?50:7,configurable:true}
 });
}
})();
