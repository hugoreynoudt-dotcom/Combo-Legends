/* ===== Invocation : tirage par multi, bonus (Chronoa / Aeos / Fu) et animations ===== */
const MULTI={fusion:7,ball:10,legends:50,fu:1,chronoa:5,aeos:10,aeosCost:15,ticketMulti:5};
const L_="Legends Limited",S_="Side Limited",E_="Common Limited";
const rbar=r=>invPool().filter(c=>c.rar==r);
function pickW(list,m){const P=new Map(invProb(m)),w=list.map(c=>P.get(c)||0);let n=Math.random()*(w.reduce((a,b)=>a+b,0)||1);for(let i=0;i<list.length;i++)if((n-=w[i])<0)return list[i];return list[list.length-1]}
function lowDraw(m,side=true){const s=rbar(S_),e=rbar(E_);const list=side&&s.length&&(!e.length||Math.random()<INV.rates[S_]/(INV.rates[S_]+INV.rates[E_]))?s:(e.length?e:s);return pickW(list,m)}
/* une multi = on tire d'abord le meilleur niveau, puis on complète avec des raretés inférieures */
function planMulti(m){
 const feat=invPool().filter(c=>invStar().includes(c.id)),featL=feat.filter(c=>c.rar==L_),P=new Map(invProb(m));
 const sum=a=>a.reduce((x,c)=>x+(P.get(c)||0),0),qL=feat.length?sum(featL)/sum(feat):0;
 const fus=featL.length?MULTI.fusion:0,ball=feat.length?MULTI.ball:0;
 const s3=rbar(L_).length?Math.max(0,MULTI.legends-fus-ball*qL):0,rest=Math.max(0,100-fus-ball-s3);
 const W=[["fusion",fus],["ball",ball],["ssj3",s3],["ssj2",rest*.8],["ssj",rest*.2]];
 let r=Math.random()*W.reduce((a,x)=>a+x[1],0),key="ssj";for(const[k,w]of W){if((r-=w)<0){key=k;break}}
 let first;
 if(key=="fusion")first=pickW(featL,m);else if(key=="ball")first=pickW(feat,m);else if(key=="ssj3")first=pickW(rbar(L_),m);
 else if(key=="ssj2"&&rbar(S_).length)first=pickW(rbar(S_),m);else first=lowDraw(m,false);
 /* pas deux fois le même personnage dans une multi */
 const chars=[first];for(let i=1;i<5;i++){let c,t=0;do c=key=="ssj"?lowDraw(m,false):lowDraw(m);while(chars.includes(c)&&++t<60);
 if(chars.includes(c)){const f=invPool().filter(x=>x.rar!=L_&&!chars.includes(x));if(f.length)c=pickW(f,m)}chars.push(c)}
 for(let i=4;i>0;i--){const j=Math.floor(Math.random()*(i+1));[chars[i],chars[j]]=[chars[j],chars[i]]}
 return{key,chars}}
/* un seul bonus par multi, uniquement au portail Pièces Dragon */
function rollBonus(free){if(PORT!=1)return null;const r=Math.random()*100;
 if(r<MULTI.fu)return"fu";if(r<MULTI.fu+MULTI.chronoa)return free?null:"chronoa";if(r<MULTI.fu+MULTI.chronoa+MULTI.aeos)return SV.aeos?null:"aeos";return null}
function invoke(n){ticketReset();const cost=invCost(n),m=PORT==2?INV.mult2:n==5?INV.mult[invPal()-1]:1;if(invBal()<cost||!invPool().length)return;
 const free=n==5&&PORT==1&&invPal()==4;
 if(PORT==2)SV.tickets-=cost;else SV.orbs-=cost;
 if(n==5&&PORT==1&&cost>0&&SV.aeos)SV.aeos=0;
 let plan;if(n==5)plan=planMulti(m);else{const c=invOne(m);plan={key:c.rar==L_?"ssj3":c.rar==S_?"ssj2":"ssj",chars:[c]}}
 const res=plan.chars.map(c=>{const nw=!SV.owned.includes(c.id);if(nw)SV.owned.push(c.id);else SV.pieces+=INV.dup;return[c,nw]});
 const bonus=n==5?rollBonus(free):null;
 if(bonus=="chronoa")SV.orbs+=cost;if(bonus=="aeos")SV.aeos=1;if(bonus=="fu")SV.fu=1;
 if(n==5&&PORT==1)SV.palier=((SV.palier||0)+1)%4;
 const T=SV.stats;T.invN=(T.invN||0)+n;if(n==5)T.invM=(T.invM||0)+1;T.invNew=(T.invNew||0)+res.filter(x=>x[1]).length;if(PORT==2)T.invT=(T.invT||0)+n;sv();
 const fin=()=>{showInvoc(res);revealQ(res.filter(x=>x[1]).map(x=>x[0]))};
 playInv({key:plan.key,bonus,n,cost},()=>{if(bonus=="fu")fuPick(c=>{if(c)res.push([c,true]);fin()});else fin()})}
/* ---------- choix du perso offert par Fu ---------- */
function fuPick(cb){
 const free=DB.chars.map(x=>D.find(c=>c.id==x.id)).filter(c=>c&&!SV.owned.includes(c.id));
 const o=document.createElement("div");o.id="fuov";o.className="fuov";
 if(!free.length){SV.fu=0;SV.pieces+=150;sv();o.innerHTML='<h2>FU</h2><p>Tu as déjà tous les personnages !<br>+150 pièces</p><button id="fuok">OK</button>';document.body.appendChild(o);o.querySelector("#fuok").onclick=()=>{o.remove();cb(null)};return}
 o.innerHTML=`<h2>FU</h2><p>Choisis le perso de ton choix !</p><div class="fug">${free.map(c=>`<div data-id="${c.id}"><img src="${IMG[c.id]}" alt=""><span>${c.n}</span></div>`).join("")}</div><button id="fuok" disabled>Choisir</button>`;
 document.body.appendChild(o);let sel=null;const ok=o.querySelector("#fuok");
 o.querySelectorAll(".fug>div").forEach(d=>d.onclick=()=>{o.querySelectorAll(".fug>div.on").forEach(x=>x.classList.remove("on"));d.classList.add("on");sel=d.dataset.id;ok.disabled=false});
 ok.onclick=()=>{if(!sel)return;const c=D.find(x=>x.id==sel);SV.owned.push(c.id);SV.fu=0;sv();o.remove();cb(c)}}
const _showInvoc=showInvoc;
showInvoc=function(r){_showInvoc(r);if(SV.fu&&!document.getElementById("fuov")&&!document.querySelector(".ivfx"))fuPick(c=>{if(c){showInvoc([[c,true]]);revealQ([c])}})};
/* ---------- animations ---------- */
const FORMS=[{n:"FORME DE BASE",img:"images/invocation/forme-base.webp",a:"rgba(130,160,255,.55)"},{n:"SSJ",img:"images/invocation/ssj.webp",a:"rgba(255,214,74,.75)"},{n:"SSJ3",img:"images/invocation/ssj3.webp",a:"rgba(255,190,50,.85)"},{n:"SSJ4",img:"images/invocation/ssj4.webp",a:"rgba(255,50,60,.8)"}];
FORMS.forEach(f=>{const i=new Image();i.src=f.img});
["goku-xeno","vegeta-xeno","vegetto-xeno"].forEach(n=>{const i=new Image();i.src=`images/invocation/${n}.webp`});
const fig=l=>`<img class="ivfig" src="${FORMS[l].img}" alt="">`;
function playInv(o,done){
 const k=o.n==5?1:.45,ov=document.createElement("div");ov.className="ivfx";
 ov.innerHTML='<div class="ivmain"><div class="ivaura"></div><div class="ivstage"></div><div class="ivlab"></div><div class="ivsub"></div></div><button class="ivskip">Passer ››</button>';
 document.body.appendChild(ov);
 let mn=ov.querySelector(".ivmain");const skip=ov.querySelector(".ivskip");let ended=false;const ids=[];
 const at=(f,ms)=>ids.push(setTimeout(()=>{if(!ended)f()},ms));
 const end=()=>{if(ended)return;ended=true;ids.forEach(clearTimeout);ov.remove();done()};
 skip.onclick=end;
 const q=s=>mn.querySelector(s);
 const pop=e=>{e.classList.remove("ivp");void e.offsetWidth;e.classList.add("ivp")};
 const flash=()=>{const f=document.createElement("div");f.className="ivflash";mn.appendChild(f);setTimeout(()=>f.remove(),420)};
 const form=l=>{q(".ivaura").style.setProperty("--a",FORMS[l].a);q(".ivstage").innerHTML=fig(l);q(".ivlab").textContent=FORMS[l].n;q(".ivlab").style.color="#fff";pop(q(".ivstage"));pop(q(".ivlab"))};
 const sub=(t,c)=>{const s=q(".ivsub");s.textContent=t;s.style.color=c||"#fff";pop(s)};
 const step=720*k;let t=0;
 const RN={ssj:[E_,"Common Limited"],ssj2:[S_,"Side Limited"],ssj3:[L_,"Legends Limited"]};
 if(o.key=="ball"){
  q(".ivaura").style.setProperty("--a","rgba(255,160,40,.8)");
  q(".ivstage").innerHTML=[1,2,3,4,5,6,7].map(i=>`<img class="ivball" src="images/ressources/dragon-ball-${i}.webp" alt="" style="--a:${(i-1)*51.4}deg;--d:${(i-1)*.05*k}s;animation-duration:${1.7*k}s">`).join("");
  q(".ivlab").textContent="DRAGON BALL";pop(q(".ivlab"));
  at(()=>{flash();sub("★ Un perso vedette est garanti ★","#ffd54a")},1700*k);t=2500*k;
 }else if(o.key=="fusion"){
  q(".ivaura").style.setProperty("--a","rgba(255,255,255,.7)");
  const fx=n=>`<img class="ivfig" src="images/invocation/${n}.webp" alt="">`;
  q(".ivstage").innerHTML=`<div class="ivfl">${fx("goku-xeno")}</div><div class="ivfr">${fx("vegeta-xeno")}</div>`;q(".ivlab").textContent="FUSION";pop(q(".ivlab"));
  q(".ivstage").querySelector(".ivfl").style.animationDuration=q(".ivstage").querySelector(".ivfr").style.animationDuration=1.4*k+"s";
  at(()=>{flash();q(".ivaura").style.setProperty("--a","rgba(255,60,140,.85)");q(".ivstage").classList.add("ivplan");q(".ivstage").innerHTML=fx("vegetto-xeno");pop(q(".ivstage"));q(".ivlab").textContent="VEGETTO";pop(q(".ivlab"))},1450*k);
  at(()=>sub("« Fini de jouer ! »","#fff"),2100*k);
  at(()=>sub("★ Un Legends vedette est garanti ★","#ffd54a"),3900*k);t=5000*k;
 }else{
  const lvl={ssj:1,ssj2:2,ssj3:3}[o.key];form(0);t=step*.85;
  for(let l=1;l<=lvl;l++){const L=l;at(()=>{flash();form(L)},t);t+=step}
  at(()=>sub(RN[o.key][1],RC[RN[o.key][0]]),t-step*.55);t+=step*.7;
 }
 const BON={chronoa:{n:"CHRONOA",s:`+${o.cost} Pièces Dragon remboursées`,c:"#5ee0c4",img:"images/invocation/chronoa.webp"},aeos:{n:"AEOS",s:`Ta prochaine multi coûte ${MULTI.aeosCost} Pièces Dragon`,c:"#ffd54a",img:"images/invocation/aeos.webp"},fu:{n:"FU",s:"Choisis le perso de ton choix !",c:"#ff6bd6",img:"images/invocation/fu.webp"}};
 if(o.bonus){
  at(()=>{
   const old=mn;flash();
   const pts=[[0,0],[50,0],[100,0],[100,50],[100,100],[50,100],[0,100],[0,50]],cx=42+Math.random()*16,cy=42+Math.random()*16;
   const nm=document.createElement("div");nm.className="ivmain";const b=BON[o.bonus];
   nm.innerHTML=`<div class="ivaura" style="--a:${b.c}"></div><div class="ivstage ivw"><div class="ivemb ivwide" style="--c:${b.c}">${b.img?`<img src="${b.img}" alt="" onerror="this.parentNode.textContent='${b.n[0]}'">`:b.n[0]}</div></div><div class="ivlab" style="color:${b.c}">${b.n}</div><div class="ivsub">${b.s}</div>`;
   ov.insertBefore(nm,old);mn=nm;
   for(let i=0;i<8;i++){const a=pts[i],c=pts[(i+1)%8],s=document.createElement("div");s.className="shard";
    s.style.clipPath=`polygon(${cx}% ${cy}%,${a[0]}% ${a[1]}%,${c[0]}% ${c[1]}%)`;
    const ang=Math.atan2((a[1]+c[1])/2-cy,(a[0]+c[0])/2-cx);s.style.setProperty("--tx",Math.cos(ang)*160+"px");s.style.setProperty("--ty",Math.sin(ang)*240+"px");s.style.setProperty("--r",(Math.random()*40-20)+"deg");
    s.appendChild(old.cloneNode(true));ov.insertBefore(s,skip)}
   old.remove();setTimeout(()=>ov.querySelectorAll(".shard").forEach(x=>x.remove()),1100);
   pop(nm.querySelector(".ivstage"));pop(nm.querySelector(".ivlab"));
  },t);
  at(end,t+2600);
 }else at(end,t);
}
