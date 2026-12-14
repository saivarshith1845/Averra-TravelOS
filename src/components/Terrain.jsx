import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { prefersLessMotion } from "../lib/motion.js";
import { createRelief } from "../lib/relief.js";

// The part of the country each section of the site looks at
const VIEWS = {
  home: [4.2, 1.1],
  explore: [5.6, 2.4],
  destination: [6.4, 3.4],
  hotels: [2.6, 4.3],
  flights: [8.1, 1.6],
  plan: [3.1, 6.2],
  trips: [6.1, 6.1],
  trip: [7.7, 5.2],
  saved: [9.4, 4.2],
  settings: [10.2, 6.7]
};
const START = [4.9, 5.1];

// Dots drawn for each one on the page, sharpest first. The sharpest that this computer draws in time is used.
const DETAILS = [1.5, 1, 0.75];
const QUICK_MS = 9;
const SLOW_MS = 30; // slower than this even at the lowest detail: the picture stays still
const FRAME_MS = 40;
const VIEW_HEIGHT = 1.75; // how much land fits the window from top to bottom
const SCROLL_SPEED = 0.16; // the land passes slower than the page
const FOLLOW = 0.05;

/** Land from above, behind every page. The sun follows the pointer, and each section looks at another part of it. */
export default function Terrain() {
  const canvasRef = useRef(null);
  const { pathname } = useLocation();
  const view = VIEWS[pathname.split("/")[1]] || START;
  const targetRef = useRef(view);
  const redrawRef = useRef(() => {});

  useEffect(() => {
    targetRef.current = view;
    redrawRef.current();
  }, [view]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const draw = createRelief(canvas);
    if (!draw) return undefined;
    canvas.classList.add("is-drawn");

    let isStill = prefersLessMotion();
    const position = [...targetRef.current];
    const sun = [-0.62, 0.62];
    const aim = [...sun];
    let scroll = window.scrollY;
    let last = 0;
    let frame = 0;
    let detail = 1;

    const paint = (now) => {
      const unit = VIEW_HEIGHT / canvas.height;
      const below = (scroll / window.innerHeight) * VIEW_HEIGHT * SCROLL_SPEED;
      draw({ offset: [position[0], position[1] - below], sun, scale: unit, time: now / 1000, pixel: 1 / detail });
    };
    const resize = () => {
      canvas.width = Math.round(window.innerWidth * detail);
      canvas.height = Math.round(window.innerHeight * detail);
      paint(last);
    };
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      last = now;
      for (const i of [0, 1]) {
        position[i] += (targetRef.current[i] - position[i]) * FOLLOW;
        sun[i] += (aim[i] - sun[i]) * FOLLOW;
      }
      scroll += (window.scrollY - scroll) * 0.35;
      paint(now);
    };
    const follow = (event) => {
      if (event.pointerType !== "mouse") return;
      aim[0] = (event.clientX / window.innerWidth - 0.5) * 1.9;
      aim[1] = (0.5 - event.clientY / window.innerHeight) * 1.2 + 0.35;
    };

    let cost;
    for (detail of DETAILS.filter((option, i) => option <= window.devicePixelRatio || i > 0)) {
      resize();
      cost = draw.measure();
      if (cost < QUICK_MS) break;
    }
    isStill ||= cost > SLOW_MS;
    window.addEventListener("resize", resize);
    // If the graphics card drops the picture, the plain color of the page shows instead
    const hide = () => canvas.classList.remove("is-drawn");
    canvas.addEventListener("webglcontextlost", hide);
    if (isStill) {
      // No movement at all: each page has its own still picture
      redrawRef.current = () => {
        position.splice(0, 2, ...targetRef.current);
        paint(0);
      };
    } else {
      window.addEventListener("pointermove", follow, { passive: true });
      frame = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("webglcontextlost", hide);
      window.removeEventListener("pointermove", follow);
      redrawRef.current = () => {};
    };
  }, []);

  return <canvas ref={canvasRef} className="terrain" aria-hidden="true" />;
}
