TABS.push("Invocation");
[["invN",[1,5,10,25,50,100],n=>"Faire "+n+" invocation"+(n>1?"s":""),n=>["tickets",Math.min(10,1+Math.floor(n/10))]],
["invM",[1,5,10],n=>"Faire "+n+" invocation"+(n>1?"s":"")+" x5",n=>["orbs",5+n]],
["invNew",[1,5,10],n=>"Obtenir "+n+" nouveau"+(n>1?"x":"")+" personnage"+(n>1?"s":"")+" par invocation",n=>["pieces",20+n*10]],
["invT",[5,20],n=>"Faire "+n+" invocations au Portail à Tickets",n=>["pieces",n*5]]
].forEach(([k,l,t,rw])=>l.forEach(n=>{const id=k+"_"+n,[r,q]=rw(n);MIS.push({id,t:t(n),k,n,r,q});MTY[id]="Invocation"}));
if(document.querySelector("#menu .gift"))showMenu();
