/* ===== Tutoriel : présentation au premier lancement + combat guidé sur le niveau 1-1 ===== */
(()=>{
const TUTO_STAGE="z1_1";
const T=()=>SV.tuto=SV.tuto||{};

/* --- 1. Présentation du jeu (diapositives) --- */
const SLIDES=[
 ["👋 Bienvenue !","Bienvenue dans <b>Combo Legends</b>, un jeu de cartes de combat Dragon Ball.<br><br>Tu formes une <b>équipe de 3 personnages</b> et tu affrontes des adversaires en enchaînant des cartes pour faire le plus de dégâts possible."],
 ["🃏 Ta collection","Gagne des <b>Pièces Dragon</b> et des <b>tickets</b> pour invoquer de nouveaux personnages.<br><br>Les <b>missions</b>, la <b>capsule quotidienne</b>, les <b>événements</b> et le <b>mode Histoire</b> te donnent des récompenses. Les <b>pièces dorées</b> servent au Marché."],
 ["⚔️ Le combat","Chaque tour a une <b>phase offensive</b> (tu attaques) et une <b>phase défensive</b> (l’adversaire attaque).<br><br>Dégâts = <b>ATK</b> de ton perso + bonus de la carte − <b>DEF</b> de la cible.<br><br>• <b>Contact</b> et <b>Énergie</b> : +10<br>• <b>Spéciale</b> : +20, mais termine ton combo<br>• <b>Renforcement</b> : soigne 30 PV"],
 ["🔥 Combos et esquives","Chaque perso joue une carte, puis tu peux <b>changer de perso</b> pour continuer le <b>combo</b>.<br><br>Quand un gros coup arrive, tu peux <b>esquiver</b> : l’attaque est annulée et le combo adverse s’arrête.<br><br>Couleurs : <b>Rouge › Jaune › Violet › Vert › Bleu › Rouge</b>. Avoir l’avantage donne +10 de dégâts."],
 ["🚀 À toi de jouer !","On passe à la pratique avec le <b>niveau 1-1 : L’arrivée de Raditz</b>.<br><br>Je te guiderai pendant le combat."]
];
let si=0;
function showIntro(){si=0;document.getElementById("tuov")?.remove();const o=document.createElement("div");o.id="tuov";o.className="tuov";document.body.appendChild(o);drawIntro()}
function drawIntro(){const o=document.getElementById("tuov");if(!o)return;const[h,t]=SLIDES[si],last=si==SLIDES.length-1;
 o.innerHTML=`<div class="tubx"><h2>${h}</h2><div class="tutx">${t}</div><div class="tudt">${SLIDES.map((_,i)=>`<i class="${i==si?"on":""}"></i>`).join("")}</div><div class="tuac">${si?`<button class="tusec" onclick="tuIntro(-1)">Retour</button>`:`<button class="tusec" onclick="tuSkip()">Passer</button>`}${last?`<button onclick="tuStart()">Lancer le tuto</button>`:`<button onclick="tuIntro(1)">Suivant</button>`}</div></div>`}
window.tuIntro=d=>{si=Math.max(0,Math.min(SLIDES.length-1,si+d));drawIntro()};
window.tuSkip=()=>{T().intro=1;T().fight=1;if(window.dpAttente)dpAttente();sv();document.getElementById("tuov")?.remove()};
window.tuStart=()=>{T().intro=1;T().fight=0;T().seen={};sv();document.getElementById("tuov")?.remove();document.getElementById("lgov")?.remove();stageGo(TUTO_STAGE)};
window.showIntro=showIntro;

/* --- 2. Combat guidé sur le 1-1 --- */
const TIPS=[
 ["obj",()=>true,"🎯 Objectif","Raditz est bien trop fort pour être battu. Ton but : <b>tenir jusqu’au 5e tour</b> en gardant <b>Piccolo en vie</b>."],
 ["dodge",()=>G.defq&&G.defq.dg,"💨 Esquiver ou encaisser ?","Raditz va frapper fort ! <b>Esquiver</b> annule l’attaque et arrête son combo. Le badge <b>esquive</b> sous un perso montre qu’il peut encore esquiver. Sinon, <b>Encaisser</b> : tu prends les dégâts."],
 ["atk",()=>G.att=="P"&&!G.choose&&!G.defq&&!G.over,"🃏 À toi d’attaquer","Appuie sur <b>Main</b> pour voir tes cartes, puis choisis-en une pour attaquer. <b>Contact</b> et <b>Énergie</b> donnent +10, la <b>Spéciale</b> +20 mais termine le combo. <b>Renforcement</b> soigne 30 PV."],
 ["combo",()=>G.att=="P"&&G.combo>=1&&!G.over,"🔥 Continue le combo","Chaque perso joue une carte par combo. <b>Change de perso</b> pour en jouer une autre et augmenter le combo. Quand tu as fini, appuie sur <b>Fin de phase</b>."],
 ["def",()=>G.att=="E"&&(G.turn||0)>=2&&!G.over,"🛡 Phase défensive","C’est au tour de Raditz. Garde tes <b>esquives</b> pour les plus gros coups, et protège Piccolo : tu peux <b>changer de perso</b> pour qu’un autre encaisse."]
];
const onTuto=()=>typeof STG!="undefined"&&STG&&STG.id==TUTO_STAGE&&SV.tuto&&SV.tuto.intro&&!SV.tuto.fight&&typeof G!="undefined"&&G;
function tip(h,t){document.getElementById("tutip")?.remove();const d=document.createElement("div");d.id="tutip";d.className="tutip";d.innerHTML=`<b>${h}</b><div>${t}</div><button onclick="this.parentNode.remove()">Compris</button>`;document.body.appendChild(d)}
function check(){if(!onTuto())return;const s=T().seen=T().seen||{};
 if(G.over){T().fight=1;if(window.dpAttente)dpAttente();sv();tip(G.over=="P"?"🏆 Bravo !":"💪 Presque !",G.over=="P"?"Tu as terminé le tutoriel. Le reste du jeu t’attend : missions, invocations, événements… Bonne chance !":"Ce n’est pas grave, tu peux refaire le niveau 1-1 depuis le mode Histoire. Le tutoriel est terminé.");return}
 if(document.getElementById("tutip"))return;
 for(const[k,c,h,t]of TIPS)if(!s[k]&&c()){s[k]=1;sv();tip(h,t);return}}
{const r0=render;render=function(){const x=r0.apply(this,arguments);try{check()}catch(e){}return x}}
setInterval(()=>{try{check()}catch(e){}},700);

/* --- Lancement automatique pour un nouveau joueur --- */
function auto(){const t=T();if(t.intro)return;if((SV.stats.fights||0)>0||SV.story.cleared.length){t.intro=1;t.fight=1;sv();return}showIntro()}
if(document.readyState=="complete")setTimeout(auto,300);else window.addEventListener("load",()=>setTimeout(auto,300));
})();
