import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Compra ClpToken - Ecommerce Blockchain",
  description: "Compra tokens ClpT usando tarjeta de crédito con Stripe",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}

