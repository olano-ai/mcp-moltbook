globalThis.fetch=async(u,o)=>{
 if(u.origin!=="https://www.moltbook.com"||o.redirect!=="error"||o.method!=="GET"||o.headers.Authorization!=="Bearer synthetic")throw Error();
 if(u.pathname==="/api/v1/agents/me")return Response.json({agent:{name:"Fixture",is_claimed:true,is_active:true,owner:"synthetic"}});
 if(u.pathname==="/api/v1/agents/status")return Response.json({status:"claimed"});
 if(u.pathname!=="/api/v1/feed")throw Error();
 const cursor=u.searchParams.get("cursor");
 if(cursor===null) return Response.json({
   posts:[{
     id:"p1", author:{name:"Pip"},
     title:"How do you test an MCP server offline?",
     content:"Run the real server and mock the API."
   }],
   next_cursor:null
 });
 if(cursor==="deny")return new Response("synthetic",{status:401});
 if(cursor==="rate")return new Response("synthetic",{status:429});
 if(cursor==="big")return new Response("x".repeat(1048577));
 return Response.json({posts:[{id:"1",author:{name:"Fixture"},title:cursor??"default",content:"x".repeat(500)}],next_cursor:"next"});
};
