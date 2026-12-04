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
        <h2>A practical philosophy for the whole person.</h2>
        <p>BME brings Body, Mind, and Energy together as three connected dimensions of everyday wellbeing: physical movement and care, awareness and learning, and the habits that support vitality and direction.</p>
        <p>The approach is inclusive across borders, nationalities, religions, and beliefs. People can engage with BME through practical fitness, reflection, education, or community, bringing their own goals and perspective.</p>
      </section>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Purpose and direction</p>
        <h2>Make wellbeing easier to practise and keep learning.</h2>
        <div className="prose-columns">
          <p>BME’s purpose is to create welcoming ways for people to move, learn, reflect, and build sustainable routines. The fitness centre is one starting point; the wider vision also includes wellness, coaching, education, products, media, and community.</p>
          <p>The site separates current membership information from enquiry-led and future ideas. When an activity is marked “Enquire” or “Coming soon,” contact BME to confirm availability rather than treating a catalogue description as a booking or promise.</p>
        </div>
        <p className="member-form-note">BME’s team, facilities, programmes, and partnerships will continue to grow. Contact the team for current service details and confirmed arrangements.</p>
        <div className="member-actions">
          <Link className="button button-primary" href="/fitness">Explore fitness <b>↗</b></Link>
          <Link className="button button-ghost" href="/education">Explore BME education</Link>
        </div>
      </section>
    </CategoryPage>
  );
}
