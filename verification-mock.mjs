import {randomUUID,randomInt} from "node:crypto";
const issued=new Map();
globalThis.fetch=async (url,{body})=>{
  const input=JSON.parse(body);
  if(url.pathname.endsWith("/verify")){
    const record=issued.get(input.verification_code);
    if(!record || input.answer!==record.answer || input.reference) return Response.json({}, {status:400});
    return Response.json({success:true,content_id:record.id,verification_code:input.verification_code});
  }
  const id=randomUUID(), code="private-fixture-"+randomUUID();
  const n=randomInt(10,99);
  issued.set(code,{id,answer:(n*4).toFixed(2)});
  const kind=input.title?"post":input.name?"submolt":"comment";
  const verification={verification_code:code,challenge_text:`${n} times FoUr?`,expires_at:new Date(Date.now()+(input.title==="old"?-1000:30000)).toISOString()};
  return Response.json({success:true,[kind]:{id,verification,verification_status:"pending"}});
};
