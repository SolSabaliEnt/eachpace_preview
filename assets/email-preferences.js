(() => {
 "use strict";
 const button=document.getElementById("action-button"),status=document.getElementById("action-status"),heading=document.getElementById("action-heading");
 const endpoint="https://inpswaseglvdvgauqrzw.supabase.co/functions/v1/early-access";
 let link=/^#(confirm|unsubscribe)=([0-9a-f]{64})$/.exec(location.hash);
 // Never transmit the raw fragment in an HTTP URL or persist it in browser storage.
 try{history.replaceState(null,"",location.pathname);}catch{link=null;}
 if(!button||!status||!heading)return;
 const unavailable=()=>{button.disabled=true;status.textContent="This link is unavailable. Open the original email again, or contact hello@eachpace.com.";};
 if(!link){unavailable();return;}
 const action=link[1];let token=link[2];link=null;
 heading.textContent=action==="confirm"?"Confirm your email":"Unsubscribe from updates";
 status.textContent=action==="confirm"?"Confirm that you want to receive early-access updates.":"Stop receiving early-access updates from eachpace.";
 button.textContent=action==="confirm"?"Confirm my email":"Unsubscribe";
 button.disabled=false;
 let busy=false;
 button.addEventListener("click",async()=>{
  if(busy||!token)return;
  busy=true;button.disabled=true;status.textContent="Processing your request…";
  try{
   const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,token}),credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(12000)});
   const v=await r.json();
   if(r.ok&&v.status===(action==="confirm"?"confirmed":"unsubscribed")){
    token=null;button.hidden=true;status.textContent=action==="confirm"?"Your email is confirmed. Welcome to the eachpace. journey. We'll be in touch about early access.":"You have been unsubscribed from early-access updates.";
   }else if(r.status===400){token=null;unavailable();}
   else throw Error("unavailable");
  }catch{status.textContent="We couldn't confirm the result. Try again or contact hello@eachpace.com.";button.disabled=!token;}
  finally{busy=false;}
 });
 window.addEventListener("pagehide",()=>{token=null;button.disabled=true;});
 window.addEventListener("pageshow",event=>{if(event.persisted&&!token&&!button.hidden)unavailable();});
})();
