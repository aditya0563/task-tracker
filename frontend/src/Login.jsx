import { useState } from "react";

const API = import.meta.env.VITE_API_URL;

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const res = await fetch(`${API}/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Kuch galat ho gaya");
        return;
      }
      onLogin(data.token);
    } catch {
      setError("Server se connect nahi ho paaya");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto mt-6 max-w-md rounded-xl bg-white p-6 text-slate-800 shadow-lg">
      <h1 className="mb-4 text-3xl font-bold">
        {mode === "login" ? "Login" : "Naya account"}
      </h1>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <input
          type="email"
          required
          className="rounded-lg border border-slate-300 p-2"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          required
          minLength={6}
          className="rounded-lg border border-slate-300 p-2"
          placeholder="Password (kam se kam 6 akshar)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="submit"
          disabled={busy}
          className="rounded-lg bg-blue-600 p-2 text-white disabled:opacity-50"
        >
          {busy ? "Ruko..." : mode === "login" ? "Login" : "Register"}
        </button>
      </form>

      {error && <p className="mt-3 text-red-600">{error}</p>}

      <button
        type="button"
        className="mt-4 text-sm text-blue-600 underline"
        onClick={() => {
          setMode(mode === "login" ? "register" : "login");
          setError("");
        }}
      >
        {mode === "login"
          ? "Account nahi hai? Register karo"
          : "Account hai? Login karo"}
      </button>
    </main>
  );
}
