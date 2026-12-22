const {OWNER} = require("./accounts.cjs");
const titles = {
  booking_created: "Nova rezervacija",
  rejected: "Odbijena rezervacija",
  dispatch_offer_rejected: "Vozač je odbio vožnju",
  request_cancel: "Putnik traži otkazivanje",
  cancelled: "Otkazana vožnja",
};
const localTime = value => new Date(value).toLocaleString("hr-HR",{timeZone:"Europe/Zagreb"});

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

async function queue(tx,ride,event,actor,reason="",extra="") {
  if (!Object.hasOwn(titles,event)) throw new Error("Unknown alert");
  const text = [titles[event]+" · "+ride.reference,localTime(new Date()),actor,reason,
    ride.pickup_address+" → "+ride.destination_address,localTime(ride.scheduled_at),
    extra,"https://aurora-transfers.vercel.app/admin/"].filter(Boolean).join("\n");
  await tx`insert into notification_outbox(ride_id,recipient_type,recipient_id,channel,template,payload)
    values(${ride.id},'admin',${OWNER},'email',${event},${tx.json({text,subject:titles[event]+" · "+ride.reference})})`;
}

// Claim after commit. A crashed worker's lease expires; retries reuse the same delivery key.
async function flush(sql, retry=false) {
  if (!process.env.RESEND_API_KEY || !process.env.BOOKING_FROM_EMAIL) return;
  const rows = await sql`update notification_outbox set status='processing', attempts=attempts+1, available_at=now()+interval '2 minutes'
    where id in (select id from notification_outbox where recipient_type='admin' and recipient_id=${OWNER} and channel='email'
    and (status='pending' or (status='processing' and available_at<=now()) or (status='failed' and (${retry} or (available_at<=now() and attempts<6))))
    order by (status='pending') desc,id limit 2 for update skip locked) returning id,payload`;
  for (const row of rows) {
    try {
      await sendEmail({...row.payload,to:[OWNER]},"aurora-owner-"+row.id);
      await sql`update notification_outbox set status='sent',sent_at=now() where id=${row.id}`;
    } catch(error) {
      console.error("Owner alert",row.id,error.message);
      await sql`update notification_outbox set status='failed', available_at=now()+interval '5 minutes' where id=${row.id}`;
    }
  }
}
const deliver = (sql,retry)=>flush(sql,retry).catch(()=>console.error("Mail queue unavailable"));
module.exports={queue,deliver,sendEmail};
