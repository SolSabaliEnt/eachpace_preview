import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";
const source=readFileSync(new URL("../assets/early-access.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
test("persistent live feedback follows the submit button outside the disabled fieldset",()=>{
 assert.match(html,/<button class="cta" id="registration-submit" type="submit">Join early access<\/button><\/fieldset><p class="status registration-feedback" id="registration-feedback" role="status" aria-live="polite" aria-atomic="true"><\/p><\/form>/);
});
async function fixture(result){
 let handler,reset=0,scroll=0,posts=0;
 const feedback={textContent:"",scrollIntoView(options){assert.equal(options.block,"nearest");scroll++;}};
 const status={textContent:""},fields={disabled:true},submit={textContent:"Join early access"};
 const form={addEventListener(name,fn){assert.equal(name,"submit");handler=fn;},reportValidity:()=>true,reset(){reset++;}};
 const nodes={"early-access-form":form,"registration-fields":fields,"registration-status":status,"registration-feedback":feedback,"registration-submit":submit};
 let resolvePost;
 runInNewContext(source,{document:{getElementById:id=>nodes[id]},FormData:class{get(k){return {email:"test@example.invalid",role:"rbt"}[k]??""}has(k){return ["adult","consent"].includes(k)}},AbortSignal:{timeout:()=>null},fetch:async(url,options)=>{if(options.method==="GET")return {ok:true,json:async()=>({status:"open"})};posts++;return new Promise((resolve,reject)=>{resolvePost=()=>result==="network"?reject(Error("offline")):resolve({ok:result==="accepted",json:async()=>({status:result})});});}});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(fields.disabled,false);assert.equal(feedback.textContent,"");
 const pending=handler({preventDefault(){}});
 assert.equal(submit.textContent,"Submitting…");assert.equal(fields.disabled,true);assert.match(feedback.textContent,/Submitting/);
 await handler({preventDefault(){}});assert.equal(posts,1);
 resolvePost();await pending;
 return {feedback:feedback.textContent,status:status.textContent,disabled:fields.disabled,label:submit.textContent,reset,scroll};
}
test("successful registration shows acknowledgment beside restored button and resets only on success",async()=>{
 const v=await fixture("accepted");assert.match(v.feedback,/^Registration received/);assert.match(v.status,/Join the early-access/);assert.equal(v.disabled,false);assert.equal(v.label,"Join early access");assert.equal(v.reset,1);assert.equal(v.scroll,1);
});
test("errors appear near the button, preserve form and prevent false success",async()=>{
 for(const state of ["closed","limited","invalid","network"]){const v=await fixture(state);assert.ok(v.feedback);assert.doesNotMatch(v.feedback,/Registration received/);assert.equal(v.reset,0);assert.equal(v.scroll,1);assert.equal(v.disabled,state==="closed");}
});
