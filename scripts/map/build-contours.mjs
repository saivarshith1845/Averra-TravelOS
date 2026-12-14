/**
 * Draws the contour lines behind the pages: public/contours.svg, a tile that repeats without a seam.
 * Run with: node scripts/map/build-contours.mjs
 */
import { writeFileSync } from "node:fs";

const WIDTH = 1600;
const HEIGHT = 1200;
const STEP = 20;
const LEVELS = 13;
const WAVES = 26;

// The same lines every time
let seed = 11;
const random = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};

// Whole numbers of waves across the tile, so its edges meet
const waves = Array.from({ length: WAVES }, () => {
  const across = Math.round((random() - 0.5) * 9);
  const down = Math.round((random() - 0.5) * 7);
  return { across, down, phase: random() * Math.PI * 2, size: 1 / (0.8 + Math.hypot(across, down)) };
});
const heightAt = (x, y) =>
  waves.reduce((sum, { across, down, phase, size }) => sum + size * Math.sin(2 * Math.PI * ((across * x) / WIDTH + (down * y) / HEIGHT) + phase), 0);

const columns = WIDTH / STEP;
const rows = HEIGHT / STEP;
const grid = Array.from({ length: rows + 1 }, (_, row) => Array.from({ length: columns + 1 }, (_, column) => heightAt(column * STEP, row * STEP)));
const all = grid.flat();
const [low, high] = [Math.min(...all), Math.max(...all)];

/** Marching squares: the pieces of one contour line, as pairs of points on the grid's edges. */
function traceLevel(level) {
  const pieces = [];
  const cross = (a, b) => (level - a) / (b - a);
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const [a, b, c, d] = [grid[row][column], grid[row][column + 1], grid[row + 1][column + 1], grid[row + 1][column]];
      const points = [];
      if (a > level !== b > level) points.push([column + cross(a, b), row]);
      if (b > level !== c > level) points.push([column + 1, row + cross(b, c)]);
      if (c > level !== d > level) points.push([column + 1 - cross(c, d), row + 1]);
      if (d > level !== a > level) points.push([column, row + 1 - cross(d, a)]);
      for (let i = 0; i + 1 < points.length; i += 2) pieces.push([points[i], points[i + 1]]);
    }
  }
  return pieces;
}

const keyOf = ([x, y]) => `${x.toFixed(4)},${y.toFixed(4)}`;

/** Joins pieces end to end into long lines. */
function joinPieces(pieces) {
  const ends = new Map();
  pieces.forEach((piece, index) => piece.forEach((point) => ends.set(keyOf(point), [...(ends.get(keyOf(point)) || []), index])));
  const used = new Set();
  const extend = (line) => {
    for (;;) {
      const key = keyOf(line.at(-1));
      const index = (ends.get(key) || []).find((candidate) => !used.has(candidate));
      if (index === undefined) return line;
      used.add(index);
      const [from, to] = pieces[index];
      line.push(keyOf(from) === key ? to : from);
    }
  };
  return pieces.flatMap((piece, index) => {
    if (used.has(index)) return [];
    used.add(index);
    return [extend(extend([...piece]).reverse())];
  });
}

/** A curve through the middle of each pair of points, which rounds the corners off. */
function toCurve(line) {
  const points = line.map(([x, y]) => [Math.round(x * STEP), Math.round(y * STEP)]);
  const middles = points.slice(1).map(([x, y], index) => [Math.round((x + points[index][0]) / 2), Math.round((y + points[index][1]) / 2)]);
  return `M${points[0]}L${middles[0]}${middles.slice(1).map((middle, index) => `Q${points[index + 1]} ${middle}`).join("")}L${points.at(-1)}`;
}

const paths = Array.from({ length: LEVELS }, (_, index) => low + ((high - low) * (index + 1)) / (LEVELS + 1)).map((level) =>
  joinPieces(traceLevel(level)).filter((line) => line.length > 3).map(toCurve).join("")
);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}" fill="none" stroke="#000">${paths
  .map((d, index) => `<path stroke-width="${index % 4 === 0 ? 1.8 : 0.9}" d="${d}"/>`)
  .join("")}</svg>`;
writeFileSync("public/contours.svg", svg);
console.log(`public/contours.svg: ${Math.round(svg.length / 1024)} KB`);
