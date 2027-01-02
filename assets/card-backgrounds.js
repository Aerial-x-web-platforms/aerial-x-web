(() => {
  "use strict";
  const script = document.currentScript;
  if (!script || window.__AX_CARD_BACKGROUNDS_MAIN__) return;
  window.__AX_CARD_BACKGROUNDS_MAIN__ = true;

  const selector = [
    ".topbar", ".section-heading", ".trust-strip > div", ".eco-card", ".promo",
    ".lower-links", "main article", "main .glass-panel", "main .billing-control",
    "main .docs-sidebar", ".hero:not(.welcome-card)", ".auth-pane",
    ".auth-switches button", ".session-panel", ".desktop-download-card",
    ".identity-session-nav", ".account-panel", ".service-preview", ".preview-card",
    "main .content-card", "main .content-panel", "main .content-step", "main .search-result",
    ".api-status", "main .table-scroll", ".site-search-popover",
    ".pricing-card", ".plan-card", ".faq-card", ".resource-card", ".news-card", ".blog-card",
    ".policy-card", ".download-card", ".feature-card", ".trust-card", ".support-card",
    ".guide-card", ".integration-card", ".solution-card", ".platform-card", ".centre-card",
    ".register-panel", ".recovery-panel", ".auth-card", ".card", ".glass-card"
  ].join(",");

  const reservedHeroFiles = new Set([
    "site-release-identity-01-digital-earth-red-x.webp",
    "site-release-identity-02-futuristic-city-night.webp",
    "site-release-identity-03-earth-horizon-red-x.webp"
  ]);

  const authImageSets = {
    login: [
      "accounts-admin-help-05-customer-profile-avatar.webp",
      "accounts-admin-help-13-account-profile-panel.webp",
      "accounts-admin-help-17-connected-people-network.webp"
    ],
    register: [
      "accounts-admin-help-01-holographic-circular-platform.webp",
      "accounts-admin-help-02-glowing-tiered-plan-cylinders.webp",
      "accounts-admin-help-03-premium-payment-card-symbol.webp"
    ],
    forgot: [
      "accounts-admin-help-07-secure-padlock.webp",
      "accounts-admin-help-08-six-otp-code-panels.webp",
      "accounts-admin-help-15-security-shield-network.webp"
    ],
    verify: [
      "accounts-admin-help-06-email-envelope-icon.webp",
      "accounts-admin-help-12-desktop-phone-pairing.webp",
      "pairing-security-space-04-x-microchip-on-circuit-board.webp"
    ]
  };

  const offsets = {
    "/": 0, "/identity/": 60, "/404.html": 90, "/about.html": 97,
    "/acceptable-use.html": 103, "/admin.html": 108, "/blog.html": 112,
    "/centres.html": 1300, "/cookies.html": 1600, "/dashboard.html": 1900,
    "/desktop.html": 2200, "/docs.html": 2500, "/forgot-password.html": 2800,
    "/help.html": 3100, "/integrations.html": 3400, "/maintenance.html": 3700,
    "/news.html": 4000, "/platform.html": 4300, "/pricing.html": 4600,
    "/privacy.html": 4900, "/refunds.html": 5200, "/release.html": 5500,
    "/search.html": 5800, "/security.html": 6100, "/signup.html": 6400,
    "/solutions.html": 6700, "/terms.html": 7000, "/weather.html": 7300
  };

  function pageKey() {
    let path = location.pathname || "/";
    path = path.replace(/^\/aerial-x-web(?=\/|$)/, "") || "/";
    if (path === "/index.html") path = "/";
    if (path === "/identity" || path === "/identity/index.html") path = "/identity/";
    return path;
  }

  function hash(value) {
    let h = 2166136261;
    for (let i = 0; i < value.length; i++) h = Math.imul(h ^ value.charCodeAt(i), 16777619);
    return h >>> 0;
  }

  function topicFor(value) {
    const t = String(value || "").toLowerCase();
    if (/security|verify|verification|lock|privacy|protect|permission|identity|password|account|mfa/.test(t)) return "security";
    if (/artificial intelligence|\bai\b|neural|model|intelligence|automation|centre/.test(t)) return "ai";
    if (/android|phone|mobile|desktop|laptop|device|pair|compatib|windows/.test(t)) return "device";
    if (/file|transfer|download|upload|storage|folder|exchange/.test(t)) return "files";
    if (/network|connect|global|world|internet|wireless|workspace|link/.test(t)) return "network";
    if (/price|plan|billing|business|finance|payment|trial|enterprise/.test(t)) return "finance";
    if (/support|help|contact|service|notification|alert/.test(t)) return "support";
    if (/documentation|guide|article|blog|news|search|policy|terms/.test(t)) return "documents";
    if (/cpu|processor|chip|hardware|ram|system/.test(t)) return "hardware";
    return "technology";
  }

  function svgData(text, seed) {
    const topic = topicFor(text);
    const palettes = {
      security:["#071426","#102c45","#ff596e","#57d9ff"],
      ai:["#08132d","#172b58","#b56cff","#5ce1ff"],
      device:["#061629","#123b55","#ff5b62","#60dfff"],
      files:["#07182a","#17354b","#ff9a5c","#63d9ff"],
      network:["#06152c","#103e58","#ff5868","#5ce4ff"],
      finance:["#10152a","#29385a","#ffbd65","#60dfff"],
      support:["#0a1730","#24344c","#ff6680","#72e5ff"],
      documents:["#0b172c","#25364c","#ff7b69","#67d9ff"],
      hardware:["#081424","#18384b","#ff5d64","#68e2ff"],
      technology:["#06152d","#142c4a","#f35b70","#55d9ff"]
    };
    const p = palettes[topic] || palettes.technology;
    const id = "m" + seed;
    const x = 760 + (seed * 37 % 330);
    const y = 180 + (seed * 19 % 390);
    const rot = seed * 17 % 38 - 19;
    const nodes = Array.from({length:9},(_,i)=>({x:760+((seed*(i+7)*29)%650),y:95+((seed*(i+11)*17)%690)}));
    const lines = nodes.slice(1).map((n,i)=>'<path d="M'+nodes[i].x+' '+nodes[i].y+' L'+n.x+' '+n.y+'" stroke="'+p[3]+'" stroke-width="2" opacity=".24" fill="none"/>').join("");
    const dots = nodes.map((n,i)=>'<circle cx="'+n.x+'" cy="'+n.y+'" r="'+(3+(i%3))+'" fill="'+(i%2?p[2]:p[3])+'" opacity=".55"/>').join("");
    let motif = "";
    if(topic==="security") motif='<path d="M0 -170 L132 -116 L116 42 Q92 136 0 190 Q-92 136 -116 42 L-132 -116 Z" fill="none" stroke="'+p[3]+'" stroke-width="13" opacity=".78"/><rect x="-58" y="-16" width="116" height="94" rx="18" fill="none" stroke="'+p[2]+'" stroke-width="11"/><path d="M-30 -16v-38a30 30 0 0 1 60 0v38" fill="none" stroke="'+p[3]+'" stroke-width="11"/><circle cy="25" r="10" fill="'+p[2]+'"/>';
    else if(topic==="ai") motif='<g fill="none" stroke="'+p[3]+'" stroke-width="9" opacity=".8"><path d="M-155 0 Q-175 -105 -80 -125 Q-38 -190 20 -126 Q126 -155 143 -60 Q194 18 116 82 Q95 160 8 137 Q-65 183 -116 108 Q-190 72 -155 0Z"/><path d="M0 -130V135M-130 -35H130M-98 82L98 -82"/></g><g fill="'+p[2]+'"><circle cx="-96" cy="-55" r="12"/><circle cx="95" cy="-55" r="12"/><circle cx="-74" cy="80" r="12"/><circle cx="82" cy="82" r="12"/><circle cy="0" r="17"/></g>';
    else if(topic==="device") motif='<rect x="-185" y="-110" width="270" height="180" rx="18" fill="none" stroke="'+p[3]+'" stroke-width="12"/><path d="M-210 92H112l-28 30h-265Z" fill="none" stroke="'+p[2]+'" stroke-width="10"/><rect x="90" y="-145" width="116" height="230" rx="22" fill="none" stroke="'+p[2]+'" stroke-width="12"/><path d="M128 -112h42M130 48h36" stroke="'+p[3]+'" stroke-width="8" stroke-linecap="round"/>';
    else if(topic==="files") motif='<path d="M-155 -120h118l44 46h148v218h-310Z" fill="none" stroke="'+p[3]+'" stroke-width="12" stroke-linejoin="round"/><path d="M-80 8H88M35 -42l53 50-53 50" fill="none" stroke="'+p[2]+'" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/><path d="M-95 -55v125" stroke="'+p[3]+'" stroke-width="9"/>';
    else if(topic==="network") motif='<circle r="150" fill="none" stroke="'+p[3]+'" stroke-width="10"/><ellipse rx="66" ry="150" fill="none" stroke="'+p[2]+'" stroke-width="8"/><ellipse rx="150" ry="58" fill="none" stroke="'+p[3]+'" stroke-width="8"/><path d="M-145 0H145M0 -145V145" stroke="'+p[2]+'" stroke-width="7"/><circle cx="0" cy="0" r="15" fill="'+p[3]+'"/>';
    else if(topic==="finance") motif='<path d="M-175 128V-8h58v136M-75 128V-68h58v196M25 128V-120h58v248M125 128V-170h58v298" fill="none" stroke="'+p[3]+'" stroke-width="12"/><path d="M-190 -95L-90 -35L-12 -68L72 -130L174 -190" fill="none" stroke="'+p[2]+'" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/><path d="M125 -190h50v50" fill="none" stroke="'+p[2]+'" stroke-width="12"/>';
    else if(topic==="support") motif='<path d="M-155 25v-38a155 155 0 0 1 310 0v38" fill="none" stroke="'+p[3]+'" stroke-width="15"/><rect x="-178" y="0" width="58" height="112" rx="24" fill="none" stroke="'+p[2]+'" stroke-width="12"/><rect x="120" y="0" width="58" height="112" rx="24" fill="none" stroke="'+p[2]+'" stroke-width="12"/><path d="M120 92Q110 160 28 160H-30" fill="none" stroke="'+p[3]+'" stroke-width="11" stroke-linecap="round"/><circle cx="-42" cy="160" r="14" fill="'+p[2]+'"/>';
    else if(topic==="documents") motif='<path d="M-130 -160h175l85 85v240h-260Z" fill="none" stroke="'+p[3]+'" stroke-width="12" stroke-linejoin="round"/><path d="M45 -160v90h85M-82 -15H80M-82 35H80M-82 85H45" stroke="'+p[2]+'" stroke-width="10" stroke-linecap="round"/>';
    else if(topic==="hardware") motif='<rect x="-135" y="-135" width="270" height="270" rx="28" fill="none" stroke="'+p[3]+'" stroke-width="12"/><rect x="-65" y="-65" width="130" height="130" rx="18" fill="none" stroke="'+p[2]+'" stroke-width="10"/>'+Array.from({length:8},(_,i)=>'<path d="M'+(-85+i*24)+' -185v50M'+(-85+i*24)+' 135v50M-185 '+(-85+i*24)+'h50M135 '+(-85+i*24)+'h50" stroke="'+p[3]+'" stroke-width="8"/>').join("");
    else motif='<circle r="150" fill="none" stroke="'+p[3]+'" stroke-width="10"/><circle r="98" fill="none" stroke="'+p[2]+'" stroke-width="8"/><circle r="42" fill="none" stroke="'+p[3]+'" stroke-width="8"/><path d="M-220 0H220M0 -220V220M-155 -155L155 155M155 -155L-155 155" stroke="'+p[2]+'" stroke-width="5" opacity=".7"/>';
    const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900"><defs><linearGradient id="bg'+id+'" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+p[0]+'"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient><radialGradient id="glow'+id+'"><stop stop-color="'+p[2]+'" stop-opacity=".42"/><stop offset="1" stop-color="'+p[2]+'" stop-opacity="0"/></radialGradient><pattern id="grid'+id+'" width="56" height="56" patternUnits="userSpaceOnUse"><path d="M56 0H0V56" fill="none" stroke="'+p[3]+'" stroke-opacity=".11" stroke-width="1"/></pattern></defs><rect width="1600" height="900" fill="url(#bg'+id+')"/><rect width="1600" height="900" fill="url(#grid'+id+')"/><ellipse cx="'+x+'" cy="'+y+'" rx="560" ry="470" fill="url(#glow'+id+')"/><path d="M0 '+(650+(seed%130))+' C360 '+(430+(seed%90))+',720 '+(820-(seed%110))+',1080 '+(530+(seed%120))+' S1450 '+(250+(seed%150))+',1600 '+(410+(seed%80))+'" fill="none" stroke="'+p[2]+'" stroke-opacity=".28" stroke-width="3"/><g opacity=".8">'+lines+dots+'</g><g transform="translate('+x+' '+y+') rotate('+rot+') scale('+(1+(seed%5)*.035)+')" opacity=".72">'+motif+'</g><path d="M0 0H1600V900H0Z" fill="none" stroke="'+p[3]+'" stroke-opacity=".12" stroke-width="3"/></svg>';
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const delegatedRippleTargets = ".eco-card,.ax-static-image-card,.static-image-card,.promo,.trust-card,.feature-card,.pair-step,.cap,button,.button,.button-red,.btn-primary,.primary-cta";
  function ripple(card) {
    if (card.dataset.axRippleBound === "1") return;
    if (window.__aerialXFinalTouchesBound && (card.matches(delegatedRippleTargets) || card.closest(delegatedRippleTargets))) return;
    card.dataset.axRippleBound = "1";
    card.classList.add("ax-ripple-host");
    card.addEventListener("pointerdown", (e) => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches || (e.button !== undefined && e.button !== 0)) return;
      const rect = card.getBoundingClientRect();
      const ring = document.createElement("span");
      ring.className = "ax-ripple";
      ring.setAttribute("aria-hidden", "true");
      ring.style.left = (e.clientX - rect.left) + "px";
      ring.style.top = (e.clientY - rect.top) + "px";
      ring.style.width = ring.style.height = (Math.max(rect.width, rect.height) * 0.12) + "px";
      card.appendChild(ring);
      window.setTimeout(() => ring.remove(), 760);
    }, {passive:true});
  }

  function mount(assets, manifestUrl) {
    const key = pageKey();
    const offset = offsets[key] ?? (8000 + (hash(key) % 500) * 300);
    const assetByName = new Map();
    assets.forEach((asset) => {
      if (!asset || !asset.file) return;
      const filename = String(asset.file).split("/").pop();
      if (filename && !reservedHeroFiles.has(filename)) assetByName.set(filename, asset);
    });
    const availableNames = [...assetByName.keys()];
    const usedFiles = new Set(reservedHeroFiles);

    // Preserve the existing three-image rotators and reserve their files so a
    // second card cannot silently reuse one of those images on the same page.
    document.querySelectorAll(".welcome-card,.compat-card,[data-content-rotate]").forEach((card) => {
      const imageNode = card.matches(".welcome-card") ? card.querySelector(".hero-art") : card;
      const files = (imageNode?.getAttribute("data-images") || "")
        .split("|").map((value) => String(value).trim().split("/").pop()).filter(Boolean);
      files.forEach((filename) => usedFiles.add(filename));
      if (files.length === 3 && new Set(files).size === 3) {
        card.dataset.axCardBackgrounds = files.map((file) => "webp:" + file).join("|");
        card.dataset.axCardBackgroundsReady = "1";
        card.dataset.axCardBackgroundStatus = "existing-three-image-rotator";
      }
      ripple(card);
    });

    let assetCursor = availableNames.length ? offset % availableNames.length : 0;
    function reserveThree(preferred) {
      const requested = Array.isArray(preferred)
        ? preferred.map((value) => String(value).trim().split("/").pop()).filter(Boolean)
        : [];
      const requestedValid = requested.length === 3 &&
        new Set(requested).size === 3 &&
        requested.every((filename) => assetByName.has(filename) && !usedFiles.has(filename));
      const chosen = requestedValid ? requested.slice() : [];
      let attempts = 0;
      while (chosen.length < 3 && attempts < Math.max(availableNames.length * 2, 3)) {
        if (!availableNames.length) break;
        const filename = availableNames[assetCursor % availableNames.length];
        assetCursor = (assetCursor + 1) % availableNames.length;
        attempts += 1;
        if (!usedFiles.has(filename) && !chosen.includes(filename)) chosen.push(filename);
      }
      chosen.forEach((filename) => usedFiles.add(filename));
      return chosen;
    }

    const cards = [...document.querySelectorAll(selector)].filter((card) => {
      if (card.matches(".welcome-card,.hero-art,.compat-card,.footer,.site-footer,.cookie-banner,#cookie-banner,[data-content-rotate]")) return false;
      if (card.closest(".footer,.site-footer,.cookie-banner,#cookie-banner")) return false;
      if (card.closest(".auth-pane") && !card.matches(".auth-pane")) return false;
      return true;
    });
    // Allocate the dedicated authentication artwork before general-purpose
    // cards, so those three critical account cards retain their own distinct sets.
    cards.sort((a, b) => Number(b.matches(".auth-pane")) - Number(a.matches(".auth-pane")));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = matchMedia("(hover:hover) and (pointer:fine)").matches;
    const states = [];

    cards.forEach((card, index) => {
      if (card.dataset.axCardBackgroundsReady === "1") return;
      const globalCard = offset + index;
      const mode = card.matches(".auth-pane") ? String(card.dataset.mode || "") : "";
      const preferred = authImageSets[mode] || (card.getAttribute("data-images") || "")
        .split("|").map((value) => value.trim().split("/").pop()).filter(Boolean);
      const chosenFiles = reserveThree(preferred);
      const stack = document.createElement("span");
      stack.className = "ax-card-background-stack";
      stack.setAttribute("aria-hidden", "true");
      const shade = document.createElement("span");
      shade.className = "ax-card-background-shade";
      shade.setAttribute("aria-hidden", "true");
      const layers = [];

      for (let slot = 0; slot < 3; slot++) {
        const globalSlot = globalCard * 3 + slot;
        const filename = chosenFiles[slot] || "";
        const src = filename
          ? new URL("images/" + filename, manifestUrl).href
          : svgData(card.innerText || card.textContent || card.getAttribute("aria-label") || "", globalSlot);
        const layer = document.createElement("span");
        layer.className = "ax-card-background-layer" + (slot === 0 ? " is-active" : "");
        layer.dataset.axBackgroundKey = filename ? "webp:" + filename : "svg:main:" + globalSlot;
        layer.style.backgroundImage = 'url("' + src + '")';
        layer.style.backgroundPosition = (48 + (globalSlot % 5) * 2) + "% " + (45 + (globalSlot % 7) * 2) + "%";
        stack.appendChild(layer);
        layers.push(layer);
      }

      // Only remove this component's own nodes; leave all page-specific rotators intact.
      card.querySelectorAll(":scope > .ax-card-background-stack,:scope > .ax-card-background-shade")
        .forEach((node) => node.remove());
      card.prepend(shade);
      card.prepend(stack);
      card.classList.add("ax-card-background-host");
      card.dataset.axCardBackgrounds = layers.map((layer) => layer.dataset.axBackgroundKey).join("|");
      card.dataset.axCardImageSource = mode ? "authentication-" + mode : (preferred.length === 3 ? "declared-or-unique" : "unique-manifest");
      card.dataset.axCardBackgroundsReady = "1";
      card.dataset.axCardBackgroundStatus = "assigned-three-unique";
      ripple(card);

      if (finePointer && !card.querySelector(":scope > .ax-card-glow")) {
        const glow = document.createElement("span");
        glow.className = "ax-card-glow";
        glow.setAttribute("aria-hidden", "true");
        card.appendChild(glow);
      }
      const state = {card,layers,index:0,visible:false,hover:false};
      card.addEventListener("mouseenter",()=>state.hover=true,{passive:true});
      card.addEventListener("mouseleave",()=>state.hover=false,{passive:true});
      card.addEventListener("focusin",()=>state.hover=true);
      card.addEventListener("focusout",()=>state.hover=false);
      if (finePointer && !reduced) {
        card.addEventListener("pointermove",(event) => {
          const rect = card.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const x = Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width));
          const y = Math.max(0,Math.min(1,(event.clientY-rect.top)/rect.height));
          card.style.setProperty("--ax-pointer-x",(x*100).toFixed(1)+"%");
          card.style.setProperty("--ax-pointer-y",(y*100).toFixed(1)+"%");
          card.style.setProperty("--ax-tilt-x",((0.5-y)*4).toFixed(2)+"deg");
          card.style.setProperty("--ax-tilt-y",((x-0.5)*4).toFixed(2)+"deg");
          card.classList.add("ax-pointer-active","ax-tilt-active");
        },{passive:true});
        card.addEventListener("pointerleave",() => {
          card.classList.remove("ax-pointer-active","ax-tilt-active");
          card.style.setProperty("--ax-tilt-x","0deg");
          card.style.setProperty("--ax-tilt-y","0deg");
        },{passive:true});
      }
      states.push(state);
    });

    document.querySelectorAll("button,a.button").forEach(ripple);

    if ("IntersectionObserver" in window) {
      const byCard = new Map(states.map((state) => [state.card,state]));
      const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
        const state = byCard.get(entry.target);
        if (state) state.visible = entry.isIntersecting;
      }), {rootMargin:"80px"});
      states.forEach((state) => observer.observe(state.card));
    } else states.forEach((state) => state.visible = true);

    if (!reduced && !window.__AX_CARD_ROTATION_TIMER__) {
      window.__AX_CARD_ROTATION_TIMER__ = window.setInterval(() => {
        if (document.hidden) return;
        states.forEach((state) => {
          if (!state.visible || state.hover) return;
          state.layers[state.index].classList.remove("is-active");
          state.index = (state.index + 1) % 3;
          state.layers[state.index].classList.add("is-active");
        });
      }, 4000);
    }

    document.documentElement.dataset.axCardBackgroundPage = key;
    document.documentElement.dataset.axCardBackgroundCards = String(cards.length);
    document.documentElement.dataset.axCardBackgroundsPerCard = "3";
    document.documentElement.dataset.axCardBackgroundUniqueness = "per-page";
    document.documentElement.dataset.axCardBackgroundStatus = "assigned";
  }

  const manifestUrl = new URL("images/generated/asset-manifest.json", script.src);
  fetch(manifestUrl, {cache:"force-cache"})
    .then((response) => response.ok ? response.json() : null)
    .then((manifest) => {
      const assets = Array.isArray(manifest && manifest.assets) ? manifest.assets : [];
      const unique = assets.filter((asset) => asset && asset.file && !reservedHeroFiles.has(String(asset.file).split("/").pop()));
      mount(unique, manifestUrl);
    })
    .catch(() => mount([], manifestUrl));
})();