"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import "lenis/dist/lenis.css";

export function SmoothScroll() {
  const pathname = usePathname();
  const settle = useRef<() => void>(undefined);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.registerPlugin(ScrollTrigger);
    let locked = 0;
    const lenis = new Lenis({
      anchors: true,
      lerp: 0.085,
      // Sisa putaran wheel atau trackpad tidak boleh menggeser halaman yang baru dibuka.
      virtualScroll: ({ event }) => {
        if (performance.now() > locked) return true;
        if (event.cancelable) event.preventDefault();
        return false;
      },
    });
    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    settle.current = () => {
      locked = performance.now() + 450;
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    };
    return () => {
      settle.current = undefined;
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // Scroll yang masih meluncur dihentikan saat pindah halaman, supaya halaman baru terbuka dari atas.
  useLayoutEffect(() => settle.current?.(), [pathname]);

  return null;
}
