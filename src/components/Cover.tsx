import Image from "next/image";
import type { Project } from "@/lib/types";
import { hasScreen, ProjectScreen } from "./ProjectScreen";
import "./cover.css";

type Props = {
  project: Pick<Project, "id" | "slug" | "title" | "cover_url">;
  sizes: string;
  eager?: boolean;
};

/** Mengisi penuh induknya: gambar project, ilustrasinya, atau nama project besar. */
export function Cover({ project, sizes, eager }: Props) {
  if (project.cover_url) {
    return (
      <Image className="cover-media" src={project.cover_url} alt={`Preview of ${project.title}`} fill sizes={sizes} loading={eager ? "eager" : "lazy"} />
    );
  }
  return (
    <div className="cover-media cover-plain" data-tone={(Math.abs(project.id) - 1) % 4}>
      {hasScreen(project.slug) ? <ProjectScreen slug={project.slug} /> : <span aria-hidden="true">{project.title}</span>}
    </div>
  );
}
