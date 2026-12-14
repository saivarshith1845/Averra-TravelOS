/** True when the visitor's device asks for less movement. */
export const prefersLessMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const scrollBehavior = () => (prefersLessMotion() ? "auto" : "smooth");
