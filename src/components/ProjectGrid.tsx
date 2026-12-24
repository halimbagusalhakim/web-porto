"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { useRef, ViewTransition } from "react";
import type { Project } from "@/lib/types";
import { Cover } from "./Cover";

gsap.registerPlugin(useGSAP, ScrollTrigger);

// Cukup muncul sekali. Waktu kembali dari halaman detail, card harus sudah ada
// di tempatnya supaya gambarnya bisa mengecil balik ke card.
let revealed = false;

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const root = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("li");
        if (location.hash.startsWith("#project-")) revealed = true;
        if (revealed) {
          // Next menyimpan halaman lama, termasuk sisa gaya animasinya.
          gsap.set(cards, { clearProps: "all" });
          return;
        }
        gsap.set(cards, { y: 40, autoAlpha: 0 });
        ScrollTrigger.batch(cards, {
          start: "top 88%",
          once: true,
          onEnter: (batch) => {
            revealed = true;
            gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1.3, ease: "power4.out", stagger: 0.08, clearProps: "all" });
          },
        });
      });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
        // Layar di dalam cover condong ke arah kursor.
        const off = gsap.utils.toArray<HTMLElement>(".card").map((card) => {
          const screen = card.querySelector(".screen");
          if (!screen) return () => {};
          const x = gsap.quickTo(screen, "x", { duration: 0.9, ease: "power3" });
          const y = gsap.quickTo(screen, "y", { duration: 0.9, ease: "power3" });
          const move = (e: PointerEvent) => {
            const b = card.getBoundingClientRect();
            x(((e.clientX - b.left) / b.width - 0.5) * 20);
            y(((e.clientY - b.top) / b.height - 0.5) * 14);
          };
          const leave = () => { x(0); y(0); };
          card.addEventListener("pointermove", move);
          card.addEventListener("pointerleave", leave);
          return () => {
            card.removeEventListener("pointermove", move);
            card.removeEventListener("pointerleave", leave);
          };
        });
        return () => off.forEach((f) => f());
      });
    },
    { scope: root },
  );

  return (
    <ul className="grid" ref={root}>
      {projects.map((p, i) => (
        <li key={p.id} id={`project-${p.slug}`}>
          <Link className="card" href={`/projects/${p.slug}`} prefetch>
            <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
              <div className="card-cover">
                <Cover project={p} sizes="(max-width: 800px) 92vw, (max-width: 1100px) 44vw, 30vw" eager={i < 4} />
              </div>
            </ViewTransition>
            <div className="card-text">
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              {p.tags.length > 0 && <p className="card-tags">{p.tags.join(", ")}</p>}
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
