"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentProps } from "react";
import { cameFromHome } from "@/lib/navigation";
import { showCover } from "@/lib/scroll";

// Klik kedua selama animasi tidak boleh ikut memundurkan halaman lagi.
let busyUntil = 0;

type Props = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & { slug: string };

/** Kembali ke card project ini di halaman depan. */
export function BackLink({ slug, ...props }: Props) {
  const router = useRouter();
  const href = `/#project-${slug}`;
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(e) => {
        e.preventDefault();
        if (performance.now() < busyUntil) return;
        busyUntil = performance.now() + 1500;
        if (cameFromHome()) history.back();
        else showCover().then(() => router.push(href));
      }}
    />
  );
}
