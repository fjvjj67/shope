// Realtime reconnect must not loop: realtime-js calls the subscribe callback with 'CLOSED' when WE remove a channel.
// Before the fix that CLOSED was treated as a new failure -> reopen every 3s -> full reload + redraw forever.
const fs=require('fs'),path=require('path');
let pass=0,fail=0;const ok=(c,m)=>{c?pass++:(fail++,console.log('FAIL',m))};
global.document={addEventListener(){},visibilityState:'hidden'};global.window={addEventListener(){}};
if(!global.crypto)global.crypto=require('crypto').webcrypto;
let created=0,fetches=0;
const sb={
  channel(){created++;const ch={cb:null,on(){return ch},subscribe(cb){ch.cb=cb;const n=created;setTimeout(()=>cb(n===1?'TIMED_OUT':'SUBSCRIBED'),20);return ch}};return ch},
  async removeChannel(ch){await new Promise(r=>setTimeout(r,10));ch.cb('CLOSED')},
  from(){fetches++;const q={select:()=>q,eq:()=>q,order:()=>q,range:async()=>({data:[],error:null})};return q}
};
const makeDb=new Function(fs.readFileSync(path.join(__dirname,'../js/db.js'),'utf8')+';return makeDb')();
makeDb(sb).collection('orders').onSnapshot(()=>{});
setTimeout(()=>{
  ok(created===2,'one drop -> exactly one new channel, got '+created);
  ok(fetches<=2,'no repeated full reloads, got '+fetches);
  console.log('PASS',pass,'FAIL',fail);process.exit(0)},10000);
