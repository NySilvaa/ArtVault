import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

import "./globals.css";
import CustomCursor from "@/components/CustomCursor";
import { satoshiRegular } from "@/libs/fonts";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Art Vault - Your Art Gallery",
  description: "A digital art gallery to explore artists, paintings and the stories behind them.",
  applicationName: "Art Vault",
  openGraph: {
    type: "website",
    siteName: "Art Vault",
    title: "Art Vault - Your Art Gallery",
    description: "A digital art gallery to explore artists, paintings and the stories behind them.",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#212b46",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en">
      <body className={satoshiRegular.className}>
        <CustomCursor />
        {children}
      </body>
    </html>
  );
}