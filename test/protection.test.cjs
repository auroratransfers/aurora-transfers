const {test}=require("node:test");
const assert=require("node:assert/strict");
const {redact,gpsMatch,contact,review}=require("../lib/protection.cjs");
const {sendTeamMail}=require("../lib/mail.cjs");
const {OWNER}=require("../lib/accounts.cjs");
const {riderNotice}=require("../lib/booking-email.cjs");

test("booking contact data stays masked even in fleet and panic details",()=>{
  const row={rider_phone:"+123456789",rider_email:"test@example.invalid",tracking_token_hash:"secret"};
  const response=redact({ride:{...row},rides:[{...row}],fleet:[{...row}],incidents:[{details:{...row}}],watches:[{...row}]});
  assert.doesNotMatch(JSON.stringify(response),/123456789|example.invalid|secret/);
  assert.equal(response.ride.rider_phone,"*** *** 89");
});

test("call clicks use the authenticated actor, and ordinary access ends with the ride",async()=>{
  let status="confirmed";
  const logs=[];
  const tx=async (parts,...values)=>{
    if(parts[0].includes("insert into ride_events")) logs.push(values);
    if(parts[0].includes("select count")) return [{total:1}];
    return [{id:"id",phone:"12345",status}];
  };
  tx.json=x=>x;
  const sql={begin:fn=>fn(tx)},admin={email:"user@example.invalid"};
  const input={channel:"call",rideId:"id",actor:OWNER};
  assert.equal((await contact(sql,admin,input)).value,"12345");
  assert.equal(logs[0][3],admin.email);
  assert.equal(logs[0].at(-1).channel,"call");
  status="cancelled";
  await assert.rejects(contact(sql,admin,input),{status:403});
  await assert.rejects(contact(sql,admin,{...input,channel:"anything"}),{status:400});
  assert.equal(logs.length,1);
});

test("GPS excludes inaccurate, missing, distant and out-of-window points",()=>{
  const ride={scheduled_at:"2028-03-01T12:00Z",cancelled_at:"2028-02-20T11:00Z",pickup_lat:42,pickup_lng:18,destination_lat:43,destination_lng:19};
  const point={latitude:42,longitude:18,accuracy:20,recordedAt:new Date(ride.scheduled_at)};
  assert.equal(gpsMatch(ride,point),"pickup");
  assert.equal(gpsMatch(ride,{...point,latitude:43,longitude:19}),"route");
  assert.equal(gpsMatch({...ride,pickup_lat:null},point),undefined);
  for(const change of [{accuracy:null},{accuracy:101},{latitude:41},{recordedAt:new Date("2028-03-01T14:00Z")}]){
    assert.equal(gpsMatch(ride,{...point,...change}),undefined);
  }
});

test("private review invitations are localized, separated from tracking and cannot be submitted twice",async()=>{
  for(const lang of ["hr","en","fr","de"]){
    const mail=riderNotice({reference:"DEMO",scheduled_at:new Date(),status:"cancelled"},lang,"closure_review","test");
    for(const choice of ["yes","disputed","outside"]) assert.ok(mail.html.includes("/track/review/?lang="+lang+"#"+choice+"=test"));
    assert.doesNotMatch(mail.html,/\/admin\/|\?token=|undefined/);
  }
  const sql={begin:fn=>fn(async()=>[{id:1}])};
  await assert.rejects(review(sql,"test","yes"),{status:409});
  await assert.rejects(review(sql,"test","unknown"),{status:400});
});

test("only super admins can mail active staff; each receives a separate message, excluding the sender on group mail",async t=>{
  const env={RESEND_API_KEY:"fixture",BOOKING_FROM_EMAIL:"test@example.invalid"};
  for(const [name,value] of Object.entries(env)){
    const before=process.env[name];
    process.env[name]=value;
    t.after(()=>{if(before===undefined)delete process.env[name];else process.env[name]=before;});
  }
  const team=[{email:OWNER},{email:"second@example.invalid",is_super_admin:true},{email:"staff@example.invalid"}];
  const sql=async parts=>{assert.match(parts[0],/where enabled/);return team;};
  const data={requestId:"0123456789abcdef",subject:"Meeting",message:"<script>\nTest",to:"all"};
  let batch;
  t.mock.method(global,"fetch",async(url,options)=>{
    assert.equal(url,"https://api.resend.com/emails/batch");
    batch=JSON.parse(options.body);
    return {ok:true,json:async()=>({data:batch.map(()=>({id:"ok"}))})};
  });
  for(const admin of team.slice(0,2)){
    await sendTeamMail(sql,admin,data);
    assert.deepEqual(batch.map(msg=>msg.to),team.filter(a=>a!==admin).map(a=>[a.email]));
    for(const msg of batch){
      assert.equal(msg.reply_to,admin.email);
      assert.doesNotMatch(msg.html,/<script>|undefined/);
      assert.match(msg.html,/&lt;script&gt;/);
    }
    await sendTeamMail(sql,admin,{...data,to:team[2].email});
    assert.deepEqual(batch.map(msg=>msg.to),[[team[2].email]]);
  }
  await assert.rejects(sendTeamMail(sql,team[2],data),{status:403});
  await assert.rejects(sendTeamMail(sql,team[0],{...data,to:"other@example.invalid"}),{status:400});
});

test("both super admins receive operational mail without copying private passenger messages",async t=>{
  const {operationalDelivery}=require("../lib/accounts.cjs");
  const {deliver}=require("../lib/mail.cjs");
  const second="bjankadj1@gmail.com";
  assert.deepEqual(operationalDelivery(OWNER,[second]),{to:[OWNER],bcc:[second]});
  assert.deepEqual(operationalDelivery(second),{to:[second],bcc:[OWNER]});
  assert.deepEqual(operationalDelivery("info@aurora-transfers.com"),{to:["info@aurora-transfers.com"]});
  t.mock.property(process,"env",{...process.env,RESEND_API_KEY:"fixture",BOOKING_FROM_EMAIL:"test@example.invalid"});
  const receipts=[];
  t.mock.method(global,"fetch",async(url,options)=>{
    receipts.push(JSON.parse(options.body));
    return new Response(JSON.stringify({id:"sent"}));
  });
  for(const [type,email] of [["admin",OWNER],["rider","rider@example.invalid"]]){
    await deliver(async parts=>parts[0].includes("processing")?[{id:123,recipient_type:type,recipient_id:email,payload:{subject:"Test"}}]:[]);
  }
  assert.deepEqual(receipts[0].to,[OWNER]);
  assert.deepEqual(receipts[0].bcc,[second]);
  assert.deepEqual(receipts[1].to,["rider@example.invalid"]);
  assert.equal(receipts[1].bcc,undefined);
});

test("sample fraud email opens monitoring without inventing a booking link",()=>{
  const preview=require("../lib/booking-email.cjs").riskNotice({reference:"TEST",scheduled_at:new Date()},"Test","",{test:true,code:"rapid"});
  assert.match(preview.subject,/^\[TEST\]/);
  assert.match(preview.html,/\/admin\/\?view=monitoring/);
  assert.doesNotMatch(preview.html,/\?ride=|undefined/);
});
