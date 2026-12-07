const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const reduce=matchMedia("(prefers-reduced-motion:reduce)").matches;
/* preloader -> hero entrance */
addEventListener("load",()=>setTimeout(()=>{document.body.classList.remove("loading");typeLoop();countUp($$(".hero-stats b"))},reduce?0:1100));
setTimeout(()=>document.body.classList.remove("loading"),3500);
/* typing roles */
const roles=["scalable web apps.","real-time systems.","mobile experiences.","DevOps automation."];let started=false;
function typeLoop(){if(started)return;started=true;const el=$(".type");if(reduce){el.textContent=roles[0];return}let r=0,i=0,del=false;
(function tick(){const w=roles[r];el.textContent=w.slice(0,i);let t=del?35:75;if(!del&&i===w.length){del=true;t=1600}else if(del&&i===0){del=false;r=(r+1)%roles.length;t=350}else i+=del?-1:1;setTimeout(tick,t)})()}
/* counters */
function countUp(els){els.forEach(el=>{const to=+el.dataset.count,suf=el.dataset.suffix||"",t0=performance.now();(function f(t){const p=Math.min((t-t0)/1400,1);el.textContent=Math.round(to*(1-Math.pow(1-p,3)))+suf;if(p<1)requestAnimationFrame(f)})(t0)})}
/* scroll reveal + active nav */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.15});$$(".rv").forEach(el=>io.observe(el));
const links=$$("#menu a"),sec=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)links.forEach(a=>{const on=a.hash==="#"+e.target.id;a.classList.toggle("on",on);on?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current")})}),{rootMargin:"-45% 0px -50% 0px"});$$("main section").forEach(s=>sec.observe(s));
/* progress bar + cursor glow */
const bar=$(".progress");addEventListener("scroll",()=>{bar.style.transform=`scaleX(${scrollY/(document.documentElement.scrollHeight-innerHeight||1)})`},{passive:true});
const glow=$(".glow");if(!reduce&&matchMedia("(pointer:fine)").matches)addEventListener("pointermove",e=>{glow.style.transform=`translate(${e.clientX}px,${e.clientY}px)`});
/* 3D tilt */
if(!reduce)$$(".tilt").forEach(c=>{c.addEventListener("pointermove",e=>{const b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width-.5,y=(e.clientY-b.top)/b.height-.5;c.style.transition="border-color .3s";c.style.transform=`perspective(800px) rotateY(${x*8}deg) rotateX(${-y*8}deg) translateY(-4px)`});c.addEventListener("pointerleave",()=>{c.style.transition="";c.style.transform=""})});
/* project slider: arrows, dots, keys, drag/swipe, autoplay */
const slider=$(".slider"),track=$(".slides"),n=$$(".slide").length,dots=$(".dots");let cur=0,auto;
for(let i=0;i<n;i++){const b=document.createElement("button");b.setAttribute("aria-label","Project "+(i+1));b.onclick=()=>go(i,true);dots.append(b)}
function go(i,user){cur=(i+n)%n;track.style.transform=`translateX(${-cur*100}%)`;$$("button",dots).forEach((b,k)=>b.classList.toggle("on",k===cur));if(user)restart()}
function restart(){clearInterval(auto);if(!reduce)auto=setInterval(()=>go(cur+1),6000)}
$$(".arrow").forEach(b=>b.onclick=()=>go(cur+ +b.dataset.dir,true));
slider.addEventListener("keydown",e=>{if(e.key==="ArrowRight")go(cur+1,true);if(e.key==="ArrowLeft")go(cur-1,true)});
slider.addEventListener("mouseenter",()=>clearInterval(auto));slider.addEventListener("mouseleave",restart);
let sx=null;slider.addEventListener("pointerdown",e=>{sx=e.clientX;slider.classList.add("drag")});
addEventListener("pointermove",e=>{if(sx!==null)track.style.transform=`translateX(calc(${-cur*100}% + ${e.clientX-sx}px))`});
addEventListener("pointerup",e=>{if(sx===null)return;const d=e.clientX-sx;sx=null;slider.classList.remove("drag");go(d<-60?cur+1:d>60?cur-1:cur,true)});
go(0);restart();
/* mobile menu */
const mt=$(".burger"),menu=$("#menu");mt.onclick=()=>{const o=mt.getAttribute("aria-expanded")==="true";mt.setAttribute("aria-expanded",!o);mt.setAttribute("aria-label",o?"Open navigation":"Close navigation");menu.classList.toggle("open",!o)};
menu.onclick=e=>{if(e.target.closest("a")){mt.setAttribute("aria-expanded","false");menu.classList.remove("open")}};
/* résumé dialog */
const dlg=$(".resume");$$("[data-resume]").forEach(b=>b.onclick=()=>dlg.showModal());$(".x").onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};$(".print").onclick=()=>print();
/* contact form -> backend */
const f=$("#form"),fb=$("#fb"),submitButton=f.querySelector('button[type="submit"]');f.onsubmit=async e=>{e.preventDefault();if(!f.reportValidity())return;const d=new FormData(f),name=d.get("name").trim(),email=d.get("email").trim(),message=d.get("message").trim();
if(!name||!email||!message){fb.textContent="Please complete all fields before sending your message.";fb.className="fb err";return}
const originalLabel=submitButton.textContent;submitButton.disabled=true;submitButton.textContent="Sending…";fb.textContent="Sending your message…";fb.className="fb";
try{const response=await fetch("/api/contact",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name,email,message})});const result=await response.json();if(!response.ok)throw new Error(result.error||"Unable to send your message. Please try again.");fb.textContent=result.message;fb.className="fb ok";f.reset()}
catch(error){fb.textContent=error instanceof Error?error.message:"Unable to send your message. Please try again.";fb.className="fb err"}
finally{submitButton.disabled=false;submitButton.textContent=originalLabel}};
$("#yr").textContent=new Date().getFullYear();
