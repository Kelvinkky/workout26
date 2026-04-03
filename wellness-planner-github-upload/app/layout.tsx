import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "Northline",
  description: "Private daily wellness planner for Kelvin",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Northline",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
