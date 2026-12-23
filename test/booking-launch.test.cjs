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
    assert.ok(email.html.includes("&lt;example&gt;"));
    assert.ok(email.html.includes("130 EUR"));
    assert.equal(email.html.split("/track/?token=").length,3);
    await book({method:"POST", body:{...body, service:"aurora-now"}}, res);
    assert.equal(res.code, 400);
  }
  assert.equal(queued.mock.callCount(),4);
  assert.equal(sent.mock.callCount(),4);
});
