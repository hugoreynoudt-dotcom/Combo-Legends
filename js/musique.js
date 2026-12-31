/* ===== Musique : une musique par écran =====
   Pour ajouter une musique : mets le MP3 dans le dossier musiques/ et ajoute une ligne ci-dessous.
   Écrans : menu (tous les menus), invocation (portails), combatHistoire (histoire + combat libre), combatEvent (événements). */
const MUSIC_SCENES={menu:"musiques/menu-du-jeu.mp3",invocation:"musiques/menu-invocation.mp3",combatHistoire:"musiques/combat-histoire.mp3",combatEvent:"musiques/combat-event.mp3"};
/* volume relatif de chaque musique, pour que tout sonne au même niveau (1 = plein volume) */
const MUSIC_GAIN={menu:.78,invocation:.83,combatHistoire:.69,combatEvent:1};
const SUMMON_SOUND="musiques/lancer-invocation.mp3";   /* jouée une fois quand on lance une invocation */

const MUS={bg:new Audio(),sum:null,cur:null,want:null,started:false,sumOn:false,poll:null,idle:0};
MUS.bg.loop=true;MUS.bg.preload="auto";
/* Web Audio : le volume et les fondus marchent aussi sur iPhone (hors ouverture directe du fichier) */
const MUSCTX=(location.protocol!="file:"&&(window.AudioContext||window.webkitAudioContext))?new(window.AudioContext||window.webkitAudioContext)():null;
function musWire(a){if(!MUSCTX||a._g||MUS.noCtx)return;try{const s=MUSCTX.createMediaElementSource(a),g=MUSCTX.createGain();s.connect(g);g.connect(MUSCTX.destination);a._g=g}catch(e){}}
const musGet=a=>a._g?a._g.gain.value:a.volume;
const musSet=(a,v)=>{v=Math.max(0,Math.min(1,v));if(a._g)a._g.gain.value=v;else a.volume=v};
const musVol=()=>typeof optMus=="function"?optMus():(VOLS[SV.vol]||0); /* réglé dans options.js */
musWire(MUS.bg);
function musFade(a,to,ms,done){clearInterval(a._f);const from=musGet(a),t0=performance.now();
 a._f=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);musSet(a,from+(to-from)*k);if(k>=1){clearInterval(a._f);done&&done()}},40)}
function musApply(){
 if(!MUS.started||MUS.sumOn)return;
 const src=MUSIC_SCENES[MUS.want]||null,v=musVol()*(MUSIC_GAIN[MUS.want]||1);
 if(!src||v==0){if(!MUS.bg.paused)musFade(MUS.bg,0,450,()=>{if(!MUSIC_SCENES[MUS.want]||!musVol())MUS.bg.pause()});if(!src)MUS.cur=null;return}
 if(MUS.cur==src){if(MUS.bg.paused){musSet(MUS.bg,0);MUS.bg.play().catch(()=>{})}musFade(MUS.bg,v,500);return}
 const go=()=>{MUS.bg.src=src;MUS.cur=src;musSet(MUS.bg,0);MUS.bg.play().catch(()=>{});musFade(MUS.bg,v,700)};
 if(!MUS.bg.paused&&musGet(MUS.bg)>.01)musFade(MUS.bg,0,400,go);else go()}
/* quel écran est affiché ? */
function musDetect(){
 let s=null;const menu=$("menu"),app=$("app");
 if(menu&&menu.style.display=="flex"){const h=menu.querySelector("h2");s=h&&/invocation|invocables/i.test(h.textContent)?"invocation":"menu"}
 else if(app&&app.style.display=="flex")s=(!STG&&EVF)?"combatEvent":"combatHistoire";
 if(s!=MUS.want){MUS.want=s;musApply()}}
let _musT=0;const musSoon=()=>{clearTimeout(_musT);_musT=setTimeout(musDetect,150)};
new MutationObserver(musSoon).observe($("menu"),{childList:true,subtree:true,attributes:true,attributeFilter:["style"]});
new MutationObserver(musSoon).observe($("app"),{attributes:true,attributeFilter:["style"]});
/* le téléphone bloque le son tant qu'on n'a pas touché l'écran */
/* iPhone : jouer comme un lecteur de musique (sinon le bouton silencieux coupe tout) */
try{if(navigator.audioSession)navigator.audioSession.type="playback"}catch(e){}
/* le téléphone met le moteur audio en pause (appli changée, écran verrouillé, appel) : on le relance à chaque toucher */
/* si le moteur audio refuse de repartir, la musique passe par un lecteur simple (sans fondus sur iPhone, mais elle joue) */
function musPlain(){if(MUS.noCtx)return;MUS.noCtx=true;const o=MUS.bg,n=new Audio();clearInterval(o._f);o.pause();
 n.loop=true;n.preload="auto";n.volume=0;if(MUS.cur){n.src=MUS.cur;try{n.currentTime=o.currentTime}catch(e){}}MUS.bg=n;
 if(MUS.sum&&MUS.sum._g){clearInterval(MUS.sum._f);MUS.sum.pause();MUS.sum=null}musApply()}
let _musChk=0;
const musWake=()=>{if(!MUSCTX||MUS.noCtx||MUSCTX.state=="running")return;Promise.resolve(MUSCTX.resume()).catch(()=>{});
 clearTimeout(_musChk);_musChk=setTimeout(()=>{if(MUSCTX.state!="running")musPlain()},1500)};
const musStart=()=>{musWake();if(MUS.started){if(MUS.bg.paused&&!MUS.sumOn)musApply();return}MUS.started=true;musDetect();musApply()};
["pointerdown","touchstart","touchend","click","keydown"].forEach(e=>addEventListener(e,musStart,{passive:true}));
document.addEventListener("visibilitychange",()=>{if(document.hidden){MUS.bg.pause();MUS.sum&&MUS.sum.pause()}else{musWake();MUS.sum&&MUS.sumOn&&!MUS.sum.ended&&MUS.sum.play().catch(()=>{});musApply()}});
/* son de lancement d'une invocation : la musique du portail se met en pause, puis revient quand tout est terminé */
function musSummon(){
 if(!MUS.started||!musVol())return;
 MUS.sumOn=true;musFade(MUS.bg,0,300,()=>MUS.bg.pause());
 if(!MUS.sum){MUS.sum=new Audio(SUMMON_SOUND);musWire(MUS.sum)}
 const s=MUS.sum;clearInterval(s._f);s.currentTime=0;musSet(s,musVol());s.play().catch(()=>{});s.onended=()=>musSummonEnd(false);
 clearInterval(MUS.poll);MUS.idle=0;
 MUS.poll=setInterval(()=>{if(document.querySelector(".ivfx,.coin-ov,.fuov,.shopov")){MUS.idle=0}else if(++MUS.idle>=3)musSummonEnd(true)},400)}
function musSummonEnd(fade){
 clearInterval(MUS.poll);MUS.idle=0;if(!MUS.sumOn)return;MUS.sumOn=false;
 const s=MUS.sum;if(s&&!s.paused){if(fade)musFade(s,0,1300,()=>s.pause());else s.pause()}
 musApply()}
const _playInv=playInv;
playInv=function(o,done){musSummon();_playInv(o,done)};
/* réglage du volume (menu Musique) */
applyAudio=function(){const v=musVol();if(MUS.sumOn&&MUS.sum)musSet(MUS.sum,v);if(!v&&MUS.sumOn)musSummonEnd(false);musApply()};
showMusic=function(){openMenu();$("menu").innerHTML=`<div class="mp wide"><h2>Musique</h2><div class="inf">Volume :<br><span class="vb">${VN.map((n,i)=>`<button class="${i==SV.vol?"on":""}" onclick="setVol(${i});showMusic()">${n}</button>`).join(" ")}</span></div><div class="inf"><b>Menu du jeu</b> · menus, histoire, marché…<br><b>Menu d’invocation</b> · portails d’invocation<br><b>Combat</b> · histoire et combat libre<br><b>Combat d’événement</b> · Combat Explosif et autres événements<br><b>Lancement d’une invocation</b> · pendant le tirage</div><div class="inf">Bruitages des boutons :<br><button onclick="toggleSfx()">${SV.sfx===false?"Désactivés":"Activés"}</button></div><div class="act"><button onclick="showSettings()">Retour</button></div></div>`};
