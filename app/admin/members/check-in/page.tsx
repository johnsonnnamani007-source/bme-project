import type { Metadata } from "next";
import Link from "next/link";
import BmeLogo from "../../../components/bme-logo";
import { recordMemberAttendance } from "../../../actions/memberships";
import { MEMBER_WORKOUT_TYPES } from "../../../../lib/member-activity";
import { requireShopAdmin } from "../../../../lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Member Check-in | BME — Body Mind Energy",
};

type MemberCheckInPageProps = {
  searchParams?: {
    token?: string;
    checkin?: string;
    workout?: string;
  };
};

function getLagosDate() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Lagos",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: string) => parts.find((value) => value.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeZone: "Africa/Lagos",
  }).format(new Date(`${value.slice(0, 10)}T12:00:00+01:00`));
}

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export default async function MemberCheckInPage({ searchParams = {} }: MemberCheckInPageProps) {
  const token = searchParams.token ?? "";
  const { supabase, user } = await requireShopAdmin({
    nextPath: `/admin/members/check-in?token=${encodeURIComponent(token)}`,
  });

  const { data: membership, error } = uuidPattern.test(token)
    ? await supabase
      .from("member_memberships")
      .select("member_id, member_number, member_name, email, plan_name, status, expires_at")
      .eq("qr_token", token)
      .maybeSingle()
    : { data: null, error: null };

  const setupRequired = error?.code === "42P01" || error?.code === "PGRST205";
  if (error && !setupRequired) {
    throw new Error(`Unable to verify this member pass: ${error.message}`);
  }

  let profile: {
    full_name: string;
    phone: string | null;
  } | null = null;
  let latestPayment: {
    plan_name: string;
    amount_ngn: number;
    payment_method: string;
    received_at: string;
  } | null = null;
  if (membership && !setupRequired) {
    const [
      { data: profileData, error: profileError },
      { data: paymentData, error: paymentError },
    ] = await Promise.all([
      supabase
        .from("member_profiles")
        .select("full_name, phone")
        .eq("member_id", membership.member_id)
        .maybeSingle(),
      supabase
        .from("member_payments")
        .select("plan_name, amount_ngn, payment_method, received_at")
        .eq("member_id", membership.member_id)
        .order("received_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);
    if (profileError && profileError.code !== "42P01" && profileError.code !== "PGRST205") {
      throw new Error(`Unable to load the member's contact details: ${profileError.message}`);
    }
    if (paymentError && paymentError.code !== "42P01" && paymentError.code !== "PGRST205") {
      throw new Error(`Unable to load the member's payment record: ${paymentError.message}`);
    }
    profile = profileData;
    latestPayment = paymentData;
  }

  const isExpired = Boolean(membership?.expires_at && membership.expires_at < getLagosDate());
  const status = isExpired ? "expired" : membership?.status ?? "inactive";
  const canCheckIn = Boolean(membership && status === "active");
  const messages: Record<string, string> = {
    success: "Attendance and workout type recorded.",
    inactive: "This membership is not active. Do not record attendance; update the membership if authorized.",
    expired: "This membership has expired. Do not record attendance until its status and dates are reviewed.",
    invalid: "This QR code is not valid.",
    notfound: "No membership matches this QR code.",
    setup: "The attendance table needs its latest update. Run supabase/member-memberships.sql in Supabase, then scan again.",
  };
  const recordedWorkout = MEMBER_WORKOUT_TYPES.find((workout) => workout === searchParams.workout);

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Link className="brand" href="/" aria-label="BME home"><BmeLogo /></Link>
        <nav aria-label="Member check-in">
          <Link href="/admin/members">Member management</Link>
          <Link href="/account">Member account</Link>
        </nav>
      </header>

      <section className="admin-content">
        <p className="eyebrow"><span /> BME staff check-in</p>
        <h1>Verify membership.</h1>
        <p className="admin-intro">Staff access only · signed in as {user.email ?? "BME administrator"}. Scanning a QR does not automatically record attendance.</p>

        {searchParams.checkin && messages[searchParams.checkin] && (
          <p className={`account-notice${searchParams.checkin === "success" ? "" : " account-notice-error"}`} role="status">
            {messages[searchParams.checkin]}
          </p>
        )}
        {setupRequired && (
          <p className="account-notice account-notice-error" role="alert">
            Membership storage is not set up. Run <code>supabase/member-memberships.sql</code> in the Supabase SQL Editor.
          </p>
        )}
        {!setupRequired && !membership && (
          <p className="account-notice account-notice-error" role="alert">
            {uuidPattern.test(token) ? "No membership was found for this code." : "This QR code is not valid. Open the member pass and scan it again."}
          </p>
        )}

        {membership && (
          <article className="account-panel member-checkin-card">
            <p className="eyebrow"><span /> Membership details</p>
            <h2>{membership.member_number} · {profile?.full_name || membership.member_name}</h2>
            <div className="resource-grid">
              <article><strong>Email</strong><p>{membership.email || "Not provided"}</p></article>
              <article><strong>Phone</strong><p>{profile?.phone || "Not provided"}</p></article>
              <article><strong>Plan</strong><p>{membership.plan_name || "Not assigned"}</p></article>
              <article><strong>Status</strong><p><span className={`membership-status membership-status-${status}`}>{status}</span></p></article>
              <article><strong>Expiry</strong><p>{membership.expires_at ? formatDate(membership.expires_at) : "No expiry date"}</p></article>
              <article><strong>Latest payment</strong><p>{latestPayment
                ? `NGN ${Number(latestPayment.amount_ngn).toLocaleString("en-NG")} · ${latestPayment.payment_method} · ${formatDate(latestPayment.received_at)}`
                : "No payment record"}</p></article>
            </div>
            {searchParams.checkin === "success" && (
              <p className="member-form-note">
                Check-in time: {new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Lagos" }).format(new Date())}
                {recordedWorkout ? ` · Workout: ${recordedWorkout}` : ""}
              </p>
            )}
            {canCheckIn && searchParams.checkin !== "success" && (
              <form action={recordMemberAttendance} className="member-form member-checkin-action">
                <input type="hidden" name="token" value={token} />
                <label htmlFor="workoutType">Workout type</label>
                <select id="workoutType" name="workoutType" required defaultValue="">
                  <option value="" disabled>Choose workout type</option>
                  {MEMBER_WORKOUT_TYPES.map((workout) => <option key={workout}>{workout}</option>)}
                </select>
                <button className="button button-primary" type="submit">Record attendance</button>
              </form>
            )}
            {!canCheckIn && <p className="member-form-note">Attendance cannot be recorded until staff confirms the membership is active and in date.</p>}
            <p className="member-form-note">Member contact details and attendance are confidential. Use them only for membership administration.</p>
          </article>
        )}
      </section>
    </main>
  );
}
