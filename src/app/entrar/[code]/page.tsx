"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { Mascots } from "@/components/Mascots";

export default function JoinEventPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function join(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    const response = await fetch(`/api/events/${params.code}/join`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nickname }),
    });
    const body = await response.json();
    if (!response.ok) {
      setError(body.error?.message ?? "Não foi possível entrar no evento.");
      setLoading(false);
      return;
    }
    sessionStorage.setItem(`karaka:${params.code}`, body.sessionToken);
    router.replace(`/participante/${params.code}/${body.eventId}`);
  }

  return (
    <main className="mobile-page">
      <BrandMark compact />
      <section className="form-card">
        <Mascots small />
        <p className="eyebrow">Convite para o evento</p>
        <h1>Entre no palco</h1>
        <p className="event-code-display">Código <strong>{params.code.toUpperCase()}</strong></p>
        <form className="stack-form" onSubmit={join}>
          <label>
            Seu nome ou apelido
            <input
              value={nickname}
              onChange={(event) => setNickname(event.target.value)}
              minLength={2}
              maxLength={40}
              autoComplete="nickname"
              autoFocus
              required
            />
          </label>
          <p className="muted">Não pedimos e-mail, telefone ou conta para participar.</p>
          <button className="button button--primary button--large" disabled={loading}>
            {loading ? "Entrando..." : "Entrar no evento"}
          </button>
        </form>
        {error && <p className="error-message" role="alert">{error}</p>}
      </section>
    </main>
  );
}
