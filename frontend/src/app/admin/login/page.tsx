"use client";

import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { getAdminSessionStatus, loginAdmin } from "@/lib/admin-api";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const status = await getAdminSessionStatus();
        if (status.authenticated) {
          router.replace("/admin");
          return;
        }
      } catch {
        // allow user to sign in manually
      } finally {
        setIsChecking(false);
      }
    };

    void checkSession();
  }, [router]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!username.trim() || !password.trim()) {
      setError("Enter your admin username and password.");
      return;
    }

    try {
      const status = await loginAdmin(username, password);
      if (!status.authenticated) {
        setError("Your account is not authorized for admin access.");
        return;
      }

      router.replace("/admin");
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Unable to sign in.");
    }
  };

  return (
    <main className="admin-login-shell">
      <div className="admin-login-card">
        <p className="eyebrow">Access terminal</p>
        <h1>Portfolio admin</h1>
        <p className="lead">Sign in to manage your portfolio content.</p>

        <form className="admin-form" style={{ padding: 0, border: 0, background: "transparent" }} onSubmit={handleSubmit}>
          <label className="admin-field">
            <span>Username</span>
            <input
              type="text"
              className="admin-input"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
            />
          </label>

          <label className="admin-field">
            <span>Password</span>
            <input
              type="password"
              className="admin-input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {error ? (
            <p className="error-message" role="alert">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            className="admin-button-primary"
            disabled={isChecking}
            style={{ cursor: isChecking ? "wait" : "pointer" }}
          >
            {isChecking ? "Checking session..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}