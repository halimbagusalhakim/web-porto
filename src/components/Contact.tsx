import type { Profile } from "@/lib/types";

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** Penutup halaman, susunannya sama dengan bagian lain: judul di kiri, isi di kanan. */
export function Contact({ profile }: { profile: Profile }) {
  if (!profile.email && profile.links.length === 0) return null;
  return (
    <footer className="contact split band" id="kontak">
      <h2>Contact</h2>
      <div data-quiet>
        <p className="contact-text">Want to talk about computer vision, data, or one of the projects above? Send me a message.</p>
        <dl className="contact-list">
          {profile.email && (
            <div><dt>Email</dt><dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd></div>
          )}
          {profile.links.map((l) => (
            <div key={l.url}><dt>{l.label}</dt><dd><a href={l.url} target="_blank" rel="noreferrer">{bare(l.url)}</a></dd></div>
          ))}
        </dl>
      </div>
    </footer>
  );
}
