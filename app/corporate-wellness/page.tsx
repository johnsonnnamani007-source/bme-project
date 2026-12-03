import type { Metadata } from "next";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";
import { getPublicSiteContent } from "../../lib/site-content";

export const metadata: Metadata = {
  title: "Corporate Wellness | BME — Body Mind Energy",
  description: "Enquire about BME workplace fitness, yoga, employee wellness, and partnerships.",
};

const services = [
  "Corporate yoga and workplace fitness",
  "Employee wellness programmes and fitness challenges",
  "Wellness seminars and educational workshops",
  "Workplace stress-management and meditation sessions",
  "School, university, hotel, estate, NGO, and organisational partnerships",
];

export default async function CorporateWellnessPage() {
  const { settings } = await getPublicSiteContent();
  return (
    <CategoryPage
      pageKey="corporate-wellness"
      eyebrow="BME for organisations"
      title="Wellbeing at work."
      lead="BME’s corporate wellness catalogue is for organisations interested in movement, wellbeing education, and healthier workplace routines. Each partnership begins with a conversation about the people it should serve and the organisation’s goals."
    >
      <section className="category-subsection">
        <p className="eyebrow"><span /> A flexible starting point</p>
        <h2>Designed around your organisation.</h2>
        <div className="prose-columns">
          <p>Workplaces and organisations have different needs. Some may be interested in a single educational workshop; others may want to explore recurring movement sessions, fitness challenges, or a broader wellbeing programme.</p>
          <p>BME will discuss the audience, location, objectives, timing, and suitable delivery format before confirming a proposal. This site does not publish corporate packages, rates, or service availability.</p>
        </div>
      </section>
      <ul className="catalogue-list">
        {services.map((service) => <li key={service}>{service}<OfferingStatus>Enquire</OfferingStatus></li>)}
      </ul>
      <section className="category-feature">
        <OfferingStatus>Enquire</OfferingStatus>
        <h2>Partnership conversations.</h2>
        <p>Share your organisation, audience, location, and goals with BME. Helpful details include the type of activity you have in mind, preferred timing, and whether you are exploring a one-off session or a longer programme.</p>
        <p>Programme scope, delivery format, availability, responsibilities, and pricing are agreed directly before any engagement begins.</p>
      </section>
      <div className="category-cta">
        <p>Corporate wellness is not a substitute for occupational health or clinical care. Clinical services require appropriately qualified professionals.</p>
        <a className="button button-primary" href={`mailto:${settings.email}?subject=BME%20corporate%20wellness%20enquiry`}>Enquire about a partnership <b>↗</b></a>
      </div>
    </CategoryPage>
  );
}
