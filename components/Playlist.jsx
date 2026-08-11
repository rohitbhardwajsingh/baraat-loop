"use client";

import { useCoverSource } from "@/hooks/useCoverSource";

/**
 * Minimal upcoming-track strip.
 * Kept separate so the player shell stays readable.
 */
export default function Playlist({ track }) {
  const coverSrc = useCoverSource(track?.cover);

  if (!track) return null;

  return (
    <aside className="w-full max-w-md" aria-label="Up next">
      <p className="eyebrow">Up next</p>
      <div className="mt-3 flex items-center gap-4">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md bg-[var(--bg-elevated)] bg-cover bg-center text-xl"
          style={
            coverSrc ? { backgroundImage: `url(${coverSrc})` } : undefined
          }
          aria-hidden="true"
        >
          {!coverSrc && <span>💍</span>}
        </div>
        <div className="min-w-0 text-left">
          <p className="truncate font-[family-name:var(--font-display)] text-lg text-[var(--fg)]">
            {track.title}
          </p>
          <p className="truncate text-sm text-[var(--muted)]">{track.artist}</p>
        </div>
      </div>
    </aside>
  );
}
