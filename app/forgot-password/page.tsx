import type { Metadata } from "next";
import Link from "next/link";
import { requestPasswordReset } from "../actions/auth";
import BmeLogo from "../components/bme-logo";
import { getSupabaseConfig } from "../../lib/supabase/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Reset Password | BME — Body Mind Energy",
};

type ForgotPasswordPageProps = {
  searchParams: {
    error?: string;
    message?: string;
  };
};

export default function ForgotPasswordPage({ searchParams }: ForgotPasswordPageProps) {
  const configured = Boolean(getSupabaseConfig());
  const errorMessage =
    searchParams.error === "configuration"
      ? "Password recovery is not configured yet. Add the Supabase settings described in the README."
      : searchParams.error === "invalid"
        ? "Enter the email address for your BME account."
        : searchParams.error === "callback"
          ? "That recovery link is invalid or has expired. Request a new one below."
          : searchParams.error === "expired"
            ? "Your recovery session expired. Request a new password link and try again."
            : searchParams.error === "request"
              ? "We couldn’t send a recovery email right now. Please try again later."
              : null;

  return (
    <main className="auth-page">
      <section className="auth-card auth-card-compact" aria-labelledby="forgot-title">
        <Link className="brand auth-brand" href="/" aria-label="BME home"><BmeLogo /></Link>
        <p className="eyebrow"><span /> Account recovery</p>
        <h1 id="forgot-title">Reset your password.</h1>
        <p className="auth-intro">Enter the email address linked to your BME account. If an account exists, we’ll send a secure recovery link.</p>

        {!configured && (
          <p className="auth-notice" role="status">Supabase isn’t configured yet. Add the required environment variables to enable member accounts.</p>
        )}
        {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}
        {searchParams.message === "sent" && (
          <p className="auth-notice" role="status">If an account exists for that email, a password recovery link is on its way. Check your inbox and spam folder.</p>
        )}

        <form className="auth-form" action={requestPasswordReset}>
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required disabled={!configured} />
          <button className="button button-primary" type="submit" disabled={!configured}>Send recovery link</button>
        </form>

        <p className="auth-switch"><Link href="/login">Back to log in</Link></p>
      </section>
    </main>
  );
}
