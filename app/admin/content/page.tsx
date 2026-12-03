import type { Metadata } from "next";
import Link from "next/link";
import BmeLogo from "../../components/bme-logo";
import { DEFAULT_SITE_CONTENT, isSiteContent, type SiteContent } from "../../../lib/site-content";
import { requireShopAdmin } from "../../../lib/supabase/admin";
import SiteContentManager from "../../components/site-content-manager";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Website Management | BME — Body Mind Energy",
};

type SiteContentPageProps = {
  searchParams?: {
    error?: string;
    saved?: string;
    setup?: string;
  };
};

export default async function SiteContentPage({ searchParams = {} }: SiteContentPageProps) {
  const { supabase, user } = await requireShopAdmin();
  const { data, error } = await supabase
    .from("site_content")
    .select("content")
    .eq("id", "public")
    .maybeSingle();

  const setupRequired = error?.code === "42P01" || error?.code === "PGRST205" || searchParams.setup === "required";
  if (error && !setupRequired) {
    throw new Error(`Unable to load website content: ${error.message}`);
  }
  let content: SiteContent = DEFAULT_SITE_CONTENT;
  if (data?.content !== undefined) {
    if (!isSiteContent(data.content)) {
      throw new Error("Saved website content is invalid. The public site is using its original defaults.");
    }
    content = data.content;
  }

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Link className="brand" href="/" aria-label="BME home"><BmeLogo /></Link>
        <nav aria-label="Website management">
          <Link href="/admin/members">Member profiles</Link>
          <Link href="/admin/shop">Manage shop</Link>
          <Link href="/shop">View public shop</Link>
          <Link href="/account">Member account</Link>
        </nav>
      </header>
      <section className="admin-content">
        <p className="eyebrow"><span /> BME website management</p>
        <h1>Manage your website.</h1>
        <p className="admin-intro">Signed in as {user.email ?? "BME administrator"}. Update site details, homepage content, page introductions, and membership prices.</p>
        {setupRequired && (
          <p className="account-notice account-notice-error" role="alert">
            The website content database is not set up yet. Run <code>supabase/site-content.sql</code> in the Supabase SQL Editor.
          </p>
        )}
        {searchParams.saved && <p className="account-notice" role="status">Website content saved and published.</p>}
        <SiteContentManager
          initialContent={content}
          saved={Boolean(searchParams.saved)}
          error={searchParams.error}
        />
      </section>
    </main>
  );
}
