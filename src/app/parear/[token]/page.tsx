"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { Mascots } from "@/components/Mascots";

export default function PairOrganizerPage() {
  const params = useParams<{ token: string }>();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    organizerName: "",
    eventName: "",
    queueMode: "ROUND_ROBIN",
    votingMode: "SCORE",
    termsAccepted: false,
  });

  useEffect(() => {
    async function claim() {
      const response = await fetch(`/api/pairings/${params.token}/claim`, { method: "POST" });
      const body = await response.json();
      if (!response.ok) {
        setError(body.error?.message ?? "Não foi possível assumir este evento.");
        setLoading(false);
        return;
      }
      setReady(true);
      setLoading(false);
    }
    void claim();
  }, [params.token]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const response = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const body = await response.json();
    if (!response.ok) {
      setError(body.error?.message ?? "Não foi possível abrir o evento.");
      setSubmitting(false);
      return;
    }
    router.replace(`/organizador/${body.id}`);
  }

  return (
    <main className="mobile-page">
      <BrandMark compact />
      <section className="form-card">
        <Mascots small />
        <p className="eyebrow">Celular do organizador</p>
        <h1>Configure o evento</h1>
        {loading && <p className="status-line">Validando seu QR de uso único...</p>}
        {!loading && ready && (
          <form className="stack-form" onSubmit={submit}>
            <label>
              Seu nome ou apelido
              <input
                required
                minLength={2}
                maxLength={40}
                value={form.organizerName}
                onChange={(event) => setForm({ ...form, organizerName: event.target.value })}
                autoComplete="nickname"
              />
            </label>
            <label>
              Nome do evento
              <input
                required
                minLength={2}
                maxLength={80}
                value={form.eventName}
                onChange={(event) => setForm({ ...form, eventName: event.target.value })}
              />
            </label>
            <fieldset>
              <legend>Avaliação do público</legend>
              <label className="radio-card">
                <input
                  type="radio"
                  name="votingMode"
                  checked={form.votingMode === "SCORE"}
                  onChange={() => setForm({ ...form, votingMode: "SCORE" })}
                />
                <span><strong>Notas e ranking</strong><small>Votação de 0 a 10 após a música.</small></span>
              </label>
              <label className="radio-card">
                <input
                  type="radio"
                  name="votingMode"
                  checked={form.votingMode === "REACTIONS_ONLY"}
                  onChange={() => setForm({ ...form, votingMode: "REACTIONS_ONLY" })}
                />
                <span><strong>Apenas reações</strong><small>Sem votação formal.</small></span>
              </label>
            </fieldset>
            <fieldset>
              <legend>Fila de músicas</legend>
              <select
                value={form.queueMode}
                onChange={(event) => setForm({ ...form, queueMode: event.target.value })}
              >
                <option value="ROUND_ROBIN">Rodízio de cantores (padrão)</option>
                <option value="FIFO">Ordem de chegada</option>
              </select>
            </fieldset>
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={form.termsAccepted}
                onChange={(event) => setForm({ ...form, termsAccepted: event.target.checked })}
                required
              />
              <span>Li e aceito os textos provisórios de termos e privacidade do ambiente de demonstração.</span>
            </label>
            <button className="button button--primary button--large" disabled={submitting || !form.termsAccepted}>
              {submitting ? "Abrindo..." : "Abrir evento"}
            </button>
          </form>
        )}
        {error && <p className="error-message" role="alert">{error}</p>}
      </section>
    </main>
  );
}
