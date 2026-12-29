"use client";

import Image from "next/image";
import { useParams } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { Mascots } from "@/components/Mascots";
import { useEventSnapshot } from "@/hooks/use-event-snapshot";

export default function DisplayPage() {
  const params = useParams<{ eventId: string }>();
  const { snapshot, status, error } = useEventSnapshot(params.eventId);

  if (!snapshot) {
    return (
      <main className="screen screen--center">
        <BrandMark compact />
        <p className="status-line">{error ?? "Conectando ao evento..."}</p>
      </main>
    );
  }

  return (
    <main className="screen stage-background display-lobby">
      <header className="display-header">
        <BrandMark compact />
        <span className={`connection-pill connection-pill--${status}`}>
          {status === "online" ? "Conectado" : "Reconectando"}
        </span>
      </header>
      <section className="display-content">
        <div className="display-main">
          <p className="eyebrow">Boas-vindas ao palco</p>
          <h1>{snapshot.name}</h1>
          <p className="lead">A galera está chegando. Já pode escolher sua música no celular!</p>
          <Mascots />
          <div className="participant-counter">
            <strong>{snapshot.participants.length}</strong>
            <span>{snapshot.participants.length === 1 ? "participante conectado" : "participantes conectados"}</span>
          </div>
          <ul className="participant-strip" aria-label="Participantes conectados">
            {snapshot.participants.map((participant) => (
              <li key={participant.id}>
                <span className="avatar">{participant.nickname.slice(0, 1).toUpperCase()}</span>
                <span>{participant.nickname}</span>
              </li>
            ))}
          </ul>
        </div>
        <aside className="public-qr-panel">
          <h2>Entre pelo celular</h2>
          {snapshot.publicQrDataUrl && (
            <Image src={snapshot.publicQrDataUrl} alt="QR público para convidados" width={260} height={260} unoptimized />
          )}
          <p>ou informe o código</p>
          <strong className="public-code">{snapshot.code}</strong>
          <small>Este QR público não concede controle ao organizador.</small>
        </aside>
      </section>
    </main>
  );
}
