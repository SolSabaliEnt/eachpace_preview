(() => {
 "use strict";
 const form=document.getElementById("early-access-form"), fields=document.getElementById("registration-fields"), status=document.getElementById("registration-status");
 const endpoint="https://inpswaseglvdvgauqrzw.supabase.co/functions/v1/early-access";
 if(!form||!fields||!status)return;
 let opened=false,busy=false;
 function message(text){status.textContent=text;}
 async function request(method,payload){
  const response=await fetch(endpoint,{method,credentials:"omit",redirect:"error",cache:"no-store",referrerPolicy:"no-referrer",signal:AbortSignal.timeout(method==="POST"?40000:12000),...(method==="POST"?{headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)}:{})});
  const result=await response.json();return {ok:response.ok,status:result.status};
 }
 form.addEventListener("submit",async event=>{
  event.preventDefault();
  if(!opened||busy||!form.reportValidity())return;
  const data=new FormData(form);
  const payload={first:String(data.get("first")||""),email:String(data.get("email")||""),role:String(data.get("role")||""),organization:String(data.get("organization")||""),pilot:data.has("pilot"),adult:data.has("adult"),consent:data.has("consent")};
  busy=true;fields.disabled=true;message("Submitting your interest…");
  try{
   const result=await request("POST",payload);
   if(result.ok&&result.status==="accepted"){form.reset();message("Thank you for your interest in eachpace. Your request was received. If a confirmation email is available, check your inbox to verify your address. If you need help, contact hello@eachpace.com.");}
   else if(result.status==="closed"){opened=false;message("Early-access registration is currently closed.");}
   else if(result.status==="limited"){message("Registration is temporarily busy. Please try again later.");}
   else if(result.status==="invalid"){message("Please check your information and consent, then try again.");}
   else{message("We couldn't confirm your registration. Please try again.");}
  }catch{message("We couldn't confirm your registration. Please try again.");}
  finally{busy=false;fields.disabled=!opened;}
 });
 request("GET").then(result=>{
  opened=result.ok&&result.status==="open";fields.disabled=!opened;
  message(opened?"Join the early-access interest list. No payment or commitment.":result.status==="closed"?"Early access opens soon. We look forward to welcoming you.":"Registration is temporarily unavailable. Please try again later.");
 }).catch(()=>message("Registration is temporarily unavailable. Please try again later."));
})();
