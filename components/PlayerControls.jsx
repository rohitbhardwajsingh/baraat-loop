"use client";

import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Repeat1,
} from "lucide-react";

export default function PlayerControls({
  isPlaying,
  shuffle,
  loopMode,
  volume,
  isMuted,
  onTogglePlay,
  onPrevious,
  onNext,
  onToggleShuffle,
  onToggleLoop,
  onVolumeChange,
  onToggleMute,
}) {
  const LoopIcon = loopMode === "one" ? Repeat1 : Repeat;

  return (
    <div className="flex w-full flex-col items-center gap-5">
      <div className="flex items-center justify-center gap-4 sm:gap-6">
        <button
          type="button"
          onClick={onPrevious}
          aria-label="Previous track"
          className="control-btn"
        >
          <SkipBack size={24} strokeWidth={1.6} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="control-btn control-btn--primary"
        >
          {isPlaying ? (
            <Pause size={28} strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <Play
              size={28}
              strokeWidth={1.6}
              className="ml-0.5"
              aria-hidden="true"
            />
          )}
        </button>

        <button
          type="button"
          onClick={onNext}
          aria-label="Next track"
          className="control-btn"
        >
          <SkipForward size={24} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>

      <div className="secondary-controls flex w-full max-w-[14rem] items-center justify-center gap-1">
        <button
          type="button"
          onClick={onToggleShuffle}
          aria-label={shuffle ? "Disable shuffle" : "Enable shuffle"}
          aria-pressed={shuffle}
          className={`control-btn control-btn--ghost ${shuffle ? "is-active" : ""}`}
        >
          <Shuffle size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? "Unmute" : "Mute"}
          className="control-btn control-btn--ghost"
        >
          {isMuted || volume === 0 ? (
            <VolumeX size={15} strokeWidth={1.6} aria-hidden="true" />
          ) : (
            <Volume2 size={15} strokeWidth={1.6} aria-hidden="true" />
          )}
        </button>

        <label className="sr-only" htmlFor="shaadi-volume">
          Volume
        </label>
        <input
          id="shaadi-volume"
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={isMuted ? 0 : volume}
          onChange={(event) => onVolumeChange(Number(event.target.value))}
          className="volume-range volume-range--quiet flex-1"
          style={{ "--progress": `${(isMuted ? 0 : volume) * 100}%` }}
        />

        <button
          type="button"
          onClick={onToggleLoop}
          aria-label={
            loopMode === "one" ? "Loop one track" : "Loop playlist"
          }
          aria-pressed={loopMode === "one"}
          className={`control-btn control-btn--ghost ${loopMode === "one" ? "is-active" : ""}`}
        >
          <LoopIcon size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
