"use client";

import { getTrackCover } from "@/data/playlist";
import AlbumArt from "./AlbumArt";
import ProgressBar from "./ProgressBar";
import PlayerControls from "./PlayerControls";

export default function MusicPlayer({
  currentTrack,
  isPlaying,
  currentTime,
  duration,
  volume,
  isMuted,
  shuffle,
  loopMode,
  error,
  onTogglePlay,
  onPrevious,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onToggleLoop,
}) {
  if (!currentTrack) {
    return (
      <section className="player-shell relative z-10 flex min-h-dvh flex-col items-center justify-center px-6 py-16 text-center">
        <p className="font-[family-name:var(--font-display)] text-2xl text-[var(--fg)]">
          Loading the vibe…
        </p>
        <p className="mt-3 max-w-sm text-sm text-[var(--muted)]">
          Trust the playlist.
        </p>
      </section>
    );
  }

  const cover = getTrackCover(currentTrack);

  return (
    <section
      className="player-shell relative z-10 mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center px-6 py-12 text-center sm:px-8"
      aria-label="Now playing"
    >
      <div className="player-content view-enter flex w-full flex-col items-center">
        <p className="eyebrow">Now playing</p>

        <div className="mt-6 w-full" key={currentTrack.id}>
          <AlbumArt
            src={cover}
            title={currentTrack.title}
            isPlaying={isPlaying}
          />
        </div>

        <div className="mt-8 w-full max-w-sm">
          <h1 className="font-[family-name:var(--font-display)] text-[clamp(1.6rem,5vw,2.35rem)] leading-tight tracking-tight text-[var(--fg)]">
            {currentTrack.title}
          </h1>
          <p className="mt-2 text-base text-[var(--muted)] sm:text-lg">
            {currentTrack.artist}
          </p>
        </div>

        {error && (
          <p role="status" className="mt-4 max-w-sm text-sm text-[var(--warn)]">
            {error}
          </p>
        )}

        <div className="mt-8 w-full max-w-sm">
          <ProgressBar
            currentTime={currentTime}
            duration={duration}
            onSeek={onSeek}
          />
        </div>

        <div className="mt-7 w-full max-w-sm">
          <PlayerControls
            isPlaying={isPlaying}
            shuffle={shuffle}
            loopMode={loopMode}
            volume={volume}
            isMuted={isMuted}
            onTogglePlay={onTogglePlay}
            onPrevious={onPrevious}
            onNext={onNext}
            onToggleShuffle={onToggleShuffle}
            onToggleLoop={onToggleLoop}
            onVolumeChange={onVolumeChange}
            onToggleMute={onToggleMute}
          />
        </div>

        <footer className="mt-12 flex flex-col items-center gap-2">
          <p className="brand-mark brand-mark--quiet">Baraat Loop</p>
          <p className="player-aside">Trust the playlist.</p>
        </footer>
      </div>
    </section>
  );
}
