"use strict";
(()=>{
const hud=document.getElementById("buildHud"),container=document.getElementById("agents"),label=document.getElementById("buildLabel"),count=document.getElementById("buildCount");
const specs=[
{name:"ARCH",color:"#ff6b63",purpose:"Layout and structure"},
{name:"UI",color:"#69c9ff",purpose:"Controls and components"},
{name:"CONTENT",color:"#6df1c4",purpose:"Typography and copy"},
{name:"REVIEW",color:"#d1a0ff",purpose:"Content and hierarchy checks"},
{name:"SYSTEM",color:"#ffd27b",purpose:"Metrics and technical modules"},
{name:"QA",color:"#87a9ff",purpose:"Visual and accessibility checks"},
{name:"MEDIA",color:"#ff9ee0",purpose:"Portrait and visual composition"}
];
const crewSpecs=specs.flatMap(spec=>["UI","CONTENT","SYSTEM","REVIEW","QA"].includes(spec.name)?[{...spec,lane:"L"},{...spec,lane:"R"}]:[{...spec,lane:""}]);
const agents=crewSpecs.map((spec,i)=>{
 const cursor=document.createElement("div");cursor.className="builder-cursor";cursor.style.setProperty("--agent-color",spec.color);cursor.dataset.role=spec.name.toLowerCase();
 cursor.innerHTML='<svg width="19" height="23" viewBox="0 0 19 23" aria-hidden="true"><path d="M2 1L17 13L10 14L7 22Z" fill="currentColor" stroke="#0a0d12" stroke-width="1.2"/></svg><span></span>';
 container.append(cursor);return {...spec,cursor,i,busy:false,queue:[],job:null,frame:null,timers:new Set(),anchor:null,readyAfter:0,wakeTimer:null};
});
const byName=Object.fromEntries(agents.map(a=>[a.name+a.lane,a]));
function worker(name,el){return byName[name+lane(el)]||byName[name]}
function lane(el){const r=el.getBoundingClientRect();return r.left+r.width/2<innerWidth/2?"L":"R"}
function agentFor(el){const name=owner(el);return byName[name+lane(el)]||byName[name]}
function displayName(a){return a.name+(a.lane?"/"+a.lane:"")}
const selector=[".hero .eyebrow",".hero h1",".name-portrait",".hero-role",".hero .intro",".hero .actions a",".hero-meta span",".vuln-total",".severity-grid > span",".severity-bar",".lab-header",".impact-head",".lab-title",".lab-node",".lab-connector",".lab-feedback",".lab-footer",".section-kicker","section:not(.hero) h2",".split .lead",".split .muted",".chips span",".role",".feature",".work-grid .card",".offensive h3",".offensive p.muted",".vuln-grid article",".audit-console",".certs h3",".cert-grid div",".education",".publication-intro",".publication-card",".contact .muted",".contact .actions a",".contact .actions button"].join(",");
const primaryTargets=[...document.querySelectorAll(selector)].filter(el=>!el.closest(".hero-visual svg")||el.matches(".architecture-core"));
const protectedText=".publication-card,.vuln-total,.severity-grid,.hero-meta,.hero-role,.section-kicker,.hero .eyebrow,.chips,.audit-console";
const copyTargets=[...document.querySelectorAll("main h3,main h4,main p,main li,main .role .date,main .role .job strong,main .role .job small,main .card .label,main .feature .label,main .cert-grid strong,main .cert-grid span,main .education b,main .education span")].filter(el=>!el.closest(protectedText)&&!primaryTargets.includes(el)&&el.textContent.trim());
const targets=[...new Set([...primaryTargets,...copyTargets])];
const targetSet=new Set(targets);
const textTargets=new Set([...copyTargets,...primaryTargets.filter(el=>el.matches("h1,h2,h3,p,.hero-role,.intro,.lead,.section-kicker,.eyebrow"))]);
for(const el of textTargets)el.classList.add("text-construction");
function parentReady(el){for(let p=el.parentElement;p;p=p.parentElement){if(targetSet.has(p)&&p.dataset.built!=="1")return false}return true}
const sections=[...document.querySelectorAll("main > section")];
const heroName=document.querySelector(".hero h1"),heroPortrait=document.querySelector(".name-portrait");
const timers=new Set(),queued=new WeakSet(),layoutQueued=new WeakSet(),reviewed=new WeakSet(),qaChecked=new WeakSet();
let total=targets.length,done=0,off=motionOff,started=false,observer,active=false,hideTimer=null,scrollRaf=0,finishRaf=0,scanning=false,upward=false,lastScroll=window.scrollY;
const pace=.48;
const random=(min,max)=>min+Math.random()*(max-min);
function delay(fn,ms){const t=setTimeout(()=>{timers.delete(t);fn()},Math.round(ms*pace));timers.add(t);return t;}
function moveTo(a,x,y,duration){
 // Keep opacity and movement on independent timings; unchanged targets must not restart transitions.
 if(a.x===x&&a.y===y)return;
 a.x=x;a.y=y;
 a.cursor.style.transitionDuration=duration+"ms, 140ms";
 a.cursor.style.transform="translate3d("+x+"px,"+y+"px,0)";
}
function place(a,x,y,ms=0){
 const r=a.job?.el.getBoundingClientRect();
 a.anchor=r?{dx:x-r.left,dy:y-r.top}:null;
 moveTo(a,x,y,Math.round(ms*pace));
}
function taskDelay(a,fn,ms){const t=delay(()=>{a.timers.delete(t);fn()},ms);a.timers.add(t);return t}
function visible(el){const r=el.getBoundingClientRect();const header=document.querySelector(".top")?.getBoundingClientRect().bottom||70;return r.bottom>header+1&&r.top<innerHeight-12&&r.width>0&&r.height>0&&el.isConnected}
function points(r){const x=Math.max(6,Math.min(innerWidth-45,r.left+5)),y=Math.max(75,Math.min(innerHeight-26,r.top+4)),right=Math.max(x+3,Math.min(innerWidth-8,r.right-4)),bottom=Math.max(y+3,Math.min(innerHeight-14,r.bottom-4));return{x,y,right,bottom}}
function moveCorner(a,el,which,ms){const p=points(el.getBoundingClientRect());place(a,which.includes("right")?p.right:p.x,which.includes("bottom")?p.bottom:p.y,ms)}
function phase(a,stage,frame,kind){a.cursor.querySelector("span").textContent=displayName(a)+" · "+stage;frame.querySelector(".frame-stage").textContent=stage;label.textContent=a.name+" / "+stage+" "+kind}
function positionFrame(f,el){const r=el.getBoundingClientRect();const x=Math.max(2,r.left),y=Math.max(70,r.top);f.style.left=x+"px";f.style.top=y+"px";f.style.width=Math.max(10,Math.min(r.right,innerWidth-5)-x)+"px";f.style.height=Math.max(8,Math.min(r.bottom,innerHeight-8)-y)+"px"}
function frameFor(a,el,kind){
 const r=el.getBoundingClientRect(),f=document.createElement("div");f.className="builder-frame role-"+a.name.toLowerCase();f.style.setProperty("--agent-color",a.color);f.dataset.agent=a.name;positionFrame(f,el);
 const tag=document.createElement("span");tag.className="frame-tag";tag.textContent=displayName(a)+" / "+kind;f.append(tag);
 const stage=document.createElement("span");stage.className="frame-stage";f.append(stage);
 for(let i=0;i<4;i++){const c=document.createElement("i");c.className="corner c"+i;f.append(c)}
 const decoration=document.createElement("div");decoration.className="agent-work";f.append(decoration);
 if(a.name==="CONTENT"){const rows=Math.max(1,Math.min(7,Math.round(r.height/24)));for(let i=0;i<rows;i++){const line=document.createElement("i");line.style.width=(i===rows-1?55:95-(i%3)*11)+"%";line.style.setProperty("--row-delay",i*85+"ms");decoration.append(line)}}
 else if(a.name==="UI"){for(let i=0;i<3;i++){const block=document.createElement("i");decoration.append(block)}}
 else if(a.name==="MEDIA"){decoration.innerHTML='<i></i><span>FRAME / PORTRAIT</span>'}
 else if(a.name==="SYSTEM"){decoration.innerHTML='<i></i><i></i><i></i><span>01 / MAP<br>02 / LINK<br>03 / RENDER</span>'}
 else if(a.name==="ARCH"){decoration.innerHTML='<i></i><i></i><span>GRID / '+Math.round(r.width)+' × '+Math.round(r.height)+'</span>'}
 else if(a.name==="REVIEW"){decoration.innerHTML='<span>CHECK / COPY · HIERARCHY</span>'}
 else if(a.name==="QA"){decoration.innerHTML='<span>CHECK / BOUNDS · LABELS</span>'}
 container.append(f);a.frame=f;return f;
}
let flameFlight=null;
function clearFlameFlight(){if(flameFlight){flameFlight.animation?.cancel();flameFlight.node.remove();flameFlight=null}document.querySelector(".critical-flame")?.classList.remove("flame-in-flight")}
function ignite(el){
 const target=el.querySelector(".critical-flame");if(!target||off||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
 clearFlameFlight();const r=target.getBoundingClientRect();if(r.width<1||r.height<1)return;
 const clone=target.cloneNode(true);clone.classList.remove("critical-flame");clone.classList.add("flame-flight");clone.setAttribute("aria-hidden","true");
 const size=Math.min(420,innerWidth*.68,innerHeight*.62),scale=r.width/size;
 clone.style.width=size+"px";clone.style.height=size*1.1875+"px";clone.style.left="0";clone.style.top="0";document.body.append(clone);target.classList.add("flame-in-flight");
 const cx=innerWidth/2-size/2,cy=innerHeight*.43-size*.59375;
 const tx=r.left+r.width/2-size/2,ty=r.top+r.height/2-size*.59375;
 const animation=clone.animate([{transform:"translate3d("+cx+"px,"+cy+"px,0) scale(1.28)",opacity:0,offset:0},{transform:"translate3d("+cx+"px,"+cy+"px,0) scale(1)",opacity:1,offset:.16},{transform:"translate3d("+cx+"px,"+cy+"px,0) scale(.92)",opacity:1,offset:.40},{transform:"translate3d("+tx+"px,"+ty+"px,0) scale("+scale*1.22+")",opacity:1,offset:.89},{transform:"translate3d("+tx+"px,"+ty+"px,0) scale("+scale+")",opacity:1,offset:1}],{duration:2050,easing:"cubic-bezier(.22,.7,.24,1)",fill:"forwards"});
 flameFlight={node:clone,animation,target,originLeft:r.left,originTop:r.top};animation.onfinish=()=>{if(flameFlight?.node!==clone)return;clone.remove();flameFlight=null;target.classList.remove("flame-in-flight");target.classList.remove("flame-landed");void target.offsetWidth;target.classList.add("flame-landed");pump()};
}
let counterRaf=0;
function resetImpactCount(){cancelAnimationFrame(counterRaf);counterRaf=0;const n=document.querySelector(".impact-counter");if(n){n.textContent=n.dataset.count;n.classList.remove("counting","count-settled")}}
function animateImpactCount(el){const n=el.querySelector(".impact-counter");if(!n||off||matchMedia("(prefers-reduced-motion: reduce)").matches)return;resetImpactCount();const target=Number(n.dataset.count),start=performance.now();n.textContent="000";n.classList.add("counting");function tick(now){const t=Math.min(1,(now-start)/950);n.textContent=String(Math.round(target*(1-Math.pow(1-t,2.4)))).padStart(3,"0");if(t<1){counterRaf=requestAnimationFrame(tick)}else{counterRaf=0;n.textContent=String(target);n.classList.remove("counting");n.classList.add("count-settled")}}counterRaf=requestAnimationFrame(tick)}
function finish(el){if(el.dataset.built==="1")return;el.dataset.built="1";el.classList.remove("unbuilt","constructing");el.removeAttribute("data-builder");done++;count.textContent=done+" / "+total;if(el===heroName&&!off&&!upward&&heroPortrait&&visible(heroPortrait))enqueue(heroPortrait);if(!off&&!upward&&started&&!scanning&&!finishRaf)finishRaf=requestAnimationFrame(()=>{finishRaf=0;scan()})}
function owner(el){
 if(el.matches(".name-portrait"))return "MEDIA";
 if(textTargets.has(el))return "CONTENT";
 if(el.matches(".lab-node,.lab-connector,.lab-feedback,.hero-meta span,.vuln-total,.severity-grid > span,.severity-bar,.chips span,.audit-console,.vuln-grid article,.cert-grid div,.education,#skills .card,.feature"))return "SYSTEM";
 if(el.matches("a,button,.role,.work-grid .card,.assistant"))return "UI";
 return "CONTENT";
}
function queue(a,job){a.queue.push(job);if(!scanning)pump()}
function addChecks(el){
 if(!reviewed.has(el)&&el.matches("h1,h2,h3,p,.intro,.role,.feature,.card,.education,.cert-grid div,.vuln-grid article,.publication-card")){reviewed.add(el);queue(worker("REVIEW",el),{el,kind:"check"});}
 if(!qaChecked.has(el)&&el.matches("a,button,.architecture-core,.lab-node,.role,.assistant,.card,.feature")){qaChecked.add(el);queue(worker("QA",el),{el,kind:"check"});}
}
// Build a readable editorial preview, then animate it into the actual article link.
const editorialPreviews={
 lngfrm:{date:"May 2, 2026",author:"Mike Malone",excerpt:"Automated controls are useful for catching repeatable issues early, but they need to be complemented by targeted human review",summary:"Practical security controls embedded in development, with threat modeling and human review of identity and authorization boundaries.",points:["Security ownership across cloud and SaaS teams","Backend authorization and business-logic assessment"]},
 sq:{date:"April 19, 2026",author:"Success Quarterly",excerpt:"AI can improve speed, scale, and pattern recognition",summary:"How AI helps security practitioners prioritize meaningful risks while human engineering judgment remains central.",points:["AI-assisted pattern recognition and risk prioritization","Secure-by-design AI systems, tools and trust boundaries"]}
};
function clearPublicationPreview(a){a.publicationPreview?.remove();a.publicationPreview=null}
function showPublicationPreview(a,el){
 clearPublicationPreview(a);
 const info=editorialPreviews[el.dataset.publication];if(!info)return;
 const preview=document.createElement("div");preview.className="editorial-preview";preview.setAttribute("aria-hidden","true");
 const add=(tag,cls,value)=>{const n=document.createElement(tag);n.className=cls;n.textContent=value;preview.append(n);return n};
 add("div","editorial-preview-masthead",el.querySelector(".publication-source").textContent+"   ·   "+info.date);
 add("div","editorial-preview-title",el.querySelector(".publication-title").textContent);
 add("div","editorial-preview-byline","EDITORIAL FEATURE · "+info.author);
 add("blockquote","editorial-preview-excerpt","“"+info.excerpt+"”");
 add("p","editorial-preview-summary",info.summary);
 const list=add("ul","editorial-preview-points","");info.points.forEach(point=>{const li=document.createElement("li");li.textContent=point;list.append(li)});
 document.body.append(preview);a.publicationPreview=preview;preview.style.visibility=visible(el)?"visible":"hidden";
 const r=el.getBoundingClientRect(),w=Math.min(440,innerWidth-32),h=preview.getBoundingClientRect().height;
 preview.style.width=w+"px";preview.style.left=Math.max(16,Math.min(innerWidth-w-16,r.left+(r.width-w)/2))+"px";
 preview.style.top=Math.max(80,Math.min(innerHeight-h-20,r.top-h-12))+"px";
}
function landPublicationPreview(a,el){
 const preview=a.publicationPreview;if(!preview)return;
 const p=preview.getBoundingClientRect(),r=el.getBoundingClientRect();
 preview.style.setProperty("--land-x",(r.left+r.width/2-p.left-p.width/2)+"px");
 preview.style.setProperty("--land-y",(r.top+r.height/2-p.top-p.height/2)+"px");
 preview.classList.add("editorial-land");
}
function reveal(a,el,f,kind){
 el.dataset.builder=a.name.toLowerCase();el.style.setProperty("--build-color",a.color);
 const pub=el.matches(".publication-card");
 const steps=pub?["PLACE LINK","DRAW ARTICLE","RENDER ARTICLE","LINK READY"]:a.name==="CONTENT"?["POSITION","TYPESET","WRITE","COPY READY"]:a.name==="UI"?["PLACE","COMPONENT","STYLE","UI READY"]:a.name==="MEDIA"?["FRAME","COMPOSE","RENDER","VISUAL READY"]:["MAP","CONNECT","RENDER","MODULE READY"];
 phase(a,steps[0],f,kind);moveCorner(a,el,"top-left",450);
 taskDelay(a,()=>{f.classList.add("draw");phase(a,steps[1],f,kind);moveCorner(a,el,"top-right",540)},470);
 taskDelay(a,()=>{f.classList.add("work");phase(a,steps[2],f,kind);el.classList.add("constructing");if(pub)showPublicationPreview(a,el);if(el.matches(".vuln-total"))animateImpactCount(el);moveCorner(a,el,"bottom-right",590)},1050);
 taskDelay(a,()=>moveCorner(a,el,"bottom-left",550),1670);
 if(pub)taskDelay(a,()=>{phase(a,"COLLAPSE TO LINK",f,kind);landPublicationPreview(a,el)},5600);
 taskDelay(a,()=>{if(pub)clearPublicationPreview(a);finish(el);if(el.matches(".severity-critical")&&visible(el))ignite(el);f.classList.add("verified");phase(a,steps[3],f,kind);addChecks(el);moveCorner(a,el,"bottom-right",300)},pub?6900:2450);
 taskDelay(a,()=>end(a,f),pub?7250:2940);
}
function inspect(a,el,f,kind){
 const arch=a.name==="ARCH",review=a.name==="REVIEW";
 phase(a,arch?"MEASURE":review?"READ":"CHECK BOUNDS",f,kind);moveCorner(a,el,"top-left",460);
 taskDelay(a,()=>{f.classList.add("draw","work");phase(a,arch?"ALIGN GRID":review?"CHECK COPY":"SCAN CONTROLS",f,kind);moveCorner(a,el,"top-right",510)},500);
 taskDelay(a,()=>{moveCorner(a,el,"bottom-right",380);phase(a,arch?"MAP COLUMNS":review?"CHECK HIERARCHY":"CHECK LABELS",f,kind)},1060);
 taskDelay(a,()=>{
  let passed=true,word=arch?"LAYOUT MAPPED":review?"COPY CHECKED":"VISUAL CHECKED";
  if(review){passed=!!el.textContent.trim();word=passed?"TEXT PRESENT":"EMPTY TEXT"}
  if(!arch&&!review){const r=el.getBoundingClientRect();const named=!(el.matches("a,button"))||!!(el.textContent.trim()||el.getAttribute("aria-label"));passed=r.width>0&&r.height>0&&r.left>=-2&&r.right<=innerWidth+2&&named;word=passed?"BOUNDS/LABEL OK":"CHECK NEEDED"}
  if(passed)f.classList.add("verified");else f.classList.add("flagged");phase(a,word,f,kind);
 },1640);
 taskDelay(a,()=>end(a,f),2180);
}
function end(a,f){f.classList.add("complete");delay(()=>f.remove(),740);a.busy=false;a.job=null;a.frame=null;a.anchor=null;const tag=a.cursor.querySelector("span");tag.textContent=displayName(a)+" · READY";a.cursor.style.opacity="0";a.readyAfter=performance.now()+random(55,315);pump()}
function build(a,job){
 if(off||upward)return;const el=job.el;if(!visible(el))return;
 a.job=job;a.busy=true;active=true;hud.hidden=false;a.cursor.style.visibility="visible";a.cursor.style.opacity="1";
 const kind=job.kind==="layout"?"section layout":el.matches(".architecture-core")?"architecture":el.matches(".lab-node")?"pipeline module":el.matches("h1,h2,h3")?"heading":el.matches("a,button")?"control":el.matches(".role")?"career record":el.matches("p,.intro")?"copy":"component";
 const f=frameFor(a,el,kind);
 if(job.kind==="reveal")reveal(a,el,f,kind);else inspect(a,el,f,kind);
}
function pump(){
 if(off||scanning)return;
 if(upward){
  // Reverse scroll pauses dispatch only. Running jobs keep their own timers.
  if(!agents.some(a=>a.busy)&&!flameFlight){active=false;hud.hidden=true}
  return;
 }
 for(const a of agents){
  if(a.busy)continue;
  a.queue=a.queue.filter(j=>j.kind!=="reveal"||j.el.dataset.built!=="1");
  const candidates=a.queue.filter(j=>visible(j.el)&&parentReady(j.el)).sort((u,v)=>{
    const ur=u.el.getBoundingClientRect(),vr=v.el.getBoundingClientRect();
    // For system modules, construct the large panel before small metadata chips.
    const priority=j=>j.el.matches(".vuln-total,.lab-node,.feature,.assistant,.severity-critical")?0:1;
    return priority(u)-priority(v)||ur.top-vr.top;
  });
  if(candidates.length){
   const remaining=a.readyAfter-performance.now();
   if(remaining>0){
    if(!a.wakeTimer)a.wakeTimer=delay(()=>{a.wakeTimer=null;pump()},remaining/pace);
    continue;
   }
   // Shuffle equally important nearby tasks; independent agents need not mirror each other.
   const first=candidates[0],top=first.el.getBoundingClientRect().top;
   const nearby=candidates.filter(j=>Math.abs(j.el.getBoundingClientRect().top-top)<95 && (j.el.matches(".vuln-total,.lab-node,.feature,.assistant,.severity-critical")===first.el.matches(".vuln-total,.lab-node,.feature,.assistant,.severity-critical")));
   const j=nearby[Math.floor(Math.random()*nearby.length)]||first;
   a.queue.splice(a.queue.indexOf(j),1);build(a,j)
  }
 }
 if(!agents.some(a=>a.busy||a.queue.some(j=>visible(j.el)))){
   if(hideTimer)clearTimeout(hideTimer);
   hideTimer=delay(()=>{if(!agents.some(a=>a.busy||a.queue.some(j=>visible(j.el)))){active=false;hud.hidden=true;agents.forEach(a=>a.cursor.style.opacity="0")}},550)
 }
}
function enqueue(el){if(upward||!parentReady(el))return;if(el===heroPortrait&&heroName&&heroName.dataset.built!=="1")return;if(off||el.dataset.built==="1"||queued.has(el))return;queued.add(el);queue(agentFor(el),{el,kind:"reveal"})}
function suspend(a,settle=false){
 const j=a.job;if(!j)return;clearPublicationPreview(a);
 a.timers.forEach(t=>{clearTimeout(t);timers.delete(t)});a.timers.clear();a.frame?.remove();a.frame=null;a.anchor=null;a.job=null;a.busy=false;a.cursor.style.opacity="0";
 if(j.kind==="reveal"&&j.el.dataset.built!=="1"){if(j.el.matches(".vuln-total"))resetImpactCount();if(settle)finish(j.el);else{j.el.classList.remove("constructing");j.el.removeAttribute("data-builder");queued.delete(j.el)}}
 // Inspection that was interrupted is not replayed. It already appeared in this visit.
}
function scan(){
 if(off||scanning)return;scanning=true;
 // Active jobs continue until their normal completion, even when their targets
 // temporarily leave the viewport. Keep their overlays from floating on unrelated content.
 const running=new Set(agents.filter(a=>a.job?.kind==="reveal").map(a=>a.job.el));
 for(const a of agents){
  if(!a.job)continue;
  const inView=visible(a.job.el);
  a.cursor.style.visibility=inView?"visible":"hidden";
  if(a.frame)a.frame.style.visibility=inView?"visible":"hidden";
  if(a.publicationPreview)a.publicationPreview.style.visibility=inView?"visible":"hidden";
  if(inView&&a.frame){positionFrame(a.frame,a.job.el);if(a.anchor){const r=a.job.el.getBoundingClientRect();moveTo(a,Math.max(6,Math.min(innerWidth-45,r.left+a.anchor.dx)),Math.max(75,Math.min(innerHeight-26,r.top+a.anchor.dy)),85)}}
 }
 if(upward){
  // Do not enqueue, force-finish, or cancel anything when scrolling back.
  // Idle queued tasks remain eligible for the next downward visit.
  scanning=false;pump();return;
 }
 // Preserve the existing fast-scroll behavior only for targets that never started.
 targets.forEach(el=>{const r=el.getBoundingClientRect();if(r.height>0&&r.bottom<=70&&!running.has(el)&&!el.classList.contains("constructing"))finish(el)});
 for(const sec of sections)if(visible(sec)&&!layoutQueued.has(sec)&&targets.some(el=>sec.contains(el)&&el.dataset.built!=="1")){layoutQueued.add(sec);queue(byName.ARCH,{el:sec,kind:"layout"})}
 targets.filter(el=>visible(el)&&parentReady(el)).forEach(enqueue);scanning=false;pump();
}
function launch(fromWelcome=false){if(off||started)return;started=true;document.body.classList.add("build-running");targets.forEach(el=>{if(el.dataset.built!=="1")el.classList.add("unbuilt")});count.textContent=done+" / "+total;const order=[...agents].sort(()=>Math.random()-.5),now=performance.now();order.forEach((a,i)=>{a.readyAfter=now+i*random(34,80)+random(0,65);a.wakeTimer=null;if(!fromWelcome)place(a,a.lane==="L"?-20:innerWidth+10,Math.max(80,innerHeight*random(.15,.86)),0);else a.cursor.style.opacity="1"});observer=new IntersectionObserver(()=>scan(),{threshold:0.05});targets.forEach(el=>observer.observe(el));sections.forEach(el=>observer.observe(el));scan()}
function stop(){resetImpactCount();clearFlameFlight();off=true;active=false;observer?.disconnect();timers.forEach(clearTimeout);timers.clear();targets.forEach(finish);document.body.classList.remove("build-running");container.querySelectorAll(".builder-frame").forEach(e=>e.remove());agents.forEach(a=>{clearPublicationPreview(a);a.busy=false;a.queue=[];a.job=null;a.frame=null;a.anchor=null;a.timers.clear();a.wakeTimer=null;a.readyAfter=0;a.cursor.style.opacity="0"});hud.hidden=true}
window.setBuilderMotion=(disabled)=>{if(disabled){stop()}else{off=false;started=false;done=targets.filter(e=>e.dataset.built==="1").length;upward=false;lastScroll=window.scrollY;launch()}};
document.getElementById("skipBoot").onclick=stop;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active)stop()});
function scheduleScan(){if(flameFlight){const r=flameFlight.target.getBoundingClientRect();flameFlight.node.style.left=(r.left-flameFlight.originLeft)+"px";flameFlight.node.style.top=(r.top-flameFlight.originTop)+"px";flameFlight.node.style.visibility=visible(flameFlight.target)?"visible":"hidden"}if(off||!started||scrollRaf)return;scrollRaf=requestAnimationFrame(()=>{scrollRaf=0;scan()})}
window.addEventListener("scroll",()=>{const y=window.scrollY;if(y<lastScroll-1)upward=true;else if(y>lastScroll+1)upward=false;lastScroll=y;scheduleScan()},{passive:true});
window.addEventListener("resize",scheduleScan);
const welcome=document.getElementById("welcome");
function exitWelcome(){welcome.hidden=true;document.body.classList.remove("welcoming","build-ready")}
const enter=document.getElementById("enterPortfolio");
let entered=false;
function intro(){
 if(entered)return;entered=true;
 // Play within the trusted click handler, before waiting or scheduling anything.
 window.beginPortfolioSound?.();
 enter.disabled=true;
 if(off){exitWelcome();return}
 lastScroll=window.scrollY;upward=false;
 welcome.classList.remove("awaiting-entry");
 welcome.classList.add("igniting");
 setTimeout(()=>{if(!off)launch();exitWelcome()},2300);
}
enter.addEventListener("click",intro);
})();
