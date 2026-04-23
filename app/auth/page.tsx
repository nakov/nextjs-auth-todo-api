"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearStoredToken, getStoredToken, setStoredToken } from "@/lib/client-auth";

type AuthMode = "login" | "register";

type MeResponse = {
  user: {
    username: string;
  };
};

type AuthResponse = {
  token: string;
  user: {
    username: string;
  };
};

export default function AuthPage() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) {
      return;
    }

    void loadCurrentUser(token);
  }, []);

  async function loadCurrentUser(token: string) {
    const response = await fetch("/api/auth/me", {
      headers: {
        Authorization: `Bearer ${token}`
      }
    });

    if (!response.ok) {
      clearStoredToken();
      setCurrentUser(null);
      return;
    }

    const payload = (await response.json()) as MeResponse;
    setCurrentUser(payload.user.username);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setStatusMessage("");

    try {
      const response = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
      });

      const payload = (await response.json()) as Partial<AuthResponse> & { error?: string };
      if (!response.ok || !payload.token || !payload.user) {
        throw new Error(payload.error ?? "Authentication failed");
      }

      setStoredToken(payload.token);
      setCurrentUser(payload.user.username);
      setStatusMessage(`Signed in as ${payload.user.username}`);
      setPassword("");
      router.push("/todos");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Authentication failed";
      setStatusMessage(message);
    } finally {
      setIsLoading(false);
    }
  }

  function onLogout() {
    clearStoredToken();
    setCurrentUser(null);
    setStatusMessage("Logged out");
  }

  return (
    <main>
      <section className="hero hero-single auth-layout">
        <aside className="card auth-card">
          <div className="auth-mode-row" role="tablist" aria-label="Auth mode">
            <button
              className={`tab-button ${mode === "login" ? "active" : ""}`}
              onClick={() => setMode("login")}
              type="button"
            >
              Login
            </button>
            <button
              className={`tab-button ${mode === "register" ? "active" : ""}`}
              onClick={() => setMode("register")}
              type="button"
            >
              Register
            </button>
          </div>

          {currentUser ? (
            <div className="auth-state">
              <p>
                Signed in as <strong>{currentUser}</strong>
              </p>
              <div className="inline-actions">
                <button className="secondary-button" onClick={onLogout} type="button">
                  Logout
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="stack-form">
              <label>
                Username
                <input
                  autoComplete="username"
                  className="text-input"
                  onChange={(event) => setUsername(event.target.value)}
                  required
                  value={username}
                />
              </label>

              <label>
                Password
                <input
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className="text-input"
                  minLength={6}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  type="password"
                  value={password}
                />
              </label>

              <button className="primary-button" disabled={isLoading} type="submit">
                {isLoading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
              </button>
            </form>
          )}

          {statusMessage ? <p className="status-line">{statusMessage}</p> : null}
        </aside>
      </section>
    </main>
  );
}
