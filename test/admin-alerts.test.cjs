const {test}=require("node:test");
const assert=require("node:assert/strict");
const {queue}=require("../lib/mail.cjs");
const {OWNER,manage}=require("../lib/accounts.cjs");
const {transitionRide,canTransition}=require("../lib/rides.cjs");

test("both super admins can manage staff, but cannot disable or reset each other",async()=>{
  const staff = {email:"staff@example.com",is_super_admin:false};
  const primary = {email:OWNER};
  const second = {email:"second@example.com",is_super_admin:true};
  const change = {email:staff.email,action:"save_admin",password:"example-for-tests",is_super_admin:true};
  await assert.rejects(manage(null,staff,change),{status:403});
  const sql = async (parts,email)=>{
    assert.match(parts.join("?"),/where .*not (admin_accounts\.)?is_super_admin/);
    return email===staff.email ? [{email}] : [];
  };
  for(const actor of [primary,second]){
    for(const action of ["save_admin","disable_admin"]){
      assert.deepEqual(await manage(sql,actor,{...change,action}),{email:staff.email});
      await assert.rejects(manage(sql,actor,{...change,action,email:OWNER}),{status:400});
      await assert.rejects(manage(sql,actor,{...change,action,email:second.email}),{status:403});
    }
  }
});

test("session and admin list use the authenticated account role, not request fields",async t=>{
  const db = require("../lib/db.cjs");
  const security = require("../lib/security.cjs");
  const accounts = [{email:OWNER},{email:"second@example.com",is_super_admin:true},{email:"staff@example.com"}];
  const sql = async parts => parts[0].includes("notification_outbox") ? [{pending:0}] : accounts;
  t.mock.method(db,"databaseConfigured",()=>true);
  t.mock.method(db,"withDatabase",fn=>fn(sql));
  const current = t.mock.method(security,"currentAdmin",async()=>null);
  const session = require("../api/admin-session.js");
  const data = require("../api/admin-data.js");
  const before = process.env.ADMIN_SESSION_SECRET;
  process.env.ADMIN_SESSION_SECRET = "test";
  t.after(()=>{if(before===undefined) delete process.env.ADMIN_SESSION_SECRET; else process.env.ADMIN_SESSION_SECRET=before;});
  for(const [index,account] of [...accounts,null].entries()){
    current.mock.mockImplementation(async()=>account);
    const req={method:"GET",url:"/api/admin-data?resource=admins",body:{is_super_admin:true}};
    const res={status(n){this.code=n;return this;},json(value){this.body=value;}};
    await session(req,res);
    assert.equal(res.body.superAdmin,index<2);
    await data(req,res);
    assert.equal(res.code,index<2?200:account?403:401);
    if(index<2) assert.deepEqual(res.body.admins.map(a=>a.superAdmin),[true,true,false]);
  }
});
test("rejection and cancellation require reasons and cannot be reversed",async()=>{
  const sql={begin:cb=>cb(async()=>[{status:"requested"}])};
  for(const toStatus of ["rejected","cancelled"]){
    await assert.rejects(transitionRide(sql,{toStatus,actorType:"admin",metadata:{reason:"  "},adminOverride:true}),{status:400});
    assert.equal(canTransition(toStatus,"confirmed"),false);
  }
});
test("booking, rejection, cancellation and risk alerts use the operations outbox",async()=>{
  const rows=[];
  const tx=(_, ...values)=>rows.push(values);
  tx.json=x=>x;
  for(const event of ["booking_created","dispatch_offer_rejected","rejected","request_cancel","cancelled","risk_alert"]){
    await queue(tx,{id:"894a6979-795a-4489-8ccf-c40ef230a818",reference:"TEST",scheduled_at:new Date()},event,"actor","Reason <example>");
    const row=rows.at(-1);
    assert.equal(row[1],OWNER);
    assert.match(row[3].text,/Reason/);
    assert.match(row[3].html,/Reason &lt;example&gt;/);
    assert.ok(row[3].html.includes('href="https://aurora-transfers.com/admin/?ride=894a6979-795a-4489-8ccf-c40ef230a818"'));
    assert.ok(!row[3].html.includes("/track/"));
  }
  for(const event of ["confirmed","accepted","assigned","completed"]) await assert.rejects(queue(tx,{},event));
  assert.equal(rows.length,6);
});
