export default function AiAvatar({ size = "sm", busy = false }: { size?: "sm" | "hero"; busy?: boolean }) {
  return <div aria-hidden className={`orb ${size === "hero" ? "orb-hero" : "orb-sm"} ${busy ? "animate-pulse" : ""}`} />;
}
