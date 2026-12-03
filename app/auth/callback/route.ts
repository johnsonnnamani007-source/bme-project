import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "../../../lib/supabase/config";
import { createSupabaseServerClient } from "../../../lib/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const isPasswordResetFlow = request.nextUrl.searchParams.get("next") === "/reset-password";
  const nextPath = isPasswordResetFlow ? "/reset-password" : "/account";
  if (!code || !getSupabaseConfig()) {
    const errorPath = isPasswordResetFlow
      ? "/forgot-password?error=callback"
      : "/login?error=callback";
    return NextResponse.redirect(new URL(errorPath, request.url));
  }

  const supabase = await createSupabaseServerClient({ writable: true });
  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    const errorPath = isPasswordResetFlow
      ? "/forgot-password?error=callback"
      : "/login?error=callback";
    return NextResponse.redirect(new URL(errorPath, request.url));
  }

  return NextResponse.redirect(new URL(nextPath, request.url));
}
