"use client";

import { SessionProvider } from "next-auth/react";
import { useEffect } from "react";

function DevIssueSuppressor() {
  useEffect(() => {
    // Next.js dev mode "Issues" badge'ini gizle
    const hide = () => {
      const el = document.querySelector("nextjs-portal");
      if (el?.shadowRoot) {
        const style = document.createElement("style");
        style.textContent = `
          [data-nextjs-errors-dialog], [data-nextjs-error-overlay-nav],
          div[class*="issue"], button[class*="issue"],
          [data-nextjs-toast] { display: none !important; }
        `;
        el.shadowRoot.appendChild(style);
      }
    };
    hide();
    const timer = setInterval(hide, 1000);
    const timeout = setTimeout(() => clearInterval(timer), 10000);
    return () => { clearInterval(timer); clearTimeout(timeout); };
  }, []);
  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider refetchOnWindowFocus={false}>
      {process.env.NODE_ENV === "development" && <DevIssueSuppressor />}
      {children}
    </SessionProvider>
  );
}
