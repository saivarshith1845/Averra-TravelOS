import { flushSync } from "react-dom";
import { prefersLessMotion } from "./motion.js";

const PAGE_WAIT_MS = 700;
const PHOTO_NAME = "place-photo";

const canAnimate = () => Boolean(document.startViewTransition) && !prefersLessMotion();

function nameCards(isMoving) {
  document.querySelectorAll("[data-card]").forEach((card) => {
    card.style.viewTransitionName = isMoving ? `card-${card.dataset.card}` : "";
  });
}

/** Applies a filter and lets the cards that stay glide to their new positions. */
export function moveCards(update) {
  if (!canAnimate()) {
    update();
    return;
  }
  nameCards(true);
  const transition = document.startViewTransition(() => {
    flushSync(update);
    nameCards(true);
  });
  transition.finished.finally(() => nameCards(false));
}

/** Resolves when the new page has drawn, or soon after if it takes too long or goes somewhere else. */
async function pageDrawn(path) {
  const deadline = Date.now() + PAGE_WAIT_MS;
  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 16));
    if (window.location.pathname !== path) return;
    if (document.querySelector(`[data-path="${path}"]`)) return;
  }
}

/** Opens a place's page with its photo growing from the card into the top of the page. */
export function openWithPhoto(event, navigate, path) {
  const photo = event.currentTarget.querySelector("img");
  const opensElsewhere = event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  if (opensElsewhere || !photo || !canAnimate()) return;
  event.preventDefault();
  // Only one element can carry the name, so the photo on the current page gives it up
  document.querySelectorAll(".place-hero img").forEach((image) => {
    image.style.viewTransitionName = "none";
  });
  photo.style.viewTransitionName = PHOTO_NAME;
  const transition = document.startViewTransition(async () => {
    navigate(path);
    await pageDrawn(path);
  });
  transition.finished.finally(() => {
    photo.style.viewTransitionName = "";
  });
}
