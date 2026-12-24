"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { saveProject } from "@/app/admin/actions";
import type { Project } from "@/lib/types";
import { ImagePicker } from "./ImagePicker";

export function ProjectForm({ project }: { project: Project | null }) {
  const [title, setTitle] = useState(project?.title ?? "");
  const [error, setError] = useState("");
  const [uploads, setUploads] = useState(0);
  const [pending, start] = useTransition();
  const onBusy = (b: boolean) => setUploads((n) => n + (b ? 1 : -1));

  return (
    <form
      className="editor"
      // onSubmit, bukan action, supaya isian tidak terhapus kalau server menolak.
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        start(async () => {
          const r = await saveProject(project?.id ?? null, form);
          setError(r?.error ?? "");
        });
      }}
    >
      <header className="editor-head">
        <Link href="/admin">Kembali</Link>
        <h1>{title || "Project baru"}</h1>
      </header>

      <div className="editor-grid">
        <div className="fields">
          <label>Judul<input id="title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required /></label>
          <label>Ringkasan<textarea id="summary" name="summary" rows={2} maxLength={180} defaultValue={project?.summary} placeholder="Satu kalimat: ini apa dan buat siapa" /></label>
          <label>Cerita project<textarea id="description" name="description" rows={9} defaultValue={project?.description} placeholder="Masalahnya apa, lu bikin apa, hasilnya gimana. Kosongkan satu baris buat paragraf baru." /></label>
          <ImagePicker name="cover_url" label="Gambar utama" hint="Tanpa gambar, web pakai nama project besar" initial={project?.cover_url ? [project.cover_url] : []} onBusy={onBusy} />
          <ImagePicker name="gallery" label="Galeri" hint="Digeser setelah gambar utama. Video opsional, paling besar 50 MB" initial={project?.gallery ?? []} multiple video onBusy={onBusy} />
        </div>

        <aside className="fields">
          <label className="switch"><input id="published" type="checkbox" name="published" defaultChecked={project?.published ?? true} /><span>Terbit<small>Kelihatan sama pengunjung</small></span></label>
          <label>Peran<input id="role" name="role" defaultValue={project?.role} placeholder="Full-stack developer" /></label>
          <label>Tahun<input id="year" name="year" type="number" min={1990} max={2100} defaultValue={project?.year ?? ""} /></label>
          <label>Teknologi<input id="tags" name="tags" defaultValue={project?.tags.join(", ")} placeholder="Next.js, PostgreSQL" /><small>Pisahkan dengan koma</small></label>
          <label>Link situs<input id="live_url" name="live_url" type="url" defaultValue={project?.live_url ?? ""} placeholder="https://" /></label>
          <label>Link kode<input id="repo_url" name="repo_url" type="url" defaultValue={project?.repo_url ?? ""} placeholder="https://github.com/..." /></label>
          <label>Alamat halaman<input id="slug" name="slug" defaultValue={project?.slug} placeholder="otomatis dari judul" /></label>
        </aside>
      </div>

      <div className="savebar">
        {error && <p className="form-error" role="alert">{error}</p>}
        <Link className="btn btn-line" href="/admin">Batal</Link>
        <button className="btn" disabled={pending || uploads > 0}>{uploads > 0 ? "Menunggu gambar..." : pending ? "Menyimpan..." : "Simpan project"}</button>
      </div>
    </form>
  );
}
