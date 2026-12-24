"use client";

import { useState, useTransition } from "react";
import { saveProfile, type FormState } from "@/app/admin/actions";
import type { Entry, Profile } from "@/lib/types";
import { ImagePicker } from "./ImagePicker";

export function ProfileForm({ profile }: { profile: Profile | null }) {
  const [state, setState] = useState<FormState>({});
  const [links, setLinks] = useState(() => (profile?.links ?? []).map((l, i) => ({ ...l, key: i })));
  const [busy, setBusy] = useState(false);
  const [pending, start] = useTransition();

  return (
    <form
      className="fields profile-form"
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => setState(await saveProfile(form)));
      }}
    >
      <label>Nama<input id="name" name="name" maxLength={60} defaultValue={profile?.name} required /><small>Tampil besar di halaman depan</small></label>
      <ImagePicker name="photo_url" label="Foto diri" hint="Paling pas PNG yang latarnya sudah dihapus. Kalau kosong, web pakai foto bawaan" initial={profile?.photo_url ? [profile.photo_url] : []} onBusy={setBusy} />
      <label>Kalimat pembuka<textarea id="headline" name="headline" rows={2} maxLength={140} defaultValue={profile?.headline} /></label>
      <label>About Me<textarea id="bio" name="bio" rows={6} defaultValue={profile?.bio} /></label>
      <label>Keahlian<input id="skills" name="skills" defaultValue={profile?.skills.join(", ")} /><small>Pisahkan dengan koma</small></label>
      <label>Kalimat di Contact<textarea id="contact_text" name="contact_text" rows={2} maxLength={240} defaultValue={profile?.contact_text} /></label>
      <label>Email<input id="email" name="email" type="email" defaultValue={profile?.email} /></label>
      <EntryFields name="education" legend="Education" initial={profile?.education ?? []} labels={["Jurusan", "Sekolah atau kampus"]} />
      <EntryFields name="experience" legend="Experience" initial={profile?.experience ?? []} labels={["Posisi", "Tempat"]} />
      <fieldset>
        <legend>Link</legend>
        {links.map((l) => (
          <div className="link-row" key={l.key}>
            <input name="link_label" aria-label="Nama link" placeholder="GitHub" defaultValue={l.label} />
            <input name="link_url" aria-label="Alamat link" type="url" placeholder="https://" defaultValue={l.url} />
            <button type="button" className="chip chip-danger" onClick={() => setLinks(links.filter((x) => x.key !== l.key))}>Hapus</button>
          </div>
        ))}
        <button type="button" className="chip" onClick={() => setLinks([...links, { label: "", url: "", key: Date.now() }])}>Tambah link</button>
      </fieldset>
      <div className="savebar">
        {state.error && <p className="form-error" role="alert">{state.error}</p>}
        {state.ok && <p role="status">{state.ok}</p>}
        <button className="btn" disabled={pending || busy}>{pending ? "Menyimpan..." : "Simpan profil"}</button>
      </div>
    </form>
  );
}

type EntryProps = { name: "education" | "experience"; legend: string; initial: Entry[]; labels: [string, string] };

function EntryFields({ name, legend, initial, labels }: EntryProps) {
  const [rows, setRows] = useState(() => initial.map((e, i) => ({ ...e, key: i })));
  return (
    <fieldset>
      <legend>{legend}</legend>
      {rows.map((r) => (
        <div className="entry-row" key={r.key}>
          <label>{labels[0]}<input name={`${name}_title`} defaultValue={r.title} required /></label>
          <label>{labels[1]}<input name={`${name}_place`} defaultValue={r.place} required /></label>
          <label>Waktu<input name={`${name}_period`} defaultValue={r.period} placeholder="2022 sampai 2026" /></label>
          <label className="entry-wide">Keterangan<textarea name={`${name}_text`} rows={2} defaultValue={r.text} /></label>
          <button type="button" className="chip chip-danger" onClick={() => setRows(rows.filter((x) => x.key !== r.key))}>Hapus</button>
        </div>
      ))}
      <button type="button" className="chip" onClick={() => setRows([...rows, { title: "", place: "", period: "", text: "", key: Date.now() }])}>Tambah {legend}</button>
    </fieldset>
  );
}
