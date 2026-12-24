import { ProfileForm } from "@/components/admin/ProfileForm";
import { requireAdmin } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export default async function EditProfile() {
  const supabase = await requireAdmin();
  const { data, error } = await supabase.from("profile").select("*").maybeSingle();
  if (error) throw new Error(error.message);
  return (
    <main className="admin-main">
      <header className="admin-head"><h1>Profil</h1></header>
      <ProfileForm profile={data as Profile | null} />
    </main>
  );
}
