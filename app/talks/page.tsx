import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";

export const metadata: Metadata = {
  title: "BME Talks | BME — Body Mind Energy",
};

export default function TalksPage() {
  return (
    <CategoryPage
      pageKey="talks"
      eyebrow="Knowledge you can use"
      title="BME Talks."
      lead="BME Talks is a space for fitness, wellness, education, and reflection on the Body, Mind, Energy approach."
    >
      <div className="content-card-grid">
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>01</span>
          <h2>Fitness and the body</h2>
          <p>Talks may explore movement, training, strength, recovery, and practical fitness education. The aim is to make useful ideas easier to understand and apply in everyday life.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>02</span>
          <h2>Mind and wellness</h2>
          <p>Topics include self-awareness, personal discipline, stress-management education, yoga, and healthy habits. Content is for general learning, not individual clinical advice.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>03</span>
          <h2>Body · Mind · Energy</h2>
          <p>Conversations may consider human wholeness, consciousness, fear, doubt, clarity, personal development, and conscious living from the BME perspective.</p>
        </article>
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Ideas across the BME framework</p>
        <h2>Learn, reflect, and keep asking.</h2>
        <div className="prose-columns">
          <p>BME Talks connects the brand’s practical fitness and wellness work with wider questions about how people live, learn, and develop. The format is intended to support curiosity and conversation rather than promise a single answer for everyone.</p>
          <p>Planned subjects include consciousness, human existence, truth, clarity, freedom, discipline, and the relationship between the body, mind, and energy. Individual topics and speakers will be announced when confirmed.</p>
        </div>
      </section>
      <div className="category-cta">
        <p>Talk dates, recordings, and event details are not published yet. Contact BME to ask about upcoming sessions.</p>
        <div className="member-actions">
          <Link className="button button-primary" href="/contact">Contact BME <b>↗</b></Link>
          <Link className="button button-ghost" href="/education">Explore education</Link>
        </div>
      </div>
    </CategoryPage>
  );
}
