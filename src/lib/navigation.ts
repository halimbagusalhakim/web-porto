import { showCover } from "./scroll";

// Navigation API belum ada di tipe bawaan TypeScript. Hanya bagian yang dipakai di sini.
type Entry = { key: string; index: number; url: string | null; sameDocument: boolean };

type NavigateEvent = Event & {
  navigationType: "push" | "replace" | "reload" | "traverse";
  canIntercept: boolean;
  hasUAVisualTransition?: boolean;
  destination: { key: string; url: string; sameDocument: boolean };
  signal: AbortSignal;
  intercept(options: { scroll: "manual"; handler: () => Promise<void> }): void;
};

type Navigation = EventTarget & { currentEntry: Entry | null; entries(): Entry[] };

/** Kosong di browser lama. Di sana tombol back tetap jalan, hanya tanpa animasi. */
const getNavigation = () => (window as unknown as { navigation?: Navigation }).navigation;

/** Benar kalau halaman tepat sebelum ini adalah halaman depan, jadi posisi scroll-nya bisa dikembalikan. */
export function cameFromHome() {
  const nav = getNavigation();
  const prev = nav?.currentEntry && nav.entries()[nav.currentEntry.index - 1];
  return !!prev?.url && prev.sameDocument && new URL(prev.url).pathname === "/";
}

let arrive: (() => void) | null = null;

/** Dipanggil begitu halaman tujuan sudah terpasang, sebelum animasinya diukur. */
export function arrived() {
  arrive?.();
  arrive = null;
}

/**
 * React melewatkan animasi untuk tombol back dan forward browser, karena perpindahannya harus langsung.
 * Di sini event-nya ditahan, lalu dikirim ulang supaya animasinya ikut jalan. Harus dipasang sebelum
 * Next memasang pendengarnya sendiri, makanya dipanggil dari instrumentation-client.ts.
 */
export function animateTraversal() {
  const nav = getNavigation();
  if (!nav) return;
  let popped: ((state: unknown) => void) | null = null;
  let leaving: AbortSignal | null = null;

  // Browser gagal memulihkan scroll di tengah animasi, jadi posisi tiap halaman dicatat sendiri.
  const positions = new Map<string, number>();
  addEventListener("scroll", () => {
    if (!leaving && nav.currentEntry) positions.set(nav.currentEntry.key, scrollY);
  }, { passive: true });

  nav.addEventListener("navigate", (event) => {
    const e = event as NavigateEvent;
    popped = null;
    leaving = null;
    // Geser balik di HP sudah punya animasi sendiri dari browsernya.
    if (e.navigationType !== "traverse" || !e.canIntercept || !e.destination.sameDocument || e.hasUAVisualTransition) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const paths = [location.pathname, new URL(e.destination.url).pathname];
    if (paths[0] === paths[1] || paths.some((p) => p.startsWith("/admin"))) return;

    const top = positions.get(e.destination.key) ?? 0;
    leaving = e.signal;
    const state = new Promise<unknown>((resolve) => { popped = resolve; });
    e.intercept({
      scroll: "manual",
      handler: async () => {
        const s = await state;
        // Lepas dari event popstate aslinya, kalau tidak React tetap memindahkan halaman tanpa animasi.
        await new Promise((resolve) => setTimeout(resolve));
        await showCover();
        if (e.signal.aborted) return;
        const done = new Promise<void>((resolve) => {
          arrive = () => {
            // Card asalnya harus sudah ada di layar sebelum animasinya diukur.
            scrollTo({ top, behavior: "instant" });
            resolve();
          };
        });
        dispatchEvent(new PopStateEvent("popstate", { state: s }));
        await Promise.race([done, new Promise((resolve) => setTimeout(resolve, 3000))]);
        if (leaving === e.signal) leaving = null;
      },
    });
  });

  addEventListener("popstate", (e) => {
    if (!e.isTrusted || !popped) return;
    e.stopImmediatePropagation();
    popped(e.state);
    popped = null;
  });
}
