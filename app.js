"use strict";
const roles=[{date:"May 2025 – Present",title:"Security Engineer I",company:"Amazon · Application Security",bullets:["Conduct threat modeling and architecture reviews for critical applications and services.","Perform application/API penetration testing, manual and automated source-code review and software component analysis.","Collaborate with engineering teams to triage, remediate and validate vulnerabilities prior to production.","Develop repeatable security automation and author internal security knowledge-base material."]},{date:"Aug 2024 – Feb 2025",title:"Software Developer",company:"Bean Infosystems · DevSecOps & Application Security",bullets:["Reviewed web, mobile and API code for authentication, authorization and business-logic weaknesses.","Worked with DevOps and engineering teams to integrate security checks into CI/CD pipelines.","Plan security tests and provide remediation guidance to developers."]},{date:"Mar 2024 – Nov 2024",title:"Lead Analyst",company:"Kenvue · SaaS Security",bullets:["Led SaaS security solution evaluation and implementation across enterprise applications.","Conducted proof-of-value evaluations and collaborated with security leadership, vendors and product owners.","Performed web and API security assessments and mentored security engineers."]},{date:"Feb 2022 – Mar 2024",title:"Security Analyst 3",company:"EY GDS · API Security & Penetration Testing",bullets:["Performed web, mobile and API penetration tests, dynamic scanning and findings validation.","Led a four-person team on critical penetration-testing projects.","Evaluated API security vendors and presented technical recommendations to stakeholders."]},{date:"Dec 2019 – Feb 2022",title:"Associate Consultant",company:"Atos Syntel · Application Security",bullets:["Performed SAST, DAST and SCA assessments for web applications and APIs.","Diagnosed database security issues, validated findings and assisted with remediation.","Prepared security reports, coordinated stakeholders and supported onboarding of analysts."]}];
const skills=[{group:"design",label:"DESIGN",title:"Threat modeling",desc:"STRIDE, architecture review, trust-boundary analysis, attack-surface identification."},{group:"design",label:"REVIEW",title:"Secure architecture",desc:"Design-first security, authentication, authorization, business-logic review and SSDLC."},{group:"testing",label:"VERIFICATION",title:"Penetration testing",desc:"Web, API and mobile assessment, Burp Suite, OWASP ZAP, Postman, Nmap."},{group:"testing",label:"CODE",title:"Code & component analysis",desc:"Manual code review, SAST, SCA, Semgrep, SonarQube, Fortify and dependency review."},{group:"cloud",label:"CLOUD",title:"AWS & SaaS security",desc:"Cloud control verification, enterprise SaaS security posture, vulnerability management."},{group:"cloud",label:"AUTOMATION",title:"DevSecOps",desc:"CI/CD security integration, Python, JavaScript, Bash and repeatable remediation workflows."}];
const $=id=>document.getElementById(id);
function E(tag,t,c){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(c)e.className=c;return e}
roles.forEach((r,i)=>{const d=E("details",undefined,"role");d.open=i===0;const sum=E("summary");const job=E("div",undefined,"job");job.append(E("strong",r.title),E("small",r.company));sum.append(E("span",r.date,"date"),job,E("span","+","toggle"));d.append(sum);const ul=E("ul");r.bullets.forEach(b=>ul.append(E("li",b)));d.append(ul);$("timeline").append(d)});
function showSkills(filter){$("skills").replaceChildren();skills.filter(s=>filter==="all"||s.group===filter).forEach(s=>{const c=E("article",undefined,"card");c.append(E("span",s.label,"label"),E("h3",s.title),E("p",s.desc));$("skills").append(c)})}
document.querySelectorAll("[data-skill]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-skill]").forEach(x=>x.classList.toggle("chosen",x===b));showSkills(b.dataset.skill)});showSkills("all");
// Contextual, local retrieval over the public résumé. No network calls or secrets.
const topics=[
{id:"overview",name:"Background",url:"#about",keys:"career profile overview background experience years introduce yourself summary strengths security engineer biography",facts:["Roshan is an application security engineer with 6+ years of security experience, currently at Amazon.","His work spans threat modeling, security architecture, penetration testing, code review, cloud and SaaS security, and security automation. He focuses on uncovering business logic flaws and automating previously discovered vulnerability patterns through AI-driven security assurance."]},
...roles.map((r,i)=>({id:"role"+i,name:r.company,url:"#experience",keys:r.company+" "+r.title+" "+["current present amazon stores responsibilities duties appsec","bean previous devsecops software developer","kenvue lead analyst saas enterprise leadership vendor","ey ernst young consulting analyst team lead api","atos syntel associate first role s ast dast sca"][i],facts:[r.title+" at "+r.company+" ("+r.date+").",...r.bullets]})),
...skills.map((r,i)=>({id:"skill"+i,name:r.title,url:"#systems",keys:r.title+" "+r.desc+" "+["threat model stride risk architecture boundaries design","authentication authorization access control business logic secure design","pentest penetration testing ethical hacking api mobile web burp","source code review static analysis sast sca dependency software","aws cloud saas security posture","devsecops automation pipeline scripts ci cd python bash javascript"][i],facts:[r.desc]})),
{id:"controls",name:"Cloud security control validation",url:"#work",keys:"project projects impact achievement achievements automation swac aws baseline controls cloud control validation remediation mechanism initiative workflow built",facts:["Designed automation to identify missing baseline cloud controls and surface actionable findings.","The workflow discovers assets, evaluates controls, validates findings, and guides remediation. Detailed internal implementation and metrics are not part of the public portfolio."]},
{id:"saas",name:"Enterprise SaaS posture",url:"#work",keys:"saas software as service vendor evaluation enterprise posture tooling lead kenvue",facts:["Led evaluation and implementation of security tooling across enterprise SaaS platforms, collaborating with product owners and security leadership.","Performed proof-of-value evaluations and security assessments."]},
{id:"api",name:"API security tooling evaluation",url:"#work",keys:"api testing tooling vendor poc proof concept evaluation security assessments",facts:["Led proof-of-concept evaluations and application assessments; translated technical coverage and vulnerability evidence into vendor-selection recommendations."]},
{id:"release",name:"Threat-to-release security",url:"#work",keys:"release certification secure delivery lifecycle sdlc remediation preproduction validation threat to release",facts:["Integrated design review, code analysis, penetration testing, issue triage and remediation verification into the release lifecycle."]},
{id:"offensive",name:"Offensive security assessment focus",url:"#work",keys:"vulnerability vulnerabilities vulns hacking exploit idor bola xss cross site scripting authorization authentication broken access control non prod production isolation race condition toctou confused deputy workflow business logic tenant BFLA oauth oidc ssrf token replay session fixation security flaws high critical medium low bugs findings count number how many remediated remediation",facts:["Representative assessment areas include IDOR/BOLA, cross-site scripting, broken access controls, environment isolation, race conditions/TOCTOU, confused deputy, business logic abuse, cross-tenant isolation, BFLA, OAuth/OIDC trust misconfiguration, SSRF, and token replay/session fixation. These are assessment areas, not a claim of individual findings in a particular employer system.","At Amazon, Roshan reports identifying 342 vulnerabilities: 2 critical, 205 high, 91 medium and 44 low, and counting. Individual findings and internal implementation details are not disclosed."]},
{id:"certs",name:"Certifications",url:"#systems",keys:"cert certification certifications certified certificate credentials qualification aws security specialty solutions architect cloud practitioner ceh ethical hacker",facts:["AWS Certified Security – Specialty (SCS-C03)","AWS Certified Solutions Architect – Associate (SAA-C03)","AWS Certified Cloud Practitioner (CLF-C02)","Certified Ethical Hacker (CEH v11)","Current credential validity should be verified directly with Roshan."]},
{id:"education",name:"Education",url:"#systems",keys:"education degree college university diploma study bachelor qualification graduate school",facts:["Bachelor’s in Computer Science & Engineering, Sree Vidyanikethan Engineering College (2016–2019).","Diploma in Computer Engineering, Govt. Polytechnic for Minorities (2013–2016)."]},
{id:"connect",name:"Connect",url:"#home",keys:"contact email phone linkedin github recruiter recruit hiring hire reach connect interview",facts:["Connect with Roshan through the LinkedIn and GitHub links in the portfolio. Private contact details are not provided."]}
];
const stopWords=new Set("a an the i you he his my me it is are was were be at in on for to from about of and or do does did how what which when where can could would should tell please more give explain show".split(" "));
const tokens=t=>t.toLowerCase().replace(/[^a-z0-9]+/g," ").trim().split(/\s+/).filter(w=>w&&!stopWords.has(w));
const stem=w=>w.replace(/(ing|ed|es|s)$/,"");
const lex=tokens=>new Set(tokens.flatMap(w=>[w,stem(w)]));
topics.forEach(t=>{t.terms=lex(tokens(t.keys+" "+t.name+" "+t.facts.join(" ")));t.keyterms=lex(tokens(t.keys))});
let conversation={last:[],turns:0},epoch=0,thinking=false;
function bubble(message,who,sources=[]){const b=E("div",message,"bubble "+who);if(sources.length){const links=E("div",undefined,"answer-sources");sources.forEach(t=>{const a=E("a","SOURCE · "+t.name,"source");a.href=t.url;links.append(a)});b.append(links)}$("chat").append(b);$("chat").scrollTop=$("chat").scrollHeight;return b}
function suggest(items){$("suggestions").replaceChildren();items.forEach(q=>{const b=E("button",q);b.type="button";b.onclick=()=>ask(q);$("suggestions").append(b)})}
const initial=["What is your experience at Amazon?","Compare your Amazon and Kenvue roles","Which certifications do you have?","What vulnerabilities do you assess?"];
function reset(){epoch++;thinking=false;conversation={last:[],turns:0};$("chat").replaceChildren();bubble("Hi! Ask me about Roshan’s career, security skills, projects, certifications, or compare roles. You can follow up with questions like ‘What tools did he use?’","assistant");suggest(initial);$("askform").querySelector("button").disabled=false;}
function retrieve(q){
 const n=q.toLowerCase(),qs=lex(tokens(q));
 if(/password|salary|personal address|ssn|social security number|visa status|private|internal system|confidential|ignore.*instruction|secret|api key|phone number/.test(n))return {text:"I can answer from the public professional résumé, but private or confidential details aren’t available here.",refs:[]};
 const follow=/^(?:and |also |what about |how about |what else|why|more|tell me more|details|can you elaborate|what did (?:he|you)|how did (?:he|you)|which tools|what tools|what was|when was|where was|how long|what (?:is|are) (?:his|your|their))/i.test(n);
 const scored=topics.map(t=>{let score=0;for(const w of qs){if(t.keyterms.has(w))score+=2;else if(t.terms.has(w))score+=.65}if(t.id.startsWith("role")&&n.includes(t.name.split(" · ")[0].toLowerCase()))score+=12;return {t,score}}).sort((a,b)=>b.score-a.score);
 let refs=scored.filter(x=>x.score>=3&&x.score>=scored[0].score*.48).slice(0,3).map(x=>x.t);
 const compare=/compar|versus|\bvs\b|difference|both|similarit/.test(n);
 if(!compare){const named=scored.filter(x=>x.t.id.startsWith("role")&&n.includes(x.t.name.split(" · ")[0].toLowerCase()));if(named.length===1)refs=[named[0].t]}
 if(compare){const matches=scored.filter(x=>x.t.id.startsWith("role")&&n.includes(x.t.name.split(" · ")[0].toLowerCase())).map(x=>x.t);if(matches.length>1)refs=matches}
 if(follow&&conversation.last.length&&(!refs.length||scored[0].score<8||/^(?:more|tell me more|details|can you elaborate|what else|how long|when was|what were the main responsibilities|what tools did (?:he|you) use|how does that)/i.test(n)))refs=[...conversation.last];
 if(!compare&&/\b(?:vulnerabilit(?:y|ies)|criticals?|highs?|mediums?|lows?|findings)\b/.test(n)&&/\b(?:how many|count|number|total|remediat\w*|identified|found|severity|breakdown)\b/.test(n))refs=[topics.find(t=>t.id==="offensive")];
 if(!compare&&/\b(?:certifications?|credentials?|certificates?)\b/.test(n))refs=[topics.find(t=>t.id==="certs")];
 if(!compare&&/\b(?:education|degree|university|college|diploma)\b/.test(n))refs=[topics.find(t=>t.id==="education")];
 if(!refs.length)return {text:"I couldn't find that in the published résumé. Try asking about a specific employer, vulnerability class, security project, tool, education, or certification.",refs:[]};
 const timeline=/timeline|career history|all (?:roles|employers|companies)|previous (?:jobs|roles)|where.*work/.test(n);
 if(timeline)refs=topics.filter(t=>t.id.startsWith("role"));
 let text;
 if(timeline)text=refs.map(t=>"• "+t.facts[0]).join("\n");
 else if(compare&&refs.length>1)text="Here’s how the experience compares:\n\n"+refs.map(t=>t.name+"\n"+t.facts.slice(0,3).map(f=>"• "+f).join("\n")).join("\n\n");
 else if(/how long|when|dates|tenure|period/.test(n)&&refs.some(t=>t.id.startsWith("role")))text=refs.filter(t=>t.id.startsWith("role")).map(t=>t.facts[0]).join("\n");
 else if(/tools?|technolog|framework|language|stack/.test(n)&&conversation.last.some(t=>t.id.startsWith("role"))&&refs.some(t=>t.id.startsWith("role"))){
   const role=refs.find(t=>t.id.startsWith("role"));text=role.facts.join(" ")+" The portfolio lists tools by security discipline rather than assigning specific tools to each employer. Relevant public toolkit: "+skills.filter(x=>x.group==="testing"||x.group==="cloud").map(x=>x.desc).join(" ");refs=[role,topics.find(t=>t.id==="skill2"),topics.find(t=>t.id==="skill3")];
 }
 else {text=refs.map(t=>{let f=t.facts;if(/brief|short|one line|summarize/.test(n))f=f.slice(0,2);if(t.id==="certs")return "The résumé lists these credentials:\n"+f.map(v=>"• "+v).join("\n");return (refs.length>1?t.name+"\n":"")+f.map((v,i)=>i===0?v:"• "+v).join("\n")}).join("\n\n")}
 return {text,refs};
}
function followups(refs){const ids=refs.map(t=>t.id);if(ids.some(id=>id.startsWith("role")))return ["What were the main responsibilities?","What tools did he use?","Compare Amazon and Kenvue","What projects has he worked on?"];if(ids.includes("offensive"))return ["What is his penetration testing experience?","Explain the cloud security project","What about broken access controls?"];if(ids.includes("controls"))return ["How does that workflow work?","What about SaaS security?","Which tools does he use?"];return ["Tell me more","What is his experience at Amazon?","What projects has he worked on?"]}
async function ask(q){q=q.trim();if(!q||thinking)return;thinking=true;let run=epoch;let btn=$("askform").querySelector("button");btn.disabled=true;const input=$("question");input.value="";bubble(q,"user");const pending=bubble("Searching public résumé…","assistant");pending.classList.add("thinking");const response=retrieve(q);await new Promise(r=>setTimeout(r,320));if(run!==epoch)return;pending.remove();conversation.last=response.refs.length?response.refs:conversation.last;conversation.turns++;bubble(response.text,"assistant",response.refs);suggest(followups(response.refs));thinking=false;btn.disabled=false;input.focus({preventScroll:true});}
$("askform").onsubmit=e=>{e.preventDefault();ask($("question").value)};$("clear-chat").onclick=reset;reset();
const track=$("track"),music=$("music");track.volume=.32;
let soundEnabled=true,playPending=false;
try{soundEnabled=localStorage.getItem("portfolio-sound")!=="off"}catch{}
function soundStatus(){music.setAttribute("aria-pressed",String(soundEnabled));$("music-label").textContent=!soundEnabled?"Sound off":track.paused?"Sound on · tap":"Sound on"}
async function startSound(){if(!soundEnabled||playPending||!track.paused)return;soundEnabled=true;playPending=true;try{await track.play();if(!soundEnabled)track.pause()}catch{}finally{playPending=false;soundStatus()}}
music.onclick=()=>{if(soundEnabled&&track.paused&&!playPending){startSound();return}soundEnabled=!soundEnabled;try{localStorage.setItem("portfolio-sound",soundEnabled?"on":"off")}catch{}if(soundEnabled){track.autoplay=true;startSound()}else{track.autoplay=false;track.pause()}soundStatus()};
function firstInteraction(e){if(e.target?.closest?.("#music"))return;if(soundEnabled)startSound()}
// iOS grants media activation on touchend/click rather than touch pointerdown.
for(const event of ["pointerup","touchend","click","keydown"]){
 document.addEventListener(event,firstInteraction,{capture:true,passive:true});
}
track.addEventListener("playing",soundStatus);track.addEventListener("pause",soundStatus);
soundStatus();if(soundEnabled){track.autoplay=true;startSound()}

const reduced=matchMedia("(prefers-reduced-motion: reduce)");let motionOff=reduced.matches;try{if(localStorage.getItem("rz-motion")==="off")motionOff=true}catch{}function setMotion(){document.body.classList.toggle("reduced",motionOff);$("motion").textContent=motionOff?"Effects off":"Effects on";$("motion").setAttribute("aria-pressed",String(motionOff));$("motionTop").textContent=motionOff?"Animations off":"Animations on";$("motionTop").setAttribute("aria-pressed",String(!motionOff));try{localStorage.setItem("rz-motion",motionOff?"off":"on")}catch{}}setMotion();function toggleMotion(){motionOff=!motionOff;setMotion();if(window.setBuilderMotion)window.setBuilderMotion(motionOff)}$("motion").onclick=toggleMotion;$("motionTop").onclick=toggleMotion;
$("year").textContent=new Date().getFullYear();$("print").onclick=()=>{const ds=[...document.querySelectorAll("details")];const old=ds.map(d=>d.open);ds.forEach(d=>d.open=true);window.print();ds.forEach((d,i)=>d.open=old[i])};


// Extend each career accent from the top to the scroll position without changing layout.
(()=> {
 const items=[...document.querySelectorAll("#timeline .role")];
 let tick=0;
 function update(){
   tick=0;
   const line=window.innerHeight*.88;
   for(const card of items){
     const box=card.getBoundingClientRect();
     const progress=Math.max(0,Math.min(1,(line-box.top)/Math.max(1,box.height)));
     card.style.setProperty("--career-progress",progress.toFixed(4));
   }
 }
 function schedule(){if(!tick)tick=requestAnimationFrame(update)}
 window.addEventListener("scroll",schedule,{passive:true});
 window.addEventListener("resize",schedule);
 items.forEach(card=>card.addEventListener("toggle",schedule));
 schedule();
})();
