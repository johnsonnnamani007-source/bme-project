import type { Metadata } from "next";
import Link from "next/link";
import QRCode from "qrcode";
import BmeLogo from "../../../components/bme-logo";
import PrintButton from "../../../components/print-button";
import { getRequestOrigin, isLocalSiteOrigin } from "../../../../lib/request-origin";
import { requireShopAdmin } from "../../../../lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Print Membership Pass | BME — Body Mind Energy",
};

type MemberPassPageProps = {
  searchParams?: {
    member_id?: string;
  };
};

const memberIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeZone: "Africa/Lagos",
  }).format(new Date(`${value}T12:00:00+01:00`));
}

export default async function MemberPassPage({ searchParams = {} }: MemberPassPageProps) {
  const memberId = searchParams.member_id ?? "";
  const { supabase, user } = await requireShopAdmin({
    nextPath: `/admin/members/pass?member_id=${encodeURIComponent(memberId)}`,
  });

  const { data: membership, error } = memberIdPattern.test(memberId)
    ? await supabase
      .from("member_memberships")
      .select("member_id, member_number, member_name, qr_token, plan_name, status, expires_at")
      .eq("member_id", memberId)
      .maybeSingle()
    : { data: null, error: null };
  const setupRequired = error?.code === "42P01" || error?.code === "PGRST205";
  if (error && !setupRequired) {
    throw new Error(`Unable to load the printable membership pass: ${error.message}`);
  }

  const siteOrigin = membership ? getRequestOrigin() : null;
  const isLocalOrigin = siteOrigin ? isLocalSiteOrigin(siteOrigin) : false;
  const qrCode = membership && siteOrigin
    ? await QRCode.toDataURL(
      `${siteOrigin}/admin/members/check-in?token=${membership.qr_token}`,
      { errorCorrectionLevel: "H", margin: 1, width: 400 },
    )
    : null;

  return (
    <main className="print-pass-page">
      <header className="print-pass-controls">
        <Link href="/admin/members">Back to memberships</Link>
        {!isLocalOrigin && <PrintButton label="Print pass" />}
      </header>

      {setupRequired && (
        <p className="account-notice account-notice-error" role="alert">
          Membership passes are not set up yet. Run <code>supabase/member-memberships.sql</code> in the Supabase SQL Editor.
        </p>
      )}
      {!setupRequired && !membership && (
        <p className="account-notice account-notice-error" role="alert">
          No membership pass was found for that member.
        </p>
      )}

      {membership && qrCode && (
        <article className="account-panel member-pass printable-member-pass">
          <div className="member-pass-copy">
            <div className="member-pass-brand"><BmeLogo /></div>
            <p className="eyebrow"><span /> BME membership pass</p>
            <h2>{membership.member_number}</h2>
            <p>{membership.member_name}</p>
            <p><strong>Plan:</strong> {membership.plan_name || "Not assigned"}</p>
            <p>
              <strong>Status:</strong>{" "}
              <span className={`membership-status membership-status-${membership.status}`}>{membership.status}</span>
            </p>
            {membership.expires_at && <p><strong>Valid until:</strong> {formatDate(membership.expires_at)}</p>}
            <p className="member-form-note member-pass-print-note">Present this QR code to BME staff for membership check-in.</p>
          </div>
          <img className="member-pass-qr" src={qrCode} alt={`Check-in QR code for membership ${membership.member_number}`} />
        </article>
      )}

      <p className="print-pass-caption">
        {isLocalOrigin
          ? "Set NEXT_PUBLIC_SITE_URL to BME's public HTTPS address before printing passes; localhost QR codes cannot be scanned by members' phones."
          : `Signed in as ${user.email ?? "BME administrator"} · Print at actual size, then cut along the pass border.`}
      </p>
    </main>
  );
}
