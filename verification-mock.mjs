globalThis.fetch=async (url,{body})=>{
  const input=JSON.parse(body);
  if(url.pathname.endsWith("/verify")){
    if(input.verification_code==="expired") return Response.json({}, {status:410});
    if(!/^fixture-\w+$/.test(input.verification_code) || input.answer!=="128.00" || Object.keys(input).length!==2)
      return Response.json({}, {status:400});
    return Response.json({success:true,content_id:input.verification_code.slice(8),verification_code:input.verification_code});
  }
  const kind=input.title?"post":input.name?"submolt":"comment";
  const id=input.parent_id?"reply":kind;
  const verification={verification_code:`fixture-${id}`,challenge_text:"32 times FoUr?",expires_at:new Date(Date.now()+30000).toISOString()};
  return Response.json({success:true,[kind]:{id,verification,verification_status:"pending",api_key:"hidden-field",verification_code:"hidden-field"}});
};
