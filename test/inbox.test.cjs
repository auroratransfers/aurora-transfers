const { test } = require("node:test");
const assert = require("node:assert/strict");
const { randomUUID, randomBytes } = require("node:crypto");
const { Webhook } = require("svix");
const {OWNER} = require("../lib/accounts.cjs");

test("inbox forwards only signed incoming mail for info, once per message ID", async t => {
  const {POST} = await import("../api/inbox.mjs");
  const secret = "whsec_" + randomBytes(32).toString("base64");
  const copies = ["a@example.org","b@example.org"];
  t.mock.property(process, "env", {...process.env, RESEND_INBOX_KEY:"test", RESEND_INBOX_SECRET:secret, INBOX_ADMIN_COPIES:copies.join(",")});
  const send = t.mock.method(global, "fetch", async () => new Response("{}"));
  function notify(data, valid=true) {
    const id = randomUUID();
    const date = new Date();
    const body = JSON.stringify({type:"inbox.email.received", data});
    const headers = {"svix-id":id, "svix-timestamp":String(Math.floor(+date/1000)),
      "svix-signature":new Webhook(secret).sign(id,date,body)};
    return POST(new Request("https://example.org/api/inbox/", {method:"POST", body:valid ? body : body+" ",headers}));
  }
  const item = {inbox_id:"9befacdf-19ab-4447-8e5a-bd017390a2fc", thread_id:randomUUID(), email_id:randomUUID(),email:{direction:"inbound"}};
  assert.equal((await notify(item,false)).status,401);
  for (const patch of [{thread:{folder:"spam"}},{email:{direction:"outbound"}},{inbox_id:randomUUID()}]) {
    assert.equal((await notify({...item,...patch})).status,204);
  }
  assert.equal(send.mock.callCount(),0);
  assert.equal((await notify(item)).status,204);
  send.mock.mockImplementation(async () => new Response(null,{status:429}));
  assert.equal((await notify(item)).status,502);
  const [[url,init],[,retry]] = send.mock.calls.map(c=>c.arguments);
  assert.ok(url.endsWith("/"+item.email_id+"/forward"));
  assert.equal(init.headers["Idempotency-Key"],retry.headers["Idempotency-Key"]);
  const message = JSON.parse(init.body);
  assert.deepEqual(message.to,[OWNER]);
  assert.deepEqual(message.bcc,[...copies,"bjankadj1@gmail.com"]);
});
