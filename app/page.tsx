"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authChangeEventName, clearStoredToken, getStoredToken } from "@/lib/client-auth";

type HomeMode = "guest" | "user";

type ActionCard = {
  href?: string;
  onClick?: () => void;
  label: string;
  description: string;
  icon: string;
  tone: "primary" | "secondary";
};

export default function HomePage() {
  const router = useRouter();
  const [mode, setMode] = useState<HomeMode>("guest");

  function onLogout() {
    clearStoredToken();
    router.push("/auth");
  }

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

  const guestCards: ActionCard[] = [
    {
      href: "/auth",
      label: "Login or register",
      description: "Create an account or sign in to start managing your private TODO list.",
      icon: "🔐",
      tone: "primary"
    },
    {
      href: "/docs",
      label: "Read API docs",
      description: "Review the available endpoints, request shapes, and auth requirements.",
      icon: "📘",
      tone: "secondary"
    }
  ];

  const userCards: ActionCard[] = [
    {
      href: "/todos",
      label: "Open TODOs",
      description: "View your list, mark items complete, edit titles, and delete tasks.",
      icon: "✅",
      tone: "primary"
    },
    {
      onClick: onLogout,
      label: "Log out",
      description: "End your session on this device and return to visitor mode.",
      icon: "🚪",
      tone: "secondary"
    }
  ];

  const cards = mode === "user" ? userCards : guestCards;

  return (
    <main>
      <section className="home-hero">
        <div className="home-header">
          <span className="eyebrow">{mode === "user" ? "Logged in" : "Site visitor"}</span>
          <h1>{mode === "user" ? "Pick your next action" : "Start here"}</h1>
          <p className="hero-copy">
            {mode === "user"
              ? "The most useful actions are right here, grouped into big cards for quick access."
              : "Use the cards below to get into the app, explore the docs, or create an account."}
          </p>
        </div>

        <section className="home-cards" aria-label="Primary actions">
          {cards.map((card) => {
            const content = (
              <>
                <span className="action-icon" aria-hidden="true">
                  {card.icon}
                </span>
                <div className="action-copy">
                  <h2>{card.label}</h2>
                  <p>{card.description}</p>
                </div>
              </>
            );

            return card.href ? (
              <Link className={`action-card ${card.tone}`} href={card.href} key={card.label}>
                {content}
              </Link>
            ) : (
              <button
                className={`action-card ${card.tone}`}
                key={card.label}
                onClick={card.onClick}
                type="button"
              >
                {content}
              </button>
            );
          })}
        </section>
      </section>
    </main>
  );
}