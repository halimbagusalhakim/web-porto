export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** Selama belum diisi, web menampilkan project contoh dan admin menampilkan cara setup. */
export const hasSupabase = Boolean(supabaseUrl && supabaseKey);
