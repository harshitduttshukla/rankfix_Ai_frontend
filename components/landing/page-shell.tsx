import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Header } from "./header";

/** Public marketing page frame (blog and other content pages): landing header and footer around the content. */
export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="lp-root min-h-screen bg-lp-bg font-lp-sans text-lp-ink antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-lp-ink focus:px-4 focus:py-2 focus:text-lp-bg"
      >
        Skip to content
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </div>
  );
}
