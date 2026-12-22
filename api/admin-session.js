const { databaseConfigured, withDatabase } = require("../lib/db.cjs");
const { method, fail } = require("../lib/http.cjs");
const { currentAdmin } = require("../lib/security.cjs");

module.exports = async (req, res) => {
  if (!method(req, res, ["GET"])) return;
  try {
    const configured = Boolean(process.env.ADMIN_SESSION_SECRET && databaseConfigured());
    const email = configured && await withDatabase(sql=>currentAdmin(sql,req));
    return res.status(200).json({ok:true, configured, authenticated:Boolean(email), owner:email===require("../lib/accounts.cjs").OWNER, mailConfigured:Boolean(process.env.RESEND_API_KEY && process.env.BOOKING_FROM_EMAIL)});
  } catch(error) { return fail(res,error); }
};
