import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pasarela de Pago - Ecommerce Blockchain",
  description: "Pasarela de pagos con tokens EuroToken",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="antialiased">{children}</body>
    </html>
  );
}

