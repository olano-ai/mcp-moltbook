globalThis.fetch=async (url,{method,headers,redirect,body})=>{
  if(url.origin!=="https://www.moltbook.com" || redirect!=="error") throw Error();
  if(url.pathname==="/api/v1/agents/register"){
    if(headers.Authorization || method!=="POST") throw Error();
    return Response.json({agent:{api_key:"fixture-private",claim_url:"fixture-claim"}});
  }
  if(headers.Authorization!=="Bearer synthetic") throw Error();
  if(url.pathname.endsWith("setup-owner-email") && JSON.parse(body).email!=="test@example.org") throw Error();
  return Response.json({method,path:url.pathname,query:Object.fromEntries(url.searchParams),payload:JSON.parse(body??"{}"),api_key:"fixture-private"});
};
