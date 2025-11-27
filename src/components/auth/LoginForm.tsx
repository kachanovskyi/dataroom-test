import React, { useState } from "react";
import type { FormEvent } from "react";
import { supabase } from "../../lib/supabaseClient";

export const LoginForm: React.FC = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="space-y-1">
        <label className="text-xs font-medium text-dr-muted">Email</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value.trim())}
          className="block w-full rounded-lg border border-dr-border bg-transparent px-3 py-2 text-sm text-dr-heading placeholder:text-dr-muted focus:outline-none focus:ring-2 focus:ring-black/80"
          placeholder="you@example.com"
          required
        />
      </div>

      <div className="space-y-1">
        <label className="text-xs font-medium text-dr-muted">Password</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="block w-full rounded-lg border border-dr-border bg-transparent px-3 py-2 text-sm text-dr-heading placeholder:text-dr-muted focus:outline-none focus:ring-2 focus:ring-black/80"
          placeholder="••••••••"
          required
        />
      </div>

      {error && <p className="text-xs text-red-500">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="inline-flex w-full items-center justify-center rounded-full bg-black px-3 py-2 text-sm font-medium text-white hover:bg-black/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/70 disabled:opacity-60"
      >
        {loading ? "Logging in…" : "Log in"}
      </button>
    </form>
  );
};
