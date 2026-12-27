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
  const accountState = document.getElementById("account-state");
  const details = document.getElementById("account-details");
  const loginForm = document.getElementById("login-form");
  const registerForm = document.getElementById("register-form");
  const verifyForm = document.getElementById("verify-form");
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
  function clearSession(){webToken=null;accountPanel.hidden=true;details.replaceChildren();accountState.textContent="No active web session.";}
  function showChallenge(result){const challenge=result?.challenge;if(!challenge||typeof challenge.challenge_id!=="string")throw new Error("VERIFICATION_CHALLENGE_MISSING");challengeId=challenge.challenge_id;verifyPanel.hidden=false;verifyForm.querySelector("input[name=code]").focus();}
  function addDetail(label,value){const box=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=label;dd.textContent=String(value??"");box.append(dt,dd);details.append(box);}
  async function completeSession(result){
    const token=result?.web_session?.access_token;
    if(typeof token!=="string"||token.length<24)throw new Error("CANONICAL_WEB_SESSION_NOT_ISSUED");
    webToken=token;
    const [session,link]=await Promise.all([api("/v1/web/session"),api("/v1/web/account-link")]);
    if(!link.linked||link.email_only_matching!==false||link.canonical_account_id!==session.account_id)throw new Error("CANONICAL_ACCOUNT_LINK_NOT_CONFIRMED");
    accountPanel.hidden=false;verifyPanel.hidden=true;loginForm.hidden=true;details.replaceChildren();
    accountState.textContent="Verified. This web session is bound to your existing canonical AERIAL X account.";
    addDetail("Canonical account ID",session.account_id);
    addDetail("Account role",session.role);
    addDetail("Destination",session.dashboard_destination);
    addDetail("Account binding",link.link_method);
    addDetail("Session expiry (UTC)",session.expires_at);
    setNotice("Account verified and linked. Your browser token remains in memory only.","success");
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
    setNotice("Account access is not connected yet. The protected HTTPS API and outbound desktop connector must pass live checks before this page can accept credentials.","warning");
  }else{
    setNotice("Protected HTTPS account service configured. Sign in with your existing desktop account.");
  }
})();
