import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";
import { getPublicSiteContent } from "../../lib/site-content";

export const metadata: Metadata = {
  title: "Fitness | BME — Body Mind Energy",
  description: "Explore BME group aerobics, strength training, yoga and mobility, coaching enquiries, and simple gym membership plans in Lagos.",
};

const otherFitness = [
  "One-to-one personal training, fitness assessments, goal setting, and progress reviews",
  "HIIT, aerobics, cardio, dance fitness, and circuit training",
  "Boxing, functional training, boot camps, strength work, and weightlifting",
  "Mobility, flexibility, core conditioning, and endurance training",
  "Outdoor fitness, jogging, walking groups, and nature movement",
];

export default async function FitnessPage() {
  const { home, membershipPlans } = await getPublicSiteContent();
  return (
    <CategoryPage
      pageKey="fitness"
      eyebrow="BME fitness"
      title="Build a stronger body."
      lead="Group fitness is one part of BME’s Body, Mind, Energy approach. Start with movement that fits your level and build sustainable routines over time."
    >
      <p className="schedule-banner">{home.programs.scheduleLabel} <strong>{home.programs.scheduleTime}</strong></p>
      <div className="content-card-grid">
        {home.programs.items.map((item) => (
          <article className="content-card" key={item.title}>
            <OfferingStatus>Enquire</OfferingStatus>
            <span>{item.number} · {item.href === "/coach" ? "PERSONAL COACHING" : "GROUP FITNESS"}</span>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
            <Link className="card-link" href={item.href}>{item.link} <span aria-hidden="true">→</span></Link>
          </article>
        ))}
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Simple gym membership</p>
        <h2>Choose the access plan that fits your routine.</h2>
        <p className="category-subsection-copy">Every plan below is for gym access. Flexible plans let you choose your visit days within a set window; consecutive plans run continuously from the agreed start date.</p>
        <div className="fitness-membership-grid">
          {membershipPlans.map((plan) => (
            <article className="fitness-membership-card" key={plan.name}>
              <h3>{plan.name}</h3>
              <strong>{new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(plan.amount)}</strong>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
        <p className="membership-inclusion-note">Your plan sets the gym access period; it does not reserve a particular class or coaching appointment. Confirm the current timetable, available sessions, and dates with BME before visiting.</p>
        <Link className="button button-primary fitness-plans-link" href="/membership">View membership details <b>↗</b></Link>
      </section>
      <section className="category-subsection">
        <p className="eyebrow"><span /> A steady place to start</p>
        <h2>Build your routine one session at a time.</h2>
        <div className="prose-columns">
          <p>Starting a fitness routine can feel like a big change. BME’s group sessions create a regular time to move, practise, and build a habit. You can contact the team to discuss which session feels appropriate for your experience and goals.</p>
          <p>Group sessions are listed for {home.programs.scheduleTime}. The exact activity schedule, coach availability, capacity, and booking requirements should be confirmed with BME before attending.</p>
        </div>
      </section>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Additional fitness services</p>
        <h2>More ways to train.</h2>
        <p className="category-subsection-copy">These services are part of BME’s wider catalogue. Contact BME to confirm what is currently offered, session availability, and pricing.</p>
        <ul className="catalogue-list">
          {otherFitness.map((item) => <li key={item}>{item}<OfferingStatus>Enquire</OfferingStatus></li>)}
        </ul>
      </section>
      <section className="category-feature">
        <h2>Fitness is part of the whole picture.</h2>
        <p>Training can support more than physical strength. Regular movement can also help people practise consistency, notice their progress, and make time for themselves. BME pairs its fitness focus with education and wellbeing content so the experience can connect Body, Mind, and Energy.</p>
        <p>Every person’s starting point is different. If you have health concerns or need clinical advice, speak with a qualified health professional before changing your exercise routine.</p>
      </section>
      <div className="category-cta">
        <p>View all gym access plans or ask BME which activities are available on your preferred days. Enquiries are not confirmed reservations.</p>
        <div className="member-actions">
          <Link className="button button-primary" href="/membership">View membership <b>↗</b></Link>
          <Link className="button button-ghost" href="/coach">Ask about coaching</Link>
        </div>
      </div>
    </CategoryPage>
  );
}
