const crypto = require("node:crypto");
const scrypt = require("node:util").promisify(crypto.scrypt);
const OWNER = "doo.borsalino@gmail.com";

// Delivery policy only. Permissions are checked separately against the authenticated account.
const OPERATIONS = Object.freeze([OWNER,"bjankadj1@gmail.com"]);
function operationalDelivery(recipient=OWNER,copies=[]) {
  const to=recipient.trim().toLowerCase();
  const addresses=new Set(copies);
  if(OPERATIONS.includes(to)) for (const email of OPERATIONS) addresses.add(email);
  addresses.delete(to);
  return addresses.size ? {to:[to],bcc:[...addresses]} : {to:[to]};
}

function isSuperAdmin(account) {
  return account?.email === OWNER || account?.is_super_admin === true;
}

async function passwordHash(password, salt = crypto.randomBytes(16).toString("hex")) {
  return salt + ":" + (await scrypt(password, salt, 64)).toString("hex");
}

async function manage(sql, actor, data) {
  if (!isSuperAdmin(actor)) throw Object.assign(new Error("Super admin only"), {status:403});
  const email = String(data.email || "").trim().toLowerCase();
  if (email === OWNER || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw Object.assign(new Error("Invalid administrator address"), {status:400});
  let saved;
  if (data.action === "disable_admin") {
    [saved] = await sql`update admin_accounts set enabled=false, revision=gen_random_uuid()
      where email=${email} and not is_super_admin returning email`;
  } else {
    if (typeof data.password !== "string" || data.password.length < 14 || data.password.length > 128)
      throw Object.assign(new Error("Use 14–128 characters"), {status:400});
    const digest = await passwordHash(data.password);
    [saved] = await sql`insert into admin_accounts(email,password_hash) values(${email},${digest})
      on conflict(email) do update set enabled=true,password_hash=excluded.password_hash,revision=gen_random_uuid()
      where not admin_accounts.is_super_admin returning email`;
  }
  if (!saved) throw Object.assign(new Error("Cannot modify this administrator"), {status:403});
  return {email};
}
module.exports = {OWNER, operationalDelivery, isSuperAdmin, passwordHash, manage};
