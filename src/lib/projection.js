/** The world map's width in its own units. It repeats every MAP_WIDTH to the east and west. */
export const MAP_WIDTH = 2000;

const UNITS_PER_RADIAN = MAP_WIDTH / (2 * Math.PI);
const toRadians = (degrees) => (degrees * Math.PI) / 180;

/** Miller projection: the familiar rectangular map, without the huge Arctic that Mercator has. */
export function project(latitude, longitude) {
  return {
    x: ((longitude + 180) / 360) * MAP_WIDTH,
    y: -UNITS_PER_RADIAN * 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * toRadians(latitude)))
  };
}

const toVector = ({ latitude, longitude }) => {
  const [lat, lon] = [toRadians(latitude), toRadians(longitude)];
  return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
};

/**
 * Points along the shortest way around the globe between two places, as {x, y} on the map.
 * A route over the Pacific runs past the edge of the map instead of jumping to the other side.
 */
export function greatCircle(from, to, steps = 32) {
  const [a, b] = [toVector(from), toVector(to)];
  const angle = Math.acos(Math.min(1, Math.max(-1, a.reduce((sum, value, i) => sum + value * b[i], 0))));
  if (angle < 1e-6) return [project(from.latitude, from.longitude), project(to.latitude, to.longitude)];
  let lastX = null;
  return Array.from({ length: steps + 1 }, (_, step) => {
    const part = step / steps;
    const [near, far] = [Math.sin((1 - part) * angle) / Math.sin(angle), Math.sin(part * angle) / Math.sin(angle)];
    const [x, y, z] = a.map((value, i) => value * near + b[i] * far);
    const point = project((Math.asin(z) * 180) / Math.PI, (Math.atan2(y, x) * 180) / Math.PI);
    if (lastX !== null) point.x += Math.round((lastX - point.x) / MAP_WIDTH) * MAP_WIDTH;
    lastX = point.x;
    return point;
  });
}

export const toPath = (points) => points.map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
