import type { Metadata } from "next";
import Link from "next/link";
import { CategoryPage } from "../components/site-chrome";
import { getBmeMapDirectionsUrl, getBmeMapEmbedUrl, getBmeWhatsAppUrl } from "../../lib/contact";
import { getPublicSiteContent } from "../../lib/site-content";

export const metadata: Metadata = {
  title: "Contact BME | Body Mind Energy",
};

export default async function ContactPage() {
  const { settings, home } = await getPublicSiteContent();
  const directionsUrl = getBmeMapDirectionsUrl(settings.address);
  const mapEmbedUrl = getBmeMapEmbedUrl(settings.address);
  const whatsappUrl = getBmeWhatsAppUrl(
    settings.whatsapp,
    "Hello BME, I’d like to make an enquiry. I’m interested in [membership / fitness / wellness / coaching / shop / partnership]. Please share the current details and next steps.",
  );
  return (
    <CategoryPage
      pageKey="contact"
      eyebrow="Start a conversation"
      title="Contact BME."
      lead="Have a question about joining a class, becoming a member, coaching, products, or the wider BME ecosystem? Contact the team and they can help confirm what is available and what to do next."
    >
      <section className="location-section" aria-labelledby="location-heading">
        <div className="location-details">
          <h2 id="location-heading">Visit the BME gym.</h2>
          <address className="contact-details contact-page-details">
            <div><span className="contact-label">Phone</span><a href={`tel:${settings.phone}`}>{settings.phone}</a></div>
            <div><span className="contact-label">Email</span><a href={`mailto:${settings.email}`}>{settings.email}</a></div>
            <div><span className="contact-label">Address</span><span>{settings.address}</span></div>
          </address>
          <a className="button button-ghost" href={directionsUrl} target="_blank" rel="noopener noreferrer">
            Get directions <b>↗</b>
          </a>
        </div>
        <iframe
          className="location-map"
          src={mapEmbedUrl}
          title={`Map showing the BME gym at ${settings.address}`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </section>
      <p className="schedule-banner">Classes run <strong>{home.programs.scheduleTime}</strong></p>
      <section className="category-subsection">
        <p className="eyebrow"><span /> Enquiries</p>
        <h2>Tell us what you’re looking for.</h2>
        <p className="category-subsection-copy">Choose the route that suits you: call for a quick question, email for a detailed request, or message BME on WhatsApp about membership, classes, coaching, wellness, products, or a partnership. Say which service interests you and include any preferred dates or times so the team can respond with useful next steps.</p>
        <div className="prose-columns">
          <p>For class or membership questions, confirm the current schedule, access details, and how to attend before travelling. Classes are listed for {home.programs.scheduleTime}; availability and booking requirements should be checked directly.</p>
          <p>For products, include the item you are interested in and ask about current stock and delivery. Delivery fees are confirmed before dispatch. Prices and services not listed on the site are confirmed directly with BME.</p>
        </div>
        <div className="member-actions">
          <a className="button button-primary" href={whatsappUrl} target="_blank" rel="noopener noreferrer">Chat with BME on WhatsApp <b>↗</b></a>
          <a className="button button-primary" href={`mailto:${settings.email}?subject=BME%20enquiry`}>Email BME <b>↗</b></a>
          <Link className="button button-ghost" href="/corporate-wellness">Corporate wellness</Link>
        </div>
      </section>
      <section className="category-feature">
        <h2>Prefer to call?</h2>
        <p>Call <a href={`tel:${settings.phone}`}>{settings.phone}</a> for enquiries. If you are writing by email, include a clear subject such as “Membership”, “Coaching”, or “Shop order” to help route your message.</p>
      </section>
    </CategoryPage>
  );
}
