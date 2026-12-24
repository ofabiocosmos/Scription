import type { Metadata, Viewport } from "next";
import { Geom, Inter } from "next/font/google";
import "./globals.css";

// Duas fontes: a Geom nos títulos e números grandes (20px ou mais), a Inter em todo o resto do texto.
const geom = Geom({ variable: "--font-geom", subsets: ["latin", "latin-ext"] });
const inter = Inter({ variable: "--font-inter", subsets: ["latin", "latin-ext"] });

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
    <html lang="pt-BR" className={`${geom.variable} ${inter.variable} h-full`}>
      <head>
        {/* Endereço com "?inicio": apaga os dados do app neste navegador antes de ele abrir, para ver o primeiro acesso. */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(new URLSearchParams(location.search).has("inicio"))Object.keys(localStorage).filter(k=>k.startsWith("scription:")).forEach(k=>localStorage.removeItem(k))}catch(e){}` }} />
      </head>
      <body className="h-full">{children}</body>
    </html>
  );
}
