import { redirect } from "next/navigation";
import { getSupabaseConfig } from "./config";
import { getMiddlewareAuthUser } from "./auth-context";
import { createSupabaseServerClient } from "./server";

export async function requireShopAdmin({
  writable = false,
  nextPath = "/admin",
}: {
  writable?: boolean;
  nextPath?: string;
} = {}) {
  if (!getSupabaseConfig()) redirect("/login?error=configuration");

  const safeNextPath = nextPath.startsWith("/") && !nextPath.startsWith("//") ? nextPath : "/admin";
  const supabase = await createSupabaseServerClient({ writable });
  let user;
  if (writable) {
    const { data, error } = await supabase.auth.getUser();
    if (error) {
      if (
        error.name === "AuthSessionMissingError"
        || error.code === "refresh_token_already_used"
        || error.code === "refresh_token_not_found"
        || error.code === "session_expired"
      ) {
        redirect(`/login?error=session&next=${encodeURIComponent(safeNextPath)}`);
      }
      throw new Error(`Unable to verify the shop admin session: ${error.message}`);
    }
    user = data.user;
  } else {
    user = getMiddlewareAuthUser();
  }
  if (!user) redirect(`/login?next=${encodeURIComponent(safeNextPath)}`);
  if (user.app_metadata?.role !== "admin") redirect("/account?error=admin");

  return { supabase, user };
}
