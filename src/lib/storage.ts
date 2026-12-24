import { supabaseUrl } from "./env";

export const BUCKET = "portfolio";
const prefix = `${supabaseUrl}/storage/v1/object/public/${BUCKET}/`;

export const isOwnImage = (url: string) => supabaseUrl !== "" && url.startsWith(prefix);
export const pathOf = (url: string) => decodeURIComponent(url.slice(prefix.length));
