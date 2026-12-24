import type { NextConfig } from "next";

const supabase = process.env.NEXT_PUBLIC_SUPABASE_URL;
const isLocal = !!supabase && /\/\/(localhost|127\.0\.0\.1)/.test(supabase);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Supabase lokal ada di IP privat, yang ditolak optimizer Next.
    unoptimized: isLocal,
    remotePatterns: supabase ? [new URL("/storage/v1/object/public/**", supabase)] : [],
  },
};

export default nextConfig;
