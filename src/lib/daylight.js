import { MAP_WIDTH, project } from "./projection.js";

const STEP = 5; // degrees of longitude between points
const EDGE = 84; // the map stops short of the poles
const toRadians = (degrees) => (degrees * Math.PI) / 180;
const toDegrees = (radians) => (radians * 180) / Math.PI;

/** Where the sun is overhead, close enough to draw: within about a degree. */
export function sunPosition(date = new Date()) {
  const dayOfYear = (Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - Date.UTC(date.getUTCFullYear(), 0, 0)) / 86_400_000;
  const hours = date.getUTCHours() + date.getUTCMinutes() / 60;
  return { latitude: -23.44 * Math.cos(toRadians((360 / 365) * (dayOfYear + 10))), longitude: (12 - hours) * 15 };
}

/** The part of the map where the sun is more than `depth` degrees below the horizon, as an SVG path. */
export function nightPath(sun, depth = 0) {
  // Never exactly zero, so there is always a darker pole to close the shape at
  const declination = toRadians(Math.abs(sun.latitude) < 0.5 ? 0.5 : sun.latitude);
  const darkPole = declination > 0 ? -1 : 1;
  const points = [];
  for (let longitude = -540; longitude <= 540; longitude += STEP) {
    const a = Math.sin(declination);
    const b = Math.cos(declination) * Math.cos(toRadians(longitude - sun.longitude));
    const reach = Math.max(-1, Math.min(1, Math.sin(toRadians(-depth)) / Math.hypot(a, b)));
    const latitude = toDegrees(Math.atan2(a, b) + darkPole * Math.acos(reach));
    const { x, y } = project(Math.max(-EDGE, Math.min(EDGE, latitude)), longitude);
    points.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  const pole = project(darkPole * EDGE, 0).y.toFixed(1);
  return `M${-MAP_WIDTH} ${pole}L${points.join("L")}L${MAP_WIDTH * 2} ${pole}Z`;
}
