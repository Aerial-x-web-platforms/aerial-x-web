(() => {
  "use strict";
  const nav = document.getElementById("site-nav");
  const menu = document.getElementById("menu-toggle");
  const dialog = document.getElementById("account-dialog");
  const frame = document.getElementById("account-frame");
  const openButtons = [...document.querySelectorAll("[data-open-account],#open-account")];
  const closeButton = document.getElementById("account-close");
  const exploreButton = document.getElementById("account-explore");
  const floating = document.querySelector(".ax-account-open");
  const installIntent = new URLSearchParams(location.search).get("install") === "link";
  let carouselTimer = null;
  let carouselPaused = false;

  if (installIntent && frame) frame.src = "identity/?install=link";

  function openAccount() {
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    if (frame && !frame.contentWindow) frame.src = installIntent ? "identity/?install=link" : "identity/";
  }
  function closeAccount() {
    if (dialog?.open) dialog.close();
  }
  openButtons.forEach(button => button.addEventListener("click", openAccount));
  closeButton?.addEventListener("click", closeAccount);
  exploreButton?.addEventListener("click", closeAccount);
  dialog?.addEventListener("click", event => {
    if (event.target === dialog) closeAccount();
  });
  dialog?.addEventListener("close", () => {
    if (floating) floating.hidden = false;
  });
  dialog?.addEventListener("cancel", () => {
    if (floating) floating.hidden = false;
  });
  floating?.addEventListener("click", openAccount);

  window.addEventListener("message", event => {
    if (event.origin !== window.location.origin || event.source !== frame?.contentWindow) return;
    const data = event.data;
    if (!data || typeof data !== "object") return;
    if (data.type === "AERIAL_X_AUTHENTICATED") {
      closeAccount();
      return;
    }
    if (data.type === "AERIAL_X_LINK_INSTALL_REDIRECT") {
      try {
        const target = new URL(String(data.url || ""));
        const allowed = target.protocol === "https:" &&
          target.hostname === "aerial-x-web-platforms.github.io" &&
          target.pathname === "/aerial-x-link-download/" &&
          !target.username && !target.password && !target.search &&
          /^#grant=[A-Za-z0-9_-]{32,256}$/.test(target.hash);
        if (!allowed) throw new Error("INSTALL_REDIRECT_REJECTED");
        window.location.assign(target.href);
      } catch (_) {
        const status = frame?.contentDocument?.getElementById("notice");
        if (status) status.textContent = "The secure installation redirect could not be verified. Restart the AERIAL X LINK installation flow.";
      }
    }
  });

  if (nav && menu) {
    menu.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("open");
      menu.setAttribute("aria-expanded", String(isOpen));
      menu.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    });
    nav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
      nav.classList.remove("open");
      menu.setAttribute("aria-expanded", "false");
      menu.setAttribute("aria-label", "Open navigation");
    }));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        nav.classList.remove("open");
        menu.setAttribute("aria-expanded", "false");
        menu.focus();
      }
    });
  }

  document.querySelectorAll("[data-carousel]").forEach(carousel => {
    const slides = [...carousel.querySelectorAll(".ax-slide")];
    const dots = [...carousel.querySelectorAll(".ax-dots button")];
    const previous = carousel.querySelector("[data-prev]");
    const next = carousel.querySelector("[data-next]");
    const pause = carousel.querySelector("[data-pause]");
    if (slides.length < 2) return;
    let active = Math.max(0, slides.findIndex(slide => slide.classList.contains("is-active")));
    let pausedByUser = false;
    let interactionPaused = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const render = nextIndex => {
      const old = active;
      active = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, index) => {
        slide.classList.toggle("is-active", index === active);
        slide.classList.toggle("is-leaving", index === old && old !== active);
        slide.setAttribute("aria-hidden", String(index !== active));
      });
      dots.forEach((dot, index) => {
        dot.setAttribute("aria-current", String(index === active));
      });
      window.setTimeout(() => slides.forEach(slide => slide.classList.remove("is-leaving")), 820);
    };
    const stop = () => { if (carouselTimer) window.clearInterval(carouselTimer); carouselTimer = null; };
    const start = () => {
      stop();
      if (pausedByUser || interactionPaused || reducedMotion.matches) return;
      carouselTimer = window.setInterval(() => render(active + 1), 6500);
    };
    slides.forEach((slide,index) => slide.setAttribute("aria-hidden",String(index!==active)));
    previous?.addEventListener("click",()=>{render(active-1);start();});
    next?.addEventListener("click",()=>{render(active+1);start();});
    dots.forEach((dot,index)=>dot.addEventListener("click",()=>{render(index);start();}));
    pause?.addEventListener("click",()=>{
      pausedByUser=!pausedByUser;
      pause.textContent=pausedByUser?"Play":"Pause";
      pause.setAttribute("aria-pressed",String(pausedByUser));
      start();
    });
    carousel.addEventListener("mouseenter",()=>{interactionPaused=true;stop();});
    carousel.addEventListener("mouseleave",()=>{interactionPaused=false;start();});
    carousel.addEventListener("focusin",()=>{interactionPaused=true;stop();});
    carousel.addEventListener("focusout",event=>{
      if(!carousel.contains(event.relatedTarget)){interactionPaused=false;start();}
    });
    reducedMotion.addEventListener?.("change",start);
    start();
  });

  // The user asked for account access to be the first opening experience.
  // The page remains browsable by choosing "Explore site" or closing the dialog.
  if (dialog && typeof dialog.showModal === "function") {
    window.addEventListener("DOMContentLoaded", () => {
      if (!dialog.open) dialog.showModal();
    }, { once: true });
    if (document.readyState !== "loading" && !dialog.open) dialog.showModal();
  }
})();