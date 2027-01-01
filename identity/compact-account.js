(() => {
  "use strict";
  const access = document.getElementById("access");
  const loginForm = document.getElementById("login-form");
  const verifyPanel = document.getElementById("verify-panel");
  const registerDetails = document.getElementById("register-details");
  const servicePreview = document.getElementById("service-preview");
  if (!access || !loginForm || !verifyPanel || !registerDetails || !servicePreview) return;

  const loginPanel = loginForm.closest(".panel");
  if (!loginPanel) return;

  const workspace = document.createElement("section");
  workspace.id = "access";
  workspace.className = "auth-workspace";
  workspace.setAttribute("aria-label", "AERIAL X customer account access");

  const card = document.createElement("div");
  card.className = "auth-card";
  const stage = document.createElement("div");
  stage.className = "auth-stage";

  const makePane = (mode, title) => {
    const pane = document.createElement("section");
    pane.className = "auth-pane";
    pane.dataset.mode = mode;
    pane.setAttribute("aria-label", title);
    return pane;
  };

  const loginPane = makePane("login", "Sign In");
  loginPane.appendChild(loginPanel);

  const registerPane = makePane("register", "Create Account");
  registerDetails.open = true;
  registerPane.appendChild(registerDetails);

  const verifyPane = makePane("verify", "Verify Account");
  verifyPane.appendChild(verifyPanel);

  const forgotPane = makePane("forgot", "Forgot Password");
  const forgotTitle = document.createElement("h2");
  forgotTitle.textContent = "Forgot Password";
  const forgotText = document.createElement("p");
  forgotText.textContent = "Secure password recovery is not connected to the live account service yet. This page will not collect your password or recovery code until the canonical recovery endpoint is ready.";
  const helpLink = document.createElement("a");
  helpLink.className = "button button-secondary";
  helpLink.href = "../help.html";
  helpLink.textContent = "Open AERIAL X Help";
  forgotPane.append(forgotTitle, forgotText, helpLink);

  stage.append(loginPane, registerPane, verifyPane, forgotPane);
  card.appendChild(stage);

  const switches = document.createElement("nav");
  switches.className = "auth-switches";
  switches.setAttribute("aria-label", "Account actions");
  const options = [
    ["login", "Sign In", "01"],
    ["register", "Create Account", "02"],
    ["forgot", "Forgot Password", "03"]
  ];
  const buttons = new Map();
  options.forEach(([mode, label, number]) => {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.mode = mode;
    button.setAttribute("aria-pressed", "false");
    const numberEl = document.createElement("span");
    numberEl.className = "auth-pod-number";
    numberEl.textContent = number;
    const labelEl = document.createElement("span");
    labelEl.className = "auth-pod-label";
    labelEl.textContent = label;
    button.append(numberEl, labelEl);
    button.addEventListener("click", () => setMode(mode));
    switches.appendChild(button);
    buttons.set(mode, button);
  });

  workspace.append(card, switches);
  access.replaceWith(workspace);

  const panes = new Map([
    ["login", loginPane],
    ["register", registerPane],
    ["verify", verifyPane],
    ["forgot", forgotPane]
  ]);

  function setMode(mode) {
    if (!panes.has(mode)) return;
    workspace.dataset.mode = mode;
    panes.forEach((pane, key) => {
      pane.hidden = key !== mode;
      pane.classList.toggle("is-active", key === mode);
    });
    buttons.forEach((button, key) => button.setAttribute("aria-pressed", String(key === mode)));
    if (mode === "register") registerDetails.open = true;
  }

  setMode("login");

  const updateSessionView = () => {
    const signedIn = !servicePreview.hidden;
    workspace.hidden = signedIn;
    if (!signedIn && verifyPanel.hidden) setMode("login");
    if (!verifyPanel.hidden && !signedIn) setMode("verify");
  };

  const observer = new MutationObserver(updateSessionView);
  observer.observe(servicePreview, { attributes: true, attributeFilter: ["hidden"] });
  observer.observe(verifyPanel, { attributes: true, attributeFilter: ["hidden"] });
  updateSessionView();
})();