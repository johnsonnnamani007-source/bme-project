import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseConfig } from "./lib/supabase/config";

export async function middleware(request: NextRequest) {
  const config = getSupabaseConfig();
  if (!config) return NextResponse.next({ request });
  if (request.method === "POST" && request.headers.has("next-action")) {
    return NextResponse.next({ request });
  }

  const authHeaders = [
    "x-bme-auth-user-id",
    "x-bme-auth-user-email",
    "x-bme-auth-user-role",
    "x-bme-auth-user-name",
  ];
  const responseCookieWriters: Array<(response: NextResponse) => void> = [];
  const supabase = createServerClient(config.url, config.anonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        const updates = [...cookiesToSet];
        responseCookieWriters.push((response) => {
          updates.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        });
      },
    },
  });

  const { data: { user } } = await supabase.auth.getUser();
  const requestHeaders = new Headers(request.headers);
  authHeaders.forEach((name) => requestHeaders.delete(name));
  requestHeaders.set("cookie", request.cookies.toString());

  if (user) {
    requestHeaders.set("x-bme-auth-user-id", user.id);
    requestHeaders.set("x-bme-auth-user-email", encodeURIComponent(user.email ?? ""));
    requestHeaders.set("x-bme-auth-user-role", String(user.app_metadata?.role ?? ""));
    requestHeaders.set(
      "x-bme-auth-user-name",
      encodeURIComponent(typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : ""),
    );
  }

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  responseCookieWriters.forEach((writeCookies) => writeCookies(response));
  return response;
}

export const config = {
  matcher: ["/account/:path*", "/admin/:path*"],
};
