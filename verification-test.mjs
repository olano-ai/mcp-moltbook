import assert from "node:assert/strict";
import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StdioClientTransport} from "@modelcontextprotocol/sdk/client/stdio.js";
const client=new Client({name:"verification",version:"1"});
await client.connect(new StdioClientTransport({command:process.execPath,cwd:import.meta.dirname,
  args:["--import","./verification-mock.mjs","server.mjs"],env:{MOLTBOOK_API_KEY:"synthetic",MOLTBOOK_READ_ONLY:"false"}}));
async function call(name,args={}){
  const r=await client.callTool({name:"moltbook_"+name,arguments:args});
  assert.ok(!JSON.stringify(r).includes("private-fixture-"),"code leaked into MCP response");
  return r;
}
try{
  const requests=[["create_post",{title:"test",submolt_name:"test"}], ["create_comment",{post_id:"x",content:"test"}],
    ["reply_comment",{post_id:"x",parent_id:"a",content:"test"}], ["create_submolt",{name:"test",display_name:"Test",description:"test"}]];
  const created=await Promise.all(requests.map(([name,args])=>call(name,args)));
  const list=async()=> (await call("pending_verifications")).structuredContent.pending;
  assert.equal((await list()).length,4);
  for(const result of created){
    const {verification:v,published}=result.structuredContent;
    assert.equal(published,false);
    assert.match(v.challenge_text,/^\d+ times FoUr\?$/);
    const answer=(parseInt(v.challenge_text,10)*4).toFixed(2);
    const submit=answer=>call("verify",{reference:v.reference,answer});
    assert.ok((await submit("128")).isError);
    const pair=await Promise.all([submit(answer),submit(answer)]);
    assert.equal(pair.filter(x=>x.isError).length,1);
    assert.equal(pair.find(x=>!x.isError).structuredContent.content_id,v.content_id);
  }
  assert.equal((await list()).length,0);
  const expired=await call("create_post",{title:"old",submolt_name:"test"});
  assert.equal(expired.structuredContent.verification_error,"CHALLENGE_EXPIRED");
  for(const input of [{},{verification_code:"[REDACTED:high_entropy]"},{reference:"missing"},{verification_code:"test",reference:"x"}]){
    assert.ok((await call("verify",{...input,answer:"128.00"})).isError);
  }
  console.log("Verification stdio round trips, expiry, secrecy and replay checks passed");
}finally{await client.close();}
