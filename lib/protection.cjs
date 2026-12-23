const { isSuperAdmin } = require("./accounts.cjs");
const { clean, hashToken, randomToken } = require("./security.cjs");
const { appendEvent, haversineMeters } = require("./rides.cjs");
const mail = require("./mail.cjs");
const { riderNotice } = require("./booking-email.cjs");

const closed = new Set(["no_show","completed","cancelled","rejected"]);
const channels = new Set(["phone","email","call","whatsapp","write"]);
const error = (message,status=400)=>Object.assign(new Error(message),{status});
function requireSuper(admin) {
  if (!isSuperAdmin(admin)) throw error("Super admin only",403);
}

function mask(record) {
  if (!record) return;
  delete record.tracking_token_hash;
  if (record.rider_phone) record.rider_phone = "*** *** "+String(record.rider_phone).replace(/\D/g,"").slice(-2);
  if (record.rider_email) record.rider_email = String(record.rider_email).slice(0,1)+"***@***";
  if (record.details && typeof record.details==="object") mask(record.details);
}
function redact(data) {
  mask(data.ride);
  for (const key of ["rides","incidents","fleet","watches"]) for (const row of data[key]||[]) mask(row);
  return data;
}

const reasons = {
  request:"Passenger requested cancellation within one hour of contact",
  rapid:"Cancellation or rejection within one hour of passenger contact",
  burst:"Contact access on 10 or more different rides in 10 minutes",
  repeated:"At least 3 rejections after contact by the rejecting admin in 24 hours",
  price:"Price changed within one hour before cancellation or rejection",
  pickup:"Vehicle near cancelled pickup around scheduled departure",
  route:"Same vehicle near cancelled pickup and later near destination",
  disputed:"Passenger denies requesting cancellation",
  outside:"Passenger reported an offer outside Aurora"
};

// Call only while holding the corresponding ride lock. Alerts are not ordinary incidents.
async function flag(tx,ride,code,actor,context={}) {
  const reason = reasons[code];
  const [event]=await tx`insert into ride_events(ride_id,event_type,actor_type,actor_id,metadata)
    values(${ride.id},'risk_alert','system',null,${tx.json({code,reason,actor,...context})}) returning id`;
  await mail.queue(tx,ride,"risk_alert",actor,reason,{code,alert:event.id,...context});
}

async function contact(sql,admin,data) {
  const channel=data.channel;
  if (!channels.has(channel)) throw error("Unknown contact action");
  const result = await sql.begin(async tx=>{
    const [ride]=await tx`select r.*,ri.phone,ri.email from rides r join riders ri on ri.id=r.rider_id
        where r.id=${data.rideId} for update of r`;
    if (!ride) throw error("Ride not found",404);
    if (closed.has(ride.status) && !isSuperAdmin(admin)) throw error("Booking closed",403);
    const value = ["email","write"].includes(channel) ? ride.email : ride.phone;
    if (!value) throw error("Missing contact",404);
    await appendEvent(tx,ride.id,"contact_access","admin",admin.email,null,null,{channel});
    const [stats]=await tx`select count(distinct ride_id)::int total,
      exists(select 1 from ride_events where event_type='risk_alert' and metadata->>'code'='burst'
        and metadata->>'actor'=${admin.email} and occurred_at>now()-interval '10 minutes') alerted
      from ride_events where actor_id=${admin.email} and event_type='contact_access'
        and occurred_at>now()-interval '10 minutes'`;
    const notify=stats.total>=10 && !stats.alerted;
    if(notify) await flag(tx,ride,"burst",admin.email,{count:stats.total});
    return {value,notify};
  });
  if(result.notify) await mail.deliver(sql);
  return {value:result.value};
}

async function queueRider(tx,ride,kind,token) {
  const [rider]=await tx`select email,preferred_language from riders where id=${ride.rider_id}`;
  const message=riderNotice(ride,rider.preferred_language,kind,token);
  await tx`insert into notification_outbox(ride_id,recipient_type,recipient_id,channel,template,payload)
    values(${ride.id},'rider',${rider.email},'email',${kind},${tx.json(message)})`;
}

async function onCancelRequest(tx,ride) {
  const [last]=await tx`select actor_id from ride_events where ride_id=${ride.id} and actor_type='admin'
    and event_type in ('contact_access','chat_message') and occurred_at>now()-interval '1 hour'
    and not exists(select 1 from ride_events where ride_id=${ride.id} and event_type='risk_alert'
      and metadata->>'code'='request' and occurred_at>now()-interval '1 hour')
    order by occurred_at desc,id desc limit 1`;
  if(last) await flag(tx,ride,"request","Passenger",{contactBy:last.actor_id});
}

async function onClose(tx,ride,status,actor) {
  const [recent]=await tx`select
    (select actor_id from ride_events where ride_id=${ride.id} and event_type in ('contact_access','chat_message')
      and actor_type='admin' and occurred_at>now()-interval '1 hour' order by occurred_at desc,id desc limit 1) contact,
    (select actor_id from ride_events where ride_id=${ride.id} and event_type='price_set'
      and occurred_at>now()-interval '1 hour' order by occurred_at desc,id desc limit 1) price`;
  if (recent.contact) await flag(tx,ride,"rapid",actor,{contactBy:recent.contact});
  if (recent.price) await flag(tx,ride,"price",actor,{priceBy:recent.price});
  if (status==="rejected") {
    const [stats]=await tx`select count(distinct e.ride_id)::int total from ride_events e
      where e.actor_type='admin' and e.actor_id=${actor} and e.event_type='status_changed'
      and e.to_status='rejected' and e.occurred_at>now()-interval '24 hours'
      and exists(select 1 from ride_events c where c.ride_id=e.ride_id and c.actor_id=e.actor_id
        and c.event_type in ('contact_access','chat_message') and c.occurred_at<=e.occurred_at)`;
    if(stats.total>=3) await flag(tx,ride,"repeated",actor,{count:stats.total});
  }
  const token=randomToken();
  await appendEvent(tx,ride.id,"review_invited","system",null,null,null,{digest:hashToken(token)});
  await queueRider(tx,ride,"closure_review",token);
}

async function review(sql,raw,answer) {
  if(!["yes","disputed","outside"].includes(answer)) throw error("Invalid response");
  await sql.begin(async tx=>{
    const [ride]=await tx`select r.* from ride_events e join rides r on r.id=e.ride_id
      where e.event_type='review_invited' and e.metadata->>'digest'=${hashToken(raw)}
      and r.status in ('cancelled','rejected') and e.occurred_at>now()-interval '7 days' for update of r`;
    if(!ride) throw error("Invalid or expired invitation",404);
    const [previous]=await tx`select id from ride_events where ride_id=${ride.id} and event_type='review_answer'`;
    if(previous) throw error("Already answered",409);
    await appendEvent(tx,ride.id,"review_answer","rider",null,null,null,{answer});
    if(answer!=="yes") await flag(tx,ride,answer,"Passenger");
  });
  if(answer!=="yes") await mail.deliver(sql);
  return {received:true};
}

async function reportOutside(sql,id) {
  await sql.begin(async tx=>{
    const [ride]=await tx`select * from rides where id=${id} for update`;
    const [existing]=await tx`select id from ride_events where ride_id=${id} and event_type='risk_alert' and metadata->>'code'='outside'`;
    if(!existing) await flag(tx,ride,"outside","Passenger");
  });
  await mail.deliver(sql);
  return {received:true};
}

async function conversation(sql,id) {
  return sql`select actor_type,metadata->>'text' as text,occurred_at from ride_events
    where ride_id=${id} and event_type='chat_message' order by id`;
}

async function chat(sql,id,actor,raw) {
  const text=clean(raw,1000);
  if(!text) throw error("Empty message");
  const type=actor ? "admin" : "rider";
  const queued=await sql.begin(async tx=>{
    const [ride]=await tx`select * from rides where id=${id} for update`;
    if(!ride || closed.has(ride.status)) throw error("Booking unavailable",409);
    const [counts]=await tx`select count(*)::int total,
      count(*) filter(where occurred_at>now()-interval '1 minute')::int recent,
      count(*) filter(where occurred_at>now()-interval '15 minutes')::int reminders
      from ride_events where ride_id=${id} and actor_type=${type} and event_type='chat_message'`;
    if(counts.total>=150 || counts.recent>=8) throw error("Message limit reached",429);
    await appendEvent(tx,id,"chat_message",type,actor,null,null,{text});
    if(actor && !counts.reminders) {
      await queueRider(tx,ride,"chat_notice");
      return true;
    }
    return false;
  });
  if(queued) await mail.deliver(sql);
  return {messages:await conversation(sql,id)};
}

async function dashboard(sql,params) {
  const days=[1,7,30,90].includes(Number(params.get("days")))?Number(params.get("days")):30;
  const from=new Date(Date.now()-days*86400000).toISOString();
  const actor=clean(params.get("actor"),255);
  const before=/^\d{1,18}$/.test(params.get("before"))?params.get("before"):null;
  const [stats,alerts,activity]=await Promise.all([
    sql`with per_ride as (
      select e.actor_id,e.ride_id,
        count(*) filter(where event_type='ride_viewed') views,
        count(*) filter(where event_type='contact_access' and metadata->>'channel'='phone') phones,
        count(*) filter(where event_type='contact_access' and metadata->>'channel'='email') emails,
        count(*) filter(where event_type='contact_access' and metadata->>'channel'='call') calls,
        count(*) filter(where event_type='contact_access' and metadata->>'channel'='whatsapp') whatsapp,
        count(*) filter(where event_type='contact_access' and metadata->>'channel'='write') writes,
        count(*) filter(where event_type='chat_message') messages,
        bool_or(event_type='status_changed' and to_status='confirmed') accepted,
        bool_or(event_type='status_changed' and to_status='rejected') rejected,
        bool_or(event_type='status_changed' and to_status='cancelled') cancelled,
        min(occurred_at) filter(where event_type in ('contact_access','chat_message')) first_contact
      from ride_events e where e.actor_type='admin' and e.occurred_at>=${from} group by e.actor_id,e.ride_id
    )
    select a.email,coalesce(sum(views),0)::int views,count(*) filter(where views>0)::int viewed,
      coalesce(sum(phones),0)::int phones,coalesce(sum(emails),0)::int emails,coalesce(sum(calls),0)::int calls,
      coalesce(sum(whatsapp),0)::int whatsapp,coalesce(sum(writes),0)::int writes,coalesce(sum(messages),0)::int messages,
      count(*) filter(where accepted)::int accepted,count(*) filter(where rejected)::int rejected,
      count(*) filter(where cancelled)::int cancelled,count(first_contact)::int contacted,
      count(*) filter(where first_contact is not null and exists(select 1 from ride_events s
        where s.ride_id=p.ride_id and s.event_type='status_changed' and s.to_status='cancelled'
        and s.occurred_at>first_contact))::int after_contact
      from admin_accounts a left join per_ride p on a.email=p.actor_id group by a.email order by a.email`,
    sql`select e.id,e.ride_id,r.reference,e.metadata,e.occurred_at from ride_events e join rides r on r.id=e.ride_id
      where e.event_type='risk_alert' and not exists(select 1 from ride_events s where s.ride_id=e.ride_id
        and s.event_type='risk_reviewed' and s.metadata->>'alert'=e.id::text) order by e.id desc limit 100`,
    sql`select e.id,e.ride_id,r.reference,e.actor_id,e.event_type,e.to_status,e.occurred_at,e.metadata
      from ride_events e join rides r on r.id=e.ride_id where e.occurred_at>=${from}
      and (e.actor_type='admin' or e.event_type in ('review_answer','risk_alert'))
      and (${actor}='' or e.actor_id=${actor}) and (${before}::bigint is null or e.id<${before})
      order by e.id desc limit 51`
  ]);
  return {stats,alerts,activity:activity.slice(0,50),more:activity.length>50};
}

async function markReviewed(sql,actor,data) {
  const note=clean(data.note,500);
  if(!note) throw error("Review note required");
  const [event]=await sql`select ride_id,id from ride_events where id=${data.alert} and event_type='risk_alert'`;
  if(!event) throw error("Not found",404);
  await appendEvent(sql,event.ride_id,"risk_reviewed","admin",actor,null,null,{alert:String(event.id),reason:note});
  return {ok:true};
}

function gpsMatch(ride,point) {
  const {latitude,longitude,recordedAt,accuracy}=point;
  if(accuracy==null || accuracy>100 || accuracy<0 || recordedAt<new Date(ride.cancelled_at)) return;
  const delta=(recordedAt-new Date(ride.scheduled_at))/60000;
  const pickup=haversineMeters(latitude,longitude,ride.pickup_lat,ride.pickup_lng);
  const destination=haversineMeters(latitude,longitude,ride.destination_lat,ride.destination_lng);
  if(pickup!=null && pickup<=200 && Math.abs(delta)<=30) return "pickup";
  const distance=haversineMeters(ride.pickup_lat,ride.pickup_lng,ride.destination_lat,ride.destination_lng);
  if(distance>800 && destination!=null && destination<=300 && delta>=-30 && delta<=720) return "route";
}

// Only use received fleet telemetry; never request additional location samples.
async function checkPosition(sql,point) {
  if(!point.vehicle || point.accuracy==null || point.accuracy>100) return;
  const time=point.recordedAt.toISOString();
  const candidates=await sql`select * from rides where status='cancelled' and cancelled_at<=${time}
    and scheduled_at between ${time}::timestamptz-interval '12 hours' and ${time}::timestamptz+interval '30 minutes'
    and pickup_lat is not null and pickup_lng is not null
    and (abs(pickup_lat-${point.latitude})<0.004 or abs(destination_lat-${point.latitude})<0.004)`;
  let queued=false;
  for(const ride of candidates){
    const code=gpsMatch(ride,point);
    if(!code) continue;
    await sql.begin(async tx=>{
      await tx`select id from rides where id=${ride.id} for update`;
      const hits=await tx`select metadata from ride_events where ride_id=${ride.id} and event_type='risk_alert'
        and metadata->>'vehicle'=${point.vehicle}`;
      if(hits.some(h=>h.metadata.code===code)) return;
      if(code==="route" && !hits.some(h=>h.metadata.code==="pickup" && point.recordedAt-new Date(h.metadata.time)>60000)) return;
      const [vehicle]=await tx`select plate_number from vehicles where id=${point.vehicle}`;
      await flag(tx,ride,code,vehicle.plate_number,{vehicle:point.vehicle,time,accuracy:point.accuracy});
      queued=true;
    });
  }
  if(queued) await mail.deliver(sql);
}

module.exports={requireSuper,redact,closed,contact,onCancelRequest,onClose,review,reportOutside,conversation,chat,dashboard,markReviewed,gpsMatch,checkPosition};
