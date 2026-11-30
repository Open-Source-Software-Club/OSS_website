"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { createClient } from "@/utils/supabase/client";

type AuthMode = "login" | "register";

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);

    try {
      const supabase = createClient();
      if (mode === "register") {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (signUpError) throw signUpError;
        setError("Check your email to verify the account.");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
        if (signInError) throw signInError;
        router.push("/dashboard");
        router.refresh();
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Authentication failed.");
    } finally {
      setBusy(false);
    }
  }

  async function signInWithProvider(provider: "github" | "google") {
    setError("");
    setBusy(true);
    const supabase = createClient();
    const { error: oauthError } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (oauthError) setError(oauthError.message);
    setBusy(false);
  }

  return (
    <div className="mt-8">
      <form className="space-y-4" onSubmit={submit}>
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="email">Email</label>
          <input className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3" id="email" name="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
        </div>
        <div>
          <label className="mb-2 block text-sm font-medium" htmlFor="password">Password</label>
          <input className="h-11 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3" id="password" name="password" type="password" minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} required value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>
        {error && <p className="rounded-md border border-[var(--border)] px-3 py-2 text-sm text-[var(--muted)]" role="status">{error}</p>}
        <button className="h-11 w-full rounded-md bg-[var(--accent)] font-semibold text-white disabled:opacity-60" disabled={busy} type="submit">
          {busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"}
        </button>
      </form>

      <div className="my-5 grid grid-cols-2 gap-3">
        <button className="h-10 rounded-md border border-[var(--border)] text-sm font-semibold hover:bg-[var(--surface)]" disabled={busy} onClick={() => signInWithProvider("github")} type="button">GitHub</button>
        <button className="h-10 rounded-md border border-[var(--border)] text-sm font-semibold hover:bg-[var(--surface)]" disabled={busy} onClick={() => signInWithProvider("google")} type="button">Google</button>
      </div>

      <p className="text-center text-sm text-[var(--muted)]">
        {mode === "login" ? "New to the club?" : "Already have an account?"}{" "}
        <Link className="font-semibold text-[#56d364]" href={mode === "login" ? "/register" : "/login"}>
          {mode === "login" ? "Create an account" : "Sign in"}
        </Link>
      </p>
    </div>
  );
}
