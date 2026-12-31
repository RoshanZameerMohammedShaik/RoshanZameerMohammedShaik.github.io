"use strict";
(()=>{
const hud=document.getElementById("buildHud"),container=document.getElementById("agents"),label=document.getElementById("buildLabel"),count=document.getElementById("buildCount");
const specs=[
{name:"ARCH",color:"#ff6b63",purpose:"Layout and structure"},
{name:"UI",color:"#69c9ff",purpose:"Controls and components"},
{name:"CONTENT",color:"#6df1c4",purpose:"Typography and copy"},
{name:"REVIEW",color:"#d1a0ff",purpose:"Content and hierarchy checks"},
{name:"SYSTEM",color:"#ffd27b",purpose:"Diagrams and technical modules"},
{name:"QA",color:"#87a9ff",purpose:"Visual and accessibility checks"}
];
const agents=specs.map((spec,i)=>{
 const cursor=document.createElement("div");cursor.className="builder-cursor";cursor.style.setProperty("--agent-color",spec.color);cursor.dataset.role=spec.name.toLowerCase();
 cursor.innerHTML='<svg width="19" height="23" viewBox="0 0 19 23" aria-hidden="true"><path d="M2 1L17 13L10 14L7 22Z" fill="currentColor" stroke="#0a0d12" stroke-width="1.2"/></svg><span></span>';
 container.append(cursor);return {...spec,cursor,i,busy:false,queue:[]};
});
const byName=Object.fromEntries(agents.map(a=>[a.name,a]));
const selector=[".hero .eyebrow",".hero h1",".hero-role",".hero .intro",".hero .actions a",".hero-meta span",".hero-visual",".section-kicker","section:not(.hero) h2",".split .lead",".split .muted",".chips span",".role",".feature",".work-grid .card",".offensive h3",".offensive p.muted",".vuln-grid article",".audit-console",".certs h3",".cert-grid div",".education",".assistant",".contact .muted",".contact .actions a",".contact .actions button"].join(",");
const targets=[...document.querySelectorAll(selector)].filter(el=>!el.closest(".hero-visual svg"));
const sections=[...document.querySelectorAll("main > section")];
const timers=new Set(),queued=new WeakSet(),layoutQueued=new WeakSet(),reviewed=new WeakSet(),qaChecked=new WeakSet();
let total=targets.length,done=0,off=motionOff,started=false,observer,active=false,hideTimer=null;
const pace=1.15;
function delay(fn,ms){const t=setTimeout(()=>{timers.delete(t);fn()},Math.round(ms*pace));timers.add(t);return t;}
function place(a,x,y,ms=0){a.cursor.style.transitionDuration=Math.round(ms*pace)+"ms";a.cursor.style.transform="translate3d("+x+"px,"+y+"px,0)"}
function visible(el){const r=el.getBoundingClientRect();return r.bottom>70&&r.top<innerHeight-12&&r.width>0&&r.height>0}
function points(r){const x=Math.max(6,Math.min(innerWidth-45,r.left+5)),y=Math.max(75,Math.min(innerHeight-26,r.top+4)),right=Math.max(x+3,Math.min(innerWidth-8,r.right-4)),bottom=Math.max(y+3,Math.min(innerHeight-14,r.bottom-4));return{x,y,right,bottom}}
function phase(a,stage,frame,kind){a.cursor.querySelector("span").textContent=a.name+" · "+stage;frame.querySelector(".frame-stage").textContent=stage;label.textContent=a.name+" / "+stage+" "+kind}
function frameFor(a,el,kind){
 const r=el.getBoundingClientRect(),f=document.createElement("div");f.className="builder-frame role-"+a.name.toLowerCase();f.style.setProperty("--agent-color",a.color);f.dataset.agent=a.name;f.style.left=Math.max(2,r.left)+"px";f.style.top=Math.max(70,r.top)+"px";f.style.width=Math.max(10,Math.min(r.right,innerWidth-5)-Math.max(2,r.left))+"px";f.style.height=Math.max(8,Math.min(r.bottom,innerHeight-8)-Math.max(70,r.top))+"px";
 const tag=document.createElement("span");tag.className="frame-tag";tag.textContent=a.name+" / "+kind;f.append(tag);
 const stage=document.createElement("span");stage.className="frame-stage";f.append(stage);
 for(let i=0;i<4;i++){const c=document.createElement("i");c.className="corner c"+i;f.append(c)}
 const decoration=document.createElement("div");decoration.className="agent-work";f.append(decoration);
 if(a.name==="CONTENT"){const rows=Math.max(1,Math.min(7,Math.round(r.height/24)));for(let i=0;i<rows;i++){const line=document.createElement("i");line.style.width=(i===rows-1?55:95-(i%3)*11)+"%";line.style.setProperty("--row-delay",i*85+"ms");decoration.append(line)}}
 else if(a.name==="UI"){for(let i=0;i<3;i++){const block=document.createElement("i");decoration.append(block)}}
 else if(a.name==="SYSTEM"){decoration.innerHTML='<i></i><i></i><i></i><span>01 / MAP<br>02 / LINK<br>03 / RENDER</span>'}
 else if(a.name==="ARCH"){decoration.innerHTML='<i></i><i></i><span>GRID / '+Math.round(r.width)+' × '+Math.round(r.height)+'</span>'}
 else if(a.name==="REVIEW"){decoration.innerHTML='<span>CHECK / COPY · HIERARCHY</span>'}
 else if(a.name==="QA"){decoration.innerHTML='<span>CHECK / BOUNDS · LABELS</span>'}
 container.append(f);return f;
}
function finish(el){if(el.dataset.built==="1")return;el.dataset.built="1";el.classList.remove("unbuilt","constructing");el.removeAttribute("data-builder");done++;count.textContent=done+" / "+total}
function owner(el){
 if(el.matches(".hero-visual,.hero-meta span,.chips span,.audit-console,.vuln-grid article,.cert-grid div,.education,#skills .card,.feature"))return "SYSTEM";
 if(el.matches("a,button,.role,.work-grid .card,.assistant"))return "UI";
 return "CONTENT";
}
function queue(a,job){a.queue.push(job);pump()}
function addChecks(el){
 if(!reviewed.has(el)&&el.matches("h1,h2,h3,p,.intro,.role,.feature,.card,.education,.cert-grid div,.vuln-grid article")){reviewed.add(el);queue(byName.REVIEW,{el,kind:"check"});}
 if(!qaChecked.has(el)&&el.matches("a,button,.hero-visual,.role,.assistant,.card,.feature")){qaChecked.add(el);queue(byName.QA,{el,kind:"check"});}
}
function reveal(a,el,f,kind){
 const p=points(el.getBoundingClientRect());
 el.dataset.builder=a.name.toLowerCase();el.style.setProperty("--build-color",a.color);
 const steps=a.name==="CONTENT"?["POSITION","TYPESET","WRITE","COPY READY"]:a.name==="UI"?["PLACE","COMPONENT","STYLE","UI READY"]:["MAP","CONNECT","RENDER","MODULE READY"];
 phase(a,steps[0],f,kind);place(a,p.x,p.y,450);
 delay(()=>{f.classList.add("draw");phase(a,steps[1],f,kind);place(a,p.right,p.y,540)},470);
 delay(()=>{f.classList.add("work");phase(a,steps[2],f,kind);el.classList.add("constructing");place(a,p.right,p.bottom,590)},1050);
 delay(()=>place(a,p.x,p.bottom,550),1670);
 delay(()=>{finish(el);f.classList.add("verified");phase(a,steps[3],f,kind);addChecks(el);place(a,p.right,p.bottom,300)},2450);
 delay(()=>end(a,f),2940);
}
function inspect(a,el,f,kind){
 const p=points(el.getBoundingClientRect()),arch=a.name==="ARCH",review=a.name==="REVIEW";
 phase(a,arch?"MEASURE":review?"READ":"CHECK BOUNDS",f,kind);place(a,p.x,p.y,460);
 delay(()=>{f.classList.add("draw","work");phase(a,arch?"ALIGN GRID":review?"CHECK COPY":"SCAN CONTROLS",f,kind);place(a,p.right,p.y,510)},500);
 delay(()=>{place(a,p.right,p.bottom,380);phase(a,arch?"MAP COLUMNS":review?"CHECK HIERARCHY":"CHECK LABELS",f,kind)},1060);
 delay(()=>{
  let passed=true,word=arch?"LAYOUT MAPPED":review?"COPY CHECKED":"VISUAL CHECKED";
  if(review){passed=!!el.textContent.trim();word=passed?"TEXT PRESENT":"EMPTY TEXT"}
  if(!arch&&!review){const r=el.getBoundingClientRect();const named=!(el.matches("a,button"))||!!(el.textContent.trim()||el.getAttribute("aria-label"));passed=r.width>0&&r.height>0&&r.left>=-2&&r.right<=innerWidth+2&&named;word=passed?"BOUNDS/LABEL OK":"CHECK NEEDED"}
  if(passed)f.classList.add("verified");else f.classList.add("flagged");phase(a,word,f,kind);
 },1640);
 delay(()=>end(a,f),2180);
}
function end(a,f){f.classList.add("complete");delay(()=>f.remove(),480);a.busy=false;const tag=a.cursor.querySelector("span");tag.textContent=a.name+" · READY";pump()}
function build(a,job){
 if(off)return;const el=job.el;if(!visible(el)){if(job.kind==="reveal")finish(el);return}
 a.busy=true;active=true;hud.hidden=false;a.cursor.style.opacity="1";
 const kind=job.kind==="layout"?"section layout":el.matches(".hero-visual")?"architecture diagram":el.matches("h1,h2,h3")?"heading":el.matches("a,button")?"control":el.matches(".role")?"career record":el.matches("p,.intro")?"copy":"component";
 const f=frameFor(a,el,kind);
 if(job.kind==="reveal")reveal(a,el,f,kind);else inspect(a,el,f,kind);
}
function pump(){
 if(off)return;
 for(const a of agents){if(a.busy)continue;while(a.queue.length&&!a.busy){const j=a.queue.shift();if(j.kind==="reveal"&&j.el.dataset.built==="1")continue;build(a,j)}}
 if(!agents.some(a=>a.busy||a.queue.length)){if(hideTimer)clearTimeout(hideTimer);hideTimer=delay(()=>{if(!agents.some(a=>a.busy||a.queue.length)){active=false;hud.hidden=true;agents.forEach(a=>a.cursor.style.opacity="0")}},550)}
}
function enqueue(el){if(off||el.dataset.built==="1"||queued.has(el))return;queued.add(el);queue(byName[owner(el)],{el,kind:"reveal"})}
function scan(){
 for(const sec of sections)if(visible(sec)&&!layoutQueued.has(sec)){layoutQueued.add(sec);queue(byName.ARCH,{el:sec,kind:"layout"})}
 targets.filter(visible).forEach(enqueue);
}
function launch(){if(off||started)return;started=true;document.body.classList.add("build-running");targets.forEach(el=>el.classList.add("unbuilt"));count.textContent="0 / "+total;agents.forEach((a,i)=>place(a,(i%2?-20:innerWidth+10),Math.max(80,innerHeight*(.15+.12*i)),0));observer=new IntersectionObserver(()=>scan(),{threshold:0.05});targets.forEach(el=>observer.observe(el));sections.forEach(el=>observer.observe(el));scan()}
function stop(){off=true;active=false;observer?.disconnect();timers.forEach(clearTimeout);timers.clear();targets.forEach(finish);document.body.classList.remove("build-running");container.querySelectorAll(".builder-frame").forEach(e=>e.remove());agents.forEach(a=>{a.busy=false;a.queue=[];a.cursor.style.opacity="0"});hud.hidden=true}
window.setBuilderMotion=(disabled)=>{if(disabled){stop()}else{off=false;started=false;done=0;targets.forEach(e=>{delete e.dataset.built;queued.delete(e);reviewed.delete(e);qaChecked.delete(e)});sections.forEach(e=>layoutQueued.delete(e));launch()}};
document.getElementById("skipBoot").onclick=stop;
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active)stop()});
window.addEventListener("scroll",()=>{if(off)return;container.querySelectorAll(".builder-frame").forEach(e=>e.remove());scan()},{passive:true});
window.addEventListener("resize",()=>{container.querySelectorAll(".builder-frame").forEach(e=>e.remove());scan()});
if(off){document.body.classList.remove("build-ready")}else{requestAnimationFrame(()=>{launch();document.body.classList.remove("build-ready")})}
})();
