"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

export function LoginForm() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  async function signIn(formData: FormData) {
    setError("");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
    if (!url || !publishableKey) { setError("Supabase is not configured. Add the project URL and publishable key to .env.local."); return; }
    setBusy(true);
    const supabase = createBrowserClient(url, publishableKey);
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: String(formData.get("email") ?? "").trim(),
      password: String(formData.get("password") ?? ""),
    });
    if (authError) { setError("Sign in failed. Check your credentials and try again."); setBusy(false); return; }
    router.push("/admin");
  }

  return <section className="admin-login-card"><Link href="/" className="admin-back">← MS SPORTS AKOLA</Link><div className="eyebrow"><span className="red-dot" /> STORE ADMINISTRATION</div><h1>Sign in to<br /><em>your store.</em></h1><p>Use an authorised Supabase account to manage the catalog.</p><form action={signIn}><label>Email address<input type="email" name="email" autoComplete="username" required /></label><label>Password<input type="password" name="password" autoComplete="current-password" required /></label>{error && <div className="admin-alert" role="alert">{error}</div>}<button className="button button-red" disabled={busy}>{busy ? "Signing in…" : "Sign in"} <span className="arrow">→</span></button></form></section>;
}
