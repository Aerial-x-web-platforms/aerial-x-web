(() => {
  "use strict";
  const config = window.AERIAL_X_WEB_CONFIG || {};
  const apiBase = typeof config.apiBase === "string" ? config.apiBase.trim().replace(/\/+$/, "") : "";
  const apiReady = (() => {
    if (!apiBase) return false;
    try {
      const u = new URL(apiBase);
      return u.protocol === "https:" && !u.username && !u.password && u.pathname === "/" && !u.search && !u.hash;
    } catch (_) { return false; }
  })();
  let webToken = null;
  let challengeId = null;
  let challengePurpose = "login";
  let recoveryChallengeId = null;
  const resendTimers = new WeakMap();
  const notice = document.getElementById("notice");
  const verifyPanel = document.getElementById("verify-panel");
  const accountPanel = document.getElementById("account-panel");
  const servicePreview = document.getElementById("service-preview");
  const accountState = document.getElementById("account-state");
  const details = document.getElementById("account-details");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const verifyForm = document.getElementById("verify-form");
  const resendButton = document.getElementById("resend-code");
  const recoveryPanel = document.getElementById("recovery-panel");
  const recoveryStartForm = document.getElementById("recovery-start-form");
  const recoveryVerifyForm = document.getElementById("recovery-verify-form");
  const recoverySetForm = document.getElementById("recovery-set-form");
  const recoveryResendButton = document.getElementById("recovery-resend");
  const updatesPanel = document.getElementById("updates-panel");
  const publicUpdatesNote = document.getElementById("public-updates-note");
  const notificationShortcut = document.getElementById("notification-shortcut");
  const notificationBadge = document.getElementById("notification-badge");
  const notificationsUnread = document.getElementById("notifications-unread");
  const notificationsStatus = document.getElementById("notifications-status");
  const notificationList = document.getElementById("notification-list");
  const notificationsRefreshButton = document.getElementById("notifications-refresh");
  const notificationPreferencesForm = document.getElementById("notification-preferences-form");
  let notificationPollHandle = null;
  const setNotice = (message,kind="info") => { notice.textContent=message; notice.dataset.kind=kind; };
  function bindOtpGroups() {
    document.querySelectorAll(".otp-inputs[data-otp-group]").forEach(group => {
      const hidden = document.getElementById(group.dataset.otpGroup);
      const slots = Array.from(group.querySelectorAll("[data-otp-digit]"));
      if (!hidden || slots.length !== 10) return;
      const digitCount = slots.length;
      const sync = () => {
        const values = slots.map(slot => slot.value);
        hidden.value = values.join("");
        const filled = values.filter(value => value.length === 1).length;
        group.classList.toggle("is-complete", filled === digitCount);
        group.setAttribute("aria-valuetext", filled + " of " + digitCount + " digits entered");
      };
      const fillFrom = (start, raw) => {
        const digits = String(raw || "").replace(/[^0-9]/g, "").slice(0, digitCount - start);
        for (let i = start; i < digitCount; i += 1) slots[i].value = digits[i - start] || "";
        sync();
        slots[Math.min(start + Math.max(digits.length, 1), digitCount - 1)].focus();
      };
      group.addEventListener("input", event => {
        const slot = event.target.closest("[data-otp-digit]");
        if (!slot) return;
        const index = slots.indexOf(slot);
        const raw = slot.value.replace(/[^0-9]/g, "");
        if (raw.length > 1) { fillFrom(index, raw); return; }
        slot.value = raw.slice(0, 1);
        sync();
        if (slot.value && slots[index + 1]) slots[index + 1].focus();
      });
      group.addEventListener("keydown", event => {
        const slot = event.target.closest("[data-otp-digit]");
        if (!slot) return;
        const index = slots.indexOf(slot);
        if (event.key === "Backspace" && !slot.value && slots[index - 1]) slots[index - 1].focus();
        else if (event.key === "ArrowLeft" && slots[index - 1]) { event.preventDefault(); slots[index - 1].focus(); }
        else if (event.key === "ArrowRight" && slots[index + 1]) { event.preventDefault(); slots[index + 1].focus(); }
      });
      group.addEventListener("paste", event => {
        const slot = event.target.closest("[data-otp-digit]");
        if (!slot) return;
        const value = event.clipboardData?.getData("text") || "";
        const digits = value.replace(/[^0-9]/g, "");
        if (!digits) return;
        event.preventDefault();
        fillFrom(slots.indexOf(slot), digits);
      });
      const form = group.closest("form");
      form?.addEventListener("reset", () => window.requestAnimationFrame(sync));
      sync();
    });
  }
  bindOtpGroups();

  function bindPasswordVisibility() {
    document.querySelectorAll("[data-password-toggle]").forEach(toggle => {
      const wrapper = toggle.parentElement;
      const field = wrapper?.querySelector("input");
      if (!field) return;
      const label = (toggle.getAttribute("aria-label") || "Show password").replace(/^Show /, "");
      toggle.addEventListener("click", () => {
        const reveal = field.type === "password";
        field.type = reveal ? "text" : "password";
        toggle.textContent = reveal ? "Hide" : "Show";
        toggle.setAttribute("aria-pressed", String(reveal));
        toggle.setAttribute("aria-label", (reveal ? "Hide " : "Show ") + label);
      });
      const form = toggle.closest("form");
      form?.addEventListener("reset", () => window.requestAnimationFrame(() => {
        field.type = "password";
        toggle.textContent = "Show";
        toggle.setAttribute("aria-pressed", "false");
        toggle.setAttribute("aria-label", "Show " + label);
      }));
    });
  }
  bindPasswordVisibility();

  function startResendCooldown(button, seconds = 7, label = "Resend code") {
    if (!button) return;
    const existing = resendTimers.get(button);
    if (existing !== undefined) window.clearInterval(existing);
    let remaining = Math.max(0, Math.ceil(Number(seconds) || 0));
    if (remaining <= 0) { button.disabled = false; button.textContent = label; return; }
    button.disabled = true;
    button.textContent = "Resend in " + remaining + "s";
    const timer = window.setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        window.clearInterval(timer);
        resendTimers.delete(button);
        button.disabled = !apiReady;
        button.textContent = label;
      } else button.textContent = "Resend in " + remaining + "s";
    }, 1000);
    resendTimers.set(button, timer);
  }

  function challengeIdFrom(result, fallback = null) {
    const id = result?.challenge?.challenge_id || result?.challenge_id;
    return typeof id === "string" && id.length >= 8 ? id : fallback;
  }

  async function api(path,options={}) {
    if(!apiReady) throw new Error("ACCOUNT_API_NOT_CONFIGURED");
    if(!/^\/v1\/web\/[a-z0-9_/-]+$/i.test(path)) throw new Error("API_ROUTE_NOT_ALLOWED");
    const target=new URL(path,apiBase+"/");
    if(target.origin!==new URL(apiBase).origin||target.protocol!=="https:") throw new Error("API_ORIGIN_REJECTED");
    const headers={"Accept":"application/json",...(options.headers||{})};
    const init={method:options.method||"GET",headers,cache:"no-store",credentials:"omit",mode:"cors",redirect:"error",referrerPolicy:"no-referrer"};
    if(options.body!==undefined){headers["Content-Type"]="application/json";init.body=JSON.stringify(options.body);}
    if(webToken)headers.Authorization="Bearer "+webToken;
    const response=await fetch(target.toString(),init);
    let payload={};try{payload=await response.json();}catch(_){}
    if(!response.ok){if(response.status===401)clearSession();const d=payload.detail;if(typeof d==="string"&&/^[A-Z0-9_]{3,80}$/.test(d))throw new Error(d);if(d&&typeof d.code==="string"&&/^[A-Z0-9_]{3,80}$/.test(d.code))throw new Error(d.code);throw new Error("REQUEST_FAILED_HTTP_"+response.status);}
    return payload;
  }
  function clearSession(){
    if(notificationPollHandle!==null){window.clearInterval(notificationPollHandle);notificationPollHandle=null;}
    webToken=null;
    accountPanel.hidden=true;
    servicePreview.hidden=true;
    updatesPanel.hidden=true;
    publicUpdatesNote.hidden=false;
    notificationShortcut.hidden=true;
    notificationBadge.hidden=true;
    verifyPanel.hidden=true;
    loginForm.hidden=false;
    challengeId=null;
    challengePurpose="login";
    recoveryChallengeId=null;
    recoveryStartForm.reset();
    recoveryVerifyForm.reset();
    recoverySetForm.reset();
    recoveryVerifyForm.hidden=true;
    recoverySetForm.hidden=true;
    recoveryStartForm.hidden=false;
    notificationList.replaceChildren();
    details.replaceChildren();
    accountState.textContent="No active web session.";
  }
  function showChallenge(result, purpose) {
    const id = challengeIdFrom(result);
    if (!id) throw new Error("VERIFICATION_CHALLENGE_MISSING");
    challengeId = id;
    challengePurpose = purpose || "login";
    verifyPanel.hidden = false;
    verifyForm.reset();
    verifyForm.querySelector('[data-otp-digit]')?.focus();
    startResendCooldown(resendButton, Number(result.challenge?.resend_in ?? 7), "Resend code");
  }
  function addDetail(label,value){const box=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=label;dd.textContent=String(value??"");box.append(dt,dd);details.append(box);}
  function updateNotificationBadge(count){
    const unread=Math.max(0,Number(count)||0);
    notificationsUnread.textContent=unread+" unread";
    notificationBadge.textContent=unread>99?"99+":String(unread);
    notificationBadge.hidden=unread===0;
  }
  function makeNotificationNode(item){
    const article=document.createElement("article");
    article.className="notification-item"+(item.is_read?"":" unread");
    article.setAttribute("role","article");
    const heading=document.createElement("div");
    heading.className="notification-item-heading";
    const title=document.createElement("h3");
    title.textContent=String(item.title||"AERIAL X update");
    heading.append(title);
    if(!item.is_read){
      const badge=document.createElement("span");
      badge.className="notification-new";
      badge.textContent="NEW";
      heading.append(badge);
    }
    const body=document.createElement("p");
    body.textContent=String(item.body||"An account update is available.");
    const meta=document.createElement("div");
    meta.className="notification-meta";
    const time=document.createElement("time");
    const stamp=Number(item.created_at);
    if(Number.isFinite(stamp)&&stamp>0){
      const date=new Date(stamp*1000);
      time.dateTime=date.toISOString();
      time.textContent=date.toLocaleString();
    }else{
      time.textContent="Recent update";
    }
    const category=document.createElement("span");
    category.textContent=String(item.category||"update").replaceAll("_"," ");
    meta.append(category,time);
    const actions=document.createElement("div");
    actions.className="notification-actions";
    if(item.category==="release_updates"){
      const configured=window.AERIAL_X_WEB_CONFIG?.releaseCentreUrl||"";
      try{
        const releaseUrl=new URL(configured);
        if(releaseUrl.protocol==="https:"&&!releaseUrl.username&&!releaseUrl.password){
          const anchor=document.createElement("a");
          anchor.href=releaseUrl.toString();
          anchor.target="_blank";
          anchor.rel="noopener noreferrer";
          anchor.className="notification-link";
          anchor.textContent="Open Official Release Centre";
          actions.append(anchor);
        }
      }catch(_error){}
    }
    if(!item.is_read&&typeof item.id==="string"&&/^[a-f0-9]{32}$/.test(item.id)){
      const readButton=document.createElement("button");
      readButton.type="button";
      readButton.className="secondary";
      readButton.textContent="Mark as read";
      readButton.addEventListener("click",async()=>{
        readButton.disabled=true;
        try{
          await api("/v1/web/notifications/"+item.id+"/read",{method:"POST",body:{}});
          await refreshNotifications(true);
        }catch(error){
          readButton.disabled=false;
          notificationsStatus.textContent="Could not update this notice. Try refreshing.";
        }
      });
      actions.append(readButton);
    }
    article.append(heading,body,meta,actions);
    return article;
  }
  async function refreshNotifications(silent=false){
    if(!webToken)return;
    notificationsStatus.textContent="Refreshing account updates…";
    notificationList.setAttribute("aria-busy","true");
    try{
      const data=await api("/v1/web/notifications");
      const items=Array.isArray(data.notifications)?data.notifications:[];
      updateNotificationBadge(data.unread_count);
      notificationList.replaceChildren();
      if(items.length===0){
        const empty=document.createElement("p");
        empty.className="small";
        empty.textContent="No updates are available for this account yet.";
        notificationList.append(empty);
      }else{
        for(const item of items)notificationList.append(makeNotificationNode(item));
      }
      notificationsStatus.textContent="Updated just now · in-page account inbox";
    }catch(error){
      notificationsStatus.textContent="Account updates are temporarily unavailable.";
      if(!silent)setNotice(error.message||"NOTIFICATION_FEED_UNAVAILABLE","error");
    }finally{
      notificationList.setAttribute("aria-busy","false");
    }
  }
  async function loadNotificationPreferences(){
    const data=await api("/v1/web/notification-preferences");
    for(const key of ["release_updates","security_alerts","maintenance_updates"]){
      const input=notificationPreferencesForm.querySelector('input[name="'+key+'"]');
      if(input)input.checked=Boolean(data[key]);
    }
  }
  function startNotificationPolling(){
    if(notificationPollHandle!==null)window.clearInterval(notificationPollHandle);
    notificationPollHandle=window.setInterval(()=>refreshNotifications(true),60000);
  }
  notificationPreferencesForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=notificationPreferencesForm.querySelector('button[type="submit"]');
    button.disabled=true;
    try{
      const preferences={
        release_updates:notificationPreferencesForm.querySelector('input[name="release_updates"]').checked,
        security_alerts:notificationPreferencesForm.querySelector('input[name="security_alerts"]').checked,
        maintenance_updates:notificationPreferencesForm.querySelector('input[name="maintenance_updates"]').checked
      };
      await api("/v1/web/notification-preferences",{method:"PUT",body:preferences});
      setNotice("Notification preferences saved for this AERIAL X account.","success");
      await refreshNotifications(true);
    }catch(error){
      setNotice(error.message||"NOTIFICATION_PREFERENCES_FAILED","error");
    }finally{button.disabled=false;}
  });
  notificationsRefreshButton.addEventListener("click",()=>refreshNotifications(false));
  async function completeSession(result){
    const token=result?.web_session?.access_token;
    if(typeof token!=="string"||token.length<24)throw new Error("CANONICAL_WEB_SESSION_NOT_ISSUED");
    webToken=token;
    const [session,link]=await Promise.all([api("/v1/web/session"),api("/v1/web/account-link")]);
    if(!link.linked||link.email_only_matching!==false||link.canonical_account_id!==session.account_id)throw new Error("CANONICAL_ACCOUNT_LINK_NOT_CONFIRMED");
    accountPanel.hidden=false;servicePreview.hidden=false;verifyPanel.hidden=true;loginForm.hidden=true;details.replaceChildren();
    updatesPanel.hidden=false;
    publicUpdatesNote.hidden=true;
    notificationShortcut.hidden=false;
    accountState.textContent="Verified. This web session is bound to your existing canonical AERIAL X account.";
    addDetail("Canonical account ID",session.account_id);
    addDetail("Account role",session.role);
    addDetail("Destination",session.dashboard_destination);
    addDetail("Account binding",link.link_method);
    addDetail("Session expiry (UTC)",session.expires_at);
    setNotice("Account verified and linked. Your browser token remains in memory only.","success");
    try{await loadNotificationPreferences();}catch(_error){notificationsStatus.textContent="Notification preferences are unavailable until the update service is deployed.";}
    await refreshNotifications(true);
    startNotificationPolling();
  }
  registerForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=registerForm.querySelector("button[type=submit]");button.disabled=true;
    setNotice("Creating your AERIAL X account through the canonical desktop authority…");
    try{
      const data=Object.fromEntries(new FormData(registerForm).entries());
      const result=await api("/v1/web/register",{method:"POST",body:{
        first_name:data.first_name,surname:data.surname,email:data.email,phone:data.phone,
        password:data.password,country:data.country,country_code:data.country_code,
        terms_accepted:data.terms_accepted==="on"
      }});
      showChallenge(result, "registration");
      setNotice("Registration request accepted by the canonical authority. Complete the email/SMS verification step.","success");
      registerForm.reset();
      document.getElementById("register-details").open=false;
    }catch(error){setNotice(error.message||"REGISTRATION_FAILED","error");}
    finally{button.disabled=!apiReady;}
  });
  loginForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=loginForm.querySelector("button[type=submit]");button.disabled=true;
    setNotice("Checking the existing AERIAL X account…");
    try{
      const data=Object.fromEntries(new FormData(loginForm).entries());
      const result=await api("/v1/web/login",{method:"POST",body:{identifier:data.identifier,password:data.password}});
      showChallenge(result, "login");
      setNotice("Credentials accepted by the canonical authority. Complete the email/SMS verification step.","success");
      loginForm.reset();
    }catch(error){setNotice(error.message||"SIGN_IN_FAILED","error");}
    finally{button.disabled=!apiReady;}
  });
  verifyForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=verifyForm.querySelector("button[type=submit]");button.disabled=true;
    setNotice("Verifying account ownership…");
    try{
      const data=Object.fromEntries(new FormData(verifyForm).entries());
      if(!/^[0-9]{10}$/.test(data.code||""))throw new Error("OTP_FORMAT_INVALID");
      const result=await api("/v1/web/verify",{method:"POST",body:{challenge_id:challengeId,code:data.code,purpose:challengePurpose}});
      await completeSession(result);
      verifyForm.reset();
    }catch(error){setNotice(error.message||"ACCOUNT_VERIFICATION_FAILED","error");}
    finally{button.disabled=false;}
  });

  resendButton.addEventListener("click",async()=>{
    if(!challengeId)return;
    resendButton.disabled=true;
    try{
      const result=await api("/v1/web/resend",{method:"POST",body:{challenge_id:challengeId,purpose:challengePurpose}});
      challengeId=challengeIdFrom(result,challengeId);
      setNotice("A new verification code was requested through your registered channel.","success");
      startResendCooldown(resendButton,Number(result.challenge?.resend_in??7),"Resend code");
      verifyForm.reset();
      verifyForm.querySelector('[data-otp-digit]')?.focus();
    }catch(error){
      setNotice(error.message||"VERIFICATION_RESEND_FAILED","error");
      startResendCooldown(resendButton,Number(error.retry_after_seconds??7),"Resend code");
    }
  });

  recoveryStartForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=recoveryStartForm.querySelector("button[type=submit]");
    button.disabled=true;
    setNotice("Checking recovery eligibility through the canonical AERIAL X authority…");
    try{
      const data=Object.fromEntries(new FormData(recoveryStartForm).entries());
      const result=await api("/v1/web/password-recovery/start",{method:"POST",body:{destination:data.destination}});
      if(result.success !== true){
        setNotice("Recovery could not be completed. Check your connection and try again later. For security, AERIAL X does not confirm whether an account exists.","error");
        return;
      }
      const id=challengeIdFrom(result);
      if(!id){
        setNotice("The recovery service did not return a valid verification challenge. No password change was made. Please retry later.","error");
        return;
      }
      recoveryChallengeId=id;
      document.getElementById("recovery-challenge").value=id;
      document.getElementById("recovery-set-challenge").value=id;
      recoveryStartForm.hidden=true;
      recoveryVerifyForm.hidden=false;
      recoveryVerifyForm.reset();
      document.getElementById("recovery-challenge").value=id;
      startResendCooldown(recoveryResendButton,Number(result.challenge?.resend_in??7),"Resend recovery code");
      recoveryVerifyForm.querySelector('[data-otp-digit]')?.focus();
      setNotice("If the destination matches an eligible account, recovery will continue through its registered channel. Enter the code if one arrives.","success");
    }catch(error){setNotice(error.message||"PASSWORD_RECOVERY_START_FAILED","error");}
    finally{button.disabled=false;}
  });

  recoveryVerifyForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=recoveryVerifyForm.querySelector("button[type=submit]");
    button.disabled=true;
    setNotice("Verifying the recovery code…");
    try{
      const data=Object.fromEntries(new FormData(recoveryVerifyForm).entries());
      if(!/^[0-9]{10}$/.test(data.code||""))throw new Error("OTP_FORMAT_INVALID");
      const result=await api("/v1/web/password-recovery/verify",{method:"POST",body:{challenge_id:recoveryChallengeId,code:data.code}});
      const recoveryVerified =
        result.success === true &&
        (result.state === "password_change_required" ||
         result.code === "password_change_required" ||
         result.state === "password_recovery_verified" ||
         result.state === "verified" ||
         result.code === "verified");
      if(!recoveryVerified){
        throw new Error(result.code||result.state||"PASSWORD_RECOVERY_VERIFICATION_FAILED");
      }
      recoveryChallengeId=challengeIdFrom(result,recoveryChallengeId);
      document.getElementById("recovery-set-challenge").value=recoveryChallengeId;
      recoveryVerifyForm.hidden=true;
      recoverySetForm.hidden=false;
      recoverySetForm.querySelector('input[name="password"]')?.focus();
      setNotice("Recovery code verified. Choose a new password.","success");
    }catch(error){setNotice(error.message||"PASSWORD_RECOVERY_VERIFICATION_FAILED","error");}
    finally{button.disabled=false;}
  });

  recoveryResendButton.addEventListener("click",async()=>{
    if(!recoveryChallengeId)return;
    recoveryResendButton.disabled=true;
    try{
      const result=await api("/v1/web/resend",{method:"POST",body:{challenge_id:recoveryChallengeId,purpose:"password_recovery"}});
      recoveryChallengeId=challengeIdFrom(result,recoveryChallengeId);
      document.getElementById("recovery-challenge").value=recoveryChallengeId;
      document.getElementById("recovery-set-challenge").value=recoveryChallengeId;
      recoveryVerifyForm.reset();
      document.getElementById("recovery-challenge").value=recoveryChallengeId;
      startResendCooldown(recoveryResendButton,Number(result.challenge?.resend_in??7),"Resend recovery code");
      recoveryVerifyForm.querySelector('[data-otp-digit]')?.focus();
      setNotice("A new recovery code was requested through the registered channel.","success");
    }catch(error){
      setNotice(error.message||"PASSWORD_RECOVERY_RESEND_FAILED","error");
      startResendCooldown(recoveryResendButton,Number(error.retry_after_seconds??7),"Resend recovery code");
    }
  });

  recoverySetForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=recoverySetForm.querySelector("button[type=submit]");
    button.disabled=true;
    setNotice("Updating your password through the canonical AERIAL X authority…");
    try{
      const data=Object.fromEntries(new FormData(recoverySetForm).entries());
      if(String(data.password||"").length<8||String(data.password).length>128)throw new Error("PASSWORD_POLICY_INVALID");
      if(data.password!==data.confirm_password)throw new Error("PASSWORD_CONFIRMATION_MISMATCH");
      const result=await api("/v1/web/password-recovery/set",{method:"POST",body:{challenge_id:recoveryChallengeId,password:data.password}});
      if(result.success===false)throw new Error(result.code||result.state||"PASSWORD_RECOVERY_SET_FAILED");
      recoveryChallengeId=null;
      recoveryStartForm.reset();
      recoveryVerifyForm.reset();
      recoverySetForm.reset();
      recoveryStartForm.hidden=false;
      recoveryVerifyForm.hidden=true;
      recoverySetForm.hidden=true;
      setNotice("Your password was updated by the canonical account authority. Sign in with the new password.","success");
      window.dispatchEvent(new CustomEvent("aerialx:recovery-complete"));
    }catch(error){setNotice(error.message||"PASSWORD_RECOVERY_SET_FAILED","error");}
    finally{button.disabled=false;}
  });
  document.getElementById("inspect-link").addEventListener("click",async()=>{
    try{
      const link=await api("/v1/web/account-link");
      if(link.email_only_matching!==false)throw new Error("EMAIL_ONLY_LINKING_REJECTED");
      setNotice("Canonical account binding verified for "+link.canonical_account_id+".","success");
    }catch(error){setNotice(error.message||"ACCOUNT_LINK_CHECK_FAILED","error");}
  });
  document.getElementById("logout").addEventListener("click",async()=>{
    try{await api("/v1/web/logout",{method:"POST",body:{}});setNotice("Web session revoked. Desktop revocation is queued for the next signed connector check-in.","success");}
    catch(error){setNotice(error.message||"SIGN_OUT_FAILED","error");}
    finally{clearSession();loginForm.hidden=false;}
  });
  const accountForms = [loginForm,registerForm,verifyForm,recoveryStartForm,recoveryVerifyForm,recoverySetForm];
  accountForms.forEach(form => form.querySelectorAll("input,button").forEach(el => { el.disabled = !apiReady; }));
  if(!apiReady){
    setNotice("Account access is not connected yet. The protected HTTPS API and outbound desktop connector must pass live checks before this page can accept credentials.","warning");
  }else{
    setNotice("Protected HTTPS account service configured. Sign in or recover your existing AERIAL X account.");
  }
})();
