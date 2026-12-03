"use client";

import { useEffect, useMemo, useState } from "react";
import PricingTable from "./pricing-table";
import type { ShopProductView } from "../../lib/shop-products";
import type { PriceItem } from "../../lib/pricing";
import { getBmeWhatsAppUrl } from "../../lib/contact";

type ShopCatalogProps = {
  products: ShopProductView[];
  whatsappNumber: string;
  catalogMessage?: string;
};

type Cart = Record<string, number>;

const cartStorageKey = "bme-shop-cart";

function readCart(value: unknown, productIds: Set<string>): Cart {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};

  return Object.fromEntries(
    Object.entries(value).filter(([id, quantity]) =>
      productIds.has(id)
      && typeof quantity === "number"
      && Number.isInteger(quantity)
      && quantity > 0
      && quantity <= 99,
    ),
  );
}

function formatNaira(amount: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ShopCatalog({ products, whatsappNumber, catalogMessage }: ShopCatalogProps) {
  const [cart, setCart] = useState<Cart>({});
  const [cartReady, setCartReady] = useState(false);
  const [cartNotice, setCartNotice] = useState("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(cartStorageKey);
      if (saved) {
        const parsed: unknown = JSON.parse(saved);
        setCart(readCart(parsed, new Set(products.map((product) => product.id))));
      }
    } catch (error) {
      console.error("Could not restore the BME cart", error);
      setCartNotice("Your saved cart could not be restored. You can add the products again.");
    } finally {
      setCartReady(true);
    }
  }, [products]);

  useEffect(() => {
    if (!cartReady) return;
    try {
      window.localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch (error) {
      console.error("Could not save the BME cart", error);
      setCartNotice("Your cart is only saved for this visit in this browser.");
    }
  }, [cart, cartReady]);

  const pricingItems = useMemo<PriceItem[]>(
    () => products.map((product) => ({
      id: product.id,
      name: product.name,
      amount: product.price_ngn,
      description: product.description,
      imageUrl: product.imageUrl,
    })),
    [products],
  );

  const cartItems = products
    .filter((product) => cart[product.id])
    .map((product) => ({ product, quantity: cart[product.id] }));
  const itemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cartItems.reduce((total, item) => total + item.product.price_ngn * item.quantity, 0);

  function addToCart(productId: string) {
    setCart((current) => ({ ...current, [productId]: Math.min((current[productId] ?? 0) + 1, 99) }));
    const product = products.find((item) => item.id === productId);
    if (product) setCartNotice(`${product.name} added to your cart.`);
  }

  function changeQuantity(productId: string, delta: number) {
    setCart((current) => {
      const nextQuantity = (current[productId] ?? 0) + delta;
      if (nextQuantity < 1) {
        const next = { ...current };
        delete next[productId];
        return next;
      }
      return { ...current, [productId]: Math.min(nextQuantity, 99) };
    });
  }

  const orderMessage = [
    "Hello BME, I’d like to order:",
    ...cartItems.map(({ product, quantity }) => `- ${product.name} x${quantity} — ${formatNaira(product.price_ngn * quantity)}`),
    `Estimated subtotal: ${formatNaira(subtotal)}`,
    "",
    "Please confirm current availability, sizes or options, delivery fee, and payment instructions. I have not paid online.",
  ].join("\n");
  const whatsappHref = getBmeWhatsAppUrl(whatsappNumber, orderMessage);
  const generalWhatsAppHref = getBmeWhatsAppUrl(whatsappNumber, "Hello BME, I’d like to ask about products in the shop.");

  return (
    <div className="shop-commerce-layout">
      <div>
        {catalogMessage ? (
          <div className="shop-catalog-notice" role="status">
            <p>{catalogMessage}</p>
            <a className="button button-primary" href={generalWhatsAppHref} target="_blank" rel="noopener noreferrer">Chat with BME on WhatsApp <b aria-hidden="true">↗</b></a>
          </div>
        ) : null}
        {products.length > 0 ? (
          <PricingTable
            items={pricingItems}
            gridClassName="shop-prices"
            showImagePlaceholders
            onAddToCart={addToCart}
          />
        ) : !catalogMessage ? (
          <div className="shop-catalog-notice">
            <p>There are no products available right now. Ask BME on WhatsApp or check back soon.</p>
            <a className="button button-primary" href={generalWhatsAppHref} target="_blank" rel="noopener noreferrer">Chat with BME on WhatsApp <b aria-hidden="true">↗</b></a>
          </div>
        ) : null}
      </div>

      <aside className="shop-cart" aria-labelledby="shop-cart-title">
        <div className="shop-cart-heading">
          <div>
            <p className="eyebrow"><span /> Your selection</p>
            <h2 id="shop-cart-title">Cart</h2>
          </div>
          <span className="shop-cart-count" aria-label={`${itemCount} items in cart`}>{itemCount}</span>
        </div>

        {cartItems.length === 0 ? (
          <p className="shop-cart-empty">Your cart is empty. Add an item to start an order.</p>
        ) : (
          <ul className="shop-cart-items">
            {cartItems.map(({ product, quantity }) => (
              <li key={product.id}>
                <div className="shop-cart-item-copy">
                  <strong>{product.name}</strong>
                  <span>{formatNaira(product.price_ngn * quantity)}</span>
                </div>
                <div className="shop-quantity-control" aria-label={`Quantity for ${product.name}`}>
                  <button type="button" aria-label={`Remove one ${product.name}`} onClick={() => changeQuantity(product.id, -1)}>−</button>
                  <span>{quantity}</span>
                  <button type="button" aria-label={`Add one ${product.name}`} onClick={() => changeQuantity(product.id, 1)}>+</button>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="shop-cart-subtotal">
          <span>Estimated subtotal</span>
          <strong>{formatNaira(subtotal)}</strong>
        </div>
        <a
          className={`button button-primary shop-whatsapp-button${itemCount === 0 ? " is-disabled" : ""}`}
          href={itemCount > 0 ? whatsappHref : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={itemCount === 0}
          onClick={(event) => {
            if (itemCount === 0) event.preventDefault();
          }}
        >
          Chat on WhatsApp to order <b aria-hidden="true">↗</b>
        </a>
        <p className="shop-cart-disclaimer">Subtotal is in NGN and excludes delivery. BME will confirm stock, options, delivery, and payment in WhatsApp. No payment is taken on this site.</p>
        {cartNotice && <p className="shop-cart-notice" role="status">{cartNotice}</p>}
      </aside>
    </div>
  );
}
