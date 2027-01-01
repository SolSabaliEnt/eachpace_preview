(() => {
 "use strict";
 const form=document.getElementById("early-access-form"), fields=document.getElementById("registration-fields"), status=document.getElementById("registration-status"), feedback=document.getElementById("registration-feedback"), submit=document.getElementById("registration-submit");
 const endpoint="https://inpswaseglvdvgauqrzw.supabase.co/functions/v1/early-access";
 if(!form||!fields||!status||!feedback||!submit)return;
 let opened=false,busy=false;
 function availability(text){status.textContent=text;}
 function resultMessage(text){feedback.textContent=text;}
 function showResult(){feedback.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"});}
 async function request(method,payload){
  const response=await fetch(endpoint,{method,credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(method==="POST"?40000:12000),...(method==="POST"?{headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}:{})});
  const result=await response.json();return {ok:response.ok,status:result.status};
 }
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(!opened||busy||!form.reportValidity())return;
  const data=new FormData(form);
  const payload={first:String(data.get("first")||""),email:String(data.get("email")||""),role:String(data.get("role")||""),organization:String(data.get("organization")||""),pilot:data.has("pilot"),adult:data.has("adult"),consent:data.has("consent")};
  busy=true;fields.disabled=true;submit.textContent="Submitting…";resultMessage("Submitting your interest…");
  try{
   const result=await request("POST",payload);
   if(result.ok&&result.status==="accepted"){form.reset();resultMessage("Registration received. Thank you for your interest in eachpace. If a confirmation email is available, check your inbox. Need help? hello@eachpace.com.");}
   else if(result.status==="closed"){opened=false;availability("Early-access registration is currently closed.");resultMessage("Early-access registration is currently closed.");}
   else if(result.status==="limited"){resultMessage("Registration is temporarily busy. Please try again later.");}
   else if(result.status==="invalid"){resultMessage("Please check your information and consent, then try again.");}
   else{resultMessage("We couldn't confirm your registration. Please try again.");}
  }catch{resultMessage("We couldn't confirm your registration. Please try again.");}
  finally{busy=false;fields.disabled=!opened;submit.textContent="Join early access";showResult();}
 });
 request("GET").then(result=>{
  opened=result.ok&&result.status==="open";fields.disabled=!opened;
  availability(opened?"Join the early-access interest list. No payment or commitment.":result.status==="closed"?"Early access opens soon. We look forward to welcoming you.":"Registration is temporarily unavailable. Please try again later.");
 }).catch(()=>availability("Registration is temporarily unavailable. Please try again later."));
})();
