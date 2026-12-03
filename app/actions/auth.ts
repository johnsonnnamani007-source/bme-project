"use server";

import { redirect } from "next/navigation";
import { getSupabaseConfig } from "../../lib/supabase/config";
import { createSupabaseServerClient } from "../../lib/supabase/server";

function getSafeNextPath(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/account";
  }

  try {
    const url = new URL(value, "https://bme.invalid");
    return url.origin === "https://bme.invalid"
      ? `${url.pathname}${url.search}${url.hash}`
      : "/account";
  } catch {
    return "/account";
  }
}

export async function signIn(formData: FormData) {
  if (!getSupabaseConfig()) {
    redirect("/login?error=configuration");
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const nextPath = getSafeNextPath(String(formData.get("next") ?? ""));
  if (!email || !password) {
    redirect(`/login?error=invalid&next=${encodeURIComponent(nextPath)}`);
  }

  const supabase = await createSupabaseServerClient({ writable: true });
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    console.error("Supabase sign-in failed", {
      code: error.code,
      status: error.status,
      message: error.message,
    });
    if (error.code === "email_not_confirmed") {
      redirect(`/login?error=unconfirmed&next=${encodeURIComponent(nextPath)}`);
    }
    redirect(`/login?error=credentials&next=${encodeURIComponent(nextPath)}`);
  }

  redirect(nextPath);
}

export async function requestPasswordReset(formData: FormData) {
  if (!getSupabaseConfig()) {
    redirect("/forgot-password?error=configuration");
  }

  const email = String(formData.get("email") ?? "").trim();
  if (!email) {
    redirect("/forgot-password?error=invalid");
  }

  const supabase = await createSupabaseServerClient({ writable: true });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteUrl.replace(/\/$/, "")}/auth/callback?next=%2Freset-password`,
  });

  if (error) {
    console.error("Supabase password reset request failed", {
      code: error.code,
      status: error.status,
      message: error.message,
    });
    redirect("/forgot-password?error=request");
  }

  redirect("/forgot-password?message=sent");
}

export async function updatePassword(formData: FormData) {
  const password = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("confirmPassword") ?? "");
  if (password.length < 8) {
    redirect("/reset-password?error=password");
  }
  if (password !== confirmPassword) {
    redirect("/reset-password?error=mismatch");
  }

  const supabase = await createSupabaseServerClient({ writable: true });
  const { data: { user }, error: sessionError } = await supabase.auth.getUser();
  if (sessionError) {
    console.error("Supabase password reset session check failed", {
      code: sessionError.code,
      status: sessionError.status,
      message: sessionError.message,
    });
    redirect("/forgot-password?error=expired");
  }
  if (!user) redirect("/forgot-password?error=expired");

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    console.error("Supabase password update failed", {
      code: error.code,
      status: error.status,
      message: error.message,
    });
    redirect("/reset-password?error=update");
  }

  redirect("/login?message=password-updated");
}

export async function signUp(formData: FormData) {
  if (!getSupabaseConfig()) {
    redirect("/sign-up?error=configuration");
  }

  const fullName = String(formData.get("fullName") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!fullName || !email || !password) {
    redirect("/sign-up?error=invalid");
  }
  if (password.length < 8) {
    redirect("/sign-up?error=password");
  }

  const supabase = await createSupabaseServerClient({ writable: true });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: `${siteUrl}/auth/callback`,
    },
  });

  if (error) {
    console.error("Supabase sign-up failed", {
      code: error.code,
      status: error.status,
      message: error.message,
    });
    redirect("/sign-up?error=signup");
  }
  if (!data.session) {
    redirect("/login?message=check-email");
  }

  redirect("/account");
}

export async function signOut() {
  if (!getSupabaseConfig()) {
    redirect("/login?error=configuration");
  }

  const supabase = await createSupabaseServerClient({ writable: true });
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw new Error(`Unable to sign out: ${error.message}`);
  }

  redirect("/login?message=signed-out");
}
