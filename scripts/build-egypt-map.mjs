// Usage: node scripts/build-egypt-map.mjs
// Turns the 27 governorate outlines (geoBoundaries, CC BY 4.0) into SVG paths in src/data/egypt-map.json.
import { readFileSync, writeFileSync } from "node:fs";

const src = JSON.parse(readFileSync(new URL("./source/geoBoundaries-EGY-ADM1_simplified.geojson", import.meta.url), "utf8"));
const LON0 = 24.5, LAT0 = 31.95, COS = Math.cos((27 * Math.PI) / 180), K = 92; // equirectangular, scaled at Egypt's mean latitude
const px = ([lon, lat]) => [(lon - LON0) * COS * K, (LAT0 - lat) * K];
const r1 = (n) => Math.round(n * 10) / 10;

const ringPath = (ring) => "M" + ring.map((p) => px(p).map(r1).join(" ")).join("L") + "Z";
const area = (ring) => { let a = 0; for (let i = 0; i < ring.length - 1; i++) { const [x1, y1] = px(ring[i]), [x2, y2] = px(ring[i + 1]); a += x1 * y2 - x2 * y1; } return a / 2; };
const centroid = (ring) => { let a = 0, cx = 0, cy = 0; for (let i = 0; i < ring.length - 1; i++) { const [x1, y1] = px(ring[i]), [x2, y2] = px(ring[i + 1]); const f = x1 * y2 - x2 * y1; a += f; cx += (x1 + x2) * f; cy += (y1 + y2) * f; } a /= 2; return [cx / (6 * a), cy / (6 * a)]; };

const regions = {}; let maxX = 0, maxY = 0;
for (const f of src.features) {
  const polys = f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
  const rings = polys.flatMap((p) => p); // outer + holes, drawn with evenodd
  const d = rings.map(ringPath).join("");
  const outer = polys.map((p) => p[0]).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)))[0];
  const pts = polys.flatMap((p) => p[0]).map(px);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const bbox = [r1(Math.min(...xs)), r1(Math.min(...ys)), r1(Math.max(...xs)), r1(Math.max(...ys))];
  maxX = Math.max(maxX, bbox[2]); maxY = Math.max(maxY, bbox[3]);
  const [cx, cy] = centroid(outer);
  regions[f.properties.shapeISO] = { d, cx: r1(cx), cy: r1(cy), bbox };
}
const out = { viewBox: [0, 0, Math.ceil(maxX + 10), Math.ceil(maxY + 10)], attribution: "Boundaries: geoBoundaries (CC BY 4.0)", regions };
writeFileSync(new URL("../src/data/egypt-map.json", import.meta.url), JSON.stringify(out));
console.log(Object.keys(regions).length, "regions, viewBox", out.viewBox.join(" "), (JSON.stringify(out).length / 1024).toFixed(0) + " KB");
