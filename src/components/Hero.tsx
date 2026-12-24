"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useRef } from "react";
import type { Profile } from "@/lib/types";
import { Flow } from "./Flow";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/** Nama panjang dibagi jadi dua baris yang panjangnya paling seimbang. */
function splitName(name: string) {
  const words = name.trim().split(/\s+/);
  if (words.length < 2 || name.length <= 9) return [name];
  const options = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")]);
  const longest = (o: string[]) => Math.max(...o.map((l) => l.length));
  return options.reduce((a, b) => (longest(b) < longest(a) ? b : a));
}

export function Hero({ profile }: { profile: Profile }) {
  const root = useRef<HTMLElement>(null);
  const lines = splitName(profile.name);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap
          .timeline({ defaults: { ease: "power4.out" } })
          .from(".hero-char", { yPercent: 115, duration: 1.5, stagger: 0.035 }, 0.15)
          .from(".hero-rise", { y: 24, autoAlpha: 0, duration: 1.4, stagger: 0.1 }, 0.5)
          .fromTo(".hero-color", { clipPath: "inset(100% 0% 0% 0% round 28px)" }, { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.6, ease: "expo.inOut", clearProps: "clipPath" }, 0)
          .from(".hero-person img", { yPercent: 100, duration: 1.7, ease: "expo.out", clearProps: "transform" }, 0.75);

        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: 0.8 }, defaults: { ease: "none" } })
          .to(".hero-text", { yPercent: -16 }, 0)
          .to(".hero-photo", { yPercent: 9 }, 0);
      });

      mm.add("(prefers-reduced-motion: no-preference) and (hover: hover)", () => {
        const el = root.current!;
        const person = el.querySelector<HTMLElement>(".hero-shift")!;
        const color = el.querySelector<HTMLElement>(".hero-tilt")!;
        const slow = { duration: 1.3, ease: "power3" };
        const personX = gsap.quickTo(person, "x", slow);
        const colorX = gsap.quickTo(color, "x", slow);
        const colorY = gsap.quickTo(color, "y", slow);
        // Huruf di dekat kursor terangkat, jadi nama terasa disapu.
        const letters = gsap.utils.toArray<HTMLElement>(".hero-lift", el).map((l) => ({
          l, y: gsap.quickTo(l, "yPercent", { duration: 0.8, ease: "power3" }),
        }));
        const move = (e: PointerEvent) => {
          const px = e.clientX / innerWidth - 0.5;
          personX(px * 14);
          colorX(px * -16);
          colorY((e.clientY / innerHeight - 0.5) * -12);
          for (const { l, y } of letters) {
            const b = l.getBoundingClientRect();
            const d = Math.hypot(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2);
            y(-9 * Math.max(0, 1 - d / (b.height * 0.85)));
          }
        };
        const leave = () => {
          personX(0); colorX(0); colorY(0);
          letters.forEach(({ y }) => y(0));
        };
        el.addEventListener("pointermove", move);
        el.addEventListener("pointerleave", leave);
        return () => {
          el.removeEventListener("pointermove", move);
          el.removeEventListener("pointerleave", leave);
        };
      });
    },
    { scope: root },
  );

  return (
    <header className="hero" id="home" ref={root} style={{ "--n": Math.max(5, ...lines.map((l) => l.length)), "--lines": lines.length } as React.CSSProperties}>
      <div className="hero-text">
        <h1>
          <span data-quiet className="hero-hello hero-rise">Hi, I&apos;m</span>
          <span className="sr-only">{profile.name}</span>
          <span className="hero-name" aria-hidden="true">
            {lines.map((line) => (
              <span className="hero-word" key={line}>
                {[...line].map((c, i) => <span className="hero-char" key={i}><span className="hero-lift">{c === " " ? "\u00a0" : c}</span></span>)}
              </span>
            ))}
          </span>
        </h1>
        <p className="hero-headline hero-rise" data-quiet>{profile.headline}</p>
        <div className="hero-actions hero-rise">
          <a className="btn" href="#project">View projects</a>
          <a className="btn btn-line" href="#kontak">Get in touch</a>
        </div>
        {profile.links.length > 0 && (
          <ul className="hero-links hero-rise" data-quiet>
            {profile.links.map((l) => <li key={l.url}><a href={l.url} target="_blank" rel="noreferrer">{l.label}</a></li>)}
          </ul>
        )}
      </div>
      <div className="hero-photo">
        <div className="hero-tilt">
          <div className="hero-color"><Flow base={[150, 180, 255]} mid={[66, 106, 255]} tip={[24, 46, 196]} /></div>
        </div>
        <div className="hero-person">
          <div className="hero-shift">
            <Image src={profile.photo_url ?? "/img/foto.webp"} alt={`Portrait of ${profile.name}`} width={768} height={985} preload sizes="(max-width: 800px) 72vw, 30vw" />
          </div>
        </div>
      </div>
    </header>
  );
}
