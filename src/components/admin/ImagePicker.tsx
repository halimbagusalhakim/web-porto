"use client";

import { useRef, useState } from "react";
import { BUCKET } from "@/lib/storage";
import { createClient } from "@/lib/supabase/client";

const MAX_SIDE = 2200;

/** Dikecilkan ke WebP di browser dulu supaya hemat storage. GIF dibiarkan agar tetap bergerak. */
async function shrink(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, MAX_SIDE / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * k);
  canvas.height = Math.round(bmp.height * k);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  return new Promise((ok, no) => canvas.toBlob((b) => (b ? ok(b) : no(new Error("gagal diproses"))), "image/webp", 0.86));
}

type Props = { name: string; label: string; hint: string; initial: string[]; multiple?: boolean; onBusy: (busy: boolean) => void };

export function ImagePicker({ name, label, hint, initial, multiple, onBusy }: Props) {
  const [urls, setUrls] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  async function add(files: File[]) {
    const images = files.filter((f) => f.type.startsWith("image/") && f.type !== "image/svg+xml");
    if (!images.length) return setError("Pilih file gambar: PNG, JPG, WebP, atau GIF.");
    setBusy(true);
    onBusy(true);
    setError("");
    const storage = createClient().storage.from(BUCKET);
    const failed: string[] = [];
    for (const file of multiple ? images : images.slice(0, 1)) {
      try {
        const blob = await shrink(file);
        const path = `${crypto.randomUUID()}.${blob.type.split("/")[1]}`;
        const { error } = await storage.upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
        if (error) throw error;
        const { publicUrl } = storage.getPublicUrl(path).data;
        setUrls((u) => (multiple ? [...u, publicUrl] : [publicUrl]));
      } catch (e) {
        failed.push(`${file.name} (${e instanceof Error ? e.message : "tidak diketahui"})`);
      }
    }
    if (failed.length) setError(`Gagal diunggah: ${failed.join(", ")}`);
    setBusy(false);
    onBusy(false);
    if (input.current) input.current.value = "";
  }

  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="picker">
        {urls.map((u, i) => (
          <figure key={u}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={u} alt={`${label} ${i + 1}`} />
            <input type="hidden" name={name} value={u} />
            <button type="button" onClick={() => setUrls(urls.filter((x) => x !== u))}>Hapus</button>
          </figure>
        ))}
        {(multiple || urls.length === 0) && (
          <label
            className="drop"
            data-over={over || undefined}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); if (!busy) add([...e.dataTransfer.files]); }}
          >
            <input ref={input} id={`file-${name}`} type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif" multiple={multiple} disabled={busy} onChange={(e) => add([...(e.target.files ?? [])])} />
            <strong>{busy ? "Mengunggah..." : "Pilih atau seret gambar"}</strong>
            <span>{hint}</span>
          </label>
        )}
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
    </div>
  );
}
