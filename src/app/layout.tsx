import type { Metadata, Viewport } from "next";
import { Anybody, Manrope } from "next/font/google";
import type { ReactNode } from "react";
import { Entrance } from "@/components/entrance/entrance";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Cursor } from "@/components/motion/cursor";
import { SmoothScroll } from "@/components/motion/smooth-scroll";
import { TransitionProvider } from "@/components/motion/transition";
import { World } from "@/components/world/world";
import { site } from "@/content/site";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const anybody = Anybody({ subsets: ["latin", "latin-ext"], variable: "--font-anybody" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Brand identity, software and web development`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, locale: "en_IN" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#172137" };

const organisation = {
  "@context": "https://schema.org", "@type": "ProfessionalService", name: site.name, url: site.url, slogan: site.tagline, description: site.description,
  areaServed: ["India", "Worldwide"], logo: `${site.url}/media/brand/symbol-navy.svg`, ...(site.instagram ? { sameAs: [site.instagram.profile] } : {}),
};

// Everyone starts with motion on; the footer switch turns it off and is remembered.
// The hour is read here too, so the first picture already has the right colours.
// The count is longer on the first visit of a session.
const seen = `(function(){var m=null;try{m=localStorage.getItem("kaviq-motion-choice")}catch(e){}document.documentElement.dataset.motion=m||"on";var h=NaN;try{h=parseFloat(sessionStorage.getItem("kaviq-hour"))}catch(e){}if(!(h>=0)){var d=new Date();h=d.getHours()+d.getMinutes()/60}document.documentElement.dataset.sky=h<6.25||h>18.37?"night":"day"})();try{if(sessionStorage.getItem("kaviq"))document.documentElement.classList.add("seen");sessionStorage.setItem("kaviq","1")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${anybody.variable}`} suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: seen }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(organisation) }} />
        <Entrance />
        <noscript><style>{".entrance{display:none}"}</style></noscript>
        <a href="#main" className="fixed top-3 left-3 z-95 -translate-y-24 bg-navy px-5 py-3 text-cream focus:translate-y-0">Skip to content</a>
        <SmoothScroll>
          <TransitionProvider constant={<><World /><Header /></>}>
            <main id="main" tabIndex={-1} className="relative z-10 outline-none">{children}</main>
            <Footer />
          </TransitionProvider>
        </SmoothScroll>
        <Cursor />
      </body>
    </html>
  );
}
