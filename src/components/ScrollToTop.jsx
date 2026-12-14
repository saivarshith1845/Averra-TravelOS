import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

/** Opens each new page at the top. Going back keeps the browser's own place. */
export default function ScrollToTop() {
  const { pathname } = useLocation();
  const navigationType = useNavigationType();

  useLayoutEffect(() => {
    if (navigationType !== "POP") window.scrollTo(0, 0);
  }, [pathname, navigationType]);

  return null;
}
