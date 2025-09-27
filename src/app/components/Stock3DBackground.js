import Image from "next/image";

export default function Stock3DBackground() {
  return (
    <div className="fixed inset-0 w-full h-full z-0 pointer-events-none select-none overflow-hidden">
      {/* Vivid background image with less blur and more color vibrancy */}
      <div className="absolute inset-0 w-full h-full">
        <Image
          src="/mutual fund.jpg"
          alt="Mutual Fund Background"
          fill
          style={{ objectFit: "cover", opacity: 0.6, filter: "blur(1.5px) saturate(1.2) brightness(1.1)" }}
          priority
        />
        {/* Color overlay for vibrancy and blend effect */}
        <div className="absolute inset-0 w-full h-full" style={{
          background: "linear-gradient(120deg, rgba(236,72,153,0.35) 0%, rgba(168,85,247,0.35) 100%)",
          mixBlendMode: "color",
        }} />
        {/* Subtle dark overlay for contrast */}
        <div className="absolute inset-0 w-full h-full bg-black/20" />
      </div>
    </div>
  );
}
