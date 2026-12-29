import { useEffect, useLayoutEffect } from "react";
import { useLocation } from "react-router-dom";

export default function ScrollToTop() {
  const { key } = useLocation();

  // browser ko purani scroll position restore karne se roko
  useEffect(() => {
    window.history.scrollRestoration = "manual";
  }, []);

  useLayoutEffect(() => {
    const goTop = () =>
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    goTop();

    // page late load ho (lazy loading) to dobara top par le jao
    const timer = setTimeout(goTop, 100);
    return () => clearTimeout(timer);
  }, [key]);

  return null;
}