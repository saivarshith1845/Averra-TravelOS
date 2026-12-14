/**
 * Turns Natural Earth's 1:50m land outlines (public domain) into the world map behind the site.
 * Usage: node scripts/map/build-world.mjs path/to/ne_50m_land.geojson
 */
import { readFileSync, writeFileSync } from "node:fs";
import { MAP_WIDTH, project } from "../../src/lib/projection.js";

const TOLERANCE = 0.6;
const SMALLEST_ISLAND = 1.6;
const SOUTH_LIMIT = -60; // leaves out Antarctica
// Small islands that have a guide on the site, so they always stay
const KEEP = [[36.39, 25.46], [-6.16, 39.2], [-8.41, 115.19]];

const area = (ring) => Math.abs(ring.reduce((sum, [x, y], i) => {
  const [nextX, nextY] = ring[(i + 1) % ring.length];
  return sum + x * nextY - nextX * y;
}, 0) / 2);

/** Douglas-Peucker: drops points that hardly change the outline. */
function simplify(points) {
  if (points.length < 3) return points;
  const [first, last] = [points[0], points.at(-1)];
  const length = Math.hypot(last[0] - first[0], last[1] - first[1]);
  let furthest = 0;
  let index = 0;
  points.forEach(([x, y], i) => {
    const distance = length
      ? Math.abs((last[0] - first[0]) * (first[1] - y) - (first[0] - x) * (last[1] - first[1])) / length
      : Math.hypot(x - first[0], y - first[1]);
    if (distance > furthest) [furthest, index] = [distance, i];
  });
  if (furthest <= TOLERANCE) return [first, last];
  return [...simplify(points.slice(0, index + 1)), ...simplify(points.slice(index)).slice(1)];
}

const isKept = (ring) => KEEP.some(([latitude, longitude]) => ring.some(([x, y]) => Math.abs(x - longitude) < 0.3 && Math.abs(y - latitude) < 0.3));

const { features } = JSON.parse(readFileSync(process.argv[2], "utf8"));
const rings = features.flatMap(({ geometry }) => (geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates)).flat();
const path = rings
  .filter((ring) => ring.some(([, latitude]) => latitude > SOUTH_LIMIT))
  .map((ring) => ({ points: ring.map(([longitude, latitude]) => project(latitude, longitude)).map(({ x, y }) => [x, y]), keep: isKept(ring) }))
  .filter(({ points, keep }) => keep || area(points) >= SMALLEST_ISLAND)
  .map(({ points, keep }) => (keep && area(points) < 3 ? points : simplify(points)))
  .filter((points) => points.length > 3)
  .map((points) => {
    let [lastX, lastY] = points[0].map((value) => Math.round(value * 10));
    const start = `M${lastX / 10} ${lastY / 10}`;
    const rest = points.slice(1, -1).map(([x, y]) => {
      const [nextX, nextY] = [Math.round(x * 10), Math.round(y * 10)];
      const step = `${(nextX - lastX) / 10} ${(nextY - lastY) / 10}`;
      [lastX, lastY] = [nextX, nextY];
      return step;
    });
    return `${start}l${rest.join(" ")}z`;
  })
  .join("")
  .replace(/(^|[ l-])0\./g, "$1.")
  .replace(/ -/g, "-");

writeFileSync("src/data/worldLand.js", `// Land outlines from Natural Earth (public domain), made by scripts/map/build-world.mjs.\n// The map is ${MAP_WIDTH} units wide, in the projection from src/lib/projection.js.\nexport const WORLD_LAND =\n  "${path}";\n`);
console.log(`${rings.length} outlines, ${(path.length / 1024).toFixed(0)} KB`);
