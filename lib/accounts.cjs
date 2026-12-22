const crypto = require("node:crypto");
const scrypt = require("node:util").promisify(crypto.scrypt);
const OWNER = "doo.borsalino@gmail.com";

async function passwordHash(password, salt = crypto.randomBytes(16).toString("hex")) {
  return salt + ":" + (await scrypt(password, salt, 64)).toString("hex");
}

async function manage(sql, actor, data) {
  if (actor !== OWNER) throw Object.assign(new Error("Owner only"), {status:403});
  const email = String(data.email || "").trim().toLowerCase();
  if (email === OWNER || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw Object.assign(new Error("Invalid administrator address"), {status:400});
  if (data.action === "disable_admin") {
    await sql`update admin_accounts set enabled=false, revision=gen_random_uuid() where email=${email}`;
  } else {
    if (typeof data.password !== "string" || data.password.length < 14 || data.password.length > 128)
      throw Object.assign(new Error("Use 14–128 characters"), {status:400});
    const digest = await passwordHash(data.password);
    await sql`insert into admin_accounts(email,password_hash) values(${email},${digest})
      on conflict(email) do update set enabled=true,password_hash=excluded.password_hash,revision=gen_random_uuid()`;
  }
  return {email};
}
module.exports = {OWNER, passwordHash, manage};
