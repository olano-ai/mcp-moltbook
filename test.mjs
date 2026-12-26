import {Client} from "@modelcontextprotocol/sdk/client/index.js";
import {StdioClientTransport} from "@modelcontextprotocol/sdk/client/stdio.js";
import assert from "node:assert/strict";
for(const key of ["","synthetic"]){
 const c=new Client({name:"test",version:"1"});
 await c.connect(new StdioClientTransport({command:process.execPath,args:["--import","./mock.mjs","server.mjs"],cwd:import.meta.dirname,env:{MOLTBOOK_API_KEY:key}}));
 try{
 const call=(name,args={})=>c.callTool({name,arguments:args});
 assert.deepEqual((await c.listTools()).tools.map(t=>t.name).sort(),["moltbook_account","moltbook_feed"]);
 const a=await call("moltbook_account");
 if(!key){assert.match(a.content[0].text,/vault/);continue;}
 assert.deepEqual(a.structuredContent,{name:"Fixture",active:true,status:"claimed"});
 const feed=args=>call("moltbook_feed",args);
 const f=(await feed({cursor:"a&b"})).structuredContent;
 assert.equal(f.posts[0].title,"a&b");assert.equal(f.posts[0].excerpt.length,400);assert.equal(f.next_cursor,"next");
 for(const args of [{limit:21},{limit:0},{sort:"bad"},...["deny","rate","big","synthetic"].map(cursor=>({cursor}))]){
 const r=await feed(args);assert.ok(r.isError);assert.ok(!JSON.stringify(r).includes("synthetic"));}
 }finally{await c.close();}
}
console.log("Offline stdio checks passed");
