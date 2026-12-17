import { writeFile } from "node:fs/promises";

const origin = "https://www.universalmotorsltd.com";
const headers = { "User-Agent": "UniversalMotorsInventorySync/1.0 (+public product-page importer)" };
const html = await fetch(origin + "/", { headers, signal: AbortSignal.timeout(25000) }).then((r) => {
  if (!r.ok) throw new Error("Homepage request failed: " + r.status);
  return r.text();
});
const homepageLinks = [...html.matchAll(/href="([^"]*\/(?:cars|trucks|machinery)\/\d+)"/g)]
  .map((m) => m[1].replace(/&amp;/g, "&").replace(/\s+/g, ""));
// The official sitemap is the broadest published inventory source; homepage cards are only a small featured subset.
const sitemapResponse = await fetch(origin + "/detail-001-sitemap.xml", { headers, signal: AbortSignal.timeout(25000) });
const sitemapText = sitemapResponse.ok ? await sitemapResponse.text() : "";
const sitemapLinks = [...sitemapText.matchAll(/<loc>(.*?)<\/loc>/g)]
  .map((m) => {
    try { return new URL(m[1].trim()).pathname; } catch { return ""; }
  })
  .filter((path) => /\/(?:cars|trucks|machinery)\/\d+$/.test(path));
const hrefs = [...new Set([...sitemapLinks, ...homepageLinks])];
if (hrefs.length < 10) {
  console.warn("Inventory sync skipped: too few published product URLs (" + hrefs.length + "). Keeping last generated snapshot.");
  process.exit(0);
}
console.log("Universal Motors published sitemap: " + sitemapLinks.length + " product URLs discovered.");
const slug = (s) => String(s || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const number = (v) => v == null || v === "" ? undefined : Number(v);
const country = { Japan: "japan", "United Arab Emirates": "uae", Thailand: "thailand", China: "china", Singapore: "singapore", "South Korea": "south-korea", Germany: "germany", "United Kingdom": "uk", "United States": "usa" };
const bodyMap = { Sedan: "sedan", Hatchback: "hatchback", SUV: "suv", "Station Wagon": "station-wagon", "Mini Van": "mini-van", Van: "van", "Pick Up": "pick-up", Coupe: "coupe" };
const fuelMap = { Petrol: "petrol", Diesel: "diesel", "Hybrid (Petrol)": "hybrid-petrol", "Hybrid (Diesel)": "hybrid-diesel", Electric: "electric", "Plug-in Hybrid": "plug-in-hybrid" };
const colourMap = { White: "white", Black: "black", Silver: "silver", Gray: "gray", Grey: "gray", Blue: "blue", "Navy Blue": "blue", Red: "red", Green: "green", Yellow: "yellow", Pearl: "pearl", Beige: "beige", Brown: "brown" };
async function fetchVehicle(path) {
  let page = "";
  let lastError;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(new URL(path, origin), { headers, signal: AbortSignal.timeout(30000) });
      if (!response.ok) throw new Error("HTTP " + response.status);
      page = await response.text();
      break;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 500 * (attempt + 1)));
    }
  }
  if (!page) throw new Error(path + ": " + String(lastError));

  const marker = '\\"car\\":{';
  const start = page.indexOf(marker);
  const end = page.indexOf('},\\"countries\\"', start);
  if (start < 0 || end < 0) throw new Error("No vehicle payload: " + path);
  const encoded = page.slice(start + marker.length, end + 1);
  const car = JSON.parse("{" + JSON.parse('"' + encoded + '"'));
  const type = path.includes("/cars/") ? "cars" : path.includes("/trucks/") ? "trucks" : "machinery";
  const location = car.locationName || "Japan";
  const make = String(car.makeName || "").trim();
  const modelName = String(car.modelName || car.listingTitle || "").trim();
  const status = car.purchasedBy ? "sold" : car.isReserved ? "reserved" : car.isActive === false ? "sold" : "available";
  const item = {
    stockId: car.stockCode,
    legacyId: Number(path.split("/").pop()),
    type,
    stockCountry: country[location] || "japan",
    condition: String(car.conditionType).toLowerCase() === "new" ? "new" : "used",
    brand: slug(make),
    model: slug(modelName),
    modelName,
    body: type === "trucks" ? "truck" : type === "machinery" ? "excavator" : (bodyMap[car.typeOfBody] || "suv"),
    year: number(car.year) || new Date().getFullYear(),
    priceUsd: number(car.price),
    mileageKm: type === "machinery" ? undefined : number(car.mileage),
    hours: type === "machinery" ? number(car.hours ?? car.mileage) : undefined,
    engineCc: number(car.engineSize),
    transmission: car.transmissionName === "Manual" ? "manual" : car.transmissionName === "Automatic" ? "automatic" : type === "cars" ? "automatic" : "manual",
    fuel: fuelMap[car.typeOfFuel] || (type === "cars" ? "petrol" : "diesel"),
    drivetrain: car.drivetrainType === "4WD" ? "4wd" : "2wd",
    steering: car.typeOfSteering === "Left Hand" ? "left-hand" : car.typeOfSteering === "Right Hand" ? "right-hand" : ["Japan", "Thailand", "Singapore"].includes(location) ? "right-hand" : "left-hand",
    colour: colourMap[car.colorName],
    doors: number(car.noOfDoors),
    seats: number(car.noOfSeats),
    status,
    addedAt: String(car.createdOn || new Date().toISOString()).slice(0, 10),
    imageUrl: car.imageUrl
  };
  for (const key of Object.keys(item)) if (item[key] === undefined || item[key] === null || item[key] === "") delete item[key];
  if (!item.stockId || !item.imageUrl) throw new Error("Incomplete vehicle record: " + path);
  return item;
}
const records = [];
const failed = [];
for (let i = 0; i < hrefs.length; i += 6) {
  const batch = await Promise.allSettled(hrefs.slice(i, i + 6).map(fetchVehicle));
  for (let j = 0; j < batch.length; j++) {
    const result = batch[j];
    if (result.status === "fulfilled") records.push(result.value);
    else failed.push({ path: hrefs[i + j], reason: String(result.reason) });
  }
}
// The homepage also embeds a larger JSON stock payload than the featured cards expose.
 // Import valid records from that payload as well; this currently surfaces additional dealer trucks
 // that have no visible "View Full Details" card link on the homepage.
const embeddedStart = '{\\\"stockId\\\":';
const embeddedNext = '},{\\\"stockId\\\":';
const knownStockIds = new Set(records.map((r) => r.stockId));
let embeddedImported = 0;
for (const match of html.matchAll(/stockCode/g)) {
  const index = match.index ?? -1;
  if (index < 0) continue;
  const start = html.lastIndexOf(embeddedStart, index);
  if (start < 0) continue;
  const next = html.indexOf(embeddedNext, index);
  const arrayEnd = html.indexOf('}]', index);
  const end = next >= 0 && (arrayEnd < 0 || next < arrayEnd) ? next + 1 : arrayEnd >= 0 ? arrayEnd + 1 : -1;
  if (end <= start) continue;
  try {
    const raw = html.slice(start, end);
    const car = JSON.parse(JSON.parse('"' + raw + '"'));
    const stockId = String(car.stockCode || '').trim();
    if (!/^(JP|AE|TH|SG|CN|KR|UK|US)D[CTM][0-9]{5}$/.test(stockId) || knownStockIds.has(stockId)) continue;
    const typeCode = stockId[3];
    const type = typeCode === 'T' ? 'trucks' : typeCode === 'M' ? 'machinery' : 'cars';
    const location = car.locationName || 'Japan';
    const make = String(car.makeName || '').trim();
    const modelName = String(car.modelName || car.listingTitle || '').trim();
    const status = car.purchasedBy ? 'sold' : car.isReserved ? 'reserved' : car.isActive === false ? 'sold' : 'available';
    const item = {
      stockId,
      type,
      stockCountry: country[location] || 'japan',
      condition: String(car.conditionType).toLowerCase() === 'new' ? 'new' : 'used',
      brand: slug(make),
      model: slug(modelName),
      modelName,
      body: type === 'trucks' ? 'truck' : type === 'machinery' ? 'excavator' : (bodyMap[car.typeOfBody] || 'suv'),
      year: number(car.year) || new Date().getFullYear(),
      priceUsd: number(car.price) ?? null,
      mileageKm: type === 'machinery' ? undefined : number(car.mileage),
      hours: type === 'machinery' ? number(car.operationHours ?? car.hours) : undefined,
      engineCc: number(car.engineSize),
      transmission: car.transmissionName === 'Manual' ? 'manual' : car.transmissionName === 'Automatic' ? 'automatic' : type === 'cars' ? 'automatic' : 'manual',
      fuel: fuelMap[car.typeOfFuel] || (type === 'cars' ? 'petrol' : 'diesel'),
      drivetrain: car.drivetrainType === '4WD' ? '4wd' : '2wd',
      steering: car.typeOfSteering === 'Left Hand' || car.steeringTypeId === 2 ? 'left-hand' : car.typeOfSteering === 'Right Hand' || car.steeringTypeId === 1 ? 'right-hand' : ['Japan', 'Thailand', 'Singapore'].includes(location) ? 'right-hand' : 'left-hand',
      colour: colourMap[car.colorName],
      doors: number(car.noOfDoors),
      seats: number(car.noOfSeats),
      status,
      addedAt: String(car.createdOn || new Date().toISOString()).slice(0, 10),
      imageUrl: car.imageUrl
    };
    for (const key of Object.keys(item)) if (item[key] === undefined || item[key] === null || item[key] === '') delete item[key];
    if (!item.stockId || !item.imageUrl || !item.brand || !item.modelName) continue;
    records.push(item);
    knownStockIds.add(stockId);
    embeddedImported++;
  } catch {
    // Ignore non-record stockCode occurrences and malformed embedded fragments.
  }
}
console.log("Universal Motors embedded payload: " + embeddedImported + " additional products imported.");

const failures = failed.length;
const unique = [...new Map(records.map((r) => [r.stockId, r])).values()];
if (unique.length < 10) {
  console.warn("Inventory sync skipped: only " + unique.length + " valid records; keeping last generated snapshot.");
  process.exit(0);
}
const content = "import type { Vehicle } from './vehicles';\n\n// Generated from public Universal Motors product detail pages during the Vercel build.\nexport const CURRENT_INVENTORY: Vehicle[] = " + JSON.stringify(unique, null, 2) + ";\n";
await writeFile(new URL("../data/current-inventory.generated.ts", import.meta.url), content);
console.log("Universal Motors inventory sync: " + unique.length + " unique products imported; " + failures + " detail pages skipped.");
for (const error of failed) console.warn("Skipped " + error.path + ": " + error.reason);
