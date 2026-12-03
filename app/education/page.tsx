import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage, OfferingStatus } from "../components/site-chrome";

export const metadata: Metadata = {
  title: "Education | BME — Body Mind Energy",
  description: "BME education catalogue, including the planned School of Subtle Science and BME 101.",
};

const subjects = [
  "BME 101: introduction to Body, Mind, and Energy",
  "The science of human wholeness",
  "Understanding the body, mind, and energy",
  "Self-awareness, consciousness, and the science of discipline",
  "Breath and its relationship with the body",
  "Prana, kundalini, bandhas, and mudras as educational concepts",
  "Meditation, awareness, and conscious living",
];

const publications = [
  "Body Mind Energy: Understanding the Subtle Realities of Human Existence",
  "The Science of Human Wholeness",
  "BME 101 Handbook",
  "Conscious Living Handbook",
  "The Discipline Reset Workbook",
  "Daily BME Reflections",
  "Fitness, yoga, breathing, and wellness guides",
];

export default function EducationPage() {
  return (
    <CategoryPage
      pageKey="education"
      eyebrow="BME education"
      title="Learn the whole picture."
      lead="BME education explores fitness, wellness, self-awareness, and the relationship between body, mind, and energy."
    >
      <section className="category-feature">
        <OfferingStatus>Coming soon</OfferingStatus>
        <h2>BME School of Subtle Science</h2>
        <p>An educational platform intended to explore human wholeness, self-awareness, and the relationship between body, mind, and energy. The planned programme brings together introductory learning, focused subjects, workshops, and written resources.</p>
        <p>Course levels, learning outcomes, teaching format, dates, and enrolment details will be published when confirmed.</p>
      </section>
      <section className="category-subsection">
        <p className="eyebrow"><span /> What learners can explore</p>
        <h2>Questions for deeper understanding.</h2>
        <div className="prose-columns">
          <p>The BME education catalogue is designed to give learners a structured way to explore ideas behind the brand. Subjects range from fitness and breathing to self-awareness and discipline, with clear distinctions between educational concepts and clinical or scientific guidance.</p>
          <p>Some topics, including prana, kundalini, bandhas, and mudras, are included as subjects for study. Their presence in the catalogue is not a claim that they are medical treatments or scientifically established explanations.</p>
        </div>
      </section>
      <ul className="catalogue-list">
        {subjects.map((subject) => <li key={subject}>{subject}<OfferingStatus>Coming soon</OfferingStatus></li>)}
      </ul>
      <div className="content-card-grid">
        <article className="content-card">
          <OfferingStatus>Coming soon</OfferingStatus>
          <span>WORKSHOPS</span>
          <h2>Learn together.</h2>
          <p>Planned workshops include personal discipline, mind management, yoga, breathwork, meditation, and fitness education. The intended format is practical learning and discussion; dates and facilitators have not yet been announced.</p>
        </article>
        <article className="content-card">
          <OfferingStatus>Future development</OfferingStatus>
          <span>PUBLICATIONS</span>
          <h2>Guides and workbooks.</h2>
          <p>The planned publishing catalogue includes books and practical resources for BME learning, from introductory explanations to reflection and habit-building workbooks.</p>
        </article>
      </div>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Planned publications</p>
        <h2>Resources for continued learning.</h2>
        <p className="category-subsection-copy">These titles are part of the future catalogue and are not currently available to order. The list shows the direction of BME’s planned learning resources.</p>
        <ul className="catalogue-list">
          {publications.map((publication) => <li key={publication}>{publication}<OfferingStatus>Future development</OfferingStatus></li>)}
        </ul>
      </section>
      <p className="scope-note">Material about consciousness and subtle-energy concepts is educational and does not replace scientific, clinical, or medical advice.</p>
      <div className="category-cta">
        <p>Explore BME Talks for conversations around fitness, wellbeing, and the BME philosophy.</p>
        <div className="member-actions">
          <Link className="button button-primary" href="/talks">Explore BME Talks <b>↗</b></Link>
          <Link className="button button-ghost" href="/contact">Ask about BME education</Link>
        </div>
      </div>
    </CategoryPage>
  );
}
