import type { Metadata, Viewport } from "next";
import "./globals.css";
import MobileFrame from "@/components/layout/MobileFrame";
import AppShell from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "SF Clock-In",
  description: "Clock in at SF bars with your D-gens",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <MobileFrame>
          <AppShell>{children}</AppShell>
        </MobileFrame>
      </body>
    </html>
  );
}
