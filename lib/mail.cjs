const {OWNER,operationalDelivery} = require("./accounts.cjs");
const titles = {
  risk_alert:"Aurora · Potrebna provjera",
  booking_created: "Nova rezervacija",
  rejected: "Odbijena rezervacija",
  dispatch_offer_rejected: "Vozač je odbio vožnju",
  request_cancel: "Putnik traži otkazivanje",
  cancelled: "Otkazana vožnja",
};
const {ownerAlert,riskNotice} = require("./booking-email.cjs");

async function sendEmail(message,key) {
  const {RESEND_API_KEY,BOOKING_FROM_EMAIL} = process.env;
  if (!RESEND_API_KEY || !BOOKING_FROM_EMAIL) throw new Error("Mail not configured");
  const response = await fetch("https://api.resend.com/emails", {
    method:"POST", signal:AbortSignal.timeout(6000),
    headers:{Authorization:"Bearer "+RESEND_API_KEY,"Content-Type":"application/json","Idempotency-Key":key},
    body:JSON.stringify({...message,from:BOOKING_FROM_EMAIL}),
  });
  if (!response.ok || !(await response.json()).id) throw new Error("Mail provider: "+response.status);
}

async function queue(tx,ride,event,actor,reason="",context={}) {
  if (!Object.hasOwn(titles,event)) throw new Error("Unknown alert");
  const payload = event==="risk_alert" ? riskNotice(ride,actor,reason,context) : ownerAlert(ride,titles[event],actor,reason,context);
  await tx`insert into notification_outbox(ride_id,recipient_type,recipient_id,channel,template,payload)
    values(${ride.id},'admin',${OWNER},'email',${event},${tx.json(payload)})`;
}

// Claim after commit. A crashed worker's lease expires; retries reuse the same delivery key.
async function flush(sql, retry=false) {
  if (!process.env.RESEND_API_KEY || !process.env.BOOKING_FROM_EMAIL) return;
  const rows = await sql`update notification_outbox set status='processing', attempts=attempts+1, available_at=now()+interval '2 minutes'
    where id in (select id from notification_outbox where channel='email'
    and ((recipient_type='admin' and recipient_id=${OWNER}) or (recipient_type='rider' and template in ('closure_review','chat_notice')))
    and (status='pending' or (status='processing' and available_at<=now()) or (status='failed' and (${retry} or (available_at<=now() and attempts<6))))
    order by (status='pending') desc,id limit 6 for update skip locked) returning id,payload,recipient_id,recipient_type`;
  for (const [index,row] of rows.entries()) {
    if (index) await new Promise(resolve=>setTimeout(resolve,550));
    try {
      const rider=row.recipient_type==="rider";
      const delivery=rider?{to:[row.recipient_id]}:operationalDelivery();
      await sendEmail({...row.payload,...delivery},(rider?"aurora-rider-":"aurora-owner-")+row.id);
      await sql`update notification_outbox set status='sent',sent_at=now(),payload=case when recipient_type='rider' then '{}'::jsonb else payload end,recipient_id=case when recipient_type='rider' then null else recipient_id end where id=${row.id}`;
    } catch(error) {
      console.error("Notification delivery",row.id,error.message);
      await sql`update notification_outbox set status='failed', available_at=now()+interval '5 minutes' where id=${row.id}`;
    }
  }
}
const deliver = (sql,retry)=>flush(sql,retry).catch(()=>console.error("Mail queue unavailable"));
async function sendTeamMail(sql,admin,data) {
  if(!require("./accounts.cjs").isSuperAdmin(admin)) throw Object.assign(new Error("Super admin only"),{status:403});
  const {RESEND_API_KEY,BOOKING_FROM_EMAIL}=process.env;
  if(!RESEND_API_KEY||!BOOKING_FROM_EMAIL) throw Object.assign(new Error("Mail not configured"),{status:503});
  const subject=String(data.subject||"").trim(),message=String(data.message||"").trim();
  if(!subject||subject.length>140||/[\r\n]/.test(subject)||!message||message.length>5000||!/^\w[\w-]{15,60}$/.test(data.requestId||""))
    throw Object.assign(new Error("Invalid subject, message or request ID"),{status:400});
  const accounts=await sql`select email from admin_accounts where enabled order by email`;
  const recipients=accounts.filter(row=>data.to==="all"?row.email!==admin.email:row.email===data.to);
  if(!recipients.length||recipients.length>100) throw Object.assign(new Error("Check active recipients"),{status:400});
  const email=require("./booking-email.cjs").teamMessage(admin.email,subject,message);
  const response=await fetch("https://api.resend.com/emails/batch",{
    method:"POST",signal:AbortSignal.timeout(8000),
    headers:{Authorization:"Bearer "+RESEND_API_KEY,"Content-Type":"application/json",
      "Idempotency-Key":"team-"+require("./security.cjs").hashToken(admin.email+data.requestId)},
    body:JSON.stringify(recipients.map(({email:to})=>({...email,from:BOOKING_FROM_EMAIL,to:[to],reply_to:admin.email})))
  });
  if(!response.ok || (await response.json()).data?.length!==recipients.length) throw Object.assign(new Error("Mail not accepted"),{status:502});
  return {sent:recipients.length};
}
module.exports={queue,deliver,sendEmail,sendTeamMail};
