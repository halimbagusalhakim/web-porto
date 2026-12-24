import "server-only";
import { createClient } from "@supabase/supabase-js";
import { cacheLife, cacheTag } from "next/cache";
import { hasSupabase, supabaseKey, supabaseUrl } from "./env";
import * as content from "./content";
import type { Profile, Project } from "./types";

// Klien tanpa sesi: RLS memastikan hanya project yang sudah terbit yang terbaca.
const publicClient = () =>
  createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

export async function getProjects(): Promise<Project[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("projects");
  if (!hasSupabase) return content.projects;
  const { data, error } = await publicClient()
    .from("projects")
    .select("*")
    .eq("published", true)
    .order("position")
    .order("id");
  if (error) throw new Error(`Gagal memuat project: ${error.message}`);
  return data;
}

export async function getProfile(): Promise<Profile> {
  "use cache";
  cacheLife("hours");
  cacheTag("profile");
  if (!hasSupabase) return content.profile;
  const { data, error } = await publicClient().from("profile").select("*").maybeSingle();
  if (error) throw new Error(`Gagal memuat profil: ${error.message}`);
  return data ?? content.profile;
}
