"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BackLink } from "./BackLink";

const items = [
  ["home", "Home"],
  ["about", "About Me"],
  ["education", "Education"],
  ["experience", "Experience"],
  ["project", "Projects"],
] as const;

export function Nav() {
  const pathname = usePathname();
  const nav = useRef<HTMLElement>(null);
  const [active, setActive] = useState("home");

  useEffect(() => {
    if (pathname !== "/") return;
    const onScroll = () => {
      let now = "home";
      for (const [id] of items) {
        const el = document.getElementById(id);
        if (el && id !== "home" && el.getBoundingClientRect().top <= innerHeight * 0.45) now = id;
      }
      setActive(now);
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, [pathname]);

  const slug = /^\/projects\/([^/]+)/.exec(pathname)?.[1];
  const current = pathname === "/" ? active : "project";

  // Pil hitam bergeser ke menu yang sedang aktif.
  useEffect(() => {
    const el = nav.current!;
    const place = () => {
      const a = el.querySelector<HTMLElement>("[aria-current]");
      if (!a) return;
      el.style.setProperty("--l", `${a.offsetLeft}px`);
      el.style.setProperty("--w", `${a.offsetWidth}px`);
    };
    place();
    // Penempatan pertama langsung, setelah itu baru bergeser halus.
    const frame = requestAnimationFrame(() => { el.dataset.ready = ""; });
    const size = new ResizeObserver(place);
    size.observe(el);
    return () => { cancelAnimationFrame(frame); size.disconnect(); };
  }, [current]);

  return (
    <nav className="nav" aria-label="Main navigation" ref={nav}>
      {items.map(([id, label]) => id === "project" && slug ? (
        <BackLink key={id} slug={slug} aria-current="true">{label}</BackLink>
      ) : (
        <Link key={id} href={id === "home" ? "/" : `/#${id}`} aria-current={current === id ? "true" : undefined}
          onClick={() => { if (id === "home" && pathname === "/") scrollTo({ top: 0, behavior: "smooth" }); }}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
