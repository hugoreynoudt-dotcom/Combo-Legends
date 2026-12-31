/* ===== Petits bruitages quand on appuie sur un bouton (sons créés par le code, aucun fichier) =====
   Le volume suit le réglage du menu Musique ; on peut les couper dans Réglages > Musique. */
const SFX={ctx:null,last:0};
function sfxCtx(){if(!SFX.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{SFX.ctx=new C()}catch(e){return null}}if(SFX.ctx.state!="running")Promise.resolve(SFX.ctx.resume()).catch(()=>{});return SFX.ctx}
/* une note : fréquence de départ -> fréquence d'arrivée, durée, forme d'onde, début (en secondes), force */
function sfxNote(c,f0,f1,dur,type,at,lvl){const o=c.createOscillator(),g=c.createGain(),t=c.currentTime+at;
 o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);
 g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(lvl,t+.006);g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
 o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+dur+.02)}
function sfxPlay(kind){
 const v=typeof optSfx=="function"?optSfx():(SV.sfx===false?0:musVol());if(!v)return;
 const now=performance.now();if(now-SFX.last<35)return;SFX.last=now;
 const c=sfxCtx();if(!c)return;const l=Math.min(.22,v*.32);
 if(kind=="confirm"){sfxNote(c,660,780,.07,"triangle",0,l);sfxNote(c,990,1180,.11,"triangle",.06,l)}
 else if(kind=="back"){sfxNote(c,560,330,.1,"sine",0,l*1.1)}
 else if(kind=="denied"){sfxNote(c,190,150,.09,"square",0,l*.35)}
 else sfxNote(c,900,1300,.06,"triangle",0,l)}
function sfxKind(el){
 if(el.disabled||el.getAttribute("aria-disabled")=="true")return"denied";
 const t=(el.textContent||"").trim();
 if(/^(Retour|Fermer|Annuler|Quitter)/i.test(t))return"back";
 if(/^(OK|Passer|Suivant|Prêt|Combattre|Récupérer|Tout récupérer|Acheter|Choisir|Confirmer|Utiliser|Ouvrir|Multi|x1|Invoquer|Commencer|Terminer|Continuer|Enregistrer)/i.test(t)||el.matches(".shc>button,.fuov button,.shopov button"))return"confirm";
 return"tap"}
document.addEventListener("click",e=>{const el=e.target.closest&&e.target.closest("button,[onclick],[role=button]");if(el)sfxPlay(sfxKind(el))},true);
function toggleSfx(){SV.sfx=SV.sfx===false;sv();showMusic();sfxPlay("confirm")}
