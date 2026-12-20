import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KrishiHaat | Farm-to-home harvests",
  description: "Pre-order seasonal produce directly from farmer groups in Bangladesh.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-cream text-forest antialiased">{children}</body>
    </html>
  );
}
