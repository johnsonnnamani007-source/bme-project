import { headers } from "next/headers";

export function getRequestOrigin() {
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL;
  if (configuredOrigin) {
    try {
      const url = new URL(configuredOrigin);
      if (url.protocol !== "http:" && url.protocol !== "https:") {
        throw new Error("Unsupported protocol");
      }
      return url.origin;
    } catch {
      throw new Error("NEXT_PUBLIC_SITE_URL must be a valid HTTP or HTTPS URL.");
    }
  }

  const requestHeaders = headers();
  const host = (
    requestHeaders.get("x-forwarded-host")
    ?? requestHeaders.get("host")
    ?? ""
  ).split(",")[0].trim();
  const forwardedProtocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0].trim();
  const protocol = forwardedProtocol === "https" || forwardedProtocol === "http"
    ? forwardedProtocol
    : host.startsWith("localhost") || host.startsWith("127.0.0.1")
      ? "http"
      : "https";

  if (host) {
    try {
      return new URL(`${protocol}://${host}`).origin;
    } catch {
      // Fall back to the configured site origin below.
    }
  }

  return "http://localhost:3000";
}

export function isLocalSiteOrigin(origin: string) {
  const hostname = new URL(origin).hostname;
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}
