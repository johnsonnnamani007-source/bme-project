import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";

export const metadata: Metadata = {
  title: "Wellness | BME — Body Mind Energy",
  description: "Explore BME yoga, mindfulness, breathwork, and conscious-living education.",
};

export default function WellnessPage() {
  return (
    <CategoryPage
      pageKey="wellness"
      eyebrow="BME wellness"
      title="Make room to reset."
      lead="Support the mind and energy through mindful movement, self-awareness, recovery education, and habits for everyday life."
    >
      <div className="content-card-grid">
        <article className="content-card">
          <OfferingStatus>Available now</OfferingStatus>
          <span>01 — MOVEMENT</span>
          <h2>Yoga and mobility</h2>
          <p>Group yoga sessions are part of the daily BME class schedule. Movement can be adapted to different starting points; ask BME about beginner-friendly or private options.</p>
          <p>Session format, class capacity, and booking details should be confirmed directly before attending.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>02 — AWARENESS</span>
          <h2>Breath and meditation</h2>
          <p>Breathwork, guided relaxation, mindfulness, and meditation are areas in BME’s wider wellness catalogue. Contact the team to check whether sessions are currently being offered.</p>
          <p>These activities are presented as general wellbeing education, not as clinical treatment.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>03 — CONSCIOUS LIVING</span>
          <h2>Habits and direction</h2>
          <p>Ask about conversations or consultations focused on self-awareness, personal discipline, lifestyle habits, and general wellness planning.</p>
          <p>Consultation formats, availability, and pricing are confirmed individually with BME.</p>
        </article>
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> The BME wellness approach</p>
        <h2>Make space for the mind and energy.</h2>
        <div className="prose-columns">
          <p>Wellness at BME sits alongside fitness. It includes opportunities to explore movement, rest, reflection, and daily habits that help people care for their overall wellbeing.</p>
          <p>Some services are still enquiry-based or part of the future catalogue. Ask BME what is currently available, how it is delivered, and whether it is a fit for your needs.</p>
        </div>
      </section>
      <div className="content-card-grid">
        <article className="content-card">
          <span>RECOVERY EDUCATION</span>
          <h2>Learn at your own pace.</h2>
          <p>Recovery, sleep, and stress-management education are topics in the BME catalogue. Educational material is not a diagnosis or substitute for professional care.</p>
        </article>
        <article className="content-card">
          <span>CONSCIOUS LIVING</span>
          <h2>Bring intention to habits.</h2>
          <p>BME’s conscious-living material explores lifestyle structure, self-awareness, and personal direction as topics for reflection and learning.</p>
        </article>
        <article className="content-card">
          <span>YOGA AND MOVEMENT</span>
          <h2>Connect breath and movement.</h2>
          <p>Yoga and mindful movement offer a way to pay attention to posture, balance, and breath during physical activity.</p>
        </article>
      </div>
      <p className="scope-note">BME wellness education is not medical diagnosis or treatment. Consult a qualified health professional for clinical advice or care.</p>
      <div className="category-cta">
        <p>Session availability and prices are confirmed directly with BME.</p>
        <Link className="button button-primary" href="/contact">Ask about wellness <b>↗</b></Link>
      </div>
    </CategoryPage>
  );
}
