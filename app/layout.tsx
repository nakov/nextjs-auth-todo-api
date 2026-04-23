import type { Metadata } from "next";
import { IBM_Plex_Mono, Manrope, Space_Grotesk } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/app/components/site-header";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-space-grotesk" });
const plexMono = IBM_Plex_Mono({ weight: ["400", "500"], subsets: ["latin"], variable: "--font-plex-mono" });

export const metadata: Metadata = {
  title: "Auth Todo API",
  description: "A simple Next.js TODO API with JWT auth and file-backed storage."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${spaceGrotesk.variable} ${plexMono.variable}`}>
        <div className="app-shell">
          <SiteHeader />

          <div className="page-content">{children}</div>

          <footer className="site-footer">
            <div className="site-chrome footer-inner">
              <small>Next.js JWT TODO app</small>
              <small>Built with local file-backed storage</small>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}