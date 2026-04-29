import { useEffect } from "react";
import Lenis from "lenis";
import useIsMobile from "../hooks/useIsMobile";

export default function SmoothScroll({ children }) {
  const isMobile = useIsMobile();

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Skip Lenis on mobile / touch — native momentum scrolling is faster.
    if (isMobile || prefersReducedMotion) return;

    const lenis = new Lenis({
      // Keep smoothing responsive while reducing heavy interpolation work.
      lerp: 0.12,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      syncTouch: false,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    let rafId = null;
    let running = true;

    function raf(time) {
      if (!running) return;
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    const handleVisibilityChange = () => {
      if (document.hidden) {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        return;
      }

      if (!running) {
        running = true;
        rafId = requestAnimationFrame(raf);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      running = false;
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      lenis.destroy();
    };
  }, [isMobile]);

  return children;
}
