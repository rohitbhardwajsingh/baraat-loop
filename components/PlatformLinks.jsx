"use client";

export default function PlatformLinks({ spotifyUrl, youtubeMusicUrl }) {
  if (!spotifyUrl && !youtubeMusicUrl) return null;

  return (
    <nav className="platform-links" aria-label="Open playlist elsewhere">
      {spotifyUrl && (
        <a
          href={spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="platform-link"
        >
          <span aria-hidden="true">♪</span>
          Spotify
          <span aria-hidden="true" className="platform-link__arrow">
            ↗
          </span>
        </a>
      )}
      {youtubeMusicUrl && (
        <a
          href={youtubeMusicUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="platform-link"
        >
          <span aria-hidden="true">▶</span>
          YT Music
          <span aria-hidden="true" className="platform-link__arrow">
            ↗
          </span>
        </a>
      )}
    </nav>
  );
}
