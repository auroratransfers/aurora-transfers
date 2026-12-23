const { databaseConfigured, withDatabase } = require("../lib/db.cjs");
const { fail, method } = require("../lib/http.cjs");
const { hashToken, randomToken } = require("../lib/security.cjs");
const { appendEvent, reference, validateBooking } = require("../lib/rides.cjs");
const { receipt } = require("../lib/booking-email.cjs");

const {queue,deliver,sendEmail} = require("../lib/mail.cjs");
const {email: contactEmail} = require("../src/data/auroraContact.json");
const {OWNER} = require("../lib/accounts.cjs");

module.exports = async (req,res) => {
  if (!method(req,res,["POST"])) return;
  try {
    const booking=validateBooking(req.body && typeof req.body === "object" ? req.body : {});
    if(!databaseConfigured()) throw Object.assign(new Error("Booking database unavailable"),{status:503});
    const created=await withDatabase((sql)=>sql.begin(async(tx)=>{
      const [rider]=await tx`insert into riders(full_name,email,phone,preferred_language) values(${booking.name},${booking.email},${booking.phone},${booking.language}) returning *`;
      const groupId=cryptoUuid();
      const specs=[{pickup:booking.pickup,destination:booking.destination,pickupLat:booking.pickupLatitude,pickupLng:booking.pickupLongitude,destinationLat:booking.destinationLatitude,destinationLng:booking.destinationLongitude,scheduledAt:booking.scheduledAt,leg:1}];
      if(booking.returnScheduledAt) specs.push({pickup:booking.destination,destination:booking.pickup,pickupLat:booking.destinationLatitude,pickupLng:booking.destinationLongitude,destinationLat:booking.pickupLatitude,destinationLng:booking.pickupLongitude,scheduledAt:booking.returnScheduledAt,leg:2});
      const rides=[]; const tokens=[];
      for(const spec of specs){
        const trackingToken=randomToken(32); const ref=reference();
        const legPrice=booking.legRates[spec.leg-1];
        const [ride]=await tx`insert into rides(reference,booking_group_id,leg,rider_id,service,vehicle_class,addons,hourly_hours,quote_id,quote_amount,pickup_address,pickup_lat,pickup_lng,destination_address,destination_lat,destination_lng,scheduled_at,passenger_count,flight_number,flight_status,notes,tracking_token_hash,tracking_expires_at)
          values(${ref},${groupId},${spec.leg},${rider.id},${booking.service},${booking.vehicleClass},${tx.json(booking.addons)},${booking.service === "hourly-chauffeur" ? booking.hourlyHours : null},${booking.quoteId},${legPrice},${spec.pickup},${spec.pickupLat},${spec.pickupLng},${spec.destination},${spec.destinationLat},${spec.destinationLng},${spec.scheduledAt},${booking.passengers},${booking.flight||null},${booking.flightStatus ? tx.json(booking.flightStatus) : null},${booking.message||null},${hashToken(trackingToken)},${new Date(new Date(spec.scheduledAt).getTime()+7*86400000).toISOString()}) returning *`;
        if (booking.flight) await tx`insert into flight_watches(ride_id,flight_number,provider,last_status,last_checked_at) values(${ride.id},${booking.flight},${booking.flightStatus ? "client" : "pending"},${booking.flightStatus ? tx.json(booking.flightStatus) : null},${booking.flightStatus ? new Date() : null})`;
        await appendEvent(tx,ride.id,"booking_created","rider",String(rider.id),null,"requested",{language:booking.language,leg:spec.leg,service:booking.service,vehicleClass:booking.vehicleClass,addons:booking.addons,quoteId:booking.quoteId,quoteAmount:legPrice});
        rides.push(ride); tokens.push(trackingToken);
      }
      await queue(tx,rides[0],"booking_created",booking.name,"",{booking,rides});
      return {rides,tokens};
    }));
    const links=created.tokens.map((token)=>`https://aurora-transfers.com/track/?token=${encodeURIComponent(token)}&lang=${encodeURIComponent(booking.language)}`);
    const email=receipt(booking,created.rides,links);
    await withDatabase(sql=>deliver(sql)).catch(()=>console.error('Owner mail pending'));
    if(booking.email.toLowerCase()!==OWNER) {
      await sendEmail({to:[booking.email],reply_to:contactEmail,...email},
        "rider-"+created.rides[0].id).catch(error=>console.error("Rider receipt",error.message));
    }
    return res.status(201).json({ok:true,references:created.rides.map((ride)=>ride.reference),trackingUrls:links});
  } catch(error){ return fail(res,error); }
};

function cryptoUuid() {
  return require("crypto").randomUUID();
}
