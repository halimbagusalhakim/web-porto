"use client";

import gsap from "gsap";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { isVideo } from "@/lib/media";

type Props = { title: string; items: string[] };

/** Videonya belum diunduh sampai hampir terlihat, dan baru diputar kalau ditekan. */
function Video({ src, label, onReady }: { src: string; label: string; onReady: () => void }) {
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
      <video ref={ref} src={`${src}#t=0.1`} preload={near ? "metadata" : "none"} controls={started} playsInline aria-label={label} onLoadedMetadata={onReady} onPlay={() => setStarted(true)} />
      {!started && (
        <button type="button" className="gallery-play" aria-label={`Play ${label}`} onClick={() => ref.current?.play().catch(() => setStarted(true))}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" /></svg>
        </button>
      )}
    </>
  );
}

/** Foto dan video project yang digeser dengan jari, mouse, atau tombol panah. */
export function Gallery({ title, items }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const dragged = useRef(false);
  const [current, setCurrent] = useState(0);
  const [ends, setEnds] = useState({ start: true, end: false });
  const many = items.length > 1;

  const stops = () => {
    const el = track.current!;
    const slides = [...el.children] as HTMLElement[];
    const max = el.scrollWidth - el.clientWidth;
    return slides.map((s) => Math.min(max, Math.max(0, s.offsetLeft - slides[0].offsetLeft)));
  };

  const sync = () => {
    const el = track.current!;
    const x = el.scrollLeft;
    const end = x >= el.scrollWidth - el.clientWidth - 2;
    const list = stops();
    const near = list.reduce((best, s, i) => (Math.abs(s - x) < Math.abs(list[best] - x) ? i : best), 0);
    setCurrent(end && x > 2 ? items.length - 1 : near);
    setEnds((e) => (e.start === x <= 2 && e.end === end ? e : { start: x <= 2, end }));
  };

  const glide = (to: number) => {
    const el = track.current!;
    el.dataset.free = "";
    gsap.to(el, {
      scrollLeft: to, overwrite: true, ease: "power3.out",
      duration: matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 0.8,
      onComplete: () => { delete el.dataset.free; },
    });
  };

  const step = (dir: 1 | -1) => {
    const x = track.current!.scrollLeft;
    const list = stops();
    glide(dir > 0 ? list.find((s) => s > x + 4) ?? list[list.length - 1] : list.findLast((s) => s < x - 4) ?? 0);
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
    const from = e.clientX, start = el.scrollLeft;
    let last = from, time = e.timeStamp, speed = 0;
    const move = (m: PointerEvent) => {
      if (Math.abs(m.clientX - from) > 6) dragged.current = true;
      el.scrollLeft = start - (m.clientX - from);
      speed = speed * 0.6 + ((last - m.clientX) / Math.max(1, m.timeStamp - time)) * 0.4;
      last = m.clientX;
      time = m.timeStamp;
    };
    const drop = (u: PointerEvent) => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerup", drop);
      removeEventListener("pointercancel", drop);
      delete el.dataset.grab;
      const aim = el.scrollLeft + (u.timeStamp - time < 80 ? speed * 260 : 0);
      glide(stops().reduce((a, b) => (Math.abs(b - aim) < Math.abs(a - aim) ? b : a)));
    };
    addEventListener("pointermove", move);
    addEventListener("pointerup", drop);
    addEventListener("pointercancel", drop);
  };

  // Melepas geseran di atas tombol putar tidak dihitung sebagai klik.
  const click = (e: React.MouseEvent) => { if (dragged.current) { e.preventDefault(); e.stopPropagation(); } };

  if (items.length === 0) return null;
  return (
    <section className="gallery" aria-label={`Gallery of ${title}`}>
      <ul className="gallery-track" ref={track} onScroll={sync} onPointerDown={grab} onClickCapture={click} tabIndex={many ? 0 : undefined} data-many={many || undefined}>
        {items.map((src, i) => {
          const label = `${title}, ${isVideo(src) ? "video" : "photo"} ${i + 1} of ${items.length}`;
          return (
            <li key={src}>
              {isVideo(src)
                ? <Video src={src} label={label} onReady={sync} />
                : <Image src={src} alt={label} width={1600} height={1000} sizes="(max-width: 800px) 86vw, 70vw" draggable={false} onLoad={sync} />}
            </li>
          );
        })}
      </ul>
      {many && (
        <div className="gallery-bar band">
          <p aria-live="polite">{current + 1} / {items.length}</p>
          <button type="button" aria-label="Previous" disabled={ends.start} onClick={() => step(-1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" aria-label="Next" disabled={ends.end} onClick={() => step(1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
          </button>
        </div>
      )}
    </section>
  );
}
