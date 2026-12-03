type RatesResponse = {
  result: "success";
  rates: Record<string, number>;
};

function isRatesResponse(value: unknown): value is RatesResponse {
  if (typeof value !== "object" || value === null || !("result" in value) || !("rates" in value)) {
    return false;
  }

  const rates = value.rates;
  return value.result === "success"
    && typeof rates === "object"
    && rates !== null
    && "NGN" in rates
    && rates.NGN === 1
    && Object.values(rates).every((rate) => typeof rate === "number" && Number.isFinite(rate) && rate > 0);
}

export async function GET() {
  const response = await fetch("https://open.er-api.com/v6/latest/NGN", {
    next: { revalidate: 21600 },
  });

  if (!response.ok) {
    return Response.json({ error: "Currency rates are temporarily unavailable." }, { status: 502 });
  }

  const payload: unknown = await response.json();
  if (!isRatesResponse(payload)) {
    return Response.json({ error: "Currency rates returned an invalid response." }, { status: 502 });
  }

  return Response.json({ base: "NGN", rates: payload.rates });
}
