
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VIJI STUDIO | Photography, Photo Printing & Personalised Gifts",
  description:
    "Viji Studio in Madukkarai, Coimbatore - photography, photo printing, frames, albums and personalised gifts.",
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
