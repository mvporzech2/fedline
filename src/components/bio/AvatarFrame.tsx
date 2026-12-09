import type { AvatarFrame as Frame, AvatarShape } from "@/lib/settings";

/** Avatar with optional animated frame (Premium). */
export default function AvatarFrame({ src, frame, shape, children }: { src: string; frame: Frame; shape: AvatarShape; children?: React.ReactNode }) {
  return (
    <div className={`bio-avatar shape-${shape} frame-${frame}`}>
      {frame === "pulse" && (
        <>
          <i className="fr-wave" aria-hidden />
          <i className="fr-wave d2" aria-hidden />
        </>
      )}
      {frame === "spin" && <i className="fr-spin" aria-hidden />}
      {frame === "orbit" && (
        <i className="fr-orbit" aria-hidden>
          <b />
        </i>
      )}
      {frame === "sparks" && (
        <i className="fr-sparks" aria-hidden>
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <svg key={k} viewBox="0 0 24 24" style={{ transform: `rotate(${k * 60}deg) translateY(calc(var(--av-size, 104px) * -0.62))`, animationDelay: `${k * 0.25}s` }}>
              <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" />
            </svg>
          ))}
        </i>
      )}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" draggable={false} />
      {children}
    </div>
  );
}
