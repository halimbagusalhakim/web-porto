"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { arrived } from "@/lib/navigation";
import { setLenis } from "@/lib/scroll";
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
    setLenis(lenis);
    const tick = (t: number) => lenis.raf(t * 1000);
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    settle.current = () => {
      locked = performance.now() + 450;
      // Tinggi halamannya baru berubah. Tanpa ini posisinya dibatasi tinggi halaman sebelumnya.
      lenis.resize();
      lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    };
    return () => {
      settle.current = undefined;
      setLenis(null);
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // Scroll yang masih meluncur dihentikan saat pindah halaman, supaya halaman baru terbuka dari atas.
  // Saat kembali, posisi lamanya dipulihkan dulu supaya card asalnya sudah ada di layar.
  useLayoutEffect(() => {
    arrived();
    settle.current?.();
  }, [pathname]);

  return null;
}
