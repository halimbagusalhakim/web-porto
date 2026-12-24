"use client";

import Link from "next/link";
import { useRef, useState, useTransition } from "react";
import { deleteProject, moveProject, publishProject, type FormState } from "@/app/admin/actions";
import type { Project } from "@/lib/types";
import { Cover } from "../Cover";

export function ProjectList({ projects }: { projects: Project[] }) {
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const [doomed, setDoomed] = useState<Project | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const run = (fn: () => Promise<FormState>) => start(async () => setError((await fn()).error ?? ""));

  return (
    <>
      {error && <p className="form-error" role="alert">{error}</p>}
      <ul className="rows" aria-busy={pending}>
        {projects.map((p, i) => (
          <li key={p.id} data-draft={!p.published || undefined}>
            <div className="row-order">
              <button type="button" aria-label={`Naikkan ${p.title}`} disabled={pending || i === 0} onClick={() => run(() => moveProject(p.id, -1))}>↑</button>
              <button type="button" aria-label={`Turunkan ${p.title}`} disabled={pending || i === projects.length - 1} onClick={() => run(() => moveProject(p.id, 1))}>↓</button>
            </div>
            <Link className="row-main" href={`/admin/projects/${p.id}`}>
              <span className="row-thumb"><Cover project={p} sizes="120px" /></span>
              <span className="row-title">{p.title}<small>{[p.year, p.tags.join(", ")].filter(Boolean).join(", ") || "Belum ada detail"}</small></span>
            </Link>
            <div className="row-actions">
              <button type="button" className="chip" aria-pressed={p.published} disabled={pending} onClick={() => run(() => publishProject(p.id, !p.published))}>{p.published ? "Terbit" : "Draf"}</button>
              <button type="button" className="chip chip-danger" disabled={pending} onClick={() => { setDoomed(p); dialog.current?.showModal(); }}>Hapus</button>
            </div>
          </li>
        ))}
      </ul>

      <dialog ref={dialog} className="confirm" aria-labelledby="confirm-title">
        <h2 id="confirm-title">Hapus {doomed?.title}?</h2>
        <p>Project dan semua gambarnya hilang permanen. Kalau cuma mau disembunyikan, ubah jadi Draf aja.</p>
        <div>
          <button type="button" className="btn btn-line" autoFocus onClick={() => dialog.current?.close()}>Batal</button>
          <button type="button" className="btn btn-danger" onClick={() => { dialog.current?.close(); if (doomed) run(() => deleteProject(doomed.id)); }}>Hapus permanen</button>
        </div>
      </dialog>
    </>
  );
}
