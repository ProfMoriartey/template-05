import type { Metadata, Viewport } from "next";
import { Archivo, Geist, Geist_Mono } from "next/font/google";
import { site } from "@/content/site";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { Preloader } from "@/components/site/Preloader";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import "./globals.css";

const display = Archivo({ variable: "--font-display", subsets: ["latin"], weight: ["400", "500", "700", "800"] });
const body = Geist({ variable: "--font-body", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: `${site.name} · ${site.tagline}`,
  description: site.hero.body,
};

export const viewport: Viewport = {
  themeColor: "#2340d0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Skip the preloader before paint on repeat visits in this session */}
        <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("vk-visited")==="1")document.documentElement.dataset.visited=""}catch(e){}` }} />
      </head>
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <SmoothScroll>
          <Preloader />
          <Header />
          {children}
          <Footer />
        </SmoothScroll>
      </body>
    </html>
  );
}
