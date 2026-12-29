import Image from "next/image";

export function Mascots({ small = false }: { small?: boolean }) {
  return (
    <div className={`mascots ${small ? "mascots--small" : ""}`} aria-hidden="true">
      <Image
        src="/brand/karakinha.png"
        alt=""
        width={small ? 150 : 280}
        height={small ? 185 : 350}
      />
      <Image
        src="/brand/diva-pop.png"
        alt=""
        width={small ? 150 : 280}
        height={small ? 185 : 350}
      />
    </div>
  );
}
