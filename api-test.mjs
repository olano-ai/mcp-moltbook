import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StdioClientTransport} from "@modelcontextprotocol/sdk/client/stdio.js";
import {spawn} from "node:child_process";
import assert from "node:assert/strict";
import {routes} from "./routes.mjs";
const args=["--import","./api-mock.mjs","server.mjs"],cwd=import.meta.dirname;
const values={email:"test@example.org",answer:"10.00",kind:"role",confirm:true};
for(const readOnly of [true,false]){
  const c=new Client({name:"suite",version:"1"});
  await c.connect(new StdioClientTransport({command:process.execPath,args,cwd,env:{MOLTBOOK_API_KEY:"synthetic",MOLTBOOK_READ_ONLY:String(readOnly)}}));
  try{
    const tools=(await c.listTools()).tools;
    assert.equal(tools.length,readOnly?18:46);
    const call=(name,input)=>c.callTool({name:"moltbook_"+name,arguments:input});
    if(readOnly){
      assert.ok(tools.every(t=>t.annotations.readOnlyHint));
      assert.ok((await call("upvote_post",{post_id:"x"})).isError);continue;
    }
    for(const {name,method,path,defaults,confirm} of routes){
      const t=tools.find(t=>t.name==="moltbook_"+name);
      assert.equal(t.annotations.readOnlyHint,method==="GET");
      const input=Object.fromEntries((t.inputSchema.required??[]).map(k=>[k,values[k]??"fixture"]));
      if(name==="verify") input.verification_code="fixture";
      if(method==="PATCH") input.description="updated";
      if(name==="search") input.cursor="x&y";
      if(confirm) assert.ok((await call(name,{...input,confirm:false})).isError);
      const result=await call(name,input);
      if(name==="register"){assert.ok(result.isError);continue;}
      const expected={...input,...defaults};delete expected.confirm;delete expected.email;delete expected.verification_code;
      const target=path.replace(/:(\w+)/g,(_,k)=>{delete expected[k];return "fixture";});
      assert.deepEqual(result.structuredContent,{method,path:"/api/v1/"+target,query:method==="GET"?expected:{},payload:method==="GET"?{}:expected},name);
    }
    for(const input of [{post_id:"x"},{post_id:"..",confirm:true}]) assert.ok((await call("delete_post",input)).isError);
  }finally{await c.close();}
}
// Private launcher channel: fixture credentials must never reach the MCP stream.
const child=spawn(process.execPath,args,{cwd,env:{MOLTBOOK_REGISTER_FD:"3"},stdio:["pipe","pipe","inherit","pipe"]});
let record="",output="";
child.stdio[3].on("data",d=>record+=d);
child.stdout.on("data",d=>{output+=d;if(output.includes("\n")) child.stdin.end();});
child.stdin.write(JSON.stringify({jsonrpc:"2.0",id:1,method:"tools/call",params:{name:"moltbook_register",arguments:{name:"demo",description:"test",confirm:true}}})+"\n");
const timer=setTimeout(()=>child.kill(),5000);
await new Promise(resolve=>child.on("close",resolve));clearTimeout(timer);
assert.equal(JSON.parse(output).result.structuredContent.registered,true);
assert.ok(!output.includes("fixture-"));assert.equal(JSON.parse(record).api_key,"fixture-private");
console.log("Read/write routing, validation, private registration and read-only checks passed");
