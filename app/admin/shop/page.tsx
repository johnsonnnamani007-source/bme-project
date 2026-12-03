import type { Metadata } from "next";
import Link from "next/link";
import BmeLogo from "../../components/bme-logo";
import { requireShopAdmin } from "../../../lib/supabase/admin";
import { SHOP_PRODUCT_IMAGE_BUCKET, type ShopProductView } from "../../../lib/shop-products";
import AdminShopManager from "../../components/admin-shop-manager";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shop Management | BME — Body Mind Energy",
};

type AdminShopPageProps = {
  searchParams?: {
    error?: string;
    saved?: string;
  };
};

export default async function AdminShopPage({ searchParams = {} }: AdminShopPageProps) {
  const { supabase, user } = await requireShopAdmin();
  const { data, error } = await supabase
    .from("shop_products")
    .select("id, slug, name, description, price_ngn, image_path, active, sort_order, updated_at")
    .order("sort_order", { ascending: true })
    .order("name", { ascending: true });

  const setupRequired = error?.code === "42P01" || error?.code === "PGRST205";
  if (error && !setupRequired) {
    throw new Error(`Unable to load the shop management catalogue: ${error.message}`);
  }

  const products: ShopProductView[] = (data ?? []).map((product) => ({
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
      : null,
  }));

  return (
    <main className="admin-page">
      <header className="admin-header">
        <Link className="brand" href="/" aria-label="BME home"><BmeLogo /></Link>
        <nav aria-label="Shop administration">
          <Link href="/admin/members">Member profiles</Link>
          <Link href="/admin/content">Website content</Link>
          <Link href="/shop">View shop</Link>
          <Link href="/account">Member account</Link>
        </nav>
      </header>

      <section className="admin-content">
        <p className="eyebrow"><span /> BME shop management</p>
        <h1>Manage the catalogue.</h1>
        <p className="admin-intro">Signed in as {user.email ?? "BME administrator"}. Update product details, set prices in NGN, manage visibility, and upload product photos.</p>

        {setupRequired && (
          <p className="account-notice account-notice-error" role="alert">
            Shop management is not set up yet. Run <code>supabase/shop-management.sql</code> in the Supabase SQL Editor, then refresh this page.
          </p>
        )}
        {searchParams.error === "invalid" && <p className="account-notice account-notice-error" role="alert">Check the product name, price, description, and display order.</p>}
        {searchParams.error === "save" && <p className="account-notice account-notice-error" role="alert">The product could not be saved. Check the slug is unique and try again.</p>}
        {searchParams.saved && <p className="account-notice" role="status">Product changes saved.</p>}

        {!setupRequired && <AdminShopManager products={products} />}
      </section>
    </main>
  );
}
