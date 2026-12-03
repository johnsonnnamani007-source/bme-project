import type { Metadata } from "next";
import PwaRegister from "./components/pwa-register";
import ScrollProgress from "./components/scroll-progress";
import "./globals.css";

export const metadata: Metadata = {
  title: "BME — Body Mind Energy",
  description: "Discover BME Fitness & Wellness: a Body, Mind, Energy ecosystem for fitness, wellness, education, products, media, community, and digital programmes.",
  applicationName: "BME",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "BME" },
  formatDetection: { telephone: false },
  icons: { icon: "/bme-icon.svg", apple: "/bme-icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <PwaRegister />
        <ScrollProgress />
        {children}
      </body>
    </html>
  );
}
