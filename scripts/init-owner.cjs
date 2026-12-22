const {db} = require("../lib/db.cjs");
const {OWNER,passwordHash} = require("../lib/accounts.cjs");
const fs = require("node:fs");
const password = require("node:crypto").randomBytes(24).toString("base64url");
const file = require("node:path").join(require("node:os").homedir(),"Desktop","Aurora Admin.txt");
const sql = db();
(async()=>{
  const hash = await passwordHash(password);
  await sql.begin(async tx=>{
    await tx`insert into admin_accounts(email,password_hash) values(${OWNER},${hash})`;
    fs.writeFileSync(file, "https://aurora-transfers.vercel.app/admin/\n"+OWNER+"\n"+password+"\n",{flag:"wx",mode:0o600});
  });
})().catch(e=>{console.error(e.code);process.exitCode=1}).finally(()=>sql.end());
