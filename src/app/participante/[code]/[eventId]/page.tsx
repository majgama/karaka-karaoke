"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { useEventSnapshot } from "@/hooks/use-event-snapshot";

export default function ParticipantPage() {
  const params = useParams<{ code: string; eventId: string }>();
  const [sessionToken] = useState<string | undefined>(() =>
    typeof window === "undefined"
      ? undefined
      : sessionStorage.getItem(`karaka:${params.code}`) ?? undefined,
  );

  const { snapshot, status, error } = useEventSnapshot(params.eventId, sessionToken);

  if (!snapshot) {
    return <main className="mobile-page"><p className="status-line">{error ?? "Conectando..."}</p></main>;
  }

  return (
    <main className="mobile-page participant-page">
      <header className="mobile-header">
        <BrandMark compact />
        <span className={`connection-pill connection-pill--${status}`}>{status === "online" ? "No evento" : "Reconectando"}</span>
      </header>
      <section className="participant-hero">
        <p className="eyebrow">Você entrou no evento</p>
        <h1>{snapshot.name}</h1>
        <p>Estado do palco: {snapshot.state === "LOBBY" ? "Recepção aberta" : snapshot.state}</p>
      </section>
      <section className="card">
        <h2>Agora no palco</h2>
        <div className="empty-state">
          <strong>A fila ainda está vazia</strong>
          <p>O catálogo e os pedidos musicais chegam na Etapa 2.</p>
        </div>
        <button className="button button--primary button--large" disabled>Escolher música</button>
      </section>
      <section className="card">
        <h2>Participantes</h2>
        <p>{snapshot.participants.length} conectados neste evento.</p>
      </section>
      <nav className="bottom-nav" aria-label="Navegação do participante">
        <span className="is-active">Início</span><span>Fila</span><span>Ranking</span><span>Perfil</span>
      </nav>
    </main>
  );
}
