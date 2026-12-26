// 站点的字标和圆环标记：页面用 Wordmark 画站名（size 是高度，单位像素），RingMark 是小标记，转起来就是加载动画。
// 这里用站名排字；有自己的 Logo 时，把 Wordmark 换成你的 SVG（保持同样的参数）。
import { SITE } from "../site.ts";

function PulseShield({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path d="M24 3 41 9v13c0 11-6.7 19.6-17 23C13.7 41.6 7 33 7 22V9l17-6Z" fill="currentColor" opacity=".16" />
      <path d="M24 4.5 39.5 10v12c0 10-5.9 17.7-15.5 21-9.6-3.3-15.5-11-15.5-21V10L24 4.5Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
      <path d="M12.5 24h7l3-7 4.5 14 3.5-7h5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Wordmark({ size = 24, className = "", title = SITE.name }: { size?: number; className?: string; title?: string }) {
  return (
    <span className={`inline-flex items-center font-black leading-none tracking-[-0.03em] ${className}`} style={{ fontSize: Math.round(size * 0.92) }} aria-label={title} role="img">
      <PulseShield className="mr-[0.32em] size-[1.15em] text-accent" />
      <span aria-hidden="true">{SITE.name}</span>
    </span>
  );
}

/** The shield mark; spinning, it is the loader. */
export function RingMark({ className = "", spinning = false }: { className?: string; spinning?: boolean }) {
  return (
    <span className={className} style={spinning ? { transformOrigin: "center", animation: "spin-slow 1.1s linear infinite" } : undefined}>
      <PulseShield className="size-full" />
    </span>
  );
}
