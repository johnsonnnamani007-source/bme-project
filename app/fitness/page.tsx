import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";
import { getPublicSiteContent } from "../../lib/site-content";

export const metadata: Metadata = {
  title: "Fitness | BME — Body Mind Energy",
  description: "Explore BME aerobics, strength training, yoga, and fitness coaching in Lagos.",
};

const currentClasses = [
  { title: "Aerobics", text: "A group movement session for getting active, building stamina, and enjoying exercise together. Contact BME for the session format and what to bring." },
  { title: "Strength training", text: "A chance to work on practical strength and build confidence through regular training. Ask BME about the available equipment, coaching support, and starting options." },
  { title: "Yoga", text: "A mindful movement practice with attention to flexibility, mobility, balance, and breath. Ask about beginner-friendly or private options." },
];

const otherFitness = [
  "Personal training and fitness assessments",
  "HIIT, cardio, dance fitness, and circuit training",
  "Boxing, boot camps, and functional training",
  "Mobility, core conditioning, and endurance training",
  "Outdoor fitness, jogging, and walking groups",
];

export default async function FitnessPage() {
  const { home } = await getPublicSiteContent();
  return (
    <CategoryPage
      pageKey="fitness"
      eyebrow="BME fitness"
      title="Build a stronger body."
      lead="Group fitness is one part of BME’s Body, Mind, Energy approach. Start with movement that fits your level and build sustainable routines over time."
    >
      <p className="schedule-banner">Group sessions <strong>{home.programs.scheduleLabel}, {home.programs.scheduleTime}</strong></p>
      <div className="content-card-grid">
        {currentClasses.map((item, index) => (
          <article className="content-card" key={item.title}>
            <OfferingStatus>Available now</OfferingStatus>
            <span>0{index + 1}</span>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </article>
        ))}
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> A steady place to start</p>
        <h2>Build your routine one session at a time.</h2>
        <div className="prose-columns">
          <p>Starting a fitness routine can feel like a big change. BME’s group sessions create a regular time to move, practise, and build a habit. You can contact the team to discuss which session feels appropriate for your experience and goals.</p>
          <p>Each class runs {home.programs.scheduleTime}. The exact class sequence, coach availability, capacity, and booking requirements should be confirmed with BME before attending.</p>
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
        <p>View the listed membership rates, or create an account to send a class booking request. Requests are not confirmed reservations.</p>
        <div className="member-actions">
          <Link className="button button-primary" href="/membership">View membership <b>↗</b></Link>
          <Link className="button button-ghost" href="/coach">Ask about coaching</Link>
        </div>
      </div>
    </CategoryPage>
  );
}
