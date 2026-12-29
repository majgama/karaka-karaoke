import Image from "next/image";

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand-mark ${compact ? "brand-mark--compact" : ""}`}>
      <Image
        src="/brand/logo-karaka-transparente.png"
        alt="KARAKA KARAOKÊ"
        width={compact ? 180 : 320}
        height={compact ? 100 : 180}
        priority
      />
      {!compact && <p className="brand-tagline">Arena do Gogó</p>}
    </div>
  );
}
