/* VERSION TEST : terrain de combat pour téléphone en portrait (ordinateur inchangé) */
(()=>{
/* sur PC (écran vertical simulé, html.pc) on utilise aussi le terrain téléphone */
const mq0=matchMedia("(max-width:700px) and (orientation:portrait)"),pc=()=>document.documentElement.classList.contains("pc"),base=render;
const mq={get matches(){return mq0.matches||pc()},addEventListener:(t,f)=>{mq0.addEventListener(t,f);addEventListener("resize",f)}};
let open=false,sel=-1;
/* infos du combat réduites par défaut ; le choix du joueur est gardé dans SV.opt.infoMini */
const infoMini=()=>!(SV.opt&&SV.opt.infoMini===false);
const el=(cls,html="")=>{const d=document.createElement("div");d.className=cls;d.innerHTML=html;return d};
const btn=(cls,txt,fn)=>{const b=document.createElement("button");b.type="button";b.className=cls;b.innerHTML=txt;b.onclick=fn;return b};
function build(){
 const app=document.getElementById("app"),sides=app.querySelectorAll(":scope>.side"),mid=app.querySelector(":scope>.mid"),hand=app.querySelector(":scope>.hand");
 app.classList.toggle("mob",mq.matches);document.body.classList.toggle("mob-fight",mq.matches&&!!mid);
 if(!mq.matches||sides.length<2||!mid)return;
 const [E,P]=sides,mb=el("cmb"),board=el("cmb-board"),rail=el("cmb-rail"),strip=el("cmb-strip");
 const tiles=s=>[...s.querySelectorAll(".ch")];
 tiles(E).concat(tiles(P)).forEach(t=>{const inf=el("cmb-inf");[...t.childNodes].filter(n=>n.nodeName!="IMG").forEach(n=>inf.appendChild(n));t.appendChild(inf);longPress(t,t.querySelector("img").src)});
 const row=list=>{const r=el("cmb-row");list.forEach(t=>r.appendChild(t));return r};
 const act=s=>tiles(s).filter(t=>t.classList.contains("act")),bench=s=>tiles(s).filter(t=>!t.classList.contains("act"));
 const rows=[row(bench(E)),row(act(E)),strip,row(act(P)),row(bench(P))];
 const extra=P.querySelector(".field .row>div:not(.ch)");if(extra)strip.appendChild(extra);
 /* choix de défense (esquiver / encaisser, changer de perso) : petite fenêtre au-dessus du terrain */
 const ask=[...mid.children].find(c=>c.querySelector('button[onclick^="dodgeAns"],button[onclick^="defAns"]'));
 let pop=null;if(ask){ask.remove();pop=el("cmb-pop");const box=el("cmb-popbox");
  const btns=[...ask.querySelectorAll("button")];btns.forEach(b=>b.remove());
  const q=el("cmb-popq",ask.innerHTML.replace(/<br\s*\/?>/g," ").replace(/\s+$/,""));
  const row=el("cmb-popbtns");btns.forEach(b=>{b.className="cmb-popb"+(/dodgeAns\(true\)|defAns\(-1\)/.test(b.getAttribute("onclick"))?" main1":"");row.appendChild(b)});
  box.append(q,row);pop.appendChild(box)}
 const st=mid.querySelector(".st"),goal=st.querySelector("b");if(goal)strip.appendChild(goal);
 const all=[...mid.querySelectorAll("button")],menu=all.find(b=>b.textContent=="Menu"),end=all.find(b=>b.textContent=="Fin de phase");
 [...mid.children].forEach(c=>{if(c!=st&&c!=menu&&c!=end&&!c.classList.contains("log"))strip.appendChild(c)});
 const log=mid.querySelector(".log");if(log&&log.lastElementChild)strip.appendChild(el("cmb-log",log.lastElementChild.innerHTML));
 /* panneau d'infos repliable : réduit, il ne garde que les boutons utiles et une petite pastille « Infos » sur le côté */
 if(strip.children.length){const mini=infoMini();strip.classList.toggle("mini",mini);
  if(mini)[...strip.children].forEach(c=>{if(c.tagName!="BUTTON"&&!c.querySelector("button"))c.classList.add("cmb-hid")});
  strip.prepend(btn("cmb-itog",mini?"ℹ️ Infos":"✕ Réduire",e=>{e.stopPropagation();SV.opt=SV.opt||{};SV.opt.infoMini=!mini;sv();render()}))}
 rows.forEach(r=>board.appendChild(r));
 const pile=(s,i)=>s.querySelector(".piles").children[i],n=G.P.hand.length;
 const top=el("cmb-grp"),ctl=el("cmb-grp"),bot=el("cmb-grp");
 top.append(el("cmb-count","Main : "+G.E.hand.length),pile(E,0),pile(E,1));
 if(menu){menu.className="cmb-btn";ctl.appendChild(menu)}
 /* bouton du son (caché en bas à droite pendant le combat) : rangé sous « Menu » */
 {const sb=document.getElementById("snd");ctl.appendChild(btn("cmb-btn cmb-snd",sb?sb.textContent:"🔉 Son",e=>{e.stopPropagation();cycleVol()}))}
 st.className="cmb-st";st.innerHTML=G.over?(G.over=="P"?"Victoire":"Défaite"):`Tour ${G.turn}<br>${G.att=="P"?"Offensive":"Défensive"}<br><small>Combo ${G.combo} · ${G.cc}/${lim(G.att)}</small>`;ctl.appendChild(st);
 if(end){end.className="cmb-btn cmb-end";ctl.appendChild(end)}
 const playable=[...hand.children].some(c=>!c.disabled);
 bot.append(pile(P,1),pile(P,0),btn("cmb-hand"+(playable?" glow":""),"🂠 Main : "+n,()=>{open=!open;sel=-1;render()}));
 rail.append(top,ctl,bot);mb.append(board,rail);
 if(G.over)open=false;
 if(open){
  const veil=el("cmb-veil");veil.onclick=()=>{open=false;render()};
  const dr=el("cmb-drawer"),list=el("cmb-cards");
  [...hand.children].forEach((c,i)=>{const src=c.querySelector("img").src,w=el("cmb-card"+(c.disabled?" off":"")+(i==sel?" sel":""));
   w.appendChild(c.querySelector("img"));const tg=c.querySelector(".dmgtag");if(tg)w.appendChild(tg);w.onclick=()=>{sel=i;list.querySelectorAll(".cmb-card").forEach((x,j)=>x.classList.toggle("sel",j==i));go.disabled=c.disabled;go.textContent=c.disabled?"Injouable maintenant":"Jouer"};
   longPress(w,src);list.appendChild(w)});
  const off=sel<0||!hand.children[sel]||hand.children[sel].disabled;
  const go=btn("cmb-play",sel<0?"Touchez une carte":"Jouer",()=>{const i=sel;open=false;sel=-1;play("P",i)});go.disabled=off;
  dr.append(go,list);mb.append(veil,dr);
 }
 if(pop)mb.appendChild(pop);
 app.replaceChildren(mb);
}
/* le bouton du son du combat suit le texte du bouton principal (volume changé) */
{const sb=document.getElementById("snd");if(sb)new MutationObserver(()=>{const c=document.querySelector(".cmb-snd");if(c)c.textContent=sb.textContent}).observe(sb,{childList:true,characterData:true,subtree:true})}
function longPress(node,src){let t,done=false;const stop=()=>clearTimeout(t);
 node.addEventListener("pointerdown",()=>{done=false;t=setTimeout(()=>{done=true;zoomCard(src)},450)});
 ["pointerup","pointerleave","pointercancel"].forEach(e=>node.addEventListener(e,stop));
 node.addEventListener("contextmenu",e=>e.preventDefault());
 node.addEventListener("click",e=>{if(done){e.stopImmediatePropagation();e.preventDefault();done=false}},true)}
render=function(){const fx=FX.splice(0);base();build();FX.push(...fx);runFx()};
mq.addEventListener("change",()=>{if(typeof G!="undefined"&&G&&document.getElementById("app").style.display!="none")render()});
new MutationObserver(()=>{if(document.getElementById("app").style.display=="none"){document.body.classList.remove("mob-fight");open=false}}).observe(document.getElementById("app"),{attributes:true,attributeFilter:["style"]});
})();
