import type { Metadata } from "next";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";
import { getPublicSiteContent } from "../../lib/site-content";
import { getBmeWhatsAppUrl } from "../../lib/contact";

export const metadata: Metadata = {
  title: "Book a Coach | BME — Body Mind Energy",
};

export default async function CoachPage() {
  const { settings } = await getPublicSiteContent();
  const coachingEnquiryUrl = getBmeWhatsAppUrl(
    settings.whatsapp,
    "Hello BME, I’d like to ask about coaching. My goal is [briefly describe your goal], and my preferred days/times are [add availability]. Please confirm the available coaching options and prices.",
  );
  return (
    <CategoryPage
      pageKey="coach"
      eyebrow="Personal support"
      title="Book a coach."
      lead="Personal coaching can help you create a more focused approach to training, movement, and healthy routines. Tell BME what you want to work on, and ask which services are currently available."
    >
      <div className="content-card-grid">
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>01 — BODY</span>
          <h2>Personal fitness coaching</h2>
          <p>Ask about one-to-one training, strength and conditioning, fitness assessments, goal setting, and progress reviews. BME can confirm the format, location, coach availability, and pricing.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>02 — MIND</span>
          <h2>Wellbeing and habits</h2>
          <p>Discuss yoga, stress-management education, recovery, healthy routines, and conscious-living consultations. These areas are enquiry-based; confirm what is currently offered before making plans.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>03 — GROUPS</span>
          <h2>Group and specialist sessions</h2>
          <p>Ask about group fitness, beginner support, accountability, and specialised training options such as weight management, muscle building, or conditioning programmes.</p>
        </article>
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> How to enquire</p>
        <h2>Start with your goals.</h2>
        <div className="prose-columns">
          <p>When you contact BME, you can share the kind of support you are looking for, your preferred training times, and whether you are interested in one-to-one or group guidance. No health information is needed for an initial enquiry.</p>
          <p>BME will confirm service availability, session details, and pricing directly. No coach schedule or service price has been published on this page.</p>
        </div>
      </section>
      <p className="scope-note">Coaching is educational and fitness-focused, not medical diagnosis or treatment. Clinical services require appropriately qualified professionals.</p>
      <div className="category-cta">
        <p>Share your goals and preferred time. BME will confirm service availability and pricing.</p>
        <div className="member-actions">
          <a className="button button-primary" href={coachingEnquiryUrl} target="_blank" rel="noopener noreferrer">Ask on WhatsApp <b>↗</b></a>
          <a className="button button-ghost" href={`mailto:${settings.email}?subject=Book%20a%20BME%20coach`}>Email BME</a>
        </div>
      </div>
    </CategoryPage>
  );
}
