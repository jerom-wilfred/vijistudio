
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Viji Studio | Wedding & Portrait Photography",
  description:
    "Capturing weddings, portraits and meaningful moments with timeless photography.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
