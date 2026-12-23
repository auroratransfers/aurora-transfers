import { Webhook } from "svix";
import accounts from "../lib/accounts.cjs";

const inboxId = "9befacdf-19ab-4447-8e5a-bd017390a2fc";
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
const empty = status => new Response(null, {status});

export async function POST(request) {
  const { RESEND_INBOX_KEY, RESEND_INBOX_SECRET, INBOX_ADMIN_COPIES } = process.env;
  const copies = (INBOX_ADMIN_COPIES || "").split(",").map(value => value.trim().toLowerCase());
  if (!RESEND_INBOX_SECRET || !RESEND_INBOX_KEY || copies.length !== 2 ||
      new Set([accounts.OWNER, ...copies]).size !== 3 ||
      copies.some(value => !/^[^@\s,]+@[^@\s,]+\.[^@\s,]+$/.test(value) || value.endsWith("@aurora-transfers.com"))) {
    return empty(503);
  }
  let event;
  try {
    const webhook = new Webhook(RESEND_INBOX_SECRET);
    const raw = await request.text();
    webhook.verify(raw, Object.fromEntries(request.headers));
    event = JSON.parse(raw);
  } catch {
    return empty(401);
  }
  const data = event.data;
  if (event.type !== "inbox.email.received" || data?.inbox_id !== inboxId ||
      data.email?.direction !== "inbound" || ["trash","spam"].includes(data.thread?.folder)) return empty(204);
  if (!uuid.test(data.thread_id) || !uuid.test(data.email_id)) return empty(400);

  // Resend forwards the original in place. No message body or file goes into our logs.
  const url = `https://api.resend.com/inboxes/${inboxId}/threads/${data.thread_id}/emails/${data.email_id}/forward`;
  try {
    const result = await fetch(url, {
      method: "POST",
      signal: AbortSignal.timeout(9000),
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + RESEND_INBOX_KEY,
        "Idempotency-Key": "aurora-info-" + data.email_id,
      },
      body: JSON.stringify({
        ...accounts.operationalDelivery(accounts.OWNER,copies),
        text: "Aurora · info@aurora-transfers.com. Odgovor pošaljite izvornom pošiljatelju.",
      }),
    });
    if (result.ok) return empty(204);
    console.error("Inbox forwarding failed", result.status);
  } catch {
    console.error("Inbox forwarding unavailable");
  }
  return empty(502);
}
