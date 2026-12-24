import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (instance: Lenis | null) => { lenis = instance; };

/** Membawa cover project ke layar dulu, supaya ada gambar yang bisa mengecil balik ke card. */
export async function showCover() {
  // Next menyimpan halaman project sebelumnya dalam keadaan tersembunyi.
  const cover = [...document.querySelectorAll<HTMLElement>(".detail-cover")].find((el) => el.offsetParent !== null);
  if (!lenis || !cover || cover.getBoundingClientRect().bottom > innerHeight * 0.35) return;
  await Promise.race([
    new Promise<void>((done) => lenis!.scrollTo(0, { duration: 0.45, lock: true, force: true, onComplete: () => done() })),
    new Promise((done) => setTimeout(done, 700)),
  ]);
}
