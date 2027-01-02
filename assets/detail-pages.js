(() => {
"use strict";
const script=document.currentScript;
const imageRoot=new URL("images/generated/images/",script.src).href;
const cardSelector=".eco-card,.content-card,.promo,.compat-card,.trust-card,.feature-card,.what-card,.audience-card,.why-card,.content-step,.pair-step,.cap";
const fallbackImages=[
 "site-release-identity-01-digital-earth-red-x.webp",
 "site-platform-tech-07-neural-ai-brain-network.webp",
 "ecosystem-tech-15-security-shield-lock.webp"
];
const safeImage=name=>/^[a-z0-9][a-z0-9-]*\.webp$/i.test(name||"")?name:"";
const slugify=value=>String(value||"topic").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"topic";
const getTitle=card=>((card.querySelector("h1,h2,h3,h4")||card.querySelector("b"))?.textContent||"AERIAL X topic").replace(/\s+/g," ").trim();
const getDescription=card=>(card.querySelector("p")?.textContent||"Explore this AERIAL X topic, its intended role and its published availability.").replace(/\s+/g," ").trim();
const getImages=card=>{
 const listed=(card.dataset.images||"").split("|").map(safeImage).filter(Boolean);
 const one=safeImage(card.dataset.axCardImage);
 const fromImg=safeImage((card.querySelector("img.ax-card-image")?.src||"").split("/").pop());
 const values=listed.length?listed:(one?[one]:fromImg?[fromImg]:[]);
 const out=[...values];
 fallbackImages.forEach(name=>{if(out.length<3&&!out.includes(name))out.push(name);});
 return out.slice(0,3);
};
const getSection=card=>{
 const section=card.closest("section");
 const heading=section?.querySelector(".section-heading h2,.section-heading h3,h2.section-title,h3.section-title");
 return heading?.textContent?.trim()||section?.querySelector(".eyebrow")?.textContent?.trim()||"AERIAL X";
};
const detailUrl=(data)=>{
 const url=new URL("detail.html",new URL("../",script.src));
 url.searchParams.set("topic",slugify(data.title));
 url.searchParams.set("title",data.title);
 url.searchParams.set("desc",data.desc||"Explore this AERIAL X topic and its published status.");
 url.searchParams.set("section",data.section||"AERIAL X");
 url.searchParams.set("images",(data.images||fallbackImages).map(safeImage).filter(Boolean).join(","));
 if(data.from)url.searchParams.set("from",data.from);
 if(data.scroll!==undefined)url.searchParams.set("scroll",String(data.scroll));
 return url.href;
};
const snapshot=card=>({title:getTitle(card),desc:getDescription(card),section:getSection(card),images:getImages(card),from:location.pathname+location.search+location.hash,scroll:window.scrollY});
const openCard=card=>{const data=snapshot(card);try{sessionStorage.setItem("ax-return-scroll",String(data.scroll));}catch{}location.href=detailUrl(data);};
function enhanceCards(){
 document.querySelectorAll(cardSelector).forEach(card=>{
  if(card.closest("[data-ax-detail-generated]"))return;
  if(card.dataset.axDetailReady==="1")return;
  const title=getTitle(card);if(!title)return;
  card.dataset.axDetailReady="1";
  card.tabIndex=card.tabIndex>=0?card.tabIndex:0;
  card.setAttribute("aria-label","Open details for "+title);
  card.classList.add("ax-detail-card");
 });
}
document.addEventListener("click",event=>{
 const card=event.target.closest?.(cardSelector);
 if(!card||card.closest("[data-ax-detail-generated]"))return;
 const link=event.target.closest?.("a");
 if(link&&card.contains(link)){
  const label=(link.textContent||"").trim();
  if(/learn more|explore|discover more|read more|view details|view requirements|pairing guide|download rules|draft details|more information/i.test(label)){
   event.preventDefault();openCard(card);
  }
  return;
 }
 if(event.target.closest?.("button,input,select,textarea,summary,[contenteditable=true]"))return;
 event.preventDefault();openCard(card);
});
document.addEventListener("keydown",event=>{
 if(event.key!=="Enter"&&event.key!==" ")return;
 const card=event.target.closest?.(cardSelector);
 if(!card||card.closest("[data-ax-detail-generated]")||event.target!==card)return;
 event.preventDefault();openCard(card);
});
enhanceCards();
if("MutationObserver"in window){
 const observer=new MutationObserver(()=>enhanceCards());
 observer.observe(document.body,{childList:true,subtree:true});
}
const pending=(()=>{try{return sessionStorage.getItem("ax-return-scroll");}catch{return null;}})();
if(pending!==null&&!document.body.dataset.page?.includes("detail")){
 requestAnimationFrame(()=>{window.scrollTo(0,Number(pending)||0);try{sessionStorage.removeItem("ax-return-scroll");}catch{}});
}
function make(tag,className,text){
 const node=document.createElement(tag);
 if(className)node.className=className;
 if(text!==undefined)node.textContent=text;
 return node;
}
function addImage(node,file,alt){
 const img=document.createElement("img");img.src=imageRoot+file;img.alt=alt||"";img.loading="lazy";img.decoding="async";node.append(img);return img;
}
function makeTopicLink(title,desc,section,image){
 const data={title,desc,section,images:[image,...fallbackImages].slice(0,3),from:location.pathname+location.search,scroll:window.scrollY};
 const a=make("a","detail-related-card");a.href=detailUrl(data);a.dataset.axDetailGenerated="1";
 const img=make("img");img.src=imageRoot+image;img.alt="";img.loading="lazy";img.decoding="async";
 const copy=make("span","detail-related-copy");copy.append(make("b","",title),make("small","",desc),make("span","detail-related-action","Explore details →"));
 a.append(img,copy);return a;
}
function buildDetail(){
 if(document.body.dataset.page!=="detail")return;
 const params=new URLSearchParams(location.search);
 const title=params.get("title")||"AERIAL X topic";
 const desc=params.get("desc")||"Explore this AERIAL X topic, its intended role and its published availability.";
 const section=params.get("section")||"AERIAL X";
 const images=(params.get("images")||"").split(",").map(safeImage).filter(Boolean);
 fallbackImages.forEach(name=>{if(images.length<3&&!images.includes(name))images.push(name);});
 while(images.length<3)images.push(fallbackImages[images.length%fallbackImages.length]);
 const source=params.get("from")||"index.html";
 const root=document.getElementById("content-root");if(!root)return;
 root.replaceChildren();
 const back=make("button","detail-back","← Back");
 back.type="button";back.addEventListener("click",()=>{
  const ref=document.referrer;
  let sameOrigin=false;try{sameOrigin=!!ref&&new URL(ref).origin===location.origin;}catch{}
  if(sameOrigin&&history.length>1){history.back();return;}
  try{sessionStorage.setItem("ax-return-scroll",params.get("scroll")||"0");}catch{}
  let target=source;try{const u=new URL(source,location.origin);if(u.origin===location.origin)target=u.href;else target=new URL("index.html",location.href).href;}catch{target=new URL("index.html",location.href).href;}
  location.href=target;
 });
 const crumbs=make("nav","detail-breadcrumb");crumbs.setAttribute("aria-label","Breadcrumb");
 const home=make("a","","Home");home.href="index.html";const sep1=make("span","","›"),sec=make("span","",section),sep2=make("span","","›"),last=make("span","",title);last.setAttribute("aria-current","page");crumbs.append(home,sep1,sec,sep2,last);
 const hero=make("section","detail-hero");hero.setAttribute("aria-label",title+" overview");
 const backdrop=make("div","detail-hero-backdrop");backdrop.setAttribute("aria-hidden","true");
 const layers=images.slice(0,3).map((file,i)=>{const layer=make("div","detail-hero-layer"+(i===0?" is-active":""));layer.style.backgroundImage="url('"+imageRoot+file+"')";backdrop.append(layer);return layer;});
 const heroCopy=make("div","detail-hero-copy");heroCopy.append(make("span","detail-eyebrow",section.toUpperCase()),make("h1","",title),make("p","",desc),make("span","detail-status-inline","AERIAL X · Topic guide"));
 hero.append(backdrop,heroCopy);
 const intro=make("section","detail-section detail-intro");intro.append(make("div","detail-section-heading", "WHAT IT IS"),make("h2","", "A clear view of "+title),make("p","",desc+" This page explains the topic in plain English, shows how it fits into the wider AERIAL X ecosystem and separates current public information from planned or account-gated functionality."));
 const who=make("div","detail-who");who.append(make("h3","","Who it is for"),make("p","",/business|finance|operations/i.test(title+" "+section)?"People and teams exploring structured business, operational or financial workflows.":/student|teacher|creator|family/i.test(title+" "+section)?"People who want practical digital tools for learning, teaching, creating or everyday connected tasks.":/android|desktop|link|device/i.test(title+" "+section)?"Customers reviewing supported devices, product requirements and the account steps needed to use AERIAL X products.":"Customers, teams and developers who want to understand this part of the AERIAL X platform before using an associated product or service."));
 intro.append(who);
 const does=make("section","detail-section");does.append(make("div","detail-section-heading","WHAT IT DOES"),make("h2","","The role of "+title));
 const featureGrid=make("div","detail-feature-grid");
 const features=[
  ["Core purpose",desc],
  ["Connected context","It explains how "+title+" relates to the wider AERIAL X ecosystem and to the other products, Centres and services that may work alongside it."],
  ["Practical workflow","It gives customers a clear path to understand the requirements, review the available guidance and identify the next appropriate action."],
  ["Clear boundaries","It distinguishes published information from features that still require development, a configured service or an authenticated customer account."]
 ];
 features.forEach((f,i)=>{const card=make("article","detail-feature-card");addImage(card,images[i%3],title+" topic artwork");const copy=make("div","detail-feature-copy");copy.append(make("span","detail-feature-number","0"+(i+1)),make("h3","",f[0]),make("p","",f[1]));card.append(copy);featureGrid.append(card);});
 does.append(featureGrid);
 const how=make("section","detail-section");how.append(make("div","detail-section-heading","HOW IT WORKS"),make("h2","","A simple four-step journey"));
 const steps=make("div","detail-steps");
 [["01","Understand the topic","Read the overview and identify the outcome this area is designed to support."],["02","Check the requirements","Review the published device, account and service requirements before proceeding."],["03","Use the correct AERIAL X route","Open the relevant product, Centre or account page. Protected actions must use the canonical identity and release services."],["04","Confirm availability","Check the status shown on this page and follow only the steps that are currently available."]].forEach(s=>{const item=make("article","detail-step");item.append(make("b","",s[0]),make("h3","",s[1]),make("p","",s[2]));steps.append(item);});
 how.append(steps);
 const status=make("section","detail-section detail-requirements");status.append(make("div","detail-section-heading","REQUIREMENTS & STATUS"),make("h2","","What is available today"));
 let state="In Development",stateNote="This topic is documented as part of the AERIAL X product direction. Do not assume that every described capability is deployed or available to customers.";
 if(/android compatibility/i.test(title)){state="Available";stateNote="The public compatibility guide is available. AERIAL X LINK's minimum Android baseline is Android 10 or later (API level 29+); app download access remains subject to the official release and account checks.";}
 else if(/aerial x link|release centre|download aerial x link|plans and access|identity and security|file exchange/i.test(title)){state="Account Required";stateNote="This topic includes account-gated or protected actions. The public website's canonical HTTPS identity API is not configured, so registration, verification, session detection and protected download authorization are not currently available from this static site.";}
 const statusCard=make("div","detail-status-card");const statusBadge=make("span","detail-status-badge "+(state==="Available"?"is-available":state==="Account Required"?"is-account":"is-development"),state);statusCard.append(statusBadge,make("p","",stateNote));
 let req="No additional device requirement is confirmed for this topic. Check the relevant product's official compatibility information before installation.";
 if(/android|link/i.test(title))req="AERIAL X LINK minimum Android requirement: Android 10 or later (API level 29+). Download and account access remain controlled by the official release service.";
 if(/desktop/i.test(title))req="The public website has not yet verified the current Windows version, processor, memory and storage requirements for the Desktop release. Do not infer compatibility from this overview.";
 statusCard.append(make("h3","","Requirements"),make("p","",req),make("p","detail-service-note","Service boundary: the website remains a static public information surface. It does not create accounts, verify OTP codes, maintain authenticated sessions or issue protected release files."));
 status.append(statusCard);
 const faq=make("section","detail-section");faq.append(make("div","detail-section-heading","FREQUENTLY ASKED QUESTIONS"),make("h2","","Questions about "+title));
 const faqGrid=make("div","detail-faq-grid");
 [["What is "+title+"?",desc],["Who can use "+title+"?","The public information is available to visitors. Any protected product, account or device action requires the relevant AERIAL X service and permissions."],["Is "+title+" available now?",stateNote]].forEach(x=>{const item=make("details","detail-faq");item.append(make("summary","",x[0]),make("p","",x[1]));faqGrid.append(item);});
 faq.append(faqGrid);
 const related=make("section","detail-section");related.append(make("div","detail-section-heading","RELATED TOPICS"),make("h2","","Explore related AERIAL X topics"));
 const relatedGrid=make("div","detail-related-grid");
 const relatedItems=/android|desktop|link|device/i.test(title)?[
  ["Android Compatibility","Review the published Android 10+ (API 29+) compatibility baseline.","Compatibility",fallbackImages[0]],
  ["Desktop Compatibility","Review the Desktop requirements and release status.","Compatibility",fallbackImages[1]],
  ["AERIAL X LINK","Explore the Android companion and protected release journey.","Products",fallbackImages[2]]
 ]:/finance|business|operations/i.test(title)?[
  ["Business Operations","Explore structured business workflows and operations.","Centres",fallbackImages[0]],
  ["Finance Centre","Explore the planned finance specialist Centre.","Centres",fallbackImages[1]],
  ["Innovation Centre","Explore innovation and reviewed idea workflows.","Centres",fallbackImages[2]]
 ]:[
  ["AERIAL X Platform","Explore the platform and its connected controls.","Platform",fallbackImages[0]],
  ["Innovation Centre","Explore the specialist Centre model.","Centres",fallbackImages[1]],
  ["Security and Identity","Understand canonical identity and protected access.","Security",fallbackImages[2]]
 ];
 relatedItems.forEach(x=>relatedGrid.append(makeTopicLink(x[0],x[1],x[2],x[3])));related.append(relatedGrid);
 const cta=make("section","detail-cta");cta.append(make("div","detail-cta-copy", "Continue with AERIAL X"));const actions=make("div","detail-cta-actions");
 const signed=window.AERIAL_X_CANONICAL_SESSION===true||document.body.dataset.canonicalSession==="active";
 const primary=make("a","button button-red",signed?"Open Release Centre":"Sign In to Download");primary.href=signed?"release.html":"identity/#access";actions.append(primary);
 const secondary=make("a","button button-outline","Create Account");secondary.href="identity/#register-details";actions.append(secondary);cta.append(actions);
 root.append(back,crumbs,hero,intro,does,how,status,faq,related,cta);
 document.title=title+" | AERIAL X";
 const meta=document.querySelector('meta[name="description"]');if(meta)meta.content=desc;
 if(!window.matchMedia("(prefers-reduced-motion: reduce)").matches){let active=0;window.setInterval(()=>{layers[active].classList.remove("is-active");active=(active+1)%layers.length;layers[active].classList.add("is-active");},5200);}
}
buildDetail();
})();