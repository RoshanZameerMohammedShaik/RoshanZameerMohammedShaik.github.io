"use strict";
(()=>{
const hud=document.getElementById("buildHud"), container=document.getElementById("agents"),label=document.getElementById("buildLabel"),count=document.getElementById("buildCount");
const specs=[["ARCH","#ff6b63"],["UI","#69c9ff"],["CONTENT","#6df1c4"],["REVIEW","#d1a0ff"],["SYSTEM","#ffd27b"],["QA","#87a9ff"]];
const cursors=specs.map(([name,color],i)=>{const cursor=document.createElement("div");cursor.className="builder-cursor";cursor.style.setProperty("--agent-color",color);cursor.innerHTML='<svg width="19" height="23" viewBox="0 0 19 23" aria-hidden="true"><path d="M2 1L17 13L10 14L7 22Z" fill="currentColor" stroke="#0a0d12" stroke-width="1.2"/></svg><span>'+name+'</span>';container.append(cursor);return {cursor,color,name,busy:false,i,position:[0,0]};});
const selector=[".hero .eyebrow",".hero h1",".hero-role",".hero .intro",".hero .actions a",".hero-meta span",".hero-visual",".section-kicker","section:not(.hero) h2",".split .lead",".split .muted",".chips span",".role",".feature",".work-grid .card",".offensive h3",".offensive p.muted",".vuln-grid article",".audit-console",".certs h3",".cert-grid div",".education",".assistant",".contact .muted",".contact .actions a",".contact .actions button"].join(",");
const targets=Array.from(document.querySelectorAll(selector)).filter(el=>!el.closest(".hero-visual svg"));
let total=targets.length,done=0,queue=[],active=false,off=motionOff,observer,started=false,lastActive=0;
// Slow the construction so each agent and reveal can be followed.
const BUILD_PACE=4;
const timers=new Set();
function later(fn,ms){const t=setTimeout(()=>{timers.delete(t);fn()},Math.round(ms*BUILD_PACE));timers.add(t);return t;}
function place(agent,x,y,ms=0){agent.cursor.style.transitionDuration=Math.round(ms*BUILD_PACE)+"ms";agent.cursor.style.transform="translate3d("+x+"px,"+y+"px,0)";agent.position=[x,y]}
function finish(el){if(el.dataset.built==="1")return;el.dataset.built="1";el.classList.remove("unbuilt","constructing");done++;count.textContent=done+" / "+total}
function visible(el){const r=el.getBoundingClientRect();return r.bottom>65&&r.top<innerHeight-8&&r.width>0&&r.height>0}
function build(agent,el){if(off||el.dataset.built==="1"){agent.busy=false;return}const r=el.getBoundingClientRect();if(!visible(el)){finish(el);agent.busy=false;return}
agent.busy=true;active=true;lastActive=performance.now();hud.hidden=false;label.textContent="Constructing "+(el.tagName.match(/^H\d$/)?"heading":el.classList.contains("card")?"security module":el.classList.contains("role")?"career record":"interface");
const x=Math.max(5,Math.min(innerWidth-50,r.left+5)),y=Math.max(75,Math.min(innerHeight-20,r.top+4)),right=Math.max(x+3,Math.min(innerWidth-5,r.right-4)),bottom=Math.max(y+3,Math.min(innerHeight-10,r.bottom-4));
agent.cursor.style.opacity="1";place(agent,x,y,100+agent.i*10);
const frame=document.createElement("div");frame.className="builder-frame";frame.style.setProperty("--agent-color",agent.color);frame.style.left=r.left+"px";frame.style.top=r.top+"px";frame.style.width=r.width+"px";frame.style.height=r.height+"px";
const tag=document.createElement("span");tag.className="frame-tag";tag.textContent=agent.name+" · "+el.tagName.toLowerCase()+"  "+Math.round(r.width)+" × "+Math.round(r.height);frame.append(tag);
for(let i=0;i<4;i++){const corner=document.createElement("i");corner.className="corner c"+i;frame.append(corner)}container.append(frame);
later(()=>{if(off||!active){frame.remove();return}frame.classList.add("draw");el.style.setProperty("--build-color",agent.color);el.classList.add("constructing");place(agent,right,y,100);},110);
later(()=>{if(!off)place(agent,right,bottom,90)},215);
later(()=>{if(!off)place(agent,x,bottom,95)},305);
later(()=>{finish(el);frame.classList.add("complete");agent.busy=false;place(agent,Math.max(6,Math.min(innerWidth-90,x+70)),Math.max(80,y-22),90);pump();later(()=>frame.remove(),140)},410);
}
function pump(){if(off)return;for(const a of cursors){if(a.busy)continue;let item;while(queue.length){const cand=queue.shift();if(cand.dataset.built!=="1"&&visible(cand)){item=cand;break}if(cand.dataset.built!=="1")finish(cand)}if(item)build(a,item)}
if(!queue.length&&!cursors.some(a=>a.busy)){later(()=>{if(!queue.length&&!cursors.some(a=>a.busy)){hud.hidden=true;active=false;cursors.forEach(a=>{a.cursor.style.opacity="0"})}},150)}}
function enqueue(el){if(off||el.dataset.built==="1"||el.dataset.queued==="1")return;el.dataset.queued="1";queue.push(el);pump()}
function launch(){if(off||started)return;started=true;document.body.classList.add("build-running");targets.forEach(el=>el.classList.add("unbuilt"));observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)enqueue(e.target)}),{threshold:0.05});targets.forEach(el=>observer.observe(el));count.textContent="0 / "+total;const w=innerWidth,h=innerHeight;cursors.forEach((a,i)=>place(a,(i%2===0?-20:w+10),Math.max(80,h*(.15+.12*i)),0));targets.filter(visible).forEach(el=>enqueue(el));}
function stop(){off=true;active=false;observer?.disconnect();timers.forEach(clearTimeout);timers.clear();targets.forEach(finish);document.body.classList.remove("build-running");container.querySelectorAll(".builder-frame").forEach(e=>e.remove());cursors.forEach(a=>{a.busy=false;a.cursor.style.opacity="0"});queue=[];hud.hidden=true}
window.setBuilderMotion=(disabled)=>{if(disabled){stop()}else{off=false;started=false;done=0;targets.forEach(e=>{delete e.dataset.built;delete e.dataset.queued});launch()}};
document.getElementById("skipBoot").onclick=()=>stop();
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&active)stop()});
window.addEventListener("scroll",()=>{if(off)return;container.querySelectorAll(".builder-frame").forEach(e=>e.remove());targets.filter(visible).forEach(enqueue)},{passive:true});
window.addEventListener("resize",()=>{container.querySelectorAll(".builder-frame").forEach(e=>e.remove())});
if(off){document.body.classList.remove("build-ready")}else{requestAnimationFrame(()=>{launch();document.body.classList.remove("build-ready")})}
})();
