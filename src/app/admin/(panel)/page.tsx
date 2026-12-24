import Link from "next/link";
import { ProjectList } from "@/components/admin/ProjectList";
import { requireAdmin } from "@/lib/supabase/server";
import type { Project } from "@/lib/types";

export default async function AdminHome() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.from("projects").select("*").order("position").order("id");
  if (error) throw new Error(error.message);
  const projects = data as Project[];

  return (
    <main className="admin-main">
      <header className="admin-head">
        <h1>Project</h1>
        <Link className="btn" href="/admin/projects/baru">Tambah project</Link>
      </header>
      {projects.length > 0 ? (
        <ProjectList projects={projects} />
      ) : (
        <p className="admin-empty">Belum ada project. Tambahin yang pertama, nanti langsung muncul di halaman depan.</p>
      )}
    </main>
  );
}
