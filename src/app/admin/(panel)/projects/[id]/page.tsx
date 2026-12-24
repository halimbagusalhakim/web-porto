import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/admin/ProjectForm";
import { requireAdmin } from "@/lib/supabase/server";
import type { Project } from "@/lib/types";

export default async function EditProject({ params }: PageProps<"/admin/projects/[id]">) {
  const { id } = await params;
  const supabase = await requireAdmin();
  if (id === "baru") return <ProjectForm project={null} />;
  if (!/^\d{1,15}$/.test(id)) notFound();
  const { data } = await supabase.from("projects").select("*").eq("id", Number(id)).maybeSingle();
  if (!data) notFound();
  return <ProjectForm key={data.id} project={data as Project} />;
}
