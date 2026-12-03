import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BME — Body Mind Energy",
    short_name: "BME",
    description: "BME member dashboard, classes, and workout tracking.",
    start_url: "/account",
    scope: "/",
    display: "standalone",
    background_color: "#11110f",
    theme_color: "#11110f",
    icons: [
      { src: "/bme-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/bme-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
