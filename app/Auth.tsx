"use client";
import { useState } from "react";
import { signIn, signOut } from "next-auth/react";

type Mode = "login" | "register" | "forgot" | "reset" | "change";
const TITLE: Record<Mode, string> = {
  login: "Welcome back", register: "Join the grid", forgot: "Lost your key?",
  reset: "Set a new password", change: "Change password",
};
const CTA: Record<Mode, string> = {
  login: "Log in", register: "Create account", forgot: "Send reset link",
  reset: "Save password", change: "Save password",
};

export default function Auth({ user, token }: { user?: string | null; token?: string }) {
  const [mode, setMode] = useState<Mode>(user ? "change" : token ? "reset" : "login");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const go = (m: Mode) => { setMode(m); setMsg(null); };

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setBusy(true); setMsg(null);
    try {
      if (mode === "login") {
        const r = await signIn("credentials", { email: f.email, password: f.password, redirect: false });
        if (r?.error) setMsg({ ok: false, text: "Wrong email or password." });
        else location.href = "/";
      } else {
        const r = await fetch("/api/account", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: mode, token, ...f }),
        });
        const j = await r.json();
        setMsg({ ok: r.ok, text: j.message ?? j.error });
        if (r.ok) {
          form.reset();
          if (mode === "register") setMode("login");
          if (mode === "reset") { history.replaceState(null, "", "/"); setMode("login"); }
        }
      }
    } catch { setMsg({ ok: false, text: "Network error. Try again." }); }
    setBusy(false);
  }

  return (
    <main className="card">
      <h1>{TITLE[mode]}</h1>
      {user && <p className="sub">{user}</p>}
      <form onSubmit={submit}>
        {mode === "register" && <input name="name" placeholder="Name" required minLength={2} autoComplete="name" />}
        {(mode === "login" || mode === "register" || mode === "forgot") &&
          <input name="email" type="email" placeholder="Email" required autoComplete="email" />}
        {mode === "change" && <input name="current" type="password" placeholder="Current password" required autoComplete="current-password" />}
        {mode !== "forgot" &&
          <input name="password" type="password" required
            placeholder={mode === "login" ? "Password" : "New password, 10+ characters"}
            minLength={mode === "login" ? 1 : 10}
            autoComplete={mode === "login" ? "current-password" : "new-password"} />}
        <button className="main" disabled={busy}>{busy ? "Working…" : CTA[mode]}</button>
      </form>
      {msg && <p role="status" className={msg.ok ? "msg ok" : "msg err"}>{msg.text}</p>}
      {(mode === "login" || mode === "register") && (<>
        <div className="or">or</div>
        <button className="ghost" onClick={() => signIn("google", { callbackUrl: "/" })}>Continue with Google</button>
      </>)}
      <div className="links">
        {mode === "login" && <>
          <button className="link" onClick={() => go("register")}>Create account</button>
          <button className="link" onClick={() => go("forgot")}>Forgot password?</button></>}
        {mode === "register" && <button className="link" onClick={() => go("login")}>Have an account? Log in</button>}
        {(mode === "forgot" || mode === "reset") && <button className="link" onClick={() => go("login")}>Back to login</button>}
        {mode === "change" && <button className="link" onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button>}
      </div>
    </main>
  );
}
