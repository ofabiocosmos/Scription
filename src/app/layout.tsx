import type { Metadata, Viewport } from "next";
import { Geom } from "next/font/google";
import "./globals.css";

const geom = Geom({ variable: "--font-geom", subsets: ["latin", "latin-ext"] });

export const metadata: Metadata = {
  title: "Scription — suas assinaturas num só lugar",
  description: "Protótipo do Scription: acompanhe streaming, IA, academia e outros serviços sem dados bancários.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#efefef",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${geom.variable} h-full`}>
      <body className="h-full">{children}</body>
    </html>
  );
}
