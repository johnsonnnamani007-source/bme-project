import type { Metadata } from "next";
import Link from "next/link";
import PricingTable from "../components/pricing-table";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";
import { getPublicSiteContent } from "../../lib/site-content";

export const metadata: Metadata = {
  title: "Membership | BME — Body Mind Energy",
};

export default async function MembershipPage() {
  const content = await getPublicSiteContent();
  return (
    <CategoryPage
      pageKey="membership"
      eyebrow="BME membership"
      title="Make BME part of your routine."
      lead="Choose from six BME gym access plans, from a single day to three months. Each plan explains how its access period works."
    >
      <PricingTable
        items={content.membershipPlans}
        whatsappNumber={content.settings.whatsapp}
        actionLabel="Subscribe via WhatsApp"
      />
      <p className="pricing-note">NGN is the base currency. Other currencies are indicative estimates using current exchange rates. The button sends a plan request to BME on WhatsApp; BME confirms availability and payment. No online payment is collected yet.</p>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Straightforward gym access</p>
        <h2>Choose your time. Confirm your start date.</h2>
        <p className="category-subsection-copy">Plans differ by how long you can access the gym and whether your visits are consecutive or flexible. Ask BME to confirm the dates and current group-session timetable before you pay.</p>
        <ul className="catalogue-list">
          <li>Daily — 24-hour access <OfferingStatus>₦1,500</OfferingStatus></li>
          <li>7 days — flexible access within two weeks <OfferingStatus>₦6,000</OfferingStatus></li>
          <li>21 days — consecutive access <OfferingStatus>₦11,000</OfferingStatus></li>
          <li>Monthly — one calendar month <OfferingStatus>₦17,000</OfferingStatus></li>
          <li>31 days — flexible access within two months <OfferingStatus>₦25,000</OfferingStatus></li>
          <li>3 months — consecutive access <OfferingStatus>₦40,000</OfferingStatus></li>
          <li>Corporate and group packages <OfferingStatus>Enquire</OfferingStatus></li>
        </ul>
        <p className="category-subsection-copy">A calendar-month plan runs to the same date in the following month (for example, 1 January to 1 February). The flexible plans allow the stated number of access days to be selected inside their two-week or two-month window. Confirm the schedule and dates with BME before visiting.</p>
      </section>
      <section className="category-feature">
        <h2>What membership includes.</h2>
        <p>Your selected plan gives you the stated period or number of gym access days. Once BME confirms your payment and activates your record, your member account can show your pass and membership status; workout tracking is also available in the account.</p>
        <p>A plan request does not book a specific class, coaching appointment, or visit date. Confirm class availability and flexible-day dates directly with BME. Online card checkout and automatic renewals are not active; BME confirms bank-transfer instructions after confirming your request.</p>
      </section>
      <div className="category-cta">
        <p>Start by creating an account, or contact BME to confirm membership details and payment arrangements.</p>
        <div className="member-actions">
          <Link className="button button-primary" href="/sign-up">Join BME <b>↗</b></Link>
          <Link className="button button-ghost" href="/contact">Contact BME</Link>
        </div>
      </div>
    </CategoryPage>
  );
}
