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
  const notice = document.getElementById("notice");
  const verifyPanel = document.getElementById("verify-panel");
  const accountPanel = document.getElementById("account-panel");
  const servicePreview = document.getElementById("service-preview");
  const accountState = document.getElementById("account-state");
  const details = document.getElementById("account-details");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const verifyForm = document.getElementById("verify-form");
  const updatesPanel = document.getElementById("updates-panel");
  const publicUpdatesNote = document.getElementById("public-updates-note");
  const notificationShortcut = document.getElementById("notification-shortcut");
  const notificationBadge = document.getElementById("notification-badge");
  const notificationsUnread = document.getElementById("notifications-unread");
  const notificationsStatus = document.getElementById("notifications-status");
  const notificationList = document.getElementById("notification-list");
  const notificationsRefreshButton = document.getElementById("notifications-refresh");
  const notificationPreferencesForm = document.getElementById("notification-preferences-form");
  const recoveryPanel = document.getElementById("recovery-panel");
  const recoveryStartForm = document.getElementById("recovery-start-form");
  const recoveryVerifyForm = document.getElementById("recovery-verify-form");
  const recoverySetForm = document.getElementById("recovery-set-form");
  const resendCodeButton = document.getElementById("resend-code");
  let recoveryChallengeId = null;
  const installIntent = new URLSearchParams(window.location.search).get("install") === "link";
  let notificationPollHandle = null;
  const setNotice = (message,kind="info") => { notice.textContent=message; notice.dataset.kind=kind; };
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
    notificationList.replaceChildren();
    details.replaceChildren();
    accountState.textContent="No active web session.";
  }
  function showChallenge(result){const challenge=result?.challenge;if(!challenge||typeof challenge.challenge_id!=="string")throw new Error("VERIFICATION_CHALLENGE_MISSING");challengeId=challenge.challenge_id;verifyPanel.hidden=false;verifyForm.querySelector("input[name=code]").focus();}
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
    addDetail("Account binding",link.link_method);
    addDetail("Session expiry (UTC)",session.expires_at);
    setNotice("Account verified and linked. Your browser token remains in memory only.","success");
    if (window.parent !== window) {
      if (installIntent) {
        try {
          setNotice("Account verified. Requesting a secure AERIAL X LINK installation handoff…");
          const handoff = await api("/v1/web/link-install/grant",{method:"POST",body:{}});
          const target = new URL(String(handoff.redirect_url || ""));
          const allowed = target.protocol === "https:" &&
            target.hostname === "aerial-x-web-platforms.github.io" &&
            target.pathname === "/aerial-x-link-download/" &&
            !target.username && !target.password && !target.search &&
            /^#grant=[A-Za-z0-9_-]{32,256}$/.test(target.hash);
          if (!allowed) throw new Error("INSTALL_REDIRECT_REJECTED");
          setNotice("Account verified. Redirecting to the Official Release Centre for processing.","success");
          window.parent.postMessage({type:"AERIAL_X_LINK_INSTALL_REDIRECT",url:target.href},window.location.origin);
        } catch (error) {
          setNotice(error.message || "LINK_INSTALL_AUTHORIZATION_UNAVAILABLE","error");
        }
      } else {
        window.parent.postMessage({type:"AERIAL_X_AUTHENTICATED"},window.location.origin);
      }
    }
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
      showChallenge(result);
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
      showChallenge(result);
      setNotice("Credentials accepted by the canonical authority. Complete the email/SMS verification step.","success");
      loginForm.reset();
    }catch(error){setNotice(error.message||"SIGN_IN_FAILED","error");}
    finally{button.disabled=!apiReady;}
  });
  document.getElementById("show-register").addEventListener("click",()=>{
    recoveryPanel.hidden=true;
    document.getElementById("register-details").open=true;
    document.getElementById("register-details").scrollIntoView({behavior:"smooth",block:"start"});
    document.getElementById("register-details").querySelector("input")?.focus();
  });
  document.getElementById("show-recovery").addEventListener("click",()=>{
    loginForm.hidden=true;
    document.getElementById("register-details").open=false;
    recoveryPanel.hidden=false;
    recoveryVerifyForm.hidden=true;
    recoverySetForm.hidden=true;
    recoveryStartForm.hidden=false;
    recoveryStartForm.querySelector("input")?.focus();
  });
  document.getElementById("back-to-login").addEventListener("click",()=>{
    recoveryPanel.hidden=true;
    loginForm.hidden=false;
    loginForm.querySelector('input[name="identifier"]')?.focus();
  });
  recoveryStartForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=recoveryStartForm.querySelector('button[type="submit"]');
    button.disabled=true;
    try{
      const data=Object.fromEntries(new FormData(recoveryStartForm).entries());
      const result=await api("/v1/web/password-recovery/start",{method:"POST",body:{destination:data.destination}});
      const challenge=result?.challenge?.challenge_id;
      if(typeof challenge==="string"&&challenge.length>=8){
        recoveryChallengeId=challenge;
        recoveryVerifyForm.hidden=false;
        recoveryVerifyForm.querySelector('input[name="code"]')?.focus();
      }
      setNotice("If the account details match an eligible account, recovery instructions will be sent to its registered channel.","success");
    }catch(error){setNotice(error.message||"RECOVERY_REQUEST_UNAVAILABLE","error");}
    finally{button.disabled=!apiReady;}
  });
  recoveryVerifyForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=recoveryVerifyForm.querySelector('button[type="submit"]');
    button.disabled=true;
    try{
      if(!recoveryChallengeId)throw new Error("RECOVERY_CHALLENGE_MISSING");
      const data=Object.fromEntries(new FormData(recoveryVerifyForm).entries());
      const result=await api("/v1/web/password-recovery/verify",{method:"POST",body:{challenge_id:recoveryChallengeId,code:data.code}});
      if(result?.success!==true&&result?.state!=="password_change_required")throw new Error(result?.code||"RECOVERY_VERIFICATION_FAILED");
      recoverySetForm.hidden=false;
      recoveryVerifyForm.hidden=true;
      recoverySetForm.querySelector('input[name="password"]')?.focus();
      setNotice("Recovery verified. Set a new password to finish restoring access.","success");
    }catch(error){setNotice(error.message||"RECOVERY_VERIFICATION_FAILED","error");}
    finally{button.disabled=false;}
  });
  recoverySetForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=recoverySetForm.querySelector('button[type="submit"]');
    button.disabled=true;
    try{
      if(!recoveryChallengeId)throw new Error("RECOVERY_CHALLENGE_MISSING");
      const data=Object.fromEntries(new FormData(recoverySetForm).entries());
      if(data.password!==data.password_confirm)throw new Error("PASSWORD_CONFIRMATION_MISMATCH");
      const result=await api("/v1/web/password-recovery/set",{method:"POST",body:{challenge_id:recoveryChallengeId,password:data.password}});
      if(result?.success!==true)throw new Error(result?.code||"PASSWORD_RESET_FAILED");
      recoveryChallengeId=null;
      recoverySetForm.reset();
      recoveryStartForm.reset();
      recoveryPanel.hidden=true;
      loginForm.hidden=false;
      setNotice("Your password was changed and existing sessions were revoked. You can now sign in.","success");
      loginForm.querySelector('input[name="identifier"]')?.focus();
    }catch(error){setNotice(error.message||"PASSWORD_RESET_FAILED","error");}
    finally{button.disabled=false;}
  });
  resendCodeButton?.addEventListener("click",async()=>{
    if(!challengeId){setNotice("There is no active verification request to resend.","warning");return;}
    resendCodeButton.disabled=true;
    try{
      const result=await api("/v1/web/resend",{method:"POST",body:{challenge_id:challengeId}});
      if(result?.success===false)throw new Error(result?.code||"RESEND_NOT_AVAILABLE");
      setNotice("A new verification code has been requested through the registered channel.","success");
    }catch(error){setNotice(error.message||"RESEND_FAILED","error");}
    finally{resendCodeButton.disabled=false;}
  });
  verifyForm.addEventListener("submit",async event=>{
    event.preventDefault();
    const button=verifyForm.querySelector("button[type=submit]");button.disabled=true;
    setNotice("Verifying account ownership…");
    try{
      const data=Object.fromEntries(new FormData(verifyForm).entries());
      const result=await api("/v1/web/verify",{method:"POST",body:{challenge_id:challengeId,code:data.code}});
      await completeSession(result);
      verifyForm.reset();
    }catch(error){setNotice(error.message||"ACCOUNT_VERIFICATION_FAILED","error");}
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
  if(!apiReady){
    loginForm.querySelectorAll("input,button").forEach(el=>el.disabled=true);
    registerForm.querySelectorAll("input,button").forEach(el=>el.disabled=true);
    recoveryPanel.querySelectorAll("input,button").forEach(el=>el.disabled=true);
    setNotice("Account access is not connected yet. The protected HTTPS API and outbound desktop connector must pass live checks before this page can accept credentials.","warning");
  }else{
    setNotice("Protected HTTPS account service configured. Sign in with your existing desktop account.");
  }
})();
