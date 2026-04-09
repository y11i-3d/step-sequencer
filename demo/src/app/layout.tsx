import type { Metadata, Viewport } from "next";
import { Roboto_Condensed } from "next/font/google";
import "./globals.css";

const robotoCondensed = Roboto_Condensed({
  variable: "--font-roboto-condensed",
  subsets: ["latin"],
  weight: ["400", "700", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.PACKAGE_HOMEPAGE!),
  title: process.env.PACKAGE_NAME,
  description: process.env.PACKAGE_DESCRIPTION,
  openGraph: {
    images: "/share.png",
  },
  twitter: {
    card: "summary_large_image",
  },
  icons: {
    icon: [
      { url: `${process.env.BASE_PATH}/favicon.ico`, sizes: "32x32" },
      {
        url: `${process.env.BASE_PATH}/favicon.svg`,
        type: "image/svg+xml",
        sizes: "any",
      },
    ],
    apple: `${process.env.BASE_PATH}/apple-touch-icon.png`,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={robotoCondensed.variable}>
      <body className="overflow-hidden touch-none">{children}</body>
    </html>
  );
}
