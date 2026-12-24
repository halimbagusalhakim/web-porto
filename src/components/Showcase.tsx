"use client";

import gsap from "gsap";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { isVideo } from "@/lib/media";
import type { Project } from "@/lib/types";
import { Cover } from "./Cover";

/** Videonya belum diunduh sampai hampir terlihat, dan baru diputar kalau ditekan. */
function Video({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const el = ref.current!;
    const close = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); close.disconnect(); } }, { rootMargin: "300px" });
    const seen = new IntersectionObserver(([e]) => { if (e.intersectionRatio < 0.3) el.pause(); }, { threshold: [0, 0.3] });
    close.observe(el);
    seen.observe(el);
    return () => { close.disconnect(); seen.disconnect(); el.pause(); };
  }, []);

  return (
    <>
      <video ref={ref} src={`${src}#t=0.1`} preload={near ? "metadata" : "none"} controls={started} playsInline aria-label={label} onPlay={() => setStarted(true)} />
      {!started && (
        <button type="button" className="show-play" aria-label={`Play ${label}`} onClick={() => ref.current?.play().catch(() => setStarted(true))}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
        </button>
      )}
    </>
  );
}

/** Gambar utama project. Kalau ada foto atau video lain, semuanya digeser di bingkai yang sama. */
export function Showcase({ project }: { project: Project }) {
  const track = useRef<HTMLUListElement>(null);
  const dragged = useRef(false);
  const [current, setCurrent] = useState(0);
  const count = project.gallery.length + 1;
  const many = count > 1;

  const sync = () => {
    const el = track.current!;
    if (el.clientWidth) setCurrent(Math.round(el.scrollLeft / el.clientWidth));
  };

  // Next menyimpan halaman yang ditinggalkan, dan geserannya kembali ke awal saat dibuka lagi.
  useEffect(() => {
    const frame = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(frame);
  }, []);

  const glide = (to: number) => {
    const el = track.current!;
    el.dataset.free = "";
    gsap.to(el, {
      scrollLeft: (el.children[Math.min(count - 1, Math.max(0, to))] as HTMLElement).offsetLeft, overwrite: true, ease: "power3.out",
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.8,
      onComplete: () => { delete el.dataset.free; },
    });
  };

  const grab = (e: React.PointerEvent) => {
    dragged.current = false;
    // Sentuhan jari memakai geseran bawaan HP.
    if (e.pointerType !== "mouse" || e.button !== 0 || !many) return;
    // Tombol bawaan video yang sedang diputar tetap bisa dipakai.
    if (e.target instanceof HTMLVideoElement && e.target.controls) return;
    const el = track.current!;
    gsap.killTweensOf(el);
    el.dataset.free = "";
    el.dataset.grab = "";
    const from = e.clientX, start = el.scrollLeft, page = Math.round(start / el.clientWidth);
    const move = (m: PointerEvent) => {
      if (Math.abs(m.clientX - from) > 6) dragged.current = true;
      el.scrollLeft = start - (m.clientX - from);
    };
    const drop = () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", drop);
      removeEventListener("pointercancel", drop);
      delete el.dataset.grab;
      // Cukup ditarik sedikit untuk pindah ke gambar sebelah.
      const pulled = el.scrollLeft / el.clientWidth - page;
      glide(Math.abs(pulled) > 0.08 ? page + Math.sign(pulled) * Math.max(1, Math.round(Math.abs(pulled))) : page);
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
  };

  // Melepas geseran di atas tombol putar tidak dihitung sebagai klik.
  const click = (e: React.MouseEvent) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); } };

  return (
    <div className="detail-cover">
      <ul className="show-track" ref={track} aria-label={many ? `Photos of ${project.title}` : undefined} tabIndex={many ? 0 : undefined} data-many={many || undefined}
        onScroll={sync} onPointerDown={grab} onClickCapture={click} onDragStart={(e) => e.preventDefault()}>
        <li><Cover project={project} sizes="100vw" eager /></li>
        {project.gallery.map((src, i) => {
          const label = `${project.title}, ${isVideo(src) ? "video" : "photo"} ${i + 2} of ${count}`;
          return (
            <li key={src}>
              {isVideo(src)
                ? <Video src={src} label={label} />
                : <Image src={src} alt={label} fill sizes="100vw" loading={Math.abs(i + 1 - current) <= 1 ? "eager" : "lazy"} />}
            </li>
          );
        })}
      </ul>
      {many && (
        <>
          <button type="button" className="show-arrow" aria-label="Previous" disabled={current === 0} onClick={() => glide(current - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" className="show-arrow show-next" aria-label="Next" disabled={current === count - 1} onClick={() => glide(current + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
          <p className="show-count" aria-live="polite">{current + 1} / {count}</p>
        </>
      )}
    </div>
  );
}
