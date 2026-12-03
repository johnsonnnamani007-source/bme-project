import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage } from "../components/site-chrome";

export const metadata: Metadata = {
  title: "About BME | Body Mind Energy",
};

export default function AboutPage() {
  return (
    <CategoryPage
      pageKey="about"
      eyebrow="Body · Mind · Energy"
      title="Wellbeing is the whole picture."
      lead="BME is a fitness, wellness, education, lifestyle, and human-development brand. The gym is one way people experience a wider ecosystem built around human wholeness."
    >
      <div className="content-card-grid">
        <article className="content-card">
          <span>01 — BODY</span>
          <h2>Move and build strength.</h2>
          <p>The body is the physical foundation of everyday life. BME brings people together through movement, fitness, strength work, and yoga.</p>
          <p>From regular activity to learning how to move with more confidence, the aim is to develop a stronger and more flexible body over time.</p>
        </article>
        <article className="content-card">
          <span>02 — MIND</span>
          <h2>Make room to reset.</h2>
          <p>The mind shapes how people understand themselves and engage with the world around them. BME creates space for learning, reflection, self-awareness, and a calmer approach to wellbeing.</p>
          <p>Yoga, education, and conversations are ways to explore this part of the BME philosophy.</p>
        </article>
        <article className="content-card">
          <span>03 — ENERGY</span>
          <h2>Build healthy habits.</h2>
          <p>Energy is the vitality people bring to daily life. BME encourages healthy routines, movement, rest, and personal discipline as foundations for sustainable habits.</p>
          <p>Progress is personal; the focus is on practices people can continue, not quick fixes or guaranteed outcomes.</p>
        </article>
      </div>
      <section className="category-feature">
        <h2>Inclusive by design.</h2>
        <p>BME’s philosophy is intended to welcome people across borders, nationalities, religions, and beliefs. The brand sees human wholeness as something people can explore without being limited to a single identity.</p>
        <p>Fitness and wellbeing can be a shared starting point: each person brings their own experience, goals, and perspective.</p>
      </section>
      <section className="category-subsection">
        <p className="eyebrow"><span /> A connected ecosystem</p>
        <h2>More than one place to begin.</h2>
        <p className="category-subsection-copy">The physical fitness centre is one part of BME. The wider vision connects in-person services with products, education, media, community, and digital experiences as they become available.</p>
        <div className="prose-columns">
          <p>BME Fitness &amp; Wellness is being developed as a connected brand rather than a single-purpose gym. Visitors can explore group fitness, membership, coaching enquiries, wellness education, and the product catalogue.</p>
          <p>Some catalogue areas are still planned. Each section identifies whether an item is available, enquiry-only, coming soon, or future development, so visitors can understand what they can access today.</p>
        </div>
        <p className="member-form-note">Team and facility profiles will be added when official details are available.</p>
        <div className="member-actions">
          <Link className="button button-primary" href="/fitness">Explore fitness <b>↗</b></Link>
          <Link className="button button-ghost" href="/education">Explore BME education</Link>
        </div>
      </section>
    </CategoryPage>
  );
}
