import { createServerClient } from "@supabase/ssr";
import { getSupabaseConfig } from "./config";

export function createSupabasePublicServerClient() {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and a publishable key.");
  }

  return createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return [];
      },
      setAll() {},
    },
  });
}
