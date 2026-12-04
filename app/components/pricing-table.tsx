"use client";

import { useEffect, useMemo, useState } from "react";
import { DEFAULT_MEMBERSHIP_PLANS, type PriceItem } from "../../lib/pricing";
import { getBmeWhatsAppUrl } from "../../lib/contact";
import PhotoPlaceholder from "./photo-placeholder";

type ExchangeRates = Record<string, number>;

function isExchangeRates(value: unknown): value is ExchangeRates {
  return typeof value === "object"
    && value !== null
    && "NGN" in value
    && value.NGN === 1
    && Object.values(value).every((rate) => typeof rate === "number" && Number.isFinite(rate) && rate > 0);
}

function formatCurrency(amount: number, currency: string) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    maximumFractionDigits: 2,
  }).format(amount);
}

type PricingTableProps = {
  items?: PriceItem[];
  gridClassName?: string;
  showImagePlaceholders?: boolean;
  onAddToCart?: (productId: string, size?: string) => void;
  whatsappNumber?: string;
  actionLabel?: string;
};

export default function PricingTable({
  items = DEFAULT_MEMBERSHIP_PLANS,
  gridClassName = "",
  showImagePlaceholders = false,
  onAddToCart,
  whatsappNumber,
  actionLabel,
}: PricingTableProps) {
  const [rates, setRates] = useState<ExchangeRates | null>(null);
  const [currency, setCurrency] = useState("NGN");
  const [rateError, setRateError] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, string>>({});

  useEffect(() => {
    let active = true;

    fetch("/api/exchange-rates")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load exchange rates.");
        const data: unknown = await response.json();
        if (
          typeof data !== "object"
          || data === null
          || !("rates" in data)
          || !isExchangeRates(data.rates)
        ) {
          throw new Error("Currency rates returned an invalid response.");
        }
        return data.rates;
      })
      .then((loadedRates) => {
        if (active) {
          setRates(loadedRates);
        }
      })
      .catch(() => {
        if (active) setRateError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const currencies = useMemo(() => {
    if (!rates) return ["NGN"];
    return Object.keys(rates).filter((code) => /^[A-Z]{3}$/.test(code)).sort();
  }, [rates]);

  const displayName = useMemo(() => {
    if (typeof Intl.DisplayNames === "undefined") return (code: string) => code;
    const names = new Intl.DisplayNames(undefined, { type: "currency" });
    return (code: string) => `${names.of(code) ?? code} (${code})`;
  }, []);

  return (
    <>
      <label className="currency-select">
        Display currency
        <select
          value={currency}
          onChange={(event) => setCurrency(event.target.value)}
          disabled={!rates}
        >
          {currencies.map((code) => (
            <option key={code} value={code}>{displayName(code)}</option>
          ))}
        </select>
      </label>
      <p className="currency-status">BME prices are set in NGN. Other currencies are estimates for display only.</p>
      <div className={`pricing-grid ${gridClassName}`.trim()}>
        {items.map((item) => {
          const rate = rates?.[currency];
          const converted = currency === "NGN" ? item.amount : rate ? item.amount * rate : null;
          const productId = item.id;
          const subscribeHref = whatsappNumber && actionLabel
            ? getBmeWhatsAppUrl(
              whatsappNumber,
              `Hello BME, I’d like to subscribe to the ${item.name} plan (${formatCurrency(item.amount, "NGN")}). ${item.description ? `${item.description} ` : ""}Please confirm availability, payment instructions, and how my membership will be activated.`,
            )
            : null;
          return (
            <article className="pricing-card" key={productId ?? item.name}>
              {item.imageUrl
                ? <img className="pricing-product-image" src={item.imageUrl} alt={item.name} />
                : showImagePlaceholders
                  ? <PhotoPlaceholder label={item.name} className="pricing-photo-placeholder" />
                  : null}
              <p>{item.name}</p>
              {item.description && <span className="pricing-product-description">{item.description}</span>}
              <strong>{converted === null ? "—" : formatCurrency(converted, currency)}</strong>
              {currency !== "NGN" && <span>{formatCurrency(item.amount, "NGN")} base price</span>}
              {item.sizeOptions && item.sizeOptions.length > 0 && productId && (
                <label className="product-size-select">
                  Size
                  <select
                    value={selectedSizes[productId] ?? ""}
                    onChange={(event) => setSelectedSizes((current) => ({ ...current, [productId]: event.target.value }))}
                    aria-label={`Select size for ${item.name}`}
                  >
                    <option value="">Choose a size</option>
                    {item.sizeOptions.map((size) => <option key={size} value={size}>{size}</option>)}
                  </select>
                </label>
              )}
              {onAddToCart && productId && (
                <button
                  className="pricing-add-button"
                  type="button"
                  disabled={Boolean(item.sizeOptions?.length && !selectedSizes[productId])}
                  onClick={() => onAddToCart(productId, selectedSizes[productId])}
                >
                  Add to cart <b aria-hidden="true">+</b>
                </button>
              )}
              {subscribeHref && actionLabel && (
                <a className="pricing-subscribe-button" href={subscribeHref} target="_blank" rel="noopener noreferrer">
                  {actionLabel} <b aria-hidden="true">↗</b>
                </a>
              )}
            </article>
          );
        })}
      </div>
      {rateError && <p className="currency-status" role="status">Exchange rates are unavailable right now; prices are shown in NGN.</p>}
    </>
  );
}
