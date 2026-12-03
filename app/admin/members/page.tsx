import type { Metadata } from "next";
import Link from "next/link";
import BmeLogo from "../../components/bme-logo";
import { recordMemberPayment, updateMemberMembership } from "../../actions/memberships";
import { DEFAULT_MEMBERSHIP_PLANS } from "../../../lib/pricing";
import { requireShopAdmin } from "../../../lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Member Profiles | BME — Body Mind Energy",
};

type AdminMembersPageProps = {
  searchParams?: {
    error?: string;
    saved?: string;
  };
};

function display(value: string | number | null | undefined, suffix = "") {
  return value === null || value === undefined || value === "" ? "Not provided" : `${value}${suffix}`;
}

function formatDate(value: string | null) {
  if (!value) return "No expiry date";
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeZone: "Africa/Lagos",
  }).format(new Date(`${value}T12:00:00+01:00`));
}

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

export default async function AdminMembersPage({ searchParams = {} }: AdminMembersPageProps) {
  const { supabase, user } = await requireShopAdmin();
  const [
    { data: memberships, error: membershipsError },
    { data: profiles, error: profilesError },
    { data: payments, error: paymentsError },
    { data: attendance, error: attendanceError },
  ] = await Promise.all([
    supabase
      .from("member_memberships")
      .select("member_id, member_number, qr_token, member_name, email, plan_name, status, expires_at, updated_at")
      .order("updated_at", { ascending: false }),
    supabase
      .from("member_profiles")
      .select("member_id, full_name, phone, age, sex, weight_kg, height_cm, goal, experience, training_days, limitations, updated_at")
      .order("updated_at", { ascending: false }),
    supabase
      .from("member_payments")
      .select("id, member_id, plan_name, amount_ngn, payment_method, received_at, note")
      .order("received_at", { ascending: false })
      .limit(200),
    supabase
      .from("member_attendance")
      .select("id, member_id, checked_in_at, workout_type")
      .order("checked_in_at", { ascending: false })
      .limit(200),
  ]);

  const missingMemberships = membershipsError?.code === "42P01" || membershipsError?.code === "PGRST205";
  const missingProfiles = profilesError?.code === "42P01" || profilesError?.code === "PGRST205";
  const missingAttendanceWorkoutColumn = (
    attendanceError?.code === "42703" || attendanceError?.code === "PGRST204"
  ) && /\bworkout_type\b/i.test(attendanceError.message);
  const missingOtherTables = [paymentsError, attendanceError].some(
    (error) => error?.code === "42P01" || error?.code === "PGRST205",
  );
  let attendanceRows: Array<{
    id: string;
    member_id: string;
    checked_in_at: string;
    workout_type?: string | null;
  }> = attendance ?? [];
  if (missingAttendanceWorkoutColumn) {
    const fallbackAttendance = await supabase
      .from("member_attendance")
      .select("id, member_id, checked_in_at")
      .order("checked_in_at", { ascending: false })
      .limit(200);
    if (fallbackAttendance.error) {
      throw new Error(`Unable to load BME attendance: ${fallbackAttendance.error.message}`);
    }
    attendanceRows = fallbackAttendance.data ?? [];
  }
  const queryError = [membershipsError, profilesError, paymentsError, attendanceError].find(
    (error) => error
      && error.code !== "42P01"
      && error.code !== "PGRST205"
      && !(error === attendanceError && missingAttendanceWorkoutColumn),
  );
  if (queryError) {
    throw new Error(`Unable to load BME membership information: ${queryError.message}`);
  }
  const profilesByMember = new Map((profiles ?? []).map((profile) => [profile.member_id, profile]));
  const latestPaymentByMember = new Map<string, NonNullable<typeof payments>[number]>();
  for (const payment of payments ?? []) {
    if (!latestPaymentByMember.has(payment.member_id)) latestPaymentByMember.set(payment.member_id, payment);
  }
  const latestAttendanceByMember = new Map<string, { checkedInAt: string; workoutType: string | null }>();
  for (const visit of attendanceRows) {
    if (!latestAttendanceByMember.has(visit.member_id)) {
      latestAttendanceByMember.set(visit.member_id, {
        checkedInAt: visit.checked_in_at,
        workoutType: "workout_type" in visit && typeof visit.workout_type === "string" ? visit.workout_type : null,
      });
    }
  }
  const today = getLagosDate();

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Link className="brand" href="/" aria-label="BME home"><BmeLogo /></Link>
        <nav aria-label="Member administration">
          <Link href="/admin/content">Website content</Link>
          <Link href="/admin/shop">Manage shop</Link>
          <Link href="/account">Member account</Link>
        </nav>
      </header>

      <section className="admin-content">
        <p className="eyebrow"><span /> BME membership management</p>
        <h1>Memberships and attendance.</h1>
        <p className="admin-intro">Signed in as {user.email ?? "BME administrator"}. Issue member numbers, set membership status and expiry, record cash or bank-transfer payments, and review attendance. Payment entries are manual records only; they do not process money or automatically activate a membership.</p>

        {missingMemberships && (
          <p className="account-notice account-notice-error" role="alert">
            Membership passes are not set up yet. Run <code>supabase/member-memberships.sql</code> in the Supabase SQL Editor, then refresh this page.
          </p>
        )}
        {missingOtherTables && (
          <p className="account-notice account-notice-error" role="alert">
            Payment and attendance history needs the membership tables. Run <code>supabase/member-memberships.sql</code> in the Supabase SQL Editor.
          </p>
        )}
        {missingProfiles && (
          <p className="account-notice account-notice-error" role="alert">
            Member contact and training details need <code>supabase/member-profiles.sql</code>.
          </p>
        )}
        {searchParams.error === "membership" && <p className="account-notice account-notice-error" role="alert">Membership details could not be updated. Check the plan and expiry date, then try again.</p>}
        {searchParams.error === "payment" && <p className="account-notice account-notice-error" role="alert">Payment record could not be saved. Check the amount and payment method, then try again.</p>}
        {searchParams.saved === "membership" && <p className="account-notice" role="status">Membership details updated.</p>}
        {searchParams.saved === "payment" && <p className="account-notice" role="status">Manual payment recorded. Membership status was not changed.</p>}

        {!missingMemberships && memberships?.length === 0 && (
          <p className="account-notice" role="status">No member accounts have been assigned passes yet.</p>
        )}

        <datalist id="bme-membership-plans">
          {DEFAULT_MEMBERSHIP_PLANS.map((plan) => <option key={plan.name} value={plan.name} />)}
        </datalist>

        {memberships?.map((membership) => {
          const profile = profilesByMember.get(membership.member_id);
          const latestPayment = latestPaymentByMember.get(membership.member_id);
          const isExpired = Boolean(membership.expires_at && membership.expires_at < today);
          const displayStatus = isExpired ? "expired" : membership.status;
          const lastAttendance = latestAttendanceByMember.get(membership.member_id);
          return (
          <article className="account-panel account-list-panel member-admin-card" key={membership.member_id}>
            <p className="eyebrow"><span /> Membership pass</p>
            <h2>{membership.member_number} · {profile?.full_name || membership.member_name}</h2>
            <div className="resource-grid">
              <article><strong>Email</strong><p>{display(membership.email)}</p></article>
              <article><strong>Phone</strong><p>{display(profile?.phone)}</p></article>
              <article><strong>Plan</strong><p>{display(membership.plan_name)}</p></article>
              <article><strong>Status</strong><p><span className={`membership-status membership-status-${displayStatus}`}>{displayStatus}</span></p></article>
              <article><strong>Expires</strong><p>{formatDate(membership.expires_at)}</p></article>
              <article><strong>Latest payment</strong><p>{latestPayment ? `NGN ${Number(latestPayment.amount_ngn).toLocaleString("en-NG")} · ${latestPayment.payment_method}` : "No payment recorded"}</p></article>
              <article><strong>Last check-in</strong><p>{lastAttendance ? `${formatDate(lastAttendance.checkedInAt.slice(0, 10))}${lastAttendance.workoutType ? ` · ${lastAttendance.workoutType}` : ""}` : "No visits recorded"}</p></article>
            </div>
            <p className="member-admin-actions">
              <Link href={`/admin/members/pass?member_id=${encodeURIComponent(membership.member_id)}`}>Print membership pass ↗</Link>
              <Link href={`/admin/members/check-in?token=${encodeURIComponent(membership.qr_token)}`}>Open staff check-in page ↗</Link>
            </p>

            <details className="site-content-group">
              <summary>Update membership</summary>
              <form action={updateMemberMembership} className="member-form">
                <input type="hidden" name="memberId" value={membership.member_id} />
                <label htmlFor={`plan-${membership.member_id}`}>Plan</label>
                <input id={`plan-${membership.member_id}`} name="planName" list="bme-membership-plans" maxLength={80} defaultValue={membership.plan_name} placeholder="Choose a published plan" />
                <label htmlFor={`status-${membership.member_id}`}>Subscription status</label>
                <select id={`status-${membership.member_id}`} name="status" defaultValue={membership.status}>
                  <option value="active">Active</option>
                  <option value="paused">Paused</option>
                  <option value="inactive">Inactive</option>
                </select>
                <label htmlFor={`expiry-${membership.member_id}`}>Expiry date (optional)</label>
                <input id={`expiry-${membership.member_id}`} name="expiresAt" type="date" defaultValue={membership.expires_at ?? ""} />
                <button className="button button-primary" type="submit">Save membership</button>
              </form>
            </details>

            <details className="site-content-group">
              <summary>Record cash or bank-transfer payment</summary>
              <form action={recordMemberPayment} className="member-form">
                <input type="hidden" name="memberId" value={membership.member_id} />
                <label htmlFor={`payment-plan-${membership.member_id}`}>Plan paid for</label>
                <input id={`payment-plan-${membership.member_id}`} name="planName" list="bme-membership-plans" maxLength={80} defaultValue={membership.plan_name} required />
                <label htmlFor={`amount-${membership.member_id}`}>Amount received (NGN)</label>
                <input id={`amount-${membership.member_id}`} name="amountNgn" type="number" min={1} max={2147483647} step={1} required />
                <label htmlFor={`method-${membership.member_id}`}>Payment method</label>
                <select id={`method-${membership.member_id}`} name="paymentMethod" required defaultValue="Cash">
                  <option>Cash</option>
                  <option>Bank transfer</option>
                </select>
                <label htmlFor={`payment-note-${membership.member_id}`}>Reference or note (optional)</label>
                <input id={`payment-note-${membership.member_id}`} name="note" maxLength={300} />
                <button className="button button-primary" type="submit">Record payment received</button>
              </form>
            </details>
          </article>
          );
        })}

        <section className="category-subsection">
          <p className="eyebrow"><span /> Member information</p>
          <h2>Training profiles shared by members.</h2>
          <p className="category-subsection-copy">Use these optional details only to support exercise planning. Keep member information confidential.</p>
        </section>

        {profiles?.map((profile) => (
          <article className="account-panel account-list-panel" key={profile.member_id}>
            <p className="eyebrow"><span /> {memberships?.find((item) => item.member_id === profile.member_id)?.member_number ?? "Member"}</p>
            <h2>{profile.full_name}</h2>
            <div className="resource-grid">
              <article><strong>Phone</strong><p>{display(profile.phone)}</p></article>
              <article><strong>Age</strong><p>{display(profile.age)}</p></article>
              <article><strong>Sex</strong><p>{display(profile.sex)}</p></article>
              <article><strong>Weight</strong><p>{display(profile.weight_kg, " kg")}</p></article>
              <article><strong>Height</strong><p>{profile.height_cm === null ? "Not provided" : `${(profile.height_cm / 2.54).toFixed(1)} in`}</p></article>
              <article><strong>Goal</strong><p>{display(profile.goal)}</p></article>
              <article><strong>Experience</strong><p>{display(profile.experience)}</p></article>
              <article><strong>Training days/week</strong><p>{display(profile.training_days)}</p></article>
            </div>
            {profile.limitations && (
              <p className="member-form-note"><strong>Movement limitations shared for exercise planning:</strong> {profile.limitations}</p>
            )}
            <p className="member-form-note">Last updated {new Intl.DateTimeFormat("en-NG", { dateStyle: "medium", timeZone: "Africa/Lagos" }).format(new Date(profile.updated_at))}</p>
          </article>
        ))}
      </section>
    </main>
  );
}
