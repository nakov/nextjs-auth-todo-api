"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authChangeEventName, clearStoredToken, getStoredToken } from "@/lib/client-auth";

type HeaderMode = "guest" | "user";

export default function SiteHeader() {
  const router = useRouter();
  const [mode, setMode] = useState<HeaderMode>("guest");

  useEffect(() => {
    const syncMode = () => {
      setMode(getStoredToken() ? "user" : "guest");
    };

    syncMode();
    window.addEventListener("storage", syncMode);
    window.addEventListener(authChangeEventName, syncMode);

    return () => {
      window.removeEventListener("storage", syncMode);
      window.removeEventListener(authChangeEventName, syncMode);
    };
  }, []);

  function onLogout() {
    clearStoredToken();
    setMode("guest");
    router.push("/auth");
  }

  return (
    <header className="site-header">
      <div className="site-chrome">
        <Link className="brand" href="/">
          TODO API
        </Link>
        <nav aria-label="Primary navigation" className="site-nav">
          <Link href="/">Home</Link>
          {mode === "user" ? (
            <>
              <Link href="/todos">TODOs</Link>
              <button className="nav-button" onClick={onLogout} type="button">
                Logout
              </button>
            </>
          ) : (
            <Link href="/auth">Auth</Link>
          )}
          <Link href="/docs">Docs</Link>
        </nav>
      </div>
    </header>
  );
}
