"use client";

import { saveShopProduct } from "../actions/shop";
import ShopImageUpload from "./shop-image-upload";
import type { ShopProductView } from "../../lib/shop-products";

type AdminShopManagerProps = {
  products: ShopProductView[];
};

function ProductEditor({ product }: { product: ShopProductView }) {
  return (
    <article className="admin-product-card">
      <div className="admin-product-heading">
        <div>
          <p className="eyebrow"><span /> {product.active ? "Published" : "Hidden from shop"}</p>
          <h2>{product.name}</h2>
        </div>
        <span className="admin-product-price">{new Intl.NumberFormat("en-NG", {
          style: "currency",
          currency: "NGN",
          maximumFractionDigits: 0,
        }).format(product.price_ngn)}</span>
      </div>

      <ShopImageUpload productId={product.id} imageUrl={product.imageUrl} />

      <form className="admin-product-form" action={saveShopProduct}>
        <input type="hidden" name="id" value={product.id} />
        <input type="hidden" name="slug" value={product.slug} />
        <label>
          Product name
          <input name="name" defaultValue={product.name} maxLength={100} required />
        </label>
        <label>
          Description
          <textarea name="description" defaultValue={product.description} maxLength={1000} rows={3} placeholder="Describe the product, fabric or material, fit, care, and any useful details." />
        </label>
        <div className="admin-product-fields">
          <label>
            Price (NGN)
            <input name="priceNgn" type="number" min={1} step={1} defaultValue={product.price_ngn} required />
          </label>
          <label>
            Display order
            <input name="sortOrder" type="number" min={0} step={1} defaultValue={product.sort_order} required />
          </label>
        </div>
        <label className="admin-active-toggle">
          <input name="active" type="checkbox" defaultChecked={product.active} />
          Show this product in the public shop
        </label>
        <button className="button button-primary" type="submit">Save product updates</button>
      </form>
    </article>
  );
}

export default function AdminShopManager({ products }: AdminShopManagerProps) {
  return (
    <div className="admin-product-grid">
      {products.map((product) => <ProductEditor key={product.id} product={product} />)}
      <section className="admin-product-card admin-new-product">
        <p className="eyebrow"><span /> Add to catalogue</p>
        <h2>New product</h2>
        <p className="admin-form-hint">Save the product first, then upload its image from the product card.</p>
        <form className="admin-product-form" action={saveShopProduct}>
          <label>
            Product name
            <input name="name" maxLength={100} required />
          </label>
          <label>
            Description
            <textarea name="description" maxLength={1000} rows={3} placeholder="Describe the product, fabric or material, fit, care, and any useful details." />
          </label>
          <div className="admin-product-fields">
            <label>
              Price (NGN)
              <input name="priceNgn" type="number" min={1} step={1} required />
            </label>
            <label>
              Display order
              <input name="sortOrder" type="number" min={0} step={1} defaultValue={50} required />
            </label>
          </div>
          <label className="admin-active-toggle">
            <input name="active" type="checkbox" defaultChecked />
            Show this product in the public shop
          </label>
          <button className="button button-primary" type="submit">Create product</button>
        </form>
      </section>
    </div>
  );
}
