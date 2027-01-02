(() => {
  "use strict";
  const script = document.currentScript;
  if (!script || window.__AX_CARD_IMAGE_LAYER__) return;
  window.__AX_CARD_IMAGE_LAYER__ = true;

  const imageRoot = new URL("images/generated/images/", script.src);
  const authImageByMode = Object.freeze({
    login: "accounts-admin-help-13-account-profile-panel.webp",
    register: "accounts-admin-help-02-glowing-tiered-plan-cylinders.webp",
    forgot: "accounts-admin-help-08-six-otp-code-panels.webp",
    verify: "accounts-admin-help-06-email-envelope-icon.webp"
  });

  function attachImage(card, filename) {
    const safeName = String(filename || "").split("/").pop();
    if (!safeName || !/^[a-z0-9][a-z0-9-]*\.webp$/i.test(safeName)) return;
    if (card.dataset.axCardImageEnhanced === "1") return;

    const image = document.createElement("img");
    image.className = "ax-card-image";
    image.alt = "";
    image.setAttribute("aria-hidden", "true");
    image.width = 640;
    image.height = 360;
    image.loading = "lazy";
    image.decoding = "async";
    image.fetchPriority = "low";
    image.src = new URL(safeName, imageRoot).href;

    card.prepend(image);
    card.classList.add("ax-card-image-host");
    card.dataset.axCardImageEnhanced = "1";
  }

  function enhanceNode(node) {
    if (!(node instanceof Element)) return;
    const attachStatic = (card) => attachImage(card, card.dataset.axCardImage);
    if (node.matches("[data-ax-card-image]")) attachStatic(node);
    node.querySelectorAll("[data-ax-card-image]").forEach(attachStatic);

    const attachAuth = (pane) => {
      const filename = authImageByMode[String(pane.dataset.mode || "")];
      if (filename) attachImage(pane, filename);
    };
    if (node.matches(".auth-pane[data-mode]")) attachAuth(node);
    node.querySelectorAll(".auth-pane[data-mode]").forEach(attachAuth);
  }

  function initialize() {
    enhanceNode(document.documentElement);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize, { once: true });
  } else {
    initialize();
  }

  if ("MutationObserver" in window && document.documentElement) {
    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        record.addedNodes.forEach(enhanceNode);
      });
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }
})();
