import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono, Newsreader } from "next/font/google";
import { site } from "@/content/profile";
import "./globals.css";

/* Rótulo de instrumento e pôster: Archivo variável, usada expandida (eixo de largura). */
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-archivo",
});

/* Texto e títulos editoriais: Newsreader, com eixo óptico e itálico. */
const news = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  display: "swap",
  variable: "--font-news",
});

/* Anotação técnica: Martian Mono, usada estreitada. */
const mono = Martian_Mono({
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
  variable: "--font-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  applicationName: `${site.name} (${site.alias})`,
  authors: [{ name: site.name }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "pt_BR",
    url: "/",
    siteName: `${site.name} (${site.alias})`,
    title: site.title,
    description: site.description,
  },
  twitter: {
    card: "summary",
    title: site.title,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: site.themeColor,
  colorScheme: "light",
};

/**
 * Sem JavaScript, o estado inicial das entradas por rolagem (opacidade zero, máscara, traço por desenhar)
 * não pode esconder o conteúdo. As entradas da primeira dobra são CSS puro e rodam sem JavaScript.
 */
const noScriptCss = `<style>[data-reveal],[style*="opacity:0"],[style*="opacity: 0"],[style*="translateY("],[style*="scaleX(0)"]{opacity:1!important;transform:none!important;clip-path:none!important}[data-reveal]{stroke-dasharray:none!important;stroke-dashoffset:0!important}</style>`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR" className={`${archivo.variable} ${news.variable} ${mono.variable}`}>
      <head>
        <noscript dangerouslySetInnerHTML={{ __html: noScriptCss }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
