"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BrandMark } from "@/components/BrandMark";
import { Mascots } from "@/components/Mascots";

type Pairing = {
  pairingToken: string;
  pairingUrl: string;
  qrDataUrl: string;
  expiresAt: string;
};

export default function HomePage() {
  const router = useRouter();
  const [pairing, setPairing] = useState<Pairing | null>(null);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createEvent() {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch("/api/pairings", { method: "POST" });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error?.message ?? "Não foi possível iniciar.");
      setPairing(body);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Não foi possível iniciar.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!pairing) return;
    const poll = window.setInterval(async () => {
      const response = await fetch(`/api/pairings/${pairing.pairingToken}/display`, {
        cache: "no-store",
      });
      if (!response.ok) return;
      const body = await response.json();
      if (body.eventId) router.replace(`/telao/${body.eventId}`);
    }, 1500);
    return () => window.clearInterval(poll);
  }, [pairing, router]);

  if (pairing) {
    return (
      <main className="screen screen--center stage-background">
        <BrandMark compact />
        <section className="hero-grid">
          <div>
            <p className="eyebrow">Pareamento exclusivo</p>
            <h1>Assuma o comando!</h1>
            <p className="lead">
              Escaneie pelo celular. O QR vale uma única vez e expira para proteger seu evento.
            </p>
            <p className="status-line"><span className="status-dot" /> Aguardando conexão do organizador</p>
            <button className="button button--ghost" onClick={createEvent}>Gerar outro QR</button>
          </div>
          <div className="qr-card">
            <Image src={pairing.qrDataUrl} alt="QR de pareamento do organizador" width={340} height={340} unoptimized />
            <small>Expira às {new Date(pairing.expiresAt).toLocaleTimeString("pt-BR")}</small>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="screen screen--center stage-background">
      <section className="landing-grid">
        <div className="landing-copy">
          <BrandMark />
          <p className="eyebrow">Karaokê colaborativo em tempo real</p>
          <h1>O palco é seu!</h1>
          <p className="lead">Crie um evento gratuito, convide pelo QR e coloque a galera pra cantar.</p>
          <div className="button-stack">
            <button className="button button--primary button--large" onClick={createEvent} disabled={loading}>
              {loading ? "Preparando..." : "Criar evento"}
            </button>
            <form
              className="code-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (code.trim()) router.push(`/entrar/${code.trim().toUpperCase()}`);
              }}
            >
              <label htmlFor="event-code">Entrar com código</label>
              <div className="inline-form">
                <input
                  id="event-code"
                  value={code}
                  onChange={(event) => setCode(event.target.value.toUpperCase())}
                  placeholder="ABC234"
                  maxLength={6}
                  autoComplete="off"
                />
                <button className="button button--secondary" type="submit">Entrar</button>
              </div>
            </form>
          </div>
          {error && <p className="error-message" role="alert">{error}</p>}
          <p className="muted">Sem login, sem cartão e sem cobrança para o fluxo gratuito.</p>
        </div>
        <Mascots />
      </section>
    </main>
  );
}
