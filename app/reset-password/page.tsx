import type { Metadata } from "next";
import Link from "next/link";
import { updatePassword } from "../actions/auth";
import BmeLogo from "../components/bme-logo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Choose a New Password | BME — Body Mind Energy",
};

type ResetPasswordPageProps = {
  searchParams: {
    error?: string;
  };
};

export default function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const errorMessage =
    searchParams.error === "password"
      ? "Choose a password with at least 8 characters."
      : searchParams.error === "mismatch"
        ? "The passwords don’t match. Please try again."
        : searchParams.error === "update"
          ? "We couldn’t update your password. Request a new recovery link and try again."
          : null;

  return (
    <main className="auth-page">
      <section className="auth-card auth-card-compact" aria-labelledby="reset-title">
        <Link className="brand auth-brand" href="/" aria-label="BME home"><BmeLogo /></Link>
        <p className="eyebrow"><span /> Secure your account</p>
        <h1 id="reset-title">Choose a new password.</h1>
        <p className="auth-intro">Use at least 8 characters. Your new password will replace the old one.</p>

        {errorMessage && <p className="auth-error" role="alert">{errorMessage}</p>}

        <form className="auth-form" action={updatePassword}>
          <label htmlFor="password">New password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          <label htmlFor="confirmPassword">Confirm new password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={8} required />
          <button className="button button-primary" type="submit">Update password</button>
        </form>

        <p className="auth-switch"><Link href="/login">Back to log in</Link></p>
      </section>
    </main>
  );
}
