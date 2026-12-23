const safety = require("../public/track/protection.json");
const contact = require("../src/data/auroraContact.json");
const {vehicles} = require("../src/data/transferRates.json");

const site = "https://aurora-transfers.com";
// Inline values are necessary in email clients. A test compares them with global.css.
const purple = "#6f2dbd", ink = "#2d2733", muted = "#6f6875", surface = "#f7f6f8";
const white = "#fff", line = "#ece8ef", radius = "12px";
const font = "font-family:Roboto,Arial,sans-serif";
const copy = {
  hr: {
    name:"Ime i prezime", phone:"Telefon", title:"Upit za transfer", heading:"Zahtjev je zaprimljen", intro:"Vožnja još nije potvrđena. Javit ćemo vam se s informacijama o dostupnosti i konačnoj cijeni.",
    details:"Detalji vožnje", back:"Detalji povratka", passengers:"Putnici", vehicle:"Vozilo", price:"Cijena transfera", request:"Cijena na upit", flight:"Let", note:"Napomena", call:"Nazovi Auroru", write:"Piši Aurori", help:"Pomoć"
  },
  en: {
    name:"Full name", phone:"Phone", title:"Transfer request", heading:"Request received", intro:"Your ride is not yet confirmed. We’ll contact you about availability and the final price.",
    details:"View ride details", back:"View return ride", passengers:"Passengers", vehicle:"Vehicle", price:"Transfer rate", request:"Price on request", flight:"Flight", note:"Message", call:"Call Aurora", write:"Email Aurora", help:"Help"
  },
  de: {
    name:"Name", phone:"Telefon", title:"Transferanfrage", heading:"Anfrage erhalten", intro:"Die Fahrt ist noch nicht bestätigt. Wir informieren Sie über die Verfügbarkeit und den endgültigen Preis.",
    details:"Fahrtdetails", back:"Rückfahrt ansehen", passengers:"Fahrgäste", vehicle:"Fahrzeug", price:"Transferpreis", request:"Preis auf Anfrage", flight:"Flug", note:"Nachricht", call:"Anrufen", write:"E-Mail senden", help:"Hilfe"
  },
  fr: {
    name:"Nom complet", phone:"Téléphone", title:"Demande de transfert", heading:"Demande reçue", intro:"Le trajet n’est pas encore confirmé. Nous vous contacterons pour vous préciser les disponibilités et le tarif définitif.",
    details:"Détails du trajet", back:"Trajet retour", passengers:"Passagers", vehicle:"Véhicule", price:"Tarif du transfert", request:"Prix sur demande", flight:"Vol", note:"Message", call:"Appeler Aurora", write:"Écrire à Aurora", help:"Aide"
  }
};

const {linkStyle,linkCss,contactLink,esc} = require("./email-links.cjs");
const table = 'role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="table-layout:fixed;width:100%"';
function button(href, label, primary = false) {
  return `<a href="${esc(href)}" class="aurora-button" style="display:block;text-align:center;padding:12px 5px;line-height:20px;${font};font-weight:700;font-size:14px;text-decoration:none;border-radius:${radius};border:1px solid ${purple};background:${primary ? purple : white};color:${primary ? white : purple}">${esc(label)}</a>`;
}
function fields(entries) {
  return entries.filter(([,value])=>value != null && value !== "").map(([label,value,kind]) =>
    `<tr><td width="38%" valign="top" style="padding:6px 0;color:${muted};font-size:14px">${esc(label)}</td>
    <td align="right" style="padding:6px 0;font-size:14px;font-weight:700;overflow-wrap:anywhere;word-break:break-word">${contactLink(value,kind)}</td></tr>`
  ).join("");
}
function layout({lang, title, heading, intro, legs, rows, phone, email, call, write, choices=legs, badge}) {
  const ref = badge || legs[0].reference;
  const tel = String(phone || "").replace(/[^0-9+]/g,"");
  const canEmail = /^[^\s@?&#,%]+@[^\s@?&#,%]+\.[^\s@?&#,%]+$/.test(email || "");
  const actions = [
    /^\+?\d{4,15}$/.test(tel) && button("tel:"+tel, call),
    canEmail && button("mailto:"+email+"?subject="+encodeURIComponent("Aurora · "+ref), write)
  ].filter(Boolean);
  const html = `<!doctype html><html lang="${lang}"><head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${esc(title)}</title>${linkCss}
  <style>@media only screen and (max-width:480px){.wrap{padding:10px!important}.content{padding:18px 14px!important}.brand{width:110px!important}.headline{font-size:24px!important}}</style>
  </head><body style="margin:0;background:${surface};color:${ink};${font}">
  <table ${table} bgcolor="${surface}"><tr><td class="wrap" align="center" style="padding:24px 12px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${white}" style="table-layout:fixed;max-width:580px;background:${white};border:1px solid ${line};border-radius:${radius}">
      <tr><td class="content" style="padding:22px 28px;border-bottom:1px solid ${line}">
        <table ${table}><tr><td><a href="${site}/${lang}/" style="${linkStyle}"><img class="brand" width="144" alt="Aurora Transfers" style="display:block;max-width:100%;height:auto;border:0" src="${site}/media/aurora-header-logo.png"></a></td>
        <td align="right"><a href="${site}/${lang}/help/" style="${font};font-size:14px;font-weight:700;${linkStyle}">${copy[lang].help}</a></td></tr></table>
      </td></tr>
      <tr><td class="content" style="${font};padding:26px 28px;line-height:1.5;color:${ink};overflow-wrap:anywhere">
        <span style="display:inline-block;font-size:12px;font-weight:900;color:#c93681;border:1px solid #f5bdd9;border-radius:${radius};padding:5px 11px">${esc(ref)}</span>
        <h1 class="headline" style="font-size:28px;font-weight:900;margin:14px 0 8px;line-height:1.2">${esc(heading)}</h1>
        ${intro ? `<p style="margin:0 0 14px;color:${muted};white-space:pre-line;font-size:15px">${esc(intro)}</p>` : ""}
        ${legs.map(leg => `<div style="margin:16px 0;padding:16px;border-radius:${radius};background:#f2eaff">
          ${leg.reference !== ref ? `<div style="font-size:12px;color:${purple};font-weight:700">${esc(leg.reference)}</div>` : ""}
          <div style="font-weight:900;font-size:18px;line-height:1.35">${esc(leg.from)} <span style="color:${purple}">&rarr;</span> ${esc(leg.to)}</div>
          <div style="margin-top:5px;font-size:14px;color:#4d188f">${esc(leg.time)}</div></div>`).join("")}
        <table ${table}>${fields(rows)}</table>
        ${choices.map(leg=>`<div style="margin-top:14px">${button(leg.href, leg.action, true)}</div>`).join("")}
        ${actions.length ? `<table ${table}><tr>${actions.map(link=>`<td valign="top" style="padding-top:10px">${link}</td>`).join('<td width="10"></td>')}</tr></table>` : ""}
      </td></tr>
      <tr><td align="center" style="${font};border-top:1px solid ${line};padding:16px;font-size:13px;color:${muted}">
        <a href="${site}/${lang}/contact/" style="${linkStyle}">Aurora Private Transfers</a><br>
        ${contactLink(contact.email,"email")}
      </td></tr>
    </table>
  </td></tr></table></body></html>`;
  return html;
}

function message(options) {
  const {title, heading, intro, legs, rows, phone, email, choices=legs} = options;
  const text = [
    title, heading, intro,
    ...legs.flatMap(leg=>[leg.reference, leg.from+" → "+leg.to, leg.time]),
    ...choices.map(leg=>leg.action+": "+leg.href),
    ...rows.filter(([,value])=>value != null && value !== "").map(([label,value])=>label+": "+value),
    phone, email
  ].filter(Boolean).join("\n");
  return {subject:title, text, html:layout(options)};
}

function route(ride, lang, href, action, booking, index) {
  const time = new Date(ride.scheduled_at).toLocaleString(lang,{
    timeZone:"Europe/Zagreb", dateStyle:"long", timeStyle:"short"
  });
  return {
    reference:ride.reference, time, href, action,
    from:ride.pickup_address ?? (index ? booking?.destination : booking?.pickup) ?? "",
    to:ride.destination_address ?? (index ? booking?.pickup : booking?.destination) ?? ""
  };
}

function details(booking, labels) {
  return [
    [labels.vehicle, vehicles[booking.vehicleClass].name],
    [labels.passengers, booking.passengers],
    [labels.price, booking.quoteAmount == null ? labels.request : booking.quoteAmount+" EUR"],
    [labels.flight, booking.flight], [labels.note, booking.message]
  ];
}

function receipt(booking, rides, links) {
  const lang = Object.hasOwn(copy, booking.language) ? booking.language : "en";
  const labels = copy[lang];
  const legs = rides.map((ride,i)=>route(ride, lang, links[i], i ? labels.back : labels.details, booking, i));
  return message({
    lang, title:"Aurora · "+labels.title+" "+rides[0].reference, heading:labels.heading, intro:labels.intro+" "+safety[lang].warning,
    legs, rows:[[labels.name, booking.name], [labels.phone, booking.phone, "phone"], ...details(booking,labels)],
    phone:contact.phone, email:contact.email, call:labels.call, write:labels.write
  });
}

function ownerAlert(ride, heading, actor, reason, {booking, rides=[ride]}={}) {
  const legs = rides.map((item,i)=>route(item, "hr",
    site+"/admin/"+(item.id ? "?ride="+encodeURIComponent(item.id) : ""),
    i ? "Otvori povratnu vožnju" : "Otvori rezervaciju", booking, i));
  return message({
    lang:"hr", title:heading+" · "+ride.reference, heading, legs,
    intro:new Date().toLocaleString("hr-HR",{timeZone:"Europe/Zagreb"}),
    rows:[
      [booking ? "Putnik" : "Korisnik", actor], ["Razlog", reason],
      ...(booking ? [["E-mail", booking.email, "email"], ["Telefon", booking.phone, "phone"], ...details(booking,copy.hr)] : [])
    ],
    phone:booking?.phone, email:booking?.email, call:"Nazovi putnika", write:"Piši putniku"
  });
}

function riderNotice(ride,language,kind,token) {
  const lang=Object.hasOwn(safety,language)?language:"en";
  const t=safety[lang], closure=kind==="closure_review", rejected=ride.status==="rejected";
  const heading=closure ? (rejected?t.rejected:t.cancelled) : t.notice;
  const choices=closure ? ["yes","disputed","outside"].map(answer=>({
    action:t[answer],href:site+"/track/review/?lang="+lang+"#"+answer+"="+encodeURIComponent(token)
  })) : [];
  return message({
    lang,title:"Aurora · "+heading+" · "+ride.reference,heading,
    intro:closure ? [rejected?t.withdrew:t.asked,t.privacy,t.warning].join(" ") : t.read,
    legs:[route(ride,lang)],choices,rows:[]
  });
}

function teamMessage(sender,heading,intro) {
  return message({
    title:"Aurora · "+heading,lang:"hr",heading,intro,badge:"Aurora Operations",
    rows:[["Od",sender,"email"]],legs:[],choices:[{action:"Otvori admin panel",href:site+"/admin/"}]
  });
}
const riskLabels = {
  rapid:"Vožnja je otkazana ili odbijena unutar sat vremena nakon kontakta s putnikom.",
  request:"Putnik je zatražio otkazivanje unutar sat vremena nakon kontakta.",
  burst:"Otvoreni su kontakti za najmanje deset vožnji u deset minuta.",
  repeated:"U 24 sata zabilježena su najmanje tri odbijanja nakon kontakta.",
  price:"Cijena se promijenila unutar sat vremena prije otkazivanja ili odbijanja.",
  pickup:"Vozilo se približilo polazištu otkazane vožnje u vrijeme polaska.",
  route:"Isto vozilo zabilježeno je kod polazišta, a zatim i kod odredišta otkazane vožnje.",
  disputed:"Putnik navodi da nije tražio otkazivanje.",
  outside:"Putnik je prijavio ponudu vožnje izvan Aurore."
};
function riskNotice(ride,actor,reason,context={}) {
  const test=context.test===true;
  const name="Fraud Prevention & Activity Monitoring";
  const choices=[{action:"Pregledaj aktivnosti",href:site+"/admin/?view=monitoring"}];
  if (!test && ride.id) choices.push({action:"Otvori rezervaciju",href:site+"/admin/?ride="+encodeURIComponent(ride.id)});
  return message({
    lang:"hr",heading:name,title:(test?"[TEST] ":"")+"Aurora · "+name+" · "+ride.reference,
    badge:test?"TEST · Primjer upozorenja":"Potrebna provjera · #"+context.alert,
    intro:test?"Ovo je probna poruka za super administratore. Primjer ne predstavlja stvarnu prijavu i nije evidentiran u statistici.":"Provjerite slijed događaja u admin panelu. Upozorenje samo po sebi nije dokaz nepravilnosti.",
    legs:[route(ride,"hr")],choices,
    rows:[["Rezervacija",ride.reference],["Razlog",riskLabels[context.code]||reason],
      ["Izvor",actor],["Kontakt",context.contactBy],["Cijenu mijenja",context.priceBy],
      ["Vrijeme provjere",new Date().toLocaleString("hr-HR",{timeZone:"Europe/Zagreb"})]]
  });
}
module.exports = {receipt, ownerAlert, riderNotice, teamMessage, riskNotice};
