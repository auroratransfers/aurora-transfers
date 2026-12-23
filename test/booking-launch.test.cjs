const test = require("node:test");
const assert = require("node:assert/strict");
const db = require("../lib/db.cjs");
const mail = require("../lib/mail.cjs");

test("manual return requests: one owner notification and a localized passenger receipt with both links", async t => {
  const sql = async () => [{id: 1, reference:"AUR-EXAMPLE", scheduled_at:"2030-05-10T12:00:00Z"}];
  sql.json = value => value;
  sql.begin = fn => fn(sql);
  t.mock.method(db, "databaseConfigured", () => true);
  t.mock.method(db, "withDatabase", fn => fn(sql));
  const queued = t.mock.method(mail, "queue", async () => {});
  t.mock.method(mail, "deliver", async () => {});
  const sent = t.mock.method(mail, "sendEmail", async () => {});
  const book = require("../api/book.js");
  for (const [lang, title] of Object.entries({hr:"Upit za transfer",en:"Transfer request",de:"Transferanfrage",fr:"Demande de transfert"})) {
    const res = {status(code){this.code=code;return this;},json(value){this.body=value;}};
    const body = {lang, pickup:"Dubrovnik Airport", destination:"Dubrovnik", passengers:"2", date:"2030-05-10", time:"14:00",
      name:"Test", email:"guest@example.org", phone:"+38500000000", tripType:"return", returnDate:"2030-05-18", returnTime:"12:30",
      vehicleClass:"van", message:"<example>"};
    await book({method:"POST", body}, res);
    assert.equal(res.code, 201, JSON.stringify(res.body));
    assert.equal(res.body.trackingUrls.length, 2);
    const email = sent.mock.calls.at(-1).arguments[0];
    assert.equal(email.reply_to, "info@aurora-transfers.com");
    assert.ok(email.subject.includes(title));
    assert.ok(email.html.includes('<html lang="'+lang+'">'));
    assert.ok(email.html.includes('/'+lang+'/help/'));
    assert.ok(email.html.includes('href="tel:+385958479296"'));
    assert.ok(email.html.includes('href="mailto:info@aurora-transfers.com?subject='));
    assert.ok(!email.html.includes("/admin/"));
    for(const url of res.body.trackingUrls) {
      assert.ok(email.text.includes(url));
      assert.ok(email.html.includes(url.replace("&","&amp;")));
      assert.ok(url.endsWith("&lang="+lang));
    }
    const css = require("node:fs").readFileSync(require.resolve("../src/styles/global.css"),"utf8");
    for(const color of email.html.match(/#[a-f0-9]{3,6}\b/ig)) assert.ok(css.includes(color),color);
    const args = queued.mock.calls.at(-1).arguments;
    const admin = require("../lib/booking-email.cjs").ownerAlert(args[1],"Nova rezervacija",...args.slice(3));
    assert.match(admin.html,/<html lang="hr">/);
    for(const html of [admin.html,email.html]) {
      const links = html.match(/<a [^>]*>/g);
      assert.ok(links.some(link=>link.includes("aurora-button")));
      for (const link of links.filter(link=>!link.includes("aurora-button"))) assert.ok(link.includes("#ed5aa6"),link);
    }
    assert.match(admin.html,/Otvori povratnu vožnju/);
    assert.match(admin.html,/mailto:guest@example.org\?subject=/);
    assert.ok(!admin.html.includes("/track/"));
    assert.ok(email.html.includes("&lt;example&gt;"));
    assert.ok(email.html.includes("130 EUR"));
    assert.equal(email.html.split("/track/?token=").length,3);
    await book({method:"POST", body:{...body, service:"aurora-now"}}, res);
    assert.equal(res.code, 400);
  }
  assert.equal(queued.mock.callCount(),4);
  assert.equal(sent.mock.callCount(),4);
});

test("normalize regional language codes and default to English for unknown languages",()=>{
  const {validateBooking} = require("../lib/rides.cjs");
  const body = {pickup:"Dubrovnik",destination:"Dubrovnik Airport",date:"2030-05-10",time:"14:00",
    name:"Test",email:"test@example.org",phone:"+38500000000",passengers:2};
  for(const [lang,expected] of [["fr-CA","fr"],["de_AT","de"],["HR","hr"],["it","en"],[undefined,"en"]]){
    assert.equal(validateBooking({...body,lang}).language,expected);
  }
});
