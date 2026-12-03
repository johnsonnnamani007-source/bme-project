import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";

export const metadata: Metadata = {
  title: "BME Media | BME — Body Mind Energy",
  description: "BME Talks, planned video and podcast content, articles, and publishing.",
};

export default function MediaPage() {
  return (
    <CategoryPage
      pageKey="media"
      eyebrow="BME media"
      title="Ideas worth sharing."
      lead="BME Media brings together conversations, educational content, movement demonstrations, articles, and community stories."
    >
      <div className="content-card-grid">
        <article className="content-card">
          <OfferingStatus>Enquire</OfferingStatus>
          <span>01 — BME TALKS</span>
          <h2>Body · Mind · Energy</h2>
          <p>Talks explore consciousness, self-awareness, human existence, fear, doubt, discipline, clarity, personal development, and conscious living. The format is designed to make room for learning and thoughtful conversation.</p>
          <Link className="card-link" href="/talks">Explore BME Talks ↗</Link>
        </article>
        <article className="content-card">
          <OfferingStatus>Future development</OfferingStatus>
          <span>02 — BME TV &amp; PODCAST</span>
          <h2>Watch and listen.</h2>
          <p>The planned catalogue includes fitness tutorials, yoga demonstrations, wellness documentaries, interviews, event coverage, and member stories. Video and podcast schedules have not been announced.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Future development</OfferingStatus>
          <span>03 — PUBLISHING</span>
          <h2>Articles and reflections.</h2>
          <p>Planned topics include fitness, yoga, nutrition education, wellness, BME philosophy, and personal reflections. Articles and publications will be added when ready.</p>
        </article>
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> A media ecosystem in development</p>
        <h2>Different formats, one connected idea.</h2>
        <div className="prose-columns">
          <p>BME Media is intended to make learning accessible through more than one format: live conversations, video, audio, written material, demonstrations, and stories from the community.</p>
          <p>Content will connect practical subjects—such as movement and wellness—with the wider BME interest in human development. No publishing calendar or official channel links are available yet.</p>
        </div>
      </section>
      <section className="category-feature">
        <OfferingStatus>Coming soon</OfferingStatus>
        <h2>Follow BME.</h2>
        <p>Planned channels include Instagram, Facebook, TikTok, YouTube, WhatsApp Business, Telegram, LinkedIn, and X. Official account and newsletter links will be added when BME supplies the verified details, so visitors can identify the real accounts.</p>
      </section>
      <div className="category-cta">
        <p>Want to ask about a talk, story, or media partnership?</p>
        <Link className="button button-primary" href="/contact">Contact BME <b>↗</b></Link>
      </div>
    </CategoryPage>
  );
}
