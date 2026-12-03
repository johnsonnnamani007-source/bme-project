import Link from "next/link";
import { signUp } from "../actions/auth";
import BmeLogo from "../components/bme-logo";
import { getSupabaseConfig } from "../../lib/supabase/config";

export const dynamic = "force-dynamic";

type SignUpPageProps = {
  searchParams: {
    error?: string;
  };
};

export default function SignUpPage({ searchParams }: SignUpPageProps) {
  const configured = Boolean(getSupabaseConfig());
  const errorMessage =
    searchParams.error === "configuration"
      ? "Member accounts aren’t configured yet. Add the Supabase settings described in the README."
      : searchParams.error === "password"
        ? "Choose a password with at least 8 characters."
        : searchParams.error === "invalid"
          ? "Enter your name, a valid email address, and a password."
          : searchParams.error === "signup"
          ? "Supabase couldn’t create your account. Check the email, password requirements, and whether email sign-ups are enabled. The dev-server terminal has the specific error."
            : null;

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="signup-title">
        <Link className="brand auth-brand" href="/" aria-label="BME home"><BmeLogo /></Link>
        <p className="eyebrow"><span /> Begin your BME journey</p>
        <h1 id="signup-title">Join BME.</h1>
        <p className="auth-intro">Create your member account and take your next step toward a stronger body, calmer mind, and lasting energy.</p>

        {!configured && (
          <p className="auth-notice" role="status">
            Supabase isn’t configured yet. Add the required environment variables to enable member accounts.
          </p>
        )}
        {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}

        <form className="auth-form" action={signUp}>
          <label htmlFor="fullName">Your name</label>
          <input id="fullName" name="fullName" type="text" autoComplete="name" required disabled={!configured} />
          <label htmlFor="email">Email address</label>
          <input id="email" name="email" type="email" autoComplete="email" required disabled={!configured} />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required disabled={!configured} />
          <p className="auth-hint">Use at least 8 characters. We’ll email you a confirmation link if email verification is enabled.</p>
          <button className="button button-primary" type="submit" disabled={!configured}>Create account</button>
        </form>

        <p className="auth-switch">Already a member? <Link href="/login">Log in</Link></p>
        <Link className="auth-home-link" href="/">Back to BME</Link>
      </section>
    </main>
  );
}
