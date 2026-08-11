"use client";

import { Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { getTrackCover } from "@/data/playlist";
import { useCoverSource } from "@/hooks/useCoverSource";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function DockPlayer({
  track,
  isPlaying,
  currentTime,
  duration,
  error,
  onTogglePlay,
  onPrevious,
  onNext,
  onSeek,
}) {
  const coverSrc = useCoverSource(getTrackCover(track));
  const progress =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  if (!track) return null;

  return (
    <div className="dock" role="region" aria-label="Now playing">
      <div className="dock__art-wrap" aria-hidden="true">
        <div
          className="dock__art"
          style={
            coverSrc ? { backgroundImage: `url(${coverSrc})` } : undefined
          }
        >
          {!coverSrc && <span>💍</span>}
        </div>
      </div>

      <div className="dock__body">
        <div className="dock__meta">
          <p className="dock__title">{track.title}</p>
          <p className="dock__artist">{track.artist}</p>
        </div>

        <div className="dock__progress">
          <label className="sr-only" htmlFor="shaadi-dock-progress">
            Seek
          </label>
          <input
            id="shaadi-dock-progress"
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={currentTime || 0}
            disabled={duration <= 0}
            onChange={(event) => onSeek(Number(event.target.value))}
            className="dock__range"
            style={{ "--progress": `${progress}%` }}
            aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
          />
          <p className="dock__time">
            {formatTime(currentTime)} / {formatTime(duration)}
          </p>
        </div>

        {error && (
          <p role="status" className="dock__error">
            {error}
          </p>
        )}
      </div>

      <div className="dock__controls">
        <button
          type="button"
          onClick={onPrevious}
          aria-label="Previous track"
          className="dock__btn"
        >
          <SkipBack size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="dock__btn dock__btn--play"
        >
          {isPlaying ? (
            <Pause size={20} strokeWidth={1.75} aria-hidden="true" />
          ) : (
            <Play
              size={20}
              strokeWidth={1.75}
              className="ml-0.5"
              aria-hidden="true"
            />
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Next track"
          className="dock__btn"
        >
          <SkipForward size={18} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
