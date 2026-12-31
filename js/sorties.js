/* ===== Calendrier des sorties de personnages =====
   REL[id] = date de sortie (AAAA-MM-JJ). Avant cette date, le perso ne peut pas être obtenu
   (ni au Marché, ni en invocation). Le jour venu, il se débloque tout seul.
   Pour sortir un perso plus tôt : supprimer (ou changer) sa ligne ci-dessous. */
(()=>{
/* --- Février 2027 --- */
/* Son Gohan, Son Goten, Pan et Trunks (Futur) (tous Saiyan Métis) : sortis en avance
   le 31/12/2026 pour le lancement du mode en ligne. Pour les rebloquer jusqu'au
   1er février, remettre : gohanboo:"2027-02-01", gotenboo:"2027-02-01", pandbs:"2027-02-01", trunksfutur:"2027-02-01" */
Object.assign(REL,{});

/* effets des persos de février */
Object.assign(EFF,{
 gohanboo:{onCard:{type:"energy",cond:{all:"Saiyan Métis"},atk:5}},
 gotenboo:{onCard:{type:"contact",cond:{all:["Saiyan Métis","Saga Z - Boo"]},atk:10}},
 pandbs:{enterCard:{card:"energy"}},
 trunksfutur:{pierceOn:{type:"contact",cond:{all:["Saiyan Métis","Futur"]},def:10}}});
})();
