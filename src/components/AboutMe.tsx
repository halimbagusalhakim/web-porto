"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useRef } from "react";
import type { Profile } from "@/lib/types";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export function AboutMe({ profile, children }: { profile: Profile; children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // Kalimat menyala kata demi kata mengikuti scroll.
        const split = SplitText.create(".about-bio", { type: "words" });
        gsap.from(split.words, {
          opacity: 0.18, stagger: 0.1, ease: "none",
          scrollTrigger: { trigger: ".about-bio", start: "top 80%", end: "bottom 50%", scrub: 0.8 },
        });
        return () => split.revert();
      });
    },
    { scope: root },
  );

  return (
    <section className="about" id="about" ref={root}>
      <div className="split band">
        <h2>About Me</h2>
        <p className="about-bio" data-quiet>{profile.bio}</p>
      </div>
      {children}
    </section>
  );
}
