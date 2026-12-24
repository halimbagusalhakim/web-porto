import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import { Cover } from "@/components/Cover";
import { getProjects } from "@/lib/data";

type Props = PageProps<"/projects/[slug]">;

export async function generateStaticParams() {
  const projects = await getProjects();
  // Cache Components butuh minimal satu nilai, walau database masih kosong.
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "-" }];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = (await getProjects()).find((x) => x.slug === slug);
  return p ? { title: p.title, description: p.summary, openGraph: p.cover_url ? { images: [p.cover_url] } : undefined } : {};
}

export default function ProjectPage({ params }: Props) {
  return (
    <Suspense fallback={<div className="detail-loading" />}>
      <Detail params={params} />
    </Suspense>
  );
}

async function Detail({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const projects = await getProjects();
  const i = projects.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const p = projects[i];
  const next = projects.length > 1 ? projects[(i + 1) % projects.length] : null;

  return (
    <main className="detail">
      <header className="detail-head">
        <Link className="detail-back" href="/#project">Back</Link>
        <h1><span>{p.title}</span></h1>
        <p className="detail-summary" data-quiet>{p.summary}</p>
        <ViewTransition name={`cover-${p.slug}`} share="morph" default="none">
          <div className="detail-cover"><Cover project={p} sizes="100vw" eager /></div>
        </ViewTransition>
      </header>

      <div className="detail-body band">
        <dl data-quiet>
          {p.role && <div><dt>Role</dt><dd>{p.role}</dd></div>}
          {p.year && <div><dt>Year</dt><dd>{p.year}</dd></div>}
          {p.tags.length > 0 && <div><dt>Built with</dt><dd>{p.tags.join(", ")}</dd></div>}
        </dl>
        <div className="detail-text" data-quiet>
          {p.description.split(/\n\s*\n/).filter(Boolean).map((t, n) => <p key={n}>{t}</p>)}
          {(p.live_url || p.repo_url) && (
            <div className="detail-links">
              {p.live_url && <a className="btn" href={p.live_url} target="_blank" rel="noreferrer">Visit the site</a>}
              {p.repo_url && <a className="btn btn-line" href={p.repo_url} target="_blank" rel="noreferrer">View the code</a>}
            </div>
          )}
        </div>
      </div>

      {p.gallery.length > 0 && (
        <div className="detail-gallery band">
          {p.gallery.map((src, n) => (
            <Image key={src} src={src} alt={`${p.title}, image ${n + 1}`} width={1600} height={1000} sizes="(max-width: 800px) 100vw, 90vw" />
          ))}
        </div>
      )}

      {next && (
        <Link className="detail-next" href={`/projects/${next.slug}`} prefetch>
          <span>Next project</span>
          <strong>{next.title}</strong>
        </Link>
      )}
    </main>
  );
}
