"use client";

import { useCoverSource } from "@/hooks/useCoverSource";

export default function AlbumArt({ src, title, isPlaying }) {
  const coverSrc = useCoverSource(src);

  return (
    <div className="album-art-frame mx-auto">
      <div
        className={`album-art art-enter ${isPlaying ? "is-playing" : ""}`}
        style={
          coverSrc ? { backgroundImage: `url(${coverSrc})` } : undefined
        }
        role="img"
        aria-label={title ? `Artwork for ${title}` : "Album artwork"}
      >
        {!coverSrc && (
          <span className="text-4xl" aria-hidden="true">
            💍
          </span>
        )}
      </div>
    </div>
  );
}
