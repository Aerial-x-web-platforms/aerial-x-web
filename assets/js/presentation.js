(() => {
  "use strict";
  const grid = document.getElementById("centre-rail");
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll(".centre-card"));
  if (!cards.length) return;

  const tools = document.createElement("div");
  tools.className = "ax-gallery-tools";
  tools.setAttribute("aria-label", "Search and filter AI Centres");
  const search = document.createElement("input");
  search.type = "search";
  search.placeholder = "Search Centre, specialist or capability…";
  search.setAttribute("aria-label", "Search AI Centres");
  const filters = document.createElement("div");
  filters.className = "ax-filter";
  filters.setAttribute("role", "group");
  filters.setAttribute("aria-label", "Filter AI Centres by domain");
  const result = document.createElement("span");
  result.className = "ax-centre-count";
  result.setAttribute("aria-live", "polite");
  const view = document.createElement("button");
  view.className = "ax-view-toggle";
  view.type = "button";
  view.textContent = "Compact list";
  view.setAttribute("aria-pressed", "false");
  tools.append(search, filters, result, view);
  grid.before(tools);

  const domains = [
    ["All", ""], ["Core", "centre-core"], ["Business", "centre-business"],
    ["Coding", "centre-code"], ["Media", "centre-media"], ["Security", "centre-security"],
    ["Innovation", "centre-ideas"], ["Web", "centre-web"], ["Knowledge", "centre-library"]
  ];
  let selected = "All";
  let compact = false;

  function applyFilters() {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matchesQuery = !query || card.textContent.toLowerCase().includes(query);
      const domainClass = domains.find(item => item[0] === selected)?.[1] || "";
      const matchesDomain = !domainClass || card.classList.contains(domainClass);
      card.hidden = !(matchesQuery && matchesDomain);
      if (!card.hidden) visible += 1;
    });
    result.textContent = visible + " of " + cards.length + " Centres";
  }

  domains.forEach(([label]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-pressed", String(label === selected));
    button.addEventListener("click", () => {
      selected = label;
      filters.querySelectorAll("button").forEach(item =>
        item.setAttribute("aria-pressed", String(item === button))
      );
      applyFilters();
    });
    filters.append(button);
  });
  search.addEventListener("input", applyFilters);
  view.addEventListener("click", () => {
    compact = !compact;
    grid.classList.toggle("ax-table-view", compact);
    view.textContent = compact ? "Gallery view" : "Compact list";
    view.setAttribute("aria-pressed", String(compact));
  });

  const dialog = document.createElement("dialog");
  dialog.className = "ax-profile-dialog";
  const head = document.createElement("div");
  head.className = "ax-profile-head";
  const headTitle = document.createElement("b");
  headTitle.textContent = "Centre profile";
  const close = document.createElement("button");
  close.className = "ax-close";
  close.type = "button";
  close.textContent = "×";
  close.setAttribute("aria-label", "Close Centre profile");
  head.append(headTitle, close);
  const body = document.createElement("div");
  body.className = "ax-profile-body";
  dialog.append(head, body);
  document.body.append(dialog);
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });

  function addText(tag, value, className) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    element.textContent = value;
    return element;
  }
  function addProperty(container, label, value) {
    const item = document.createElement("div");
    item.append(addText("small", label), addText("b", value || "Not specified"));
    container.append(item);
  }
  function openProfile(index) {
    const card = cards[index];
    body.replaceChildren();
    body.append(addText("div", card.querySelector(".tag")?.textContent || "AI CENTRE", "tag"));
    body.append(addText("h2", card.querySelector("h3")?.textContent || "Centre profile"));
    body.append(addText("p", card.querySelector(".promise")?.textContent || ""));
    const properties = document.createElement("div");
    properties.className = "ax-profile-props";
    const capabilities = Array.from(card.querySelectorAll(".capability-tags span"))
      .map(item => item.textContent.trim()).filter(Boolean).join(" · ");
    addProperty(properties, "Capabilities", capabilities);
    addProperty(properties, "Collaborates with", card.querySelector(".centre-meta span")?.textContent || "");
    body.append(properties);
    body.append(addText("h3", "Specialist work"));
    body.append(addText("p", card.querySelector(".centre-more p")?.textContent || "The public catalogue does not claim every integration is deployed."));
    body.append(addText("h3", "Customer outcome"));
    body.append(addText("p", card.querySelector(".centre-outcome span")?.textContent || ""));
    body.append(addText("p", "Catalogue identity is not proof that every model or integration is deployed."));
    const actions = document.createElement("div");
    actions.className = "ax-profile-actions";
    const previous = addText("button", "← Previous");
    previous.type = "button";
    const next = addText("button", "Next →");
    next.type = "button";
    previous.addEventListener("click", () => openProfile((index + cards.length - 1) % cards.length));
    next.addEventListener("click", () => openProfile((index + 1) % cards.length));
    actions.append(previous, next);
    body.append(actions);
    if (!dialog.open) dialog.showModal();
  }

  cards.forEach((card, index) => {
    card.tabIndex = 0;
    card.setAttribute("role", "group");
    card.setAttribute("aria-label", "Open " + (card.querySelector(".tag")?.textContent || "Centre") + " profile");
    card.addEventListener("click", event => {
      if (event.target.closest("summary")) return;
      openProfile(index);
    });
    card.addEventListener("keydown", event => {
      if (event.target.closest("summary")) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openProfile(index);
      }
    });
  });
  applyFilters();
})();