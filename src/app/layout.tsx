import type { Metadata } from "next";
import { UIProviders } from "@/components/ui/providers";
import "./globals.css";

export const metadata: Metadata = {
  title: "KrishiHaat | Farm-to-home harvests",
  description: "Pre-order seasonal produce directly from farmer groups in Bangladesh.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <UIProviders>{children}</UIProviders>
      </body>
    </html>
  );
}
