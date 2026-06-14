import type { Metadata } from "next";
import "@/app/globals.css";

export const metadata: Metadata = {
  title: "CRE Content Hub",
  description: "Private content operations dashboard for commercial real estate professionals"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
