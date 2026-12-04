import type { Metadata } from "next";
import { OfferingStatus, SiteFooter, SiteHeader } from "../components/site-chrome";
import ShopCatalog from "../components/shop-catalog";
import { apparelGallery } from "../../lib/apparel-gallery";
import { SHOP_PRODUCT_IMAGE_BUCKET, SHOP_PRODUCT_LOCAL_IMAGES, starterShopProducts, type ShopProductView } from "../../lib/shop-products";
import { getSupabaseConfig } from "../../lib/supabase/config";
import { createSupabasePublicServerClient } from "../../lib/supabase/public-server";
import { getPublicSiteContent } from "../../lib/site-content";

export const metadata: Metadata = {
  title: "Shop | BME — Body Mind Energy",
};

export const dynamic = "force-dynamic";

export default async function ShopPage() {
  const siteContent = await getPublicSiteContent();
  const contact = siteContent.settings;
  const pageCopy = siteContent.pages.shop;
  let products: ShopProductView[] = [];
  let catalogMessage: string | undefined;

  if (!getSupabaseConfig()) {
    catalogMessage = "The BME shop is being prepared. Please contact the team on WhatsApp to ask about available products.";
  } else {
    const supabase = createSupabasePublicServerClient();
    const { data, error } = await supabase
      .from("shop_products")
      .select("id, slug, name, description, price_ngn, image_path, active, sort_order, updated_at")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });

    if (error) {
      console.error("Shop catalogue could not be loaded", {
        code: error.code,
        message: error.message,
      });
      if (error.code === "42P01" || error.code === "PGRST205") {
        products = starterShopProducts;
        catalogMessage = "The admin catalogue is still being connected. BME Wears prices shown are proposed 2027 retail prices; confirm the final price, stock, and options with BME on WhatsApp.";
      } else {
        catalogMessage = "The shop catalogue is temporarily unavailable. Please contact BME on WhatsApp for product information.";
      }
    } else {
      products = (data ?? []).map((product) => ({
        id: String(product.id),
        slug: String(product.slug),
        name: String(product.name),
        description: String(product.description ?? ""),
        price_ngn: Number(product.price_ngn),
        image_path: typeof product.image_path === "string" ? product.image_path : null,
        active: Boolean(product.active),
        sort_order: Number(product.sort_order),
        updated_at: String(product.updated_at),
        imageUrl: typeof product.image_path === "string"
          ? supabase.storage.from(SHOP_PRODUCT_IMAGE_BUCKET).getPublicUrl(product.image_path).data.publicUrl
          : SHOP_PRODUCT_LOCAL_IMAGES[String(product.slug)] ?? null,
      }));
    }
  }

  return (
    <main className="shop-page">
      <SiteHeader />

      <section className="shop-content">
        <p className="eyebrow"><span /> {pageCopy.eyebrow}</p>
        <h1>{pageCopy.title}</h1>
        <p className="shop-intro">{pageCopy.lead}</p>
        {pageCopy.imageUrl && (
          <div className="category-hero-image">
            <img src={pageCopy.imageUrl} alt={pageCopy.title} />
          </div>
        )}

        <div className="shop-availability" role="note">
          <strong>Order through WhatsApp</strong>
          <span>Add products to your cart, review the estimated NGN subtotal, then send your order details to BME. Stock and delivery are confirmed before payment.</span>
        </div>
        <p className="pricing-note">BME Wears prices shown here follow the proposed 2027 retail list. Please confirm the final price, size, colour, stock, and delivery with BME before payment.</p>
        <ShopCatalog products={products} whatsappNumber={contact.whatsapp} catalogMessage={catalogMessage} />

        <section className="category-subsection shop-catalogue" aria-labelledby="apparel-gallery-title">
          <p className="eyebrow"><span /> BME wear</p>
          <h2 id="apparel-gallery-title">Apparel design gallery.</h2>
          <p className="category-subsection-copy">Browse the supplied BME apparel designs by product type. These photos are design references, not confirmation of current stock, sizes, or pricing; ask BME before ordering.</p>
          <div className="apparel-gallery">
            {apparelGallery.map((collection) => (
              <section className="apparel-collection" key={collection.name} aria-label={`${collection.name} designs`}>
                <h3>{collection.name}</h3>
                <div className="apparel-image-grid">
                  {collection.images.map((image) => (
                    <figure className="apparel-image-card" key={image.src}>
                      <img src={image.src} alt={`${image.color} BME ${collection.name.toLowerCase()} — ${image.view}`} loading="lazy" />
                      <figcaption>{image.color} · {image.view}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </section>

        <div className="shop-order-note">
          <p>Your cart opens a WhatsApp message with the products, quantities, and estimated subtotal. BME confirms availability, delivery fees, and payment instructions in chat.</p>
          <a className="button button-primary" href={`mailto:${contact.email}?subject=BME%20shop%20enquiry`}>Email the BME team <b>↗</b></a>
        </div>

        <section className="category-subsection shop-catalogue">
          <p className="eyebrow"><span /> Wider product catalogue</p>
          <h2>More BME essentials.</h2>
          <p className="category-subsection-copy">The brief includes these planned catalogue areas, from training accessories to healthy foods and learning materials. They are not represented as currently stocked or available for purchase.</p>
          <div className="content-card-grid">
            <article className="content-card"><OfferingStatus>Coming soon</OfferingStatus><h3>Sports nutrition</h3><p>Protein, creatine, vitamins, minerals, electrolytes, protein bars, and pre-workout products.</p></article>
            <article className="content-card"><OfferingStatus>Coming soon</OfferingStatus><h3>BME health drinks</h3><p>Zobo, tiger nut milk, kunu, shakes, smoothies, fresh juices, ginger shots, and other drink concepts.</p></article>
            <article className="content-card"><OfferingStatus>Coming soon</OfferingStatus><h3>Fitness accessories</h3><p>Shakers, reusable bottles, towels, resistance bands, yoga mats, skipping ropes, and training accessories.</p></article>
            <article className="content-card"><OfferingStatus>Coming soon</OfferingStatus><h3>BME wears</h3><p>Gym shirts, jerseys, vests, hoodies, joggers, yoga wear, socks, caps, and Conscious Wear concepts.</p></article>
            <article className="content-card"><OfferingStatus>Coming soon</OfferingStatus><h3>Healthy foods</h3><p>Meal packs, high-protein meals, meal-preparation options, snacks, breakfast packs, and fruit bowls.</p></article>
            <article className="content-card"><OfferingStatus>Future development</OfferingStatus><h3>Lifestyle and BME water</h3><p>Journals, books, meditation accessories, wellness gifts, and BME-branded water concepts.</p></article>
          </div>
        </section>
        <section className="category-feature shop-note">
          <h2>Ordering with confidence.</h2>
          <p>Product prices shown here do not include delivery. BME confirms stock, options, and delivery fees before payment. WhatsApp starts an order conversation; it does not reserve stock or take payment on the website.</p>
        </section>
      </section>
      <SiteFooter tagline={contact.tagline} />
    </main>
  );
}
