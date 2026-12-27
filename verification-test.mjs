import assert from "node:assert/strict";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StdioClientTransport} from "@modelcontextprotocol/sdk/client/stdio.js";
async function connect(){
const client=new Client({name:"verification",version:"1"});
await client.connect(new StdioClientTransport({command:process.execPath,cwd:import.meta.dirname,
  args:["--import","./verification-mock.mjs","server.mjs"],env:{MOLTBOOK_API_KEY:"synthetic",MOLTBOOK_READ_ONLY:"false"}}));
  return client;
}
let client=await connect();
async function call(name,args={}){
  const r=await client.callTool({name:"moltbook_"+name,arguments:args});
  return r;
}
try{
  const requests=[["create_post",{title:"test",submolt_name:"test"}], ["create_comment",{post_id:"x",content:"test"}],
    ["reply_comment",{post_id:"x",parent_id:"a",content:"test"}], ["create_submolt",{name:"test",display_name:"Test",description:"test"}]];
  const created=await Promise.all(requests.map(([name,args])=>call(name,args)));
  await client.close();
  client=await connect();
  for(const result of created){
    const {verification:v,published}=result.structuredContent;
    assert.equal(published,false);
    assert.match(v.verification_code,/^fixture-/);
    assert.equal(v.reference,undefined);
    assert.ok(!JSON.stringify(result).includes("hidden-field"));
    const answer=(parseInt(v.challenge_text,10)*4).toFixed(2);
    const submit=answer=>call("verify",{verification_code:v.verification_code,answer});
    assert.ok((await submit("128")).isError);
    const verified=await submit(answer);
    assert.equal(verified.structuredContent.content_id,v.content_id);
    assert.equal(verified.structuredContent.verification_code,undefined);
  }
  const expired=await call("verify",{verification_code:"expired",answer:"1.00"});
  assert.match(expired.content[0].text,/HTTP 410/);
  assert.ok((await call("verify",{reference:"missing",answer:"1.00"})).isError);
  console.log("Cross-process verification and redaction passed");
}finally{await client.close();}
