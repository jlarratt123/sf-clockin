import type { Metadata, Viewport } from "next";
import "./globals.css";
import MobileFrame from "@/components/layout/MobileFrame";
import BottomNav from "@/components/layout/BottomNav";
import ClockInModal from "@/components/clockin/ClockInModal";
import { Toaster } from "react-hot-toast";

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
          <div className="flex-1 overflow-hidden relative flex flex-col">
            {children}
          </div>
          <BottomNav />
          <div id="sheet-root" className="absolute inset-0 pointer-events-none" style={{ zIndex: 9998 }} />
          <ClockInModal />
          <Toaster
            position="top-center"
            containerStyle={{ top: 50 }}
          />
        </MobileFrame>
      </body>
    </html>
  );
}
