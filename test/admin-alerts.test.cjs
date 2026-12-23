const {test}=require("node:test");
const assert=require("node:assert/strict");
const {queue}=require("../lib/mail.cjs");
const {OWNER,manage}=require("../lib/accounts.cjs");
const {transitionRide,canTransition}=require("../lib/rides.cjs");

test("only owner manages access; owner cannot be disabled",async()=>{
  await assert.rejects(manage(null,"user@example.com",{email:"third@example.com"}),{status:403});
  await assert.rejects(manage(null,OWNER,{email:OWNER,action:"disable_admin"}),{status:400});
});
test("rejection and cancellation require reasons and cannot be reversed",async()=>{
  const sql={begin:cb=>cb(async()=>[{status:"requested"}])};
  for(const toStatus of ["rejected","cancelled"]){
    await assert.rejects(transitionRide(sql,{toStatus,actorType:"admin",metadata:{reason:"  "},adminOverride:true}),{status:400});
    assert.equal(canTransition(toStatus,"confirmed"),false);
  }
});
test("only booking, rejection and cancellation alerts go to owner",async()=>{
  const rows=[];
  const tx=(_, ...values)=>rows.push(values);
  tx.json=x=>x;
  for(const event of ["booking_created","dispatch_offer_rejected","rejected","request_cancel","cancelled"]){
    await queue(tx,{id:"894a6979-795a-4489-8ccf-c40ef230a818",reference:"TEST",scheduled_at:new Date()},event,"actor","Reason <example>");
    const row=rows.at(-1);
    assert.equal(row[1],OWNER);
    assert.match(row[3].text,/Reason/);
    assert.match(row[3].html,/Reason &lt;example&gt;/);
    assert.ok(row[3].html.includes('href="https://aurora-transfers.com/admin/?ride=894a6979-795a-4489-8ccf-c40ef230a818"'));
    assert.ok(!row[3].html.includes("/track/"));
  }
  for(const event of ["confirmed","accepted","assigned","completed"]) await assert.rejects(queue(tx,{},event));
  assert.equal(rows.length,5);
});
