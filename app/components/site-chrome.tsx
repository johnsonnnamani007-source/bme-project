import Link from "next/link";
import type { ReactNode } from "react";
import { getPublicSiteContent, type SitePageKey } from "../../lib/site-content";
import BmeLogo from "./bme-logo";

const primaryNavigation = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/fitness", label: "Fitness" },
  { href: "/wellness", label: "Wellness" },
  { href: "/coach", label: "Talk to a coach" },
  { href: "/membership", label: "Membership" },
  { href: "/corporate-wellness", label: "Corporate wellness" },
  { href: "/talks", label: "BME Talks" },
  { href: "/shop", label: "Shop" },
];

const moreNavigation = [
  { href: "/online-programmes", label: "Online programmes" },
  { href: "/community", label: "Community" },
  { href: "/education", label: "Education" },
  { href: "/media", label: "Media" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const allNavigation = [...primaryNavigation, ...moreNavigation];
  return (
    <header className="nav-shell">
      <Link className="brand" href="/" aria-label="BME home"><BmeLogo /></Link>
      <nav aria-label="Primary navigation">
        {primaryNavigation.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
        <details className="desktop-more">
          <summary>More</summary>
          <div className="desktop-more-menu">
            {moreNavigation.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
          </div>
        </details>
      </nav>
      <div className="nav-actions">
        <Link className="login" href="/login">Log in</Link>
        <Link className="nav-cta" href="/sign-up">Join BME</Link>
      </div>
      <details className="mobile-menu">
        <summary aria-label="Open navigation menu"><span /><span /><span /></summary>
        <nav className="mobile-links" aria-label="Mobile navigation">
          {allNavigation.map((item) => <Link href={item.href} key={item.href}>{item.label}</Link>)}
          <Link href="/login">Log in</Link>
          <Link href="/sign-up">Join BME</Link>
        </nav>
      </details>
    </header>
  );
}

export function OfferingStatus({ children }: { children: ReactNode }) {
  const statusClass = String(children).toLowerCase().replace(/ /g, "-");
  return <span className={`status-tag status-${statusClass}`}>{children}</span>;
}

export function SiteFooter({ tagline = "Move well. Feel well. Live well." }: { tagline?: string } = {}) {
  return (
    <footer>
      <Link className="brand brand-footer" href="/" aria-label="BME home"><BmeLogo /></Link>
      <p>{tagline}</p>
      <p>© {new Date().getFullYear()} BME</p>
    </footer>
  );
}

type CategoryPageProps = {
  pageKey: SitePageKey;
  eyebrow: string;
  title: string;
  lead: string;
  children: ReactNode;
};

export async function CategoryPage({ pageKey, eyebrow, title, lead, children }: CategoryPageProps) {
  const content = await getPublicSiteContent();
  const pageCopy = content.pages[pageKey];
  return (
    <main className="category-page">
      <SiteHeader />
      <section className="category-content">
        <p className="eyebrow"><span /> {pageCopy.eyebrow || eyebrow}</p>
        <h1>{pageCopy.title || title}</h1>
        <p className="category-lead">{pageCopy.lead || lead}</p>
        {pageCopy.imageUrl && (
          <div className="category-hero-image">
            <img src={pageCopy.imageUrl} alt={pageCopy.title} />
          </div>
        )}
        {children}
      </section>
      <SiteFooter tagline={content.settings.tagline} />
    </main>
  );
}
