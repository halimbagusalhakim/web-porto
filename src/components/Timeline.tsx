"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import type { Entry } from "@/lib/types";

gsap.registerPlugin(useGSAP, ScrollTrigger);

type Props = { id: string; title: string; items: Entry[] };

/** Dipakai Education dan Experience supaya keduanya terbaca sebagai satu rangkaian. */
export function Timeline({ id, title, items }: Props) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // Garis waktu terisi mengikuti scroll, dan tiap baris menyala waktu garisnya sampai.
        gsap.fromTo("ol", { "--p": 0 }, { "--p": 1, ease: "none", scrollTrigger: { trigger: "ol", start: "top 68%", end: "bottom 68%", scrub: 0.6 } });
        gsap.utils.toArray<HTMLElement>(".entry").forEach((el) => {
          gsap.from(el, { opacity: 0.22, x: 18, ease: "none", scrollTrigger: { trigger: el, start: "top 84%", end: "top 62%", scrub: 0.6 } });
        });
      });
    },
    { scope: root },
  );

  if (items.length === 0) return null;
  return (
    <section className="timeline split band" id={id} ref={root}>
      <h2>{title}</h2>
      <ol>
        {items.map((e, i) => (
          <li className="entry" data-quiet key={i}>
            <p className="entry-period">{e.period}</p>
            <div>
              <h3>{e.title}</h3>
              <p className="entry-place">{e.place}</p>
              {e.text && <p className="entry-text">{e.text}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
