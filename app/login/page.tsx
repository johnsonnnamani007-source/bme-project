import type { Metadata } from "next";
import Link from "next/link";
import { signIn } from "../actions/auth";
import BmeLogo from "../components/bme-logo";
import MemberQrScanner from "../components/member-qr-scanner";
import { getSupabaseConfig } from "../../lib/supabase/config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Member Login | BME — Body Mind Energy",
};

type LoginPageProps = {
  searchParams: {
    error?: string;
    message?: string;
    next?: string;
  };
};

export default function LoginPage({ searchParams }: LoginPageProps) {
  const configured = Boolean(getSupabaseConfig());
  const errorMessage =
    searchParams.error === "configuration"
      ? "Member login is not configured yet. Add the Supabase settings described in the README."
      : searchParams.error === "credentials"
        ? "We couldn’t sign you in with those details. Check your email and password, then try again."
        : searchParams.error === "callback"
          ? "We couldn’t verify that email link. It may have expired or already been used; request a fresh confirmation email and try again."
          : searchParams.error === "session"
            ? "Your BME session expired. Please sign in again."
              : searchParams.error === "unconfirmed"
                ? "Please confirm your email address using the link we sent before signing in."
            : searchParams.error === "invalid"
              ? "Enter your email and password to continue."
              : null;
  const infoMessage =
    searchParams.message === "check-email"
      ? "Your account is ready for verification. Check your inbox for the confirmation link, then sign in."
      : searchParams.message === "signed-out"
        ? "You’ve been signed out."
        : searchParams.message === "password-updated"
          ? "Your password has been updated. Sign in with your new password."
        : null;

  return (
    <main className="auth-page">
      <div className="auth-layout">
        <aside className="auth-story">
          <Link className="brand auth-brand" href="/" aria-label="BME home"><BmeLogo /></Link>
          <p className="eyebrow"><span /> Your BME community</p>
          <h1>Show up for your <em>whole self.</em></h1>
          <p>Manage your BME membership, update your training profile, track workouts, and build a routine for your whole self.</p>
          <div className="auth-pillars" aria-label="Body, Mind, Energy">
            <span>01 / Body</span><span>02 / Mind</span><span>03 / Energy</span>
          </div>
          <Link className="auth-home-link" href="/">Back to BME</Link>
        </aside>

        <section className="auth-card" aria-labelledby="login-title">
          <p className="eyebrow"><span /> Member access</p>
          <h2 id="login-title">Welcome back.</h2>
          <p className="auth-intro">Log in to your BME member account.</p>

          {!configured && (
            <p className="auth-notice" role="status">
              Supabase isn’t configured yet. Add the required environment variables to enable member accounts.
            </p>
          )}
          {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}
          {infoMessage && <p className="auth-notice" role="status">{infoMessage}</p>}

          <form className="auth-form" action={signIn}>
            <input type="hidden" name="next" value={searchParams.next ?? ""} />
            <label htmlFor="email">Email address</label>
            <input id="email" name="email" type="email" autoComplete="email" required disabled={!configured} />
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" autoComplete="current-password" required disabled={!configured} />
            <Link className="auth-forgot-link" href="/forgot-password">Forgot your password?</Link>
            <button className="button button-primary" type="submit" disabled={!configured}>Log in</button>
          </form>

          <MemberQrScanner />
          <p className="auth-switch">New to BME? <Link href="/sign-up">Create an account</Link></p>
        </section>
      </div>
    </main>
  );
}
