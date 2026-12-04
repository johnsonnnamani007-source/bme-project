import Link from "next/link";
import PricingTable from "./components/pricing-table";
import { SiteFooter, SiteHeader } from "./components/site-chrome";
import { getPublicSiteContent } from "../lib/site-content";

export default async function Home() {
  const content = await getPublicSiteContent();
  const { home, settings } = content;
  return (
    <main>
      <SiteHeader />

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span /> {home.hero.eyebrow}</p>
          <h1>{home.hero.title}<br /><em>{home.hero.accent}</em></h1>
          <p className="hero-text">{home.hero.lead}</p>
          <div className="hero-actions">
            <Link className="button button-primary" href={home.hero.primaryHref}>{home.hero.primaryLabel} <b>↗</b></Link>
            <Link className="button button-ghost" href={home.hero.secondaryHref}>{home.hero.secondaryLabel}</Link>
          </div>
        </div>
        <div className="hero-visual">
          <img className="hero-background-image" src="/images/bme-home-movement-pattern.jpeg" alt="BME movement and fitness illustrations in copper on black" />
          <div className="hero-badge"><strong>BME</strong><span>Strength for<br />all of life</span></div>
        </div>
      </section>

      <section className="pillars" id="programs">
        <div className="section-heading">
          <p>{home.programs.eyebrow}</p>
          <h2>{home.programs.title}</h2>
        </div>
        <p className="schedule-banner">{home.programs.scheduleLabel} <strong>{home.programs.scheduleTime}</strong></p>
        <div className="program-grid">
          {home.programs.items.map((program) => (
            <article className="program-card" key={program.number}>
              <span className="program-number">{program.number}</span>
              <div>
                <h3>{program.title}</h3>
                <p>{program.text}</p>
                <Link href={program.href}>{program.link} <span>→</span></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="membership-section" id="membership">
        <div className="section-heading">
          <p>{home.membership.eyebrow}</p>
          <h2>{home.membership.title}</h2>
        </div>
        <PricingTable
          items={content.membershipPlans}
          whatsappNumber={settings.whatsapp}
          actionLabel="Subscribe via WhatsApp"
        />
        <p className="pricing-note">Membership plans are requested through WhatsApp. BME confirms availability and payment; currency conversions are estimates, and this website does not collect payment.</p>
        <Link className="education-link" href="/membership">Membership details <span>↗</span></Link>
      </section>

      <section className="coaches" id="coach">
        <div>
          <p className="eyebrow"><span /> {home.coach.eyebrow}</p>
          <h2>{home.coach.title}</h2>
        </div>
        <div className="coach-copy">
          <p>{home.coach.text}</p>
          <Link className="button button-primary" href="/coach">Book a coach <b>↗</b></Link>
        </div>
      </section>

      <section className="pillars" id="education">
        <div className="section-heading">
          <p>{home.education.eyebrow}</p>
          <h2>{home.education.title}</h2>
        </div>
        <p className="education-copy">{home.education.text}</p>
        <Link className="education-link" href="/education">{home.education.linkLabel} <span>↗</span></Link>
      </section>

      <section className="coaches" id="shop">
        <div>
          <p className="eyebrow"><span /> {home.shop.eyebrow}</p>
          <h2>{home.shop.title}</h2>
        </div>
        <div className="coach-copy">
          <p>{home.shop.text}</p>
          <Link className="button button-primary" href="/shop">{home.shop.linkLabel} <b>↗</b></Link>
        </div>
      </section>

      <section className="pillars member-section" id="members">
        <div className="section-heading">
          <p>{home.members.eyebrow}</p>
          <h2>{home.members.title}</h2>
        </div>
        <p className="education-copy">{home.members.text}</p>
        <div className="member-actions">
          <Link className="button button-primary" href="/sign-up">Create an account <b>↗</b></Link>
          <Link className="button button-ghost" href="/login">Log in</Link>
        </div>
      </section>

      <section className="about" id="about">
        <p className="eyebrow"><span /> {home.about.eyebrow}</p>
        <div className="about-grid">
          <h2>{home.about.title}</h2>
          <div className="about-copy">
            {home.about.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        </div>
      </section>

      <section className="contact-section" id="contact">
        <div>
          <p className="eyebrow"><span /> {home.contact.eyebrow}</p>
          <h2>{home.contact.title}</h2>
        </div>
        <div className="contact-copy">
          <p>{home.contact.text}</p>
          <address className="contact-details">
            <a href={`tel:${settings.phone}`}>{settings.phone}</a>
            <a href={`mailto:${settings.email}`}>{settings.email}</a>
            <span>{settings.address}</span>
          </address>
          <div className="hero-actions">
            <Link className="button button-primary" href="/fitness">Explore fitness <b>↗</b></Link>
            <Link className="button button-ghost" href="/contact">Contact BME</Link>
          </div>
        </div>
      </section>

      <section className="pillars ecosystem-section">
        <div className="section-heading">
          <p>{home.ecosystem.eyebrow}</p>
          <h2>{home.ecosystem.title}</h2>
        </div>
        <div className="ecosystem-grid">
          {home.ecosystem.items.map((item) => (
            <Link href={item.href} key={item.href}>
              <strong>{item.title}</strong><span>{item.text} ↗</span>
            </Link>
          ))}
        </div>
      </section>

      <SiteFooter tagline={settings.tagline} />
    </main>
  );
}
