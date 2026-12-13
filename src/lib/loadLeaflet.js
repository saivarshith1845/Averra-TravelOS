const BASE = "https://unpkg.com/leaflet@1.9.4/dist/leaflet";
let pending = null;

/** Loads the map library once. A failed load can be tried again. */
export function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  pending ??= new Promise((resolve, reject) => {
    const styles = document.createElement("link");
    styles.rel = "stylesheet";
    styles.href = `${BASE}.css`;
    const script = document.createElement("script");
    script.src = `${BASE}.js`;
    script.onload = () => resolve(window.L);
    script.onerror = () => {
      pending = null;
      styles.remove();
      script.remove();
      reject(new Error("The map library didn't load"));
    };
    document.head.append(styles, script);
  });
  return pending;
}
