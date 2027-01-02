/* Bootstrap card imagery before optional page enhancements. */
(() => {
  const loadCardImageLayer = () => {
    if (document.querySelector('script[data-ax-card-backgrounds]')) return;
    const loader = document.createElement("script");
    loader.src = new URL("card-backgrounds.js", new URL("assets/", document.baseURI)).href;
    loader.dataset.axCardBackgrounds = "1";
    loader.async = false;
    document.head.appendChild(loader);
  };
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", loadCardImageLayer, { once: true });
  } else {
    loadCardImageLayer();
  }
})();

(() => {
"use strict";
if("scrollRestoration"in history)history.scrollRestoration="auto";
const siteScriptUrl=document.currentScript?.src||new URL("assets/site.js",document.baseURI).href;
const config=window.AERIAL_X_WEB_CONFIG||{},apiBase=typeof config.apiBase==="string"?config.apiBase.trim().replace(/\/+$/,""):"",releaseUrl=typeof config.releaseCentreUrl==="string"?config.releaseCentreUrl.trim():"";
const imageRoot="assets/images/generated/images/",fallback="assets/images/generated/images/site-release-identity-01-digital-earth-red-x.webp",status=document.getElementById("api-status"),reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
function statusSet(state,message){if(!status)return;status.dataset.state=state;status.replaceChildren();const dot=document.createElement("i");dot.className="status-dot";const text=document.createElement("span");text.textContent=message;status.append(dot,text);}
function safeHttps(v){try{const u=new URL(v);return u.protocol==="https:"&&!u.username&&!u.password&&!u.search&&!u.hash?u:null;}catch{return null;}}
function revealReleaseLinks(){/* Release destinations stay behind the sign-in entry point until server-side authorization is available. */}
async function inspectApi(){if(!apiBase){statusSet("pending","Protected account API is not configured. Account actions remain behind the existing identity gateway.");return;}const origin=safeHttps(apiBase);if(!origin){statusSet("offline","API configuration is invalid. Account access remains disabled.");return;}try{const r=await fetch(new URL("/health",origin),{mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",headers:{Accept:"application/json"},signal:AbortSignal.timeout(6000)});const d=r.ok?await r.json():null;if(d&&d.status==="ok"&&d.service==="aerial-x-release")statusSet("online","Protected API health check passed. Account actions still require their own authorization.");else statusSet("offline","Protected API health check failed.");}catch{statusSet("offline","Protected API is unreachable. Account actions remain disabled.");}}
function menu(){
 const b=document.getElementById("menu-toggle"),n=document.getElementById("main-nav"),host=document.querySelector(".nav-actions");
 if(!b||!n||!host)return;
 host.querySelectorAll(".signin-link").forEach(a=>a.remove());
 host.appendChild(b);
 b.replaceChildren();b.classList.add("ax-menu-button");b.title="Menu";
 b.setAttribute("aria-controls","main-nav");b.setAttribute("aria-expanded","false");b.setAttribute("aria-label","Open menu");
 const path=location.pathname.split("/").pop()||"index.html";
 n.querySelectorAll("a").forEach(a=>{
   const href=a.getAttribute("href")||"";
   if(href==="identity/"||href.startsWith("#"))return;
   const target=href.split("#")[0].split("/").pop()||"index.html";
   if(target===path||(path==="index.html"&&target===""))a.setAttribute("aria-current","page");
   else if(a.getAttribute("aria-current")==="page")a.removeAttribute("aria-current");
 });
 if(!n.querySelector("[data-ax-menu-signin]")){
   const sign=document.createElement("a");sign.href="identity/";sign.textContent="Sign In";sign.dataset.axMenuSignin="1";sign.className="ax-menu-only-link";n.append(sign);
   const create=document.createElement("a");create.href="identity/#register-details";create.textContent="Create Account";create.dataset.axMenuCreate="1";create.className="ax-menu-only-link";n.append(create);
 }
 const close=focus=>{n.classList.remove("open");b.setAttribute("aria-expanded","false");b.setAttribute("aria-label","Open menu");if(focus)b.focus();};
 b.addEventListener("click",()=>{const open=!n.classList.contains("open");n.classList.toggle("open",open);b.setAttribute("aria-expanded",String(open));b.setAttribute("aria-label",open?"Close menu":"Open menu");});
 n.addEventListener("click",e=>{if(e.target.closest("a"))close(false);});
 document.addEventListener("pointerdown",e=>{if(!n.contains(e.target)&&!b.contains(e.target))close(false);},{passive:true});
 document.addEventListener("keydown",e=>{if(e.key==="Escape")close(true);});
 window.addEventListener("resize",()=>{if(innerWidth>760)close(false);});
}
const rotators=[];
function addRotator(holder,files){const stack=document.createElement("div");stack.className="rotation-stack";stack.setAttribute("aria-hidden","true");const layers=[];files.forEach((f,i)=>{const layer=document.createElement("div");layer.className="rotation-layer"+(i===0?" is-active":"");layer.dataset.asset=imageRoot+f;layer.dataset.fallback=fallback;if(i===0)layer.style.backgroundImage="url('"+layer.dataset.asset+"'),url('"+fallback+"')";stack.append(layer);layers.push(layer);});const loadIndex=i=>{const layer=layers[i];if(!layer.style.backgroundImage)layer.style.backgroundImage="url('"+layer.dataset.asset+"'),url('"+layer.dataset.fallback+"')";};const loadAll=()=>{if(reduce){loadIndex(0);return;}layers.forEach((_,i)=>loadIndex(i));};holder.prepend(stack);let index=0;const set=n=>{const target=(n+files.length)%files.length;if(target===index)return;const layer=layers[target];const reveal=()=>{index=target;layers.forEach((l,i)=>l.classList.toggle("is-active",i===index));};if(layer.dataset.loaded==="1"){reveal();return;}const probe=new Image();probe.onload=()=>{layer.style.backgroundImage="url('"+layer.dataset.asset+"'),url('"+layer.dataset.fallback+"')";layer.dataset.loaded="1";reveal();};probe.onerror=()=>{layer.style.backgroundImage="url('"+layer.dataset.fallback+"')";layer.dataset.loaded="1";reveal();};probe.src=layer.dataset.asset;};let x=0;holder.addEventListener("pointerdown",e=>{if(e.pointerType==="touch")x=e.clientX;},{passive:true});holder.addEventListener("pointerup",e=>{if(e.pointerType==="touch"&&Math.abs(e.clientX-x)>35)set(index+(e.clientX<x?1:-1));},{passive:true});return{set,load:loadAll,get index(){return index;}};}
function initImages(){const backdropLayers=[...document.querySelectorAll(".site-backdrop .backdrop-layer")];backdropLayers.forEach((layer,index)=>{layer.style.backgroundImage="url('"+imageRoot+layer.dataset.bg+"'),url('"+fallback+"')";layer.classList.toggle("is-active",index===0);});document.querySelectorAll("[data-rotate]").forEach(card=>{const files=(card.dataset.images||"").split("|").filter(Boolean);if(files.length!==3)return;if(card.matches(".hero-art,.welcome-card,.hero-visual,.hero-card,.compat-card")){rotators.push({card,api:addRotator(card,files),visible:false});return;}const first=files[0];card.style.setProperty("--ax-static-card-image","url('"+imageRoot+first+"')");card.classList.add("ax-static-image-card");});}
function observe(){const cards=rotators.map(item=>item.card);if(!("IntersectionObserver"in window)){rotators.forEach(r=>{r.visible=true;if(!r.card.classList.contains("ax-card-background-host"))r.api.load();});return;}const io=new IntersectionObserver(es=>es.forEach(e=>{const item=rotators.find(r=>r.card===e.target);if(item){item.visible=e.isIntersecting;if(item.visible&&!item.card.classList.contains("ax-card-background-host"))item.api.load();}}),{rootMargin:"120px"});cards.forEach(c=>io.observe(c));}
function start(){if(reduce)return;const formsVisible=()=>!!document.querySelector("dialog[open],.site-modal-backdrop:not([hidden]),.auth-card form:focus-within");const now=Date.now();rotators.forEach((r,i)=>r.nextAt=now+((i*850)%4000));setInterval(()=>{if(document.hidden||formsVisible())return;const tick=Date.now();rotators.forEach(r=>{if(r.card.classList.contains("ax-card-background-host")){r.nextAt=tick+4000;return;}if(!r.visible||r.card.matches(":hover")){r.nextAt=tick+1000;return;}if(tick>=r.nextAt){r.api.set(r.api.index+1);r.nextAt=tick+4000;}});},500);}
function preferences(){
 const host=document.querySelector(".nav-actions");if(!host)return;
 let theme="dark";try{theme=localStorage.getItem("aerialx-theme")||((matchMedia("(prefers-color-scheme: light)").matches)?"light":"dark");}catch{}
 document.documentElement.dataset.theme=theme;
 const search=host.querySelector(".nav-search");
 const t=document.createElement("button");t.type="button";t.className="theme-toggle";t.setAttribute("aria-label",theme==="dark"?"Switch to light theme":"Switch to dark theme");t.title="Theme";t.textContent=theme==="dark"?"☾":"☀";
 t.addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";document.documentElement.dataset.theme=theme;t.textContent=theme==="dark"?"☾":"☀";t.setAttribute("aria-label",theme==="dark"?"Switch to light theme":"Switch to dark theme");try{localStorage.setItem("aerialx-theme",theme);}catch{}});
 const wrap=document.createElement("div");wrap.className="ax-language-wrap";
 const lang=document.createElement("button");lang.type="button";lang.className="language-select";lang.textContent="EN";lang.title="Language";lang.setAttribute("aria-label","Language: English");lang.setAttribute("aria-haspopup","menu");lang.setAttribute("aria-expanded","false");
 const menu=document.createElement("div");menu.className="ax-language-menu";menu.setAttribute("role","menu");menu.hidden=true;
 const languages=[["en","English"],["fr","French"],["es","Spanish"],["pt-PT","Portuguese (Portugal)"],["pt-BR","Brazilian Portuguese"],["de","German"],["it","Italian"],["ar","Arabic"],["zh-CN","Chinese (Simplified)"],["zh-TW","Chinese (Traditional)"],["ja","Japanese"],["ko","Korean"],["hi","Hindi"],["bn","Bengali"],["ur","Urdu"],["ru","Russian"],["tr","Turkish"],["sw","Swahili"],["am","Amharic"],["zu","Zulu"]];
 languages.forEach(([code,name])=>{const item=document.createElement("button");item.type="button";item.className="ax-language-option";item.setAttribute("role","menuitem");item.disabled=code!=="en";item.innerHTML="<span>"+name+"</span><small>"+(code==="en"?"✓ Selected":"Coming Soon")+"</small>";item.addEventListener("click",()=>{if(code!=="en")return;lang.textContent="EN";lang.setAttribute("aria-label","Language: English");menu.hidden=true;lang.setAttribute("aria-expanded","false");document.documentElement.lang="en";document.documentElement.dir="ltr";try{localStorage.setItem("aerialx-language","en");}catch{}window.AERIALX_I18N?.setLanguage("en");});menu.append(item);});
 wrap.append(lang,menu);
 lang.addEventListener("click",()=>{menu.hidden=!menu.hidden;lang.setAttribute("aria-expanded",String(!menu.hidden));});
 document.addEventListener("pointerdown",e=>{if(!wrap.contains(e.target)){menu.hidden=true;lang.setAttribute("aria-expanded","false");}},{passive:true});
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!menu.hidden){menu.hidden=true;lang.setAttribute("aria-expanded","false");lang.focus();}});
 try{localStorage.setItem("aerialx-language","en");}catch{}
 document.documentElement.lang="en";document.documentElement.dir="ltr";window.AERIALX_I18N?.setLanguage("en");
 if(search){host.insertBefore(t,search);host.insertBefore(wrap,search);}else{host.insertBefore(t,host.firstChild);host.insertBefore(wrap,t.nextSibling);}
 const cta=host.querySelector(".nav-cta");if(cta)cta.href="identity/#register-details";
}function loadI18nRuntime(){const runtimeUrl=new URL("../assets/i18n-runtime.js",siteScriptUrl).href;const attachRuntime=()=>{const runtime=document.createElement("script");runtime.src=runtimeUrl;runtime.onload=()=>window.AERIALX_I18N?.setLanguage(localStorage.getItem("aerialx-language")||"en");document.head.append(runtime);};if(window.i18next){attachRuntime();return;}const library=document.createElement("script");library.src="https://cdn.jsdelivr.net/npm/i18next@27.2.17/dist/umd/i18next.min.js";library.onload=attachRuntime;library.onerror=()=>{document.documentElement.dataset.i18nFallback="english";};document.head.append(library);}
function cookies(){const box=document.getElementById("cookie-banner");if(!box)return;box.classList.remove("cookie-floating");box.classList.add("cookie-inline");let choice="";try{choice=localStorage.getItem("aerialx-cookie-choice")||"";}catch{}box.hidden=!!choice;box.querySelectorAll("[data-cookie]").forEach(b=>b.addEventListener("click",()=>{try{localStorage.setItem("aerialx-cookie-choice",b.dataset.cookie);}catch{}box.hidden=true;}));}
function normalizeGetStartedLabels(){
 document.querySelectorAll("a.nav-cta").forEach(cta=>{
  const signed=window.AERIAL_X_CANONICAL_SESSION===true||document.body.dataset.canonicalSession==="active";
  cta.href=signed?"dashboard.html":"identity/#register-details";
  cta.replaceChildren(document.createTextNode(signed?"Open AERIAL X":"Get Started"));
  if(signed){
    if(!document.querySelector(".ax-account-menu")){
      const wrap=document.createElement("div");wrap.className="ax-account-wrap";
      const avatar=document.createElement("button");avatar.type="button";avatar.className="ax-account-avatar";avatar.textContent="AX";avatar.setAttribute("aria-label","Open account menu");avatar.setAttribute("aria-haspopup","menu");avatar.setAttribute("aria-expanded","false");
      const menu=document.createElement("div");menu.className="ax-account-menu";menu.hidden=true;
      [["Logout","identity/#logout"],["Settings","identity/#notification-preferences-form"],["Release Centre","release.html"]].forEach(([label,href])=>{const a=document.createElement("a");a.textContent=label;a.href=href;menu.append(a);});
      avatar.addEventListener("click",()=>{menu.hidden=!menu.hidden;avatar.setAttribute("aria-expanded",String(!menu.hidden));});
      document.addEventListener("pointerdown",e=>{if(!wrap.contains(e.target)){menu.hidden=true;avatar.setAttribute("aria-expanded","false");}},{passive:true});
      wrap.append(avatar,menu);cta.after(wrap);
    }
  }
 });
}
revealReleaseLinks();inspectApi();menu();normalizeGetStartedLabels();preferences();loadI18nRuntime();cookies();initImages();observe();start();
})();

/* AERIAL X 60-adjustment shared interactions — additive layer, 29 Dec 2026 */
(() => {
  "use strict";
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
  const pages=[
    ["Homepage","index.html","Main AERIAL X overview"],
    ["Platform","platform.html","AERIAL X platform capabilities"],
    ["Centres","centres.html","Explore AERIAL X centres"],
    ["Documentation","docs.html","Guides and product documentation"],
    ["Help Centre","help.html","Account and pairing assistance"],
    ["Blog","blog.html","Published articles and updates"],
    ["News","news.html","Official announcements"],
    ["AERIAL X LINK","https://aerial-x-web-platforms.github.io/aerial-x-link-download/","Release notes and protected downloads"],
    ["Pricing","pricing.html","Plans and Desktop activation journey"],
    ["Account access","identity/","Sign in and create an account"]
  ];
  const body=document.body, reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
  $$(".eco-card").forEach(card=>{
    const copy=$(".card-copy",card);
    if(!copy||$(".eco-topic-icon",copy))return;
    const title=$("h3",copy)?.textContent||"AERIAL X";
    
    
    card.setAttribute("aria-label",title.trim());
  });
  // Convert text-only brand marks to the shared transparent vector mark.
  $$(".brand-symbol").forEach(mark=>{
    const img=document.createElement("img");img.className="brand-symbol-svg";img.src="assets/aerialx-mark.svg";img.alt="";img.setAttribute("aria-hidden","true");mark.replaceWith(img);
  });
  const footer=$(".footer");
  if(footer){
    const links=$(".footer-links",footer);
    if(links&&!$(".footer-column",links)){
      const existing=$$("a",links), explore=document.createElement("div"), company=document.createElement("div");
      explore.className=company.className="footer-column";
      [["Explore",["Platform","Solutions","Resources","Centres","Pricing & Plans","LINK Release Centre","Documentation","Blog","News","Security","Integrations","Desktop","Search"]],["Company & Help",["Company","Help Centre","Privacy Policy","Terms of Service","Cookies","Refunds","Acceptable Use"]]].forEach(([heading,names],i)=>{
        const col=i===0?explore:company,h=document.createElement("h3");h.textContent=heading;col.append(h);
        names.forEach(name=>{const a=existing.find(x=>x.textContent.trim()===name);if(a)col.append(a);});
      });
      links.replaceChildren(explore,company);
      if(!$(".footer-connect",footer)){
        const connect=document.createElement("div");connect.className="footer-connect";
        const heading=document.createElement("b");heading.textContent="Connect";
        const icons=document.createElement("div");icons.className="footer-social-icons";icons.setAttribute("role","group");icons.setAttribute("aria-label","Social icon positions; official profile links have not been configured");
        [].forEach(v=>{const s=document.createElement("span");s.textContent=v;s.setAttribute("aria-hidden","true");icons.append(s);});
        const note=document.createElement("small");note.textContent="Official social links will appear when supplied.";
        connect.append(heading,icons,note);footer.append(connect);
      }
    }
  }
  // Accessible search overlay: public pages, card topics and Centre catalogue.
  $$(".nav-search").forEach(trigger=>{
    const host=trigger.closest(".nav-actions");if(!host||$(".site-search-popover",host))return;
    const icon=document.createElement("span");icon.setAttribute("aria-hidden","true");icon.textContent="⌕";trigger.replaceChildren(icon);trigger.setAttribute("aria-label","Search AERIAL X");trigger.setAttribute("title","Search");trigger.setAttribute("aria-haspopup","dialog");trigger.setAttribute("aria-expanded","false");
    const pop=document.createElement("div");pop.className="site-search-popover";pop.hidden=true;pop.setAttribute("role","dialog");pop.setAttribute("aria-label","Search AERIAL X");
    const input=document.createElement("input");input.type="search";input.placeholder="Search cards, pages and Centres…";input.setAttribute("aria-label","Search cards, pages and Centres");input.autocomplete="off";
    const results=document.createElement("div");results.className="site-search-results";results.setAttribute("role","list");results.setAttribute("aria-live","polite");pop.append(input,results);host.append(pop);
    const pageItems=[["Homepage","index.html","Main AERIAL X overview"],["Platform","platform.html","Platform capabilities and controls"],["Solutions","solutions.html","Connected Desktop and Android workflows"],["Centres","centres.html","Specialist AERIAL X Centres"],["Products","pricing.html","Plans and product information"],["Resources","docs.html","Documentation and guides"],["About","about.html","Company and ecosystem overview"],["Help Centre","help.html","Account, pairing and support guidance"],["AERIAL X LINK","release.html","Android companion and protected release information"],["Security","security.html","Identity and protected access"]];
    const topicItems=[
      ["Powered by AI","Specialist AI capabilities are organised around distinct tasks.","AI and Intelligence"],
      ["5 Core Controls","The platform control model covers identity, devices, workflows, security and feedback.","Platform"],
      ["Smarter Digital Future","The AERIAL X product vision for connected and useful digital experiences.","Platform"],
      ["Android Compatibility","Published Android compatibility guidance for AERIAL X LINK.","Compatibility"],
      ["Desktop Compatibility","Desktop product compatibility and requirements status.","Compatibility"],
      ["Business Solutions","Connected workflows intended to support business operations.","Solutions"],
      ["Autonomous Technology","A planned approach to governed automation and specialist AI workflows.","Platform"],
      ["24/7 Support","Support information and service availability boundaries.","Resources"],
      ["AERIAL X LINK","The Android companion product and its account-gated capabilities.","Products"],
      ["Innovation Centre","The Centre for research, idea exploration and innovation workflows.","Centres"],
      ["Coding Centre","The specialist software engineering and coding Centre.","Centres"],
      ["AR/VR Centre","The planned augmented and virtual reality Centre.","Centres"],
      ["Finance Centre","The specialist finance and financial-information Centre.","Centres"],
      ["Business Operations","The Centre for organising business workflows and operations.","Centres"],
      ["Secure & Reliable","Security principles and availability boundaries for AERIAL X.","Security"],
      ["AI and Intelligence","Specialist AI capabilities and their role in the ecosystem.","Platform"],
      ["Connected Controls","Account-aware controls across supported AERIAL X experiences.","Platform"],
      ["Security and Identity","Canonical identity and protected service boundaries.","Security"],
      ["Desktop and Android","The connected Desktop and Android product experiences.","Solutions"],
      ["Collaboration","Account-aware collaboration and connected workflows.","Solutions"],
      ["File Exchange","Protected file exchange and recipient-approved transfers.","Solutions"],
      ["Identity and Security","Account identity, verification and protected access.","Security"],
      ["Plans and Access","Plan information and the Desktop activation journey.","Products"],
      ["Support & Help","Documentation, account guidance and support status.","Resources"],
      ["Real-Time Collaboration","Collaboration workflows and their current availability.","Solutions"],
      ["Global Access","Account access across supported AERIAL X experiences.","Platform"],
      ["Lightning Fast","Performance goals and the limits of published performance claims.","Platform"],
      ["Built for Everyone","The accessibility and usability goals of the AERIAL X website.","Platform"],
      ["Advanced Security","Defensive security controls and account boundaries.","Security"],
      ["Smart Integration","Integration availability and verified connection status.","Platform"],
      ["Real-Time Weather","Weather integration status; live weather is not connected.","Resources"],
      ["Release Centre","Release information and protected-download access status.","Products"],
      ["Download AERIAL X LINK","The sign-in and entitlement journey for AERIAL X LINK downloads.","Products"],
      ["Connect","How AERIAL X connects supported products and services.","Platform"],
      ["Control","How account-aware controls fit into the AERIAL X ecosystem.","Platform"],
      ["Create","How AERIAL X supports planned creative and specialist workflows.","Platform"],
      ["Students","Ways the ecosystem is intended to support student workflows.","Solutions"],
      ["Teachers","Ways the ecosystem is intended to support teaching workflows.","Solutions"],
      ["Creators","Ways the ecosystem is intended to support creative work.","Solutions"],
      ["Businesses","Ways the ecosystem is intended to support business teams.","Solutions"],
      ["Families","Ways the ecosystem is intended to support shared digital tasks.","Solutions"],
      ["One Account","The canonical account as the entry point to AERIAL X.","Security"],
      ["Phone + Desktop Together","The connected Android and Windows Desktop experience.","Products"],
      ["Works Locally Offline","Local-network and offline capability status.","Products"],
      ["AI in Every Centre","The specialist Centre model and its planned capabilities.","Centres"],
      ["Core coordinates","The role of core intelligence in coordinating specialist work.","Centres"],
      ["Centres specialise","How specialist Centres focus on distinct areas.","Centres"],
      ["Workspaces organise","How workspaces are intended to organise project context.","Platform"],
      ["LINK connects","How the LINK companion connects supported devices.","Products"]
    ];
    const slug=value=>String(value||"topic").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,70)||"topic";
    const detailHref=(title,desc,section)=>{const script=$('script[src*="assets/site.js"]');const base=script?new URL("../detail.html",new URL(script.getAttribute("src"),document.baseURI)):new URL("detail.html",document.baseURI);base.searchParams.set("topic",slug(title));base.searchParams.set("title",title);base.searchParams.set("desc",desc||"Explore this AERIAL X topic and its published availability.");base.searchParams.set("section",section||"AERIAL X");base.searchParams.set("from",location.pathname+location.search+location.hash);base.searchParams.set("scroll",String(window.scrollY));return base.href;};
    let centreItems=[];
    const siteScript=$('script[src*="assets/site.js"]');
    if(siteScript){const centreUrl=new URL("../data/centres.json",new URL(siteScript.getAttribute("src"),document.baseURI));fetch(centreUrl.href,{credentials:"same-origin",cache:"no-cache"}).then(r=>r.ok?r.json():null).then(data=>{centreItems=(data?.centres||[]).filter(x=>x&&x.public&&x.name).map(x=>({title:x.name,desc:x.promise||x.outcome||"Explore this specialist AERIAL X Centre.",section:"Centres"}));draw();}).catch(()=>{});}

    const draw=()=>{
      const q=input.value.trim().toLowerCase();const dynamic=[];
      document.querySelectorAll(".eco-card,.content-card,.promo,.compat-card,.trust-card,.feature-card,.what-card,.audience-card,.why-card").forEach(card=>{
        const title=card.querySelector("h2,h3,h4,b")?.textContent?.trim();if(!title)return;
        const desc=card.querySelector("p")?.textContent?.trim()||"AERIAL X topic information and availability.";
        dynamic.push({title,desc,section:"Cards",href:detailHref(title,desc,"Cards")});
      });
      const items=[
        ...pageItems.map(x=>({title:x[0],desc:x[2],section:"Pages",href:detailHref(x[0],x[2],"Pages")})),
        ...topicItems.map(x=>({title:x[0],desc:x[1],section:x[2],href:detailHref(x[0],x[1],x[2])})),
        ...centreItems.map(x=>({...x,href:detailHref(x.title,x.desc,x.section)})),
        ...dynamic.map(x=>({...x}))
      ];
      const seen=new Set();const matches=items.filter(x=>{const k=x.title.toLowerCase();if(seen.has(k))return false;seen.add(k);return !q||(x.title+" "+x.desc+" "+x.section).toLowerCase().includes(q);}).slice(0,10);
      results.replaceChildren();
      if(!matches.length){const empty=document.createElement("p");empty.className="site-search-empty";empty.textContent="No results found. Try another card, page or Centre name.";results.append(empty);return;}
      matches.forEach(item=>{const a=document.createElement("a");a.className="site-search-result";a.href=item.href;a.setAttribute("role","listitem");const b=document.createElement("b"),small=document.createElement("small");b.textContent=item.title;small.textContent=item.section+" · "+item.desc;a.append(b,small);results.append(a);});
    };
    input.addEventListener("input",draw);draw();
    trigger.addEventListener("click",e=>{e.preventDefault();pop.hidden=!pop.hidden;trigger.setAttribute("aria-expanded",String(!pop.hidden));if(!pop.hidden){draw();input.focus();}});
    document.addEventListener("pointerdown",e=>{if(!host.contains(e.target)){pop.hidden=true;trigger.setAttribute("aria-expanded","false");}},{passive:true});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!pop.hidden){pop.hidden=true;trigger.setAttribute("aria-expanded","false");trigger.focus();}});
  });
  // Cookie banner actions: retain existing accept/reject handlers, add Settings and session dismiss.
  const cookie=$("#cookie-banner");
  if(cookie&&!$(".cookie-dismiss",cookie)){
    const actions=$("div",cookie);
    const dismiss=document.createElement("button");dismiss.type="button";dismiss.className="cookie-dismiss";dismiss.textContent="Close";dismiss.setAttribute("aria-label","Close cookie preferences");
    dismiss.addEventListener("click",()=>{cookie.hidden=true;});
    cookie.append(dismiss);
    const settings=$('a[href="cookies.html"]',cookie);
    if(settings)settings.addEventListener("click",e=>{
      e.preventDefault();openModal("Cookie settings","This site currently uses essential interface preferences only. Optional analytics or advertising storage is not enabled here.",[
        ["Essential only","reject"],["Accept","accept"],["Close","close"]
      ]);
    });
  }
  function openModal(title,message,actions){
    let layer=$("#site-modal-backdrop");
    if(!layer){layer=document.createElement("div");layer.id="site-modal-backdrop";layer.className="site-modal-backdrop";layer.hidden=true;
      const panel=document.createElement("section");panel.className="site-modal-panel";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-labelledby","site-modal-title");
      const h=document.createElement("h2");h.id="site-modal-title";const p=document.createElement("p");p.id="site-modal-message";
      const buttons=document.createElement("div");buttons.className="site-modal-actions";panel.append(h,p,buttons);layer.append(panel);document.body.append(layer);
    }
    const h=$("#site-modal-title",layer),p=$("#site-modal-message",layer),buttons=$(".site-modal-actions",layer);
    h.textContent=title;p.textContent=message;buttons.replaceChildren();
    actions.forEach(([label,value])=>{const b=document.createElement("button");b.type="button";b.className="button button-red";b.textContent=label;b.addEventListener("click",()=>{
      if(value==="accept"||value==="reject"){localStorage.setItem("aerialx-cookie-choice",value);if(cookie)cookie.hidden=true;}
      layer.hidden=true;
    });buttons.append(b);});
    layer.hidden=false;buttons.firstElementChild?.focus();
  }
  // Back-to-top positioning respects the cookie banner's actual height.
  let top=$("#site-back-top");
  if(!top){top=document.createElement("button");top.id="site-back-top";top.className="site-back-top";top.type="button";top.textContent="↑";top.setAttribute("aria-label","Back to top");document.body.append(top);}
  const updateTop=()=>{
    const visible=window.scrollY>420;top.classList.toggle("is-visible",visible);
    const banner=cookie&&!cookie.hidden?cookie.getBoundingClientRect().height+18:0;
    document.documentElement.style.setProperty("--cookie-overlap",banner+"px");
  };
  top.addEventListener("click",()=>window.scrollTo({top:0,behavior:reduce?"auto":"smooth"}));
  window.addEventListener("scroll",updateTop,{passive:true});window.addEventListener("resize",updateTop);updateTop();
  // Track active homepage sections without interfering with anchor navigation.
  const sections=$$("main section[id],.page-shell section[id]");
  const sectionLinks=$$('.nav a[href^="#"]');
  if("IntersectionObserver"in window&&sections.length&&sectionLinks.length){
    const io=new IntersectionObserver(entries=>{
      const best=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
      if(!best)return;
      sectionLinks.forEach(a=>{const active=a.getAttribute("href")==="#"+best.target.id;if(active)a.setAttribute("aria-current","location");else if(a.getAttribute("aria-current")==="location")a.removeAttribute("aria-current");});
    },{rootMargin:"-22% 0px -62% 0px",threshold:[0,.2,.5]});
    sections.forEach(s=>io.observe(s));
  }
  // Add loading/entry state without changing data or image pixels.
  if(!reduce){body.classList.add("ax-page-enter");window.setTimeout(()=>body.classList.add("ax-page-ready"),80);}
  // In-page auth menu state can only be shown by the canonical page after its API confirms a session.
  const identityNotice=$("#notice"),sessionState=$("#session-state");
  if(identityNotice&&sessionState){
    const updateNav=()=>{
      const signed=/authenticated canonical account/i.test(sessionState.textContent||"");
      body.classList.toggle("ax-session-active",signed);
      body.dataset.canonicalSession=signed?"active":"inactive";
    };
    new MutationObserver(updateNav).observe(sessionState,{childList:true,subtree:true,characterData:true});updateNav();
  }
})();

/* Public health-status copy stays user-friendly; diagnostics remain in private logs only. */
(() => {
  const node=document.getElementById("api-status");
  if(!node)return;
  const safe=()=>{const raw=node.textContent||"";
    if(/not configured|configuration is invalid|API health check failed|API is unreachable|protected api/i.test(raw)){
      node.replaceChildren(document.createTextNode("Secure account access is not connected on this website yet. Your account information remains protected."));
      node.dataset.state="pending";
    }
  };
  safe();new MutationObserver(safe).observe(node,{childList:true,subtree:true,characterData:true});
})();

/* Complete footer brand and legal year on shared public pages. */
(() => {
  document.querySelectorAll(".footer").forEach(footer=>{
    if(!footer.querySelector(".brand")){
      const brand=document.createElement("a");brand.className="brand footer-brand";brand.href="index.html";brand.setAttribute("aria-label","AERIAL X WEB home");
      const mark=document.createElement("img");mark.className="brand-symbol-svg";mark.src="assets/aerialx-mark.svg";mark.alt="";
      const word=document.createElement("span");word.className="brand-word";word.textContent="AERIAL X";const sub=document.createElement("small");sub.textContent="WEB";word.append(sub);
      brand.append(mark,word);footer.prepend(brand);
    }
    if(!footer.querySelector(".footer-copyright")){
      const copy=document.createElement("small");copy.className="footer-copyright";copy.textContent="© "+new Date().getFullYear()+" AERIAL X WEB. All rights reserved.";footer.append(copy);
    }
  });
})();


/* Normalize pre-existing footers in place, avoiding duplicate logo or legal/copyright rows. */
(() => {
  document.querySelectorAll(".footer").forEach(footer=>{
    if(!footer.querySelector(".brand")){
      const brand=document.createElement("a");brand.className="brand footer-brand";brand.href="index.html";
      const mark=document.createElement("img");mark.className="brand-symbol-svg";mark.src="assets/aerialx-mark.svg";mark.alt="";
      const word=document.createElement("span");word.className="brand-word";word.textContent="AERIAL X";
      const small=document.createElement("small");small.textContent="WEB";word.append(small);brand.append(mark,word);footer.prepend(brand);
    }
    const copies=Array.from(footer.children).filter(el=>el.tagName==="SMALL");
    const copyright=copies.shift()||document.createElement("small");
    copyright.className="footer-copyright";
    copyright.textContent="© "+new Date().getFullYear()+" AERIAL X WEB. All rights reserved.";
    if(!copyright.parentElement)footer.append(copyright);
    copies.forEach(el=>el.remove());
  });
})();

/* Add non-blocking skeleton shimmer to CSS-background image layers until decode completes. */
(() => {
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  const pending=new WeakMap();
  const load=layer=>{
    if(!layer.classList.contains("is-active")||layer.dataset.axPreload==="1")return;
    const src=layer.dataset.asset;if(!src)return;
    layer.dataset.axPreload="1";layer.classList.add("ax-image-loading");
    const img=new Image();pending.set(layer,img);
    img.onload=()=>{layer.classList.remove("ax-image-loading");pending.delete(layer);};
    img.onerror=()=>{layer.classList.remove("ax-image-loading");layer.classList.add("ax-image-failed");pending.delete(layer);};
    img.src=src;
  };
  const activate=()=>document.querySelectorAll(".rotation-layer.is-active").forEach(load);
  activate();
  if("MutationObserver"in window){
    const observer=new MutationObserver(records=>records.forEach(record=>{if(record.type==="attributes"&&record.attributeName==="class"&&record.target.classList.contains("is-active"))load(record.target)}));
    document.querySelectorAll(".rotation-layer").forEach(layer=>observer.observe(layer,{attributes:true,attributeFilter:["class"]}));
    document.addEventListener("visibilitychange",()=>{if(!document.hidden)activate();});
  }
})();

/* Complete the footer columns with existing public routes; retain every original footer link. */
(() => {
  const footer=document.querySelector(".footer"),links=footer?.querySelector(".footer-links");
  if(!links)return;
  const columns=Array.from(links.querySelectorAll(".footer-column"));
  if(columns.length<2)return;
  const definitions=[
    [0,[
      ["Centres","centres.html"],["Pricing & Plans","pricing.html"],["LINK Release Centre","release.html"],
      ["Documentation","docs.html"],["Blog","blog.html"],["News","news.html"],["Security","security.html"],
      ["Integrations","integrations.html"],["Desktop","desktop.html"],["Search","search.html"]
    ]],
    [1,[["Cookies","cookies.html"],["Refunds","refunds.html"],["Acceptable Use","acceptable-use.html"]]]
  ];
  definitions.forEach(([index,items])=>items.forEach(([label,href])=>{
    if(links.querySelector('a[href="'+href+'"]'))return;
    const a=document.createElement("a");a.href=href;a.textContent=label;columns[index].append(a);
  }));
  // Existing destinations are all preserved; the new column entries are additional paths only.
})();

/* AERIAL X FINAL TOUCHES — scroll reveal, mouse glow/tilt and precise ripple. */
(() => {
  if (window.__aerialXFinalTouchesBound) return;
  window.__aerialXFinalTouchesBound = true;
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cards = ".eco-card,.content-card,.compat-card,.ax-static-image-card,.static-image-card,.promo,.trust-card,.feature-card,.what-card,.audience-card,.why-card,.content-step,.pair-step,.cap";
  const rippleTargets = cards + ",button,.button,.button-red,.btn-primary,.primary-cta";
  if (!reduced && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("ax-reveal-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    document.querySelectorAll(cards).forEach((card, index) => {
      card.classList.add("ax-reveal");
      card.style.transitionDelay = Math.min(index % 6, 5) * 45 + "ms";
      observer.observe(card);
    });
  }
  const finePointer = window.matchMedia && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (!reduced && finePointer) {
    document.addEventListener("pointermove", (event) => {
      const card = event.target && event.target.closest ? event.target.closest(cards) : null;
      if (!card) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
      const y = Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height));
      card.style.setProperty("--ax-pointer-x", (x * 100).toFixed(1) + "%");
      card.style.setProperty("--ax-pointer-y", (y * 100).toFixed(1) + "%");
      card.style.setProperty("--ax-tilt-x", ((0.5 - y) * 8).toFixed(2) + "deg");
      card.style.setProperty("--ax-tilt-y", ((x - 0.5) * 8).toFixed(2) + "deg");
      card.classList.add("ax-pointer-active", "ax-tilt-active");
      if (!card.querySelector(".ax-card-glow")) {
        const glow = document.createElement("span");
        glow.className = "ax-card-glow";
        glow.setAttribute("aria-hidden", "true");
        card.appendChild(glow);
      }
    }, { passive: true });
    document.addEventListener("pointerout", (event) => {
      const card = event.target && event.target.closest ? event.target.closest(cards) : null;
      const next = event.relatedTarget && event.relatedTarget.closest ? event.relatedTarget.closest(cards) : null;
      if (card && card !== next) {
        card.classList.remove("ax-pointer-active", "ax-tilt-active");
        card.style.setProperty("--ax-tilt-x", "0deg");
        card.style.setProperty("--ax-tilt-y", "0deg");
      }
    }, { passive: true });
  }
  if (!reduced) {
    document.addEventListener("pointerdown", (event) => {
      const target = event.target && event.target.closest ? event.target.closest(rippleTargets) : null;
      if (!target || target.matches("input,select,textarea,[disabled]")) return;
      const rect = target.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const ripple = document.createElement("span");
      ripple.className = "ax-ripple";
      ripple.setAttribute("aria-hidden", "true");
      ripple.style.left = (event.clientX - rect.left) + "px";
      ripple.style.top = (event.clientY - rect.top) + "px";
      target.classList.add("ax-ripple-host");
      target.appendChild(ripple);
      window.setTimeout(() => ripple.remove(), 980);
    }, { passive: true });
  }
})();

/* Subtle pointer-following glow for hero and compatibility cards; no layout or network work. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
  document.querySelectorAll(".welcome-card,.compat-card").forEach(card => {
    card.addEventListener("pointermove", event => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--ax-pointer-x", (event.clientX - rect.left) + "px");
      card.style.setProperty("--ax-pointer-y", (event.clientY - rect.top) + "px");
    }, { passive: true });
    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--ax-pointer-x", "50%");
      card.style.setProperty("--ax-pointer-y", "50%");
    }, { passive: true });
  });
})();



/* Shared navigation refinements: remove unconfigured footer social placeholders and floating CTAs. */
(()=>{document.querySelectorAll(".mobile-release-bar,.signin-link").forEach(n=>n.remove());document.querySelectorAll(".footer-connect").forEach(n=>{if(!n.querySelector('a[href^="https://"]'))n.remove();});const footer=document.querySelector(".footer");const top=document.querySelector(".site-back-top");if(footer&&top&&"IntersectionObserver"in window){const io=new IntersectionObserver(entries=>top.classList.toggle("is-footer-near",entries.some(e=>e.isIntersecting)),{threshold:.02});io.observe(footer);}window.addEventListener("pageshow",()=>{if(document.body.dataset.page==="detail")return;let pending=null;try{pending=sessionStorage.getItem("ax-return-scroll");}catch{}if(pending!==null){requestAnimationFrame(()=>{window.scrollTo(0,Number(pending)||0);try{sessionStorage.removeItem("ax-return-scroll");}catch{}});}});})();
/* Load the card-detail router on every public page without changing the page's original scripts. */
(()=>{const current=document.currentScript;const src=current?.src||new URL("assets/site.js",document.baseURI).href;const layer=document.createElement("script");layer.src=new URL("detail-pages.js",new URL(".",src)).href;layer.defer=true;document.head.append(layer);})();


/* Final requested refinements: visible touch feedback, dismissible cookie notice,
   and hide every back-to-top control while the footer is in view. */
(()=> {
 const init=()=>{
  const cookie=document.getElementById("cookie-banner");
  if(cookie&&!cookie.querySelector('[data-ax-cookie-close]')){
   const close=document.createElement("button");close.type="button";close.className="cookie-dismiss";close.dataset.axCookieClose="1";close.setAttribute("aria-label","Close cookie banner");close.title="Close";close.textContent="Close";
   const actions=cookie.querySelector("div")||cookie;actions.append(close);
   close.addEventListener("click",()=>{cookie.hidden=true;try{localStorage.setItem("aerialx-cookie-choice","dismissed");}catch{}});
  }
  document.querySelectorAll(".footer-connect,.footer-social,.social-links").forEach(section=>{
   const real=[...section.querySelectorAll("a[href]")].some(a=>/^https?:\/\//i.test(a.href));
   if(!real)section.remove();
  });
  document.querySelectorAll("footer *").forEach(node=>{
   if(node.children.length===0&&/official social links will appear when supplied/i.test(node.textContent||""))node.remove();
  });
  const footer=document.querySelector("footer");
  const top=document.querySelectorAll(".site-back-top,.back-to-top,#back-to-top");
  if(footer&&top.length&&"IntersectionObserver"in window){
   const observer=new IntersectionObserver(entries=>{const near=entries.some(e=>e.isIntersecting);top.forEach(el=>{el.classList.toggle("is-footer-near",near);el.setAttribute("aria-hidden",String(near));});},{threshold:.02});
   observer.observe(footer);
  }
  document.querySelectorAll(".detail-feature-card,.detail-related-card,.detail-step,.detail-status-card").forEach(card=>card.classList.add("ax-touch-card"));
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
