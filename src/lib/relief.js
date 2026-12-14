/**
 * Draws land seen from above: water, lowland and ridges lit by a low sun, with contour lines.
 * The colors stay pale so that text can sit straight on the picture.
 */
const VERTEX = `attribute vec2 at; void main() { gl_Position = vec4(at, 0.0, 1.0); }`;

const FRAGMENT = `
#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 size;
uniform vec2 offset;
uniform vec2 sun;
uniform float scale;
uniform float time;
uniform float pixel; // size of one drawn dot against one on the page, so lines keep their width

vec2 direction(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  float turn = fract((q.x + q.y) * q.z) * 6.2831853;
  return vec2(cos(turn), sin(turn));
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float low = mix(dot(direction(i), f), dot(direction(i + vec2(1, 0)), f - vec2(1, 0)), u.x);
  float high = mix(dot(direction(i + vec2(0, 1)), f - vec2(0, 1)), dot(direction(i + vec2(1, 1)), f - vec2(1, 1)), u.x);
  return mix(low, high, u.y);
}

const mat2 TURN = mat2(0.8, 0.6, -0.6, 0.8);

// Height above the sea: broad islands, with ridges that only rise well inland and bays cut into the coast
float land(vec2 p) {
  vec2 bend = vec2(noise(p * 0.9 + 3.1), noise(p * 0.9 + 17.4));
  vec2 q = p + bend * 0.55;
  float base = noise(q * 0.62) * 1.25 + noise(q * 1.4 + 9.0) * 0.34 + 0.06;
  float height = base + noise(q * 5.2) * 0.07 + noise(q * 11.0) * 0.028;
  float inland = smoothstep(0.04, 0.5, base);
  float size = 0.34;
  float crest = 1.0;
  if (inland <= 0.0) return height; // most of the sea, which spares the work below
  q *= 1.6;
  for (int i = 0; i < 4; i++) {
    // Rounded at the crest and in the valley, so the light never breaks into hard edges
    float n = noise(q);
    float ridge = max(0.0, 1.04 - sqrt(n * n + 0.0016) * 2.1);
    ridge *= ridge;
    height += size * ridge * crest * inland;
    crest = smoothstep(0.0, 1.0, ridge);
    size *= 0.4;
    q = TURN * q * 2.07 + 5.3;
  }
  return height;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * size) * scale + offset;
  const float E = 0.0055;
  float h = land(p);
  vec2 slope = vec2(land(p + vec2(E, 0)) - h, land(p + vec2(0, E)) - h) / E;

  float edge = fwidth(h) + 0.0005;
  float dry = smoothstep(-edge, edge, h);

  // Beach, lowland, then bare rock and snow
  vec3 color = mix(vec3(0.965, 0.945, 0.870), vec3(0.847, 0.910, 0.847), smoothstep(0.015, 0.09, h));
  color = mix(color, vec3(0.925, 0.933, 0.862), smoothstep(0.18, 0.52, h));
  color = mix(color, vec3(0.992, 0.988, 0.970), smoothstep(0.5, 1.0, h));

  vec3 ray = normalize(vec3(sun, 1.0));
  float light = dot(normalize(vec3(-slope * 0.2, 1.0)), ray) - ray.z;
  color = mix(color, vec3(0.530, 0.690, 0.670), clamp(-light * 1.4, 0.0, 0.5));
  color = mix(color, vec3(1.0, 0.972, 0.885), clamp(light * 1.9, 0.0, 0.85));

  // Contour lines fade where the ground is so steep that they would run together
  float level = h * 13.0;
  float gap = fwidth(level);
  float line = 1.0 - smoothstep(0.1, 0.9, abs(fract(level - 0.5) - 0.5) / max(gap, 0.0001) * pixel);
  color = mix(color, vec3(0.36, 0.55, 0.50), line * 0.26 * (1.0 - smoothstep(0.09, 0.3, gap / pixel)) * (1.0 - smoothstep(0.28, 0.5, h)));

  float depth = -h;
  vec3 water = mix(vec3(0.800, 0.915, 0.893), vec3(0.725, 0.870, 0.860), smoothstep(0.0, 0.22, depth));
  water = mix(water, vec3(0.675, 0.843, 0.839), smoothstep(0.18, 0.75, depth));
  vec2 drift = vec2(time * 0.05, time * 0.03);
  float glint = noise(p * 26.0 + drift * 3.0) * noise(p * 41.0 - drift * 4.0 + 7.0);
  water += smoothstep(0.02, 0.26, glint) * 0.028;
  // Waves that run in and break on the shore
  float wave = fract(depth * 11.0 + time * 0.055 + noise(p * 6.0) * 0.12);
  water = mix(water, vec3(0.965, 0.990, 0.982), smoothstep(0.80, 0.97, wave) * smoothstep(1.0, 0.975, wave) * (1.0 - smoothstep(0.02, 0.2, depth)) * 0.75);

  gl_FragColor = vec4(mix(water, color, dry), 1.0);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

/** Prepares a canvas and returns a function that draws one frame, or null where the browser can't. */
export function createRelief(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" });
  if (!gl?.getExtension("OES_standard_derivatives")) return null;
  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    console.error("Couldn't prepare the background:", gl.getProgramInfoLog(program));
    return null;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(program, 0, "at");
  gl.vertexAttribPointer(gl.getAttribLocation(program, "at"), 2, gl.FLOAT, false, 0, 0);
  const at = Object.fromEntries(["size", "offset", "sun", "scale", "time", "pixel"].map((name) => [name, gl.getUniformLocation(program, name)]));

  const draw = ({ offset, sun, scale, time, pixel }) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(at.size, canvas.width, canvas.height);
    gl.uniform2f(at.offset, ...offset);
    gl.uniform2f(at.sun, ...sun);
    gl.uniform1f(at.scale, scale);
    gl.uniform1f(at.time, time);
    gl.uniform1f(at.pixel, pixel);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  /** Milliseconds to draw the last picture again. Reading a pixel back waits until it's finished. */
  draw.measure = () => {
    const pixel = new Uint8Array(4);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    const start = performance.now();
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    return performance.now() - start;
  };
  return draw;
}
