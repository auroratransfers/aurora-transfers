const test = require("node:test");
const assert = require("node:assert/strict");
const { calculateTransferRate } = require("../lib/transfer-rates.cjs");
const { validateBooking } = require("../lib/rides.cjs");
const platform = require("../api/platform.js");
const rates = require("../src/data/transferRates.json");

const airport = "Dubrovnik Airport (DBV), Čilipi · Dubrovnik-Neretva";
const city = "Dubrovnik Old Town, UNESCO World Heritage Site";
const dubrovnik = (date, vehicleClass, extra = {}) =>
  calculateTransferRate({ date, vehicleClass, pickup: airport, destination: city, ...extra });

test("Dubrovnik airport tariffs use the driving period and apply in both directions", () => {
  const expected = [[30, 60], [40, 60], [40, 60], [40, 70], [40, 80], [45, 90], [45, 90], [40, 90], [40, 80], [30, 60], [30, 60]];
  const dates = ["03-01", "04-01", "05-15", "05-16", "06-01", "07-01", "08-01", "09-01", "10-01", "11-01", "12-31"];
  for (const [index, date] of dates.entries()) {
    assert.equal(dubrovnik(`2027-${date}`, "comfort").total, expected[index][0]);
    assert.equal(dubrovnik(`2027-${date}`, "van", { pickup: city, destination: airport }).total, expected[index][1]);
  }
  const quote = dubrovnik("2027-05-15", "van", { tripType: "return", returnDate: "2027-05-16" });
  assert.deepEqual(quote.legs, [60, 70]);
  assert.equal(quote.total, 130);
});

test("unknown routes and unavailable seasons do not display a made-up price", () => {
  for (const destination of ["Cavtat", "Mostar", "Sun Gardens Dubrovnik", "ACI Marina Dubrovnik"]) {
    assert.equal(dubrovnik("2027-07-01", "comfort", { destination }).mode, "on-request");
  }
  assert.equal(dubrovnik("2027-02-28", "comfort").total, null);
  assert.equal(dubrovnik("2027-07-01", "van", { service: "hourly-chauffeur" }).total, null);
  assert.equal(dubrovnik("2027-02-30", "van").mode, "date-required");
  assert.equal(dubrovnik("2027-05-15", "van", { tripType: "return" }).mode, "date-required");
});

test("Zagreb rates apply to Mercedes outbound; Škoda and unlisted directions stay on request", () => {
  const base = { pickup: "Zagreb, City of Zagreb", date: "2027-04-10", vehicleClass: "van" };
  for (const route of rates.zagreb) assert.equal(calculateTransferRate({ ...base, destination: route.name }).total, route.van);
  assert.equal(calculateTransferRate({ ...base, destination: "Trst" }).total, 500);
  assert.equal(calculateTransferRate({ ...base, destination: "Plitvička jezera" }).total, 310);
  assert.equal(calculateTransferRate({ ...base, destination: "Bled", vehicleClass: "comfort" }).total, null);
  assert.equal(calculateTransferRate({ ...base, destination: "Bled", tripType: "return", returnDate: "2027-04-11" }).total, null);
});

test("booking only accepts the two vehicles and recalculates the price from its own tariff", () => {
  const booking = {
    pickup: airport, destination: city, date: "2030-06-01", time: "12:00",
    name: "Test Passenger", email: "guest@example.com", phone: "+385 00 0000",
    passengers: "4", vehicleClass: "comfort", quoteAmount: "1",
  };
  assert.equal(validateBooking(booking).quoteAmount, 40);
  assert.deepEqual(validateBooking(booking).legRates, [40]);
  assert.throws(() => validateBooking({ ...booking, vehicleClass: "executive" }), /Invalid vehicle/);
  assert.throws(() => validateBooking({ ...booking, passengers: "5" }), /capacity/);
  assert.equal(validateBooking({ ...booking, vehicleClass: "van", passengers: "7" }).quoteAmount, 80);
  assert.throws(() => validateBooking({ ...booking, vehicleClass: "van", passengers: "8" }), /capacity/);
});

test("public transfer-rate endpoint returns the published ride tariff without contacting the database", async () => {
  const res = {
    status(code) { this.code = code; return this; },
    json(data) { this.data = data; return this; },
  };
  await platform({ method: "POST", url: "/api/platform?action=transfer-rate", body: {
    pickup: "Dubrovnik", destination: "DBV", date: "2027-09-10", vehicleClass: "van", passengers: "6",
  } }, res);
  assert.equal(res.code, 200);
  assert.equal(res.data.quote.mode, "published");
  assert.equal(res.data.quote.total, 90);
});
