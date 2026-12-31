"use strict";
const roles=[{date:"May 2025 – Present",title:"Security Engineer I",company:"Amazon · Application Security",bullets:["Conduct threat modeling and architecture reviews for critical applications and services.","Perform application/API penetration testing, manual and automated source-code review and software component analysis.","Collaborate with engineering teams to triage, remediate and validate vulnerabilities prior to production.","Develop repeatable security automation and author internal security knowledge-base material."]},{date:"Aug 2024 – Feb 2025",title:"Software Developer",company:"Bean Infosystems · DevSecOps & Application Security",bullets:["Reviewed web, mobile and API code for authentication, authorization and business-logic weaknesses.","Worked with DevOps and engineering teams to integrate security checks into CI/CD pipelines.","Plan security tests and provide remediation guidance to developers."]},{date:"Mar 2024 – Nov 2024",title:"Lead Analyst",company:"Kenvue · SaaS Security",bullets:["Led SaaS security solution evaluation and implementation across enterprise applications.","Conducted proof-of-value evaluations and collaborated with security leadership, vendors and product owners.","Performed web and API security assessments and mentored security engineers."]},{date:"Feb 2022 – Mar 2024",title:"Security Analyst 3",company:"EY GDS · API Security & Penetration Testing",bullets:["Performed web, mobile and API penetration tests, dynamic scanning and findings validation.","Led a four-person team on critical penetration-testing projects.","Evaluated API security vendors and presented technical recommendations to stakeholders."]},{date:"Dec 2019 – Feb 2022",title:"Associate Consultant",company:"Atos Syntel · Application Security",bullets:["Performed SAST, DAST and SCA assessments for web applications and APIs.","Diagnosed database security issues, validated findings and assisted with remediation.","Prepared security reports, coordinated stakeholders and supported onboarding of analysts."]}];
const skills=[{group:"design",label:"DESIGN",title:"Threat modeling",desc:"STRIDE, architecture review, trust-boundary analysis, attack-surface identification."},{group:"design",label:"REVIEW",title:"Secure architecture",desc:"Design-first security, authentication, authorization, business-logic review and SSDLC."},{group:"testing",label:"VERIFICATION",title:"Penetration testing",desc:"Web, API and mobile assessment, Burp Suite, OWASP ZAP, Postman, Nmap."},{group:"testing",label:"CODE",title:"Code & component analysis",desc:"Manual code review, SAST, SCA, Semgrep, SonarQube, Fortify and dependency review."},{group:"cloud",label:"CLOUD",title:"AWS & SaaS security",desc:"Cloud control verification, enterprise SaaS security posture, vulnerability management."},{group:"cloud",label:"AUTOMATION",title:"DevSecOps",desc:"CI/CD security integration, Python, JavaScript, Bash and repeatable remediation workflows."}];
const $=id=>document.getElementById(id);
function E(tag,t,c){const e=document.createElement(tag);if(t!==undefined)e.textContent=t;if(c)e.className=c;return e}
roles.forEach((r,i)=>{const d=E("details",undefined,"role");d.open=true;const sum=E("summary");const job=E("div",undefined,"job");job.append(E("strong",r.title),E("small",r.company));sum.append(E("span",r.date,"date"),job,E("span","+","toggle"));d.append(sum);const ul=E("ul");r.bullets.forEach(b=>ul.append(E("li",b)));d.append(ul);$("timeline").append(d)});
const roleToggle=$("allRoles"),roleCards=[...document.querySelectorAll("#timeline .role")];
function syncRoleToggle(){const expanded=roleCards.every(card=>card.open);roleToggle.textContent=expanded?"Collapse all":"Expand all";roleToggle.setAttribute("aria-expanded",String(expanded))}
roleToggle.addEventListener("click",()=>{const expand=!roleCards.every(card=>card.open);roleCards.forEach(card=>card.open=expand);syncRoleToggle()});
roleCards.forEach(card=>card.addEventListener("toggle",syncRoleToggle));syncRoleToggle();
function showSkills(filter){$("skills").replaceChildren();skills.filter(s=>filter==="all"||s.group===filter).forEach(s=>{const c=E("article",undefined,"card");c.append(E("span",s.label,"label"),E("h3",s.title),E("p",s.desc));$("skills").append(c)})}
document.querySelectorAll("[data-skill]").forEach(b=>b.onclick=()=>{document.querySelectorAll("[data-skill]").forEach(x=>x.classList.toggle("chosen",x===b));showSkills(b.dataset.skill)});showSkills("all");
const track=$("track"),music=$("music");track.volume=1;
let soundEnabled=true,playPending=false,portfolioEntered=false;
try{soundEnabled=localStorage.getItem("portfolio-sound")!=="off"}catch{}
function soundStatus(){music.setAttribute("aria-pressed",String(soundEnabled));$("music-label").textContent=!soundEnabled?"Sound off":track.paused?"Sound on · tap":"Sound on"}
async function startSound(){if(!soundEnabled||playPending||!track.paused)return;soundEnabled=true;playPending=true;try{await track.play();if(!soundEnabled)track.pause()}catch{}finally{playPending=false;soundStatus()}}
music.onclick=()=>{if(soundEnabled&&track.paused&&!playPending){startSound();return}soundEnabled=!soundEnabled;try{localStorage.setItem("portfolio-sound",soundEnabled?"on":"off")}catch{}if(soundEnabled){track.autoplay=true;startSound()}else{track.autoplay=false;track.pause()}soundStatus()};
function firstInteraction(e){if(!portfolioEntered||e.target?.closest?.("#music"))return;if(soundEnabled)startSound()}
// iOS grants media activation on touchend/click rather than touch pointerdown.
for(const event of ["pointerup","touchend","click","keydown"]){
 document.addEventListener(event,firstInteraction,{capture:true,passive:true});
}
track.addEventListener("playing",soundStatus);track.addEventListener("pause",soundStatus);
soundStatus();
window.beginPortfolioSound=()=>{portfolioEntered=true;if(soundEnabled)startSound()};

const reduced=matchMedia("(prefers-reduced-motion: reduce)");let motionOff=reduced.matches;try{if(localStorage.getItem("rz-motion")==="off")motionOff=true}catch{}function setMotion(){document.body.classList.toggle("reduced",motionOff);$("motionTop").textContent=motionOff?"Animations off":"Animations on";$("motionTop").setAttribute("aria-pressed",String(!motionOff));try{localStorage.setItem("rz-motion",motionOff?"off":"on")}catch{}}setMotion();function toggleMotion(){motionOff=!motionOff;setMotion();if(window.setBuilderMotion)window.setBuilderMotion(motionOff)}$("motionTop").onclick=toggleMotion;
$("year").textContent=new Date().getFullYear();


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

// Close the Controls disclosure on an outside click or Escape.
(()=>{const menu=document.getElementById("controlsMenu");if(!menu)return;document.addEventListener("click",e=>{if(menu.open&&!menu.contains(e.target))menu.open=false});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&menu.open){menu.open=false;menu.querySelector("summary").focus()}})})();
