/* ===== Options du joueur (Réglages > Musique et sons / Options de combat) =====
   Tout est sauvegardé dans SV.opt :
   mus, sfx : volume 0-100 · mute : tout couper · speed : vitesse des combats (1, 1.5, 2, 3)
   preview : dégâts affichés sur les cartes · noflash : mode sans flashs (personnes sensibles) */
const OPT_DEF={mus:60,sfx:60,mute:false,speed:1,preview:true,noflash:false};
function opt(){SV.opt=Object.assign({},OPT_DEF,SV.opt||{});return SV.opt}
const optMus=()=>{const o=opt();return o.mute?0:o.mus/100*.8};
const optSfx=()=>{const o=opt();return o.mute?0:o.sfx/100*.8};
function optSave(){sv();optApply()}
function optApply(){const o=opt();document.documentElement.classList.toggle("noflash",!!o.noflash);if(typeof applyAudio=="function")applyAudio();if(typeof updSnd=="function")updSnd()}

/* ---- bouton son rapide (en haut) : garde ses 4 niveaux, mais règle le volume de la musique ---- */
setVol=function(i){const o=opt();o.mute=i==0;if(i>0)o.mus=[0,15,50,100][i];SV.vol=i;optSave();const p=$("sndm");if(p)p.remove()};
updSnd=function(){const b=$("snd"),o=opt();if(!b)return;const i=o.mute||!o.mus?0:o.mus<30?1:o.mus<75?2:3;b.textContent=VI[i]+" "+(o.mute?"Coupé":o.mus+"%")};

/* ---- vitesse des combats : délais et animations accélérés quand l'écran de combat est affiché ---- */
const inFight=()=>{const a=$("app");return a&&a.style.display!="none"};
const optSpd=()=>inFight()?opt().speed:1;
{const st=window.setTimeout.bind(window);window.setTimeout=function(f,ms,...r){if(typeof ms=="number"&&ms>=100)ms=ms/optSpd();return st(f,ms,...r)}}
{const an=Element.prototype.animate;Element.prototype.animate=function(k,o){if(optSpd()!=1){if(typeof o=="number")o/=optSpd();else if(o&&o.duration)o=Object.assign({},o,{duration:o.duration/optSpd()})}return an.call(this,k,o)}}
document.addEventListener("animationstart",e=>{const s=optSpd();if(s==1||!e.target.getAnimations)return;e.target.getAnimations().forEach(a=>{if(a.playbackRate!=s)a.playbackRate=s})},true);

/* ---- aperçu des dégâts sur les cartes de la main ---- */
function dmgTag(t){try{
 if(!opt().preview||!G||!G.P||!G.E)return"";
 if(t=="renf")return`<span class="dmgtag heal">+30 PV</span>`;
 const c=G.P.team[G.P.act],tg=G.E.team[G.E.act];if(!c||!tg||!c.alive||!tg.alive)return"";
 if((EFF[c.id]||{}).noAtk)return`<span class="dmgtag off">0</span>`;
 const dm=Math.max(5,atk("P",c,t)+BON[t]+adv(c,tg)-dfn("E",tg));
 return`<span class="dmgtag${dm>=tg.hp?" ko":""}">${dm>=tg.hp?"KO · ":""}${dm}</span>`}catch(e){return""}}

/* ---- menus ---- */
const optRange=(k,lbl)=>`<label class="optr"><span>${lbl}<b id="ov-${k}">${opt()[k]}%</b></span><input type="range" min="0" max="100" step="5" value="${opt()[k]}" oninput="opt().${k}=+this.value;$('ov-${k}').textContent=this.value+'%';optSave()" onchange="${k=="sfx"?"sfxPlay('tap')":""}"></label>`;
const optTog=(k,lbl,sub,again)=>`<button class="optt${opt()[k]?" on":""}" onclick="opt().${k}=!opt().${k};optSave();${again}()"><span>${lbl}<small>${sub}</small></span><i>${opt()[k]?"Activé":"Désactivé"}</i></button>`;
/* petite ligne d'état pour comprendre un souci de son sur un téléphone */
function sonEtat(){try{const b=MUS.bg;return`État du son : ${MUS.started?"démarré":"pas démarré"} · moteur ${MUS.noCtx?"simple":MUSCTX?MUSCTX.state:"aucun"} · musique ${b.paused?"en pause":"en lecture"} (${b.readyState}${b.error?" erreur "+b.error.code:""}) · volume ${Math.round(musVol()*100)}`}catch(e){return"État du son : "+e.message}}
setInterval(()=>{const e=$("sonetat");if(e)e.textContent=sonEtat()},1000);
showMusic=function(){openMenu();$("menu").innerHTML=`<div class="mp wide"><h2>🎵 Musique et sons</h2><div class="optbox">
${optTog("mute","Couper tout le son","Musique et bruitages","showMusic")}
${optRange("mus","Musique")}${optRange("sfx","Bruitages")}
</div><div class="inf"><small id="sonetat">${sonEtat()}</small></div><div class="act"><button onclick="showSettings()">Retour</button></div></div>`};
function showFightOpt(){openMenu();const o=opt();$("menu").innerHTML=`<div class="mp wide"><h2>⚔️ Options de combat</h2><div class="optbox">
<div class="optl">Vitesse des animations<span class="vb">${[[1,"Normale"],[1.5,"Rapide"],[2,"Très rapide"],[3,"Éclair"]].map(([v,n])=>`<button class="${o.speed==v?"on":""}" onclick="opt().speed=${v};optSave();showFightOpt()">${n}</button>`).join(" ")}</span></div>
${optTog("preview","Aperçu des dégâts","Affiche sur chaque carte les dégâts qu’elle ferait","showFightOpt")}
${optTog("noflash","Mode sans flashs","Retire les flashs, éclairs et tremblements d’écran","showFightOpt")}
</div><div class="inf"><small>L’aperçu est une estimation : il ne compte pas l’esquive ni certains effets déclenchés au moment de jouer.</small></div><div class="act"><button onclick="showSettings()">Retour</button></div></div>`}
{const base=showSettings;showSettings=function(){base();const l=document.querySelector("#menu .setl");if(l&&!l.querySelector(".optfb")){const b=document.createElement("button");b.className="optfb";b.textContent="⚔️ Options de combat";b.onclick=showFightOpt;const m=[...l.children].find(x=>/Musique/.test(x.textContent));m?m.after(b):l.appendChild(b)}}}

/* ---- Recommencer à zéro (reroll) : Réglages > tout en bas ----
   Efface toute la progression (persos, pièces, histoire, missions…). Seules les options
   (son, vitesse, aperçu, flashs) sont gardées. Il faut écrire RECOMMENCER pour confirmer. */
const REROLL_MOT="RECOMMENCER";
function showReroll(){openMenu();$("menu").innerHTML=`<div class="mp wide"><h2>🔄 Recommencer à zéro</h2>
<div class="inf" style="border:1px solid #ff6b6b;background:rgba(120,20,30,.55)"><b>⚠️ Attention : impossible à annuler.</b><br>Tu vas perdre <b>tous</b> tes personnages, pièces, Pièces Dragon, tickets, cristaux, protections, fonds d’écran, ta progression dans l’histoire, les missions et les récompenses déjà récupérées.<br>Tes réglages (son, vitesse des combats…) sont gardés.<br>Tu repasseras par le tutoriel, puis tu choisiras à nouveau ton équipe de départ.</div>
<div class="optbox"><label class="optr"><span>Pour confirmer, écris <b>${REROLL_MOT}</b> :</span><input id="rrmot" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" style="width:100%;padding:10px;font-size:16px;border-radius:8px;border:1px solid #555;background:#111;color:#fff" oninput="$('rrgo').disabled=this.value.trim().toUpperCase()!=REROLL_MOT"></label></div>
<div class="act"><button onclick="showSettings()">Annuler</button><button id="rrgo" disabled style="background:#c0392b" onclick="doReroll()">Tout effacer</button></div></div>`}
function doReroll(){const m=$("rrmot");if(!m||m.value.trim().toUpperCase()!=REROLL_MOT)return;
 const garde={team:["goku","ten","yaj"],owned:["goku","ten","yaj"],opt:SV.opt};
 sv=function(){}; /* plus aucune sauvegarde de l'ancienne partie avant le rechargement */
 try{localStorage.setItem("cl_save",JSON.stringify(garde))}catch(e){}
 location.reload()}
{const base=showSettings;showSettings=function(){base.apply(this,arguments);const l=document.querySelector("#menu .setl");if(l&&!l.querySelector(".rrb")){const b=document.createElement("button");b.className="rrb";b.textContent="🔄 Recommencer à zéro";b.style.cssText="background:rgba(150,30,40,.85);border-color:#ff6b6b";b.onclick=showReroll;l.appendChild(b)}}}

/* ancienne sauvegarde : reprendre le niveau de volume déjà choisi */
if(!SV.opt){const v=[0,15,50,100][SV.vol];SV.opt=Object.assign({},OPT_DEF,{mus:v||OPT_DEF.mus,sfx:v||OPT_DEF.sfx,mute:SV.vol==0,noflash:false});if(SV.sfx===false)SV.opt.sfx=0;sv()}
optApply();
