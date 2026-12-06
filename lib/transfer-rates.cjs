const rates = require("../src/data/transferRates.json");
const { dubrovnikSeasonStart } = require("../src/data/availability.json");
const { CROATIA_PLACE_CATALOG } = require("./croatia-places.cjs");

function normalize(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase();
}

function placeNames(ids, aliases = []) {
  return new Set([...aliases, ...CROATIA_PLACE_CATALOG.filter((place) => ids.includes(place.id)).flatMap((place) => [
    place.name, [place.name, place.detail].filter(Boolean).join(", "),
  ])].map(normalize));
}

const dbv = placeNames(["airport-dubrovnik"], ["dbv", "dubrovnik airport", "zračna luka dubrovnik", "flughafen dubrovnik", "aéroport de dubrovnik"]);
const dubrovnikCity = placeNames([
  "city-dubrovnik", "old-town-dubrovnik", "port-gruz", "hotel-excelsior", "hotel-dubrovnik-palace",
  "hotel-rixos", "hotel-hilton-imperial", "hotel-bellevue", "hotel-kompas", "hotel-more", "hotel-lacroma",
], ["stari grad dubrovnik", "stari grad, dubrovnik", "dubrovnik city", "dubrovnik city centre"]);
const zagrebCity = placeNames(["city-zagreb", "old-town-zagreb", "hotel-esplanade", "hotel-sheraton-zagreb"], ["zagreb city centre", "zagreb centar", "centar zagreba"]);
const zagrebDestinations = rates.zagreb.map((route) => ({
  amount: route.van,
  places: placeNames(route.id === "plitvice" ? ["attraction-plitvice"] : [], [
    route.name,
    ...(route.id === "trieste" ? ["Trst", "Triest"] : []),
    ...(route.id === "plitvice" ? ["Plitvička jezera", "Plitvice Lakes", "Plitvice", "Nationalpark Plitvicer Seen", "Lacs de Plitvice"] : []),
  ]),
}));

function legRate(pickup, destination, date, vehicleClass) {
  const from = normalize(pickup);
  const to = normalize(destination);
  if ((dbv.has(from) && dubrovnikCity.has(to)) || (dbv.has(to) && dubrovnikCity.has(from))) {
    if (date < dubrovnikSeasonStart) return null;
    const [, month, day] = date.split("-").map(Number);
    return rates.dubrovnik.find((row) => row.month === month && day <= (row.throughDay || 31))?.[vehicleClass] ?? null;
  }
  if (vehicleClass === "van" && zagrebCity.has(from)) {
    return zagrebDestinations.find(({ places }) => places.has(to))?.amount ?? null;
  }
  return null;
}

function validDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function validateVehicle(vehicleClass, count) {
  const vehicle = Object.hasOwn(rates.vehicles, vehicleClass) ? rates.vehicles[vehicleClass] : null;
  if (!vehicle) throw Object.assign(new Error("Invalid vehicle"), { status: 400 });
  const passengers = Number(count ?? 1);
  if (!Number.isInteger(passengers) || passengers < 1 || passengers > vehicle.capacity) {
    throw Object.assign(new Error("Passenger count exceeds vehicle capacity"), { status: 400 });
  }
  return passengers;
}

function calculateTransferRate(body = {}) {
  const { pickup, destination, date, returnDate } = body;
  const vehicleClass = body.vehicleClass || "comfort";
  validateVehicle(vehicleClass, body.passengers);
  const isReturn = body.tripType === "return";
  const hasDates = validDate(date) && (!isReturn || (validDate(returnDate) && returnDate >= date));
  const eligible = ["private-transfer", "airport-arrival", "group-transfer"].includes(body.service || "private-transfer");
  const price = (from, to, day) => hasDates && eligible ? legRate(from, to, day, vehicleClass) : null;
  const legs = [price(pickup, destination, date)];
  if (isReturn) legs.push(price(destination, pickup, returnDate));
  const total = legs.every((amount) => amount != null) ? legs.reduce((sum, amount) => sum + amount, 0) : null;
  return { mode: !hasDates ? "date-required" : total == null ? "on-request" : "published", total, legs, currency: "EUR" };
}

module.exports = { calculateTransferRate, validateVehicle };
