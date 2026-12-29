"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { useEventSnapshot } from "@/hooks/use-event-snapshot";

export default function OrganizerPage() {
  const params = useParams<{ eventId: string }>();
  const { snapshot, status, error } = useEventSnapshot(params.eventId);

  if (!snapshot) {
    return <main className="mobile-page"><p className="status-line">{error ?? "Conectando..."}</p></main>;
  }

  return (
    <main className="mobile-page organizer-page">
      <header className="mobile-header">
        <BrandMark compact />
        <span className={`connection-pill connection-pill--${status}`}>{status === "online" ? "Ao vivo" : "Reconectando"}</span>
      </header>
      <section className="organizer-hero">
        <p className="eyebrow">Painel do organizador</p>
        <h1>{snapshot.name}</h1>
        <p>{snapshot.participants.length} participantes conectados</p>
      </section>
      <section className="card">
        <h2>Convide a galera</h2>
        <div className="invite-row">
          {snapshot.publicQrDataUrl && (
            <Image src={snapshot.publicQrDataUrl} alt="QR público dos convidados" width={150} height={150} unoptimized />
          )}
          <div>
            <span>Código do evento</span>
            <strong className="public-code public-code--small">{snapshot.code}</strong>
          </div>
        </div>
      </section>
      <section className="card">
        <h2>Participantes</h2>
        <ul className="participant-list">
          {snapshot.participants.map((participant) => (
            <li key={participant.id}>
              <span className="avatar">{participant.nickname.slice(0, 1).toUpperCase()}</span>
              <span>{participant.nickname}</span>
              {participant.role === "ORGANIZER" && <small>Organizador</small>}
            </li>
          ))}
        </ul>
      </section>
      <section className="card card--muted">
        <h2>Palco pronto</h2>
        <p>A fila e o player demonstrativo serão implementados na Etapa 2.</p>
      </section>
    </main>
  );
}
