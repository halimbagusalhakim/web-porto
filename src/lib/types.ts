export type Project = {
  id: number;
  slug: string;
  title: string;
  summary: string;
  description: string;
  role: string;
  year: number | null;
  tags: string[];
  cover_url: string | null;
  gallery: string[];
  live_url: string | null;
  repo_url: string | null;
  published: boolean;
  position: number;
};

export type ProfileLink = { label: string; url: string };

/** Satu baris di Education atau Experience. */
export type Entry = { title: string; place: string; period: string; text: string };

export type Profile = {
  name: string;
  headline: string;
  bio: string;
  skills: string[];
  email: string;
  /** Kosong berarti memakai foto bawaan di public/img. */
  photo_url: string | null;
  contact_text: string;
  links: ProfileLink[];
  education: Entry[];
  experience: Entry[];
};
