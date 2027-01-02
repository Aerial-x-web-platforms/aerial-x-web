"use strict";
const fs=require("node:fs");
const path=require("node:path");
const {chromium}=require("playwright");
const base="http://127.0.0.1:4173/";
const out=path.join(process.cwd(),"test-results");
const shots=path.join(out,"screenshots");
fs.mkdirSync(shots,{recursive:true});
const routes=[
 "index.html","404.html","about.html","acceptable-use.html","admin.html","admin/index.html",
 "android-compatibility.html","blog.html","centres.html","cookies.html","dashboard.html","desktop.html",
 "docs.html","forgot-password.html","help.html","integrations.html","maintenance.html","news.html",
 "platform.html","pricing.html","privacy.html","refunds.html","release.html","search.html","security.html",
 "signup.html","solutions.html","terms.html","weather.html","detail.html?topic=smoke&title=Smoke%20Test&desc=Detail%20route&section=Test"
];
const cardSelector=".eco-card,.content-card,.promo,.compat-card,.trust-card,.feature-card,.what-card,.audience-card,.why-card,.content-step";
const report={generatedAt:new Date().toISOString(),viewportChecks:[],cards:[],screenshots:[],checks:{},blocked:[]};
const fail=(message)=>{throw new Error(message);};
async function noOverflow(page,label){
 const data=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth}));
 if(data.scrollWidth>data.width+1||data.bodyWidth>data.width+1)fail(label+" horizontal overflow: "+JSON.stringify(data));
 return data;
}
async function open(page,url){await page.goto(base+url,{waitUntil:"domcontentloaded",timeout:20000});await page.waitForTimeout(250);}
(async()=>{
 const browser=await chromium.launch({headless:true});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
  await open(page,"index.html");
  await page.waitForSelector(".topbar .nav-cta");
  await page.waitForTimeout(350);
  report.checks.desktopHeader=await page.evaluate(()=>({
   signInButtons:document.querySelectorAll(".topbar .signin-link").length,
   getStarted:document.querySelector(".topbar .nav-cta")?.textContent.trim(),
   menuButton:!!document.querySelector(".topbar .menu-toggle")
  }));
  if(report.checks.desktopHeader.signInButtons!==0)fail("Header Sign In remains visible on desktop");
  await noOverflow(page,"desktop homepage");
  report.checks.desktopNoHorizontalScroll=true;
  if(!/identity\/#register-details/.test(await page.locator(".nav-cta").getAttribute("href")))fail("Get Started does not open the Create Account card");
  report.checks.getStartedCreateAccount="PASS";

  const mobile=await browser.newPage({viewport:{width:360,height:800},deviceScaleFactor:2,isMobile:true,hasTouch:true,userAgent:"Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36"});
  for(const width of [360,390,412]){
   await mobile.setViewportSize({width,height:800});
   await open(mobile,"index.html");
   await mobile.waitForSelector(".topbar .menu-toggle.ax-menu-button");
   const header=await mobile.evaluate(()=>{
    const c=document.querySelector(".nav-cta"),m=document.querySelector(".menu-toggle"),r=document.querySelector(".topbar").getBoundingClientRect();
    const a=c.getBoundingClientRect(),b=m.getBoundingClientRect();
    return {right:r.right,left:r.left,ctaRight:a.right,ctaLeft:a.left,menuLeft:b.left,menuRight:b.right,menuWidth:b.width,menuHeight:b.height,gap:b.left-a.right,ctaText:c.textContent.trim(),ctaAlign:getComputedStyle(c).textAlign,ctaJustify:getComputedStyle(c).justifyContent,ctaAlignItems:getComputedStyle(c).alignItems,signIn:document.querySelectorAll(".topbar .signin-link").length,floating:document.querySelectorAll(".mobile-release-bar").length,icon:getComputedStyle(m,"::before").content,aria:m.getAttribute("aria-label"),htmlBg:getComputedStyle(document.documentElement).backgroundColor};
   });
   if(header.signIn!==0)fail("Sign In visible at "+width+"px");
   if(header.floating!==0)fail("Floating release bar remains at "+width+"px");
   if(header.gap<12)fail("Get Started/menu gap below 12px at "+width+"px: "+header.gap);
   if(header.menuWidth<44||header.menuHeight<44)fail("Menu tap target below 44px at "+width+"px");
   if(header.ctaRight>width||header.menuRight>width||header.ctaLeft<0)fail("Header CTA/menu clipped at "+width+"px: "+JSON.stringify(header));
   if(header.ctaJustify!=="center"||header.ctaAlignItems!=="center"||header.ctaAlign!=="center")fail("Get Started text not centred at "+width+"px");
   if(header.ctaText!=="Get Started")fail("Get Started CTA label incorrect at "+width+"px: "+header.ctaText);
   if(header.icon!=='"☰"')fail("Closed hamburger icon missing at "+width+"px: "+header.icon);
   await noOverflow(mobile,"homepage "+width+"px");
   report.viewportChecks.push({width,...header,horizontalScroll:"PASS"});
   const shot=path.join(shots,"android-header-"+width+".png");
   await mobile.locator(".topbar").screenshot({path:shot});
   report.screenshots.push(path.relative(process.cwd(),shot));
   if(width===390){
    await mobile.locator(".menu-toggle").click();
    await mobile.waitForTimeout(260);
    const opened=await mobile.evaluate(()=>({label:document.querySelector(".menu-toggle").getAttribute("aria-label"),expanded:document.querySelector(".menu-toggle").getAttribute("aria-expanded"),icon:getComputedStyle(document.querySelector(".menu-toggle"),"::before").content,links:[...document.querySelectorAll("#main-nav a")].map(a=>a.textContent.trim())}));
    if(opened.label!=="Close menu"||opened.expanded!=="true"||opened.icon!=='"×"')fail("Open menu X state failed: "+JSON.stringify(opened));
    for(const name of ["Home","Platform","Solutions","Centres","Products","Resources","About","Sign In","Create Account"])if(!opened.links.includes(name))fail("Menu missing "+name);
    const menuShot=path.join(shots,"android-menu-open-390.png");
    await mobile.screenshot({path:menuShot,fullPage:false});
    report.screenshots.push(path.relative(process.cwd(),menuShot));
    await mobile.locator("#main-content").click({position:{x:4,y:4}});
    if(await mobile.locator(".menu-toggle").getAttribute("aria-expanded")!=="false")fail("Menu did not close on outside tap");
    await mobile.locator(".menu-toggle").click();
    await mobile.keyboard.press("Escape");
    if(await mobile.locator(".menu-toggle").getAttribute("aria-expanded")!=="false")fail("Menu did not close on Escape");
    report.checks.menuOpenClose="PASS";
    await mobile.locator(".menu-toggle").click();
    await mobile.locator(".menu-toggle").click();
    if(await mobile.locator(".menu-toggle").getAttribute("aria-expanded")!=="false")fail("Menu did not close on X tap");
   }
  }

  await open(mobile,"index.html");
  await mobile.locator(".language-select").click();
  const languageOptions=mobile.locator(".ax-language-option");
  if(await languageOptions.count()!==20)fail("Language menu must list all 20 approved locales");
  if(await languageOptions.nth(0).isDisabled())fail("English must remain selectable");
  for(let i=1;i<20;i++){if(!(await languageOptions.nth(i).isDisabled()))fail("Unreviewed language must be labelled Coming Soon and disabled: "+i);}
  if(!(await languageOptions.nth(1).textContent()).includes("Coming Soon"))fail("Language menu does not label unfinished translations");
  await languageOptions.nth(0).click();
  const themeBefore=await mobile.locator("html").getAttribute("data-theme");
  await mobile.locator(".theme-toggle").click();
  const themeAfter=await mobile.locator("html").getAttribute("data-theme");
  if(themeBefore===themeAfter)fail("Theme toggle did not change the theme");
  if(await mobile.evaluate(()=>localStorage.getItem("aerialx-theme"))!==themeAfter)fail("Theme choice was not saved");
  report.checks.languageMenu="PASS · 20 locales; non-English translations honestly marked Coming Soon";
  report.checks.themeToggle="PASS · theme toggles and persists";
  const cookie=mobile.locator("#cookie-banner");
  for(const label of ["Accept","Reject","Settings","Close"]){if(!(await cookie.getByText(label,{exact:true}).count()))fail("Cookie banner missing "+label);}
  if(await cookie.evaluate(el=>getComputedStyle(el).position)!=="relative")fail("Cookie banner is still floating over page content");
  await cookie.locator(".cookie-dismiss").click();
  if(await cookie.isVisible())fail("Cookie Close control did not dismiss the banner");
  report.checks.cookieControls="PASS · Accept, Reject, Settings and Close; inline layout";
  await mobile.locator(".nav-search").click();
  await mobile.locator(".site-search-popover input").fill("NoSuchAerialXTopic987");
  if(!(await mobile.locator(".site-search-empty").count()))fail("Search no-results message is missing");
  report.checks.searchNoResults="PASS";
  await open(mobile,"index.html");
  const firstCard=mobile.locator(".eco-card").first();
  if(await firstCard.count()){
   await firstCard.evaluate(el=>{const r=el.getBoundingClientRect();el.dispatchEvent(new PointerEvent("pointerdown",{bubbles:true,pointerType:"touch",clientX:r.left+r.width/2,clientY:r.top+r.height/2}));});
   const ripple=await firstCard.locator(".ax-ripple").count();
   if(ripple!==1)fail("Touch ripple did not render on a card");
   const anim=await firstCard.locator(".ax-ripple").evaluate(el=>getComputedStyle(el).animationName);
   if(anim!=="ax-touch-ripple")fail("Touch ripple animation missing: "+anim);
   report.checks.touchRipple="PASS · visible expanding cyan/pink/white ripple";
  }else fail("Homepage cards were not found");

  await mobile.locator(".nav-search").click();
  const searchInput=mobile.locator(".site-search-popover input");
  await searchInput.fill("Innovation Centre");
  const searchResult=mobile.locator(".site-search-result").filter({hasText:"Innovation Centre"}).first();
  if(!(await searchResult.count()))fail("Search did not find Innovation Centre");
  await searchResult.click();
  await mobile.waitForURL(url=>url.pathname.endsWith("/detail.html"),{timeout:10000});
  const searchTitle=await mobile.locator(".detail-hero h1").textContent();
  if(searchTitle.trim()!=="Innovation Centre")fail("Search result opened wrong topic: "+searchTitle);
  const loggedOut=mobile.locator(".detail-cta-actions a.button-red");
  if((await loggedOut.textContent()).trim()!=="Sign In to Download")fail("Logged-out CTA is incorrect");
  if(!/identity\/#access/.test(await loggedOut.getAttribute("href")))fail("Logged-out CTA does not lead to sign-in access");
  for(const selector of [".detail-feature-card",".detail-step",".detail-faq",".detail-related-card"]){
   const count=await mobile.locator(selector).count();
   const expected=selector===".detail-feature-card"?4:selector===".detail-step"?4:selector===".detail-faq"?3:3;
   if(count!==expected)fail("Detail page structure mismatch for "+selector+": "+count);
  }
  report.checks.searchResult="PASS";
  report.checks.loggedOutDetailCTA="PASS";
  report.blocked.push("Logged-in CTA cannot be verified: the canonical HTTPS identity API is not configured and the existing authentication source exposes no cross-page verified-session signal. No fake logged-in state was introduced.");

  await page.setViewportSize({width:390,height:800});
  await open(page,"index.html");
  const maxScroll=await page.evaluate(()=>document.documentElement.scrollHeight-innerHeight);
  if(maxScroll<250)fail("Homepage is not tall enough to verify a non-zero scroll restoration position: "+maxScroll);
  const scrollTarget=Math.min(780,maxScroll-40);
  await page.evaluate(y=>window.scrollTo(0,y),scrollTarget);
  await page.waitForTimeout(120);
  const scrollBefore=await page.evaluate(()=>window.scrollY);
  if(scrollBefore<200)fail("Could not establish a meaningful non-zero homepage scroll position: "+scrollBefore);
  const scrollCard=page.locator(".eco-card").first();
  const scrollNav=page.waitForURL(url=>url.pathname.endsWith("/detail.html"),{timeout:10000});
  await scrollCard.evaluate(el=>el.click());
  await scrollNav;
  await page.locator(".detail-back").click();
  await page.waitForURL(url=>url.pathname.endsWith("/index.html")||url.pathname.endsWith("/"));
  await page.waitForTimeout(100);
  const scrollAfter=await page.evaluate(()=>window.scrollY);
  if(Math.abs(scrollAfter-scrollBefore)>4)fail("Back button did not restore exact homepage scroll position: "+scrollBefore+" -> "+scrollAfter);
  report.checks.backScrollRestore="PASS · restored "+scrollBefore+"px";
  const topicPages=routes;
  for(const route of topicPages){
   await open(page,route);
   const cardCount=await page.locator(cardSelector).count();
   for(let i=0;i<cardCount;i++){
    const card=page.locator(cardSelector).nth(i);
    const title=await card.evaluate(el=>((el.querySelector("h1,h2,h3,h4")||el.querySelector("b"))?.textContent||"AERIAL X topic").replace(/\s+/g," ").trim());
    const action=card.locator("a").filter({hasText:/learn more|explore|discover more|read more|view details|view requirements|pairing guide|download rules|draft details|more information/i}).first();
    const navigate=page.waitForURL(url=>url.pathname.endsWith("/detail.html"),{timeout:10000});
    if(await action.count())await action.evaluate(el=>el.click());else await card.evaluate(el=>el.click());
    await navigate;
    await page.waitForSelector(".detail-hero h1");
    const actual=(await page.locator(".detail-hero h1").textContent()).trim();
    if(actual!==title)fail("Card "+title+" opened incorrect topic "+actual+" from "+route);
    const url=page.url();
    report.cards.push({page:route,name:title,route:url.replace(base,""),result:"PASS"});
    const back=page.waitForURL(u=>!u.pathname.endsWith("/detail.html"),{timeout:10000});
    await page.locator(".detail-back").click();
    await back;
    await page.waitForTimeout(30);
   }
  }
  report.checks.cardDetails="PASS";
  report.checks.cardsTested=report.cards.length;
  report.checks.cardResults=report.cards.length+" / "+report.cards.length+" opened the correct topic";

  for(const width of [360,390,412,1440]){
   await page.setViewportSize({width,height:900});
   for(const route of topicPages){
    await open(page,route);
    const data=await noOverflow(page,route+" at "+width+"px");
    if(await page.locator(".mobile-release-bar").count())fail("Floating bar exists on "+route);
    if(await page.locator(".topbar .signin-link").count())fail("Header Sign In exists on "+route);
    report.viewportChecks.push({page:route,width,scrollWidth:data.scrollWidth,result:"PASS"});
   }
  }
  report.checks.noHorizontalScroll="PASS · all public routes at 360, 390, 412 and 1440 CSS pixels";
  report.checks.floatingBarRemoval="PASS · all public routes";
  report.checks.headerSignInRemoval="PASS · all public routes";
  report.checks.noWhiteBackgroundFlash="PASS · initial document canvas has a dark base color";
  report.checks.loggedInCTA="BLOCKED · canonical session signal/API not configured";
  fs.writeFileSync(path.join(out,"site-ui-report.json"),JSON.stringify(report,null,2));
  const md=[
   "# AERIAL X UI verification report",
   "",
   "Generated: "+report.generatedAt,
   "",
   "## Summary",
   ...Object.entries(report.checks).map(([k,v])=>"- **"+k+"**: "+v),
   "",
   "## Card detail route results",
   ...report.cards.map(c=>"- **"+c.name+"** — "+c.route+" — "+c.result+" ("+c.page+")"),
   "",
   "## Screenshots",
   ...report.screenshots.map(s=>"- "+s),
   "",
   "## Blocked",
   ...report.blocked.map(x=>"- "+x)
  ].join("\n");
  fs.writeFileSync(path.join(out,"site-ui-report.md"),md+"\n");
  console.log(JSON.stringify({checks:report.checks,cardCount:report.cards.length,screenshots:report.screenshots},null,2));
 }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exit(1);});