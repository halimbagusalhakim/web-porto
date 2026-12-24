/** Galeri menampung foto dan video. Videonya dikenali dari akhiran filenya. */
export const isVideo = (url: string) => /\.(mp4|webm)$/i.test(url.split(/[?#]/)[0]);
