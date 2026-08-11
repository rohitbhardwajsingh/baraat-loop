"use client";

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export default function ProgressBar({
  currentTime,
  duration,
  onSeek,
  disabled = false,
}) {
  const progress =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div className="w-full">
      <label className="sr-only" htmlFor="shaadi-progress">
        Seek
      </label>
      <input
        id="shaadi-progress"
        type="range"
        min={0}
        max={duration || 0}
        step={0.1}
        value={currentTime || 0}
        disabled={disabled || duration <= 0}
        onChange={(event) => onSeek(Number(event.target.value))}
        aria-valuemin={0}
        aria-valuemax={duration || 0}
        aria-valuenow={currentTime || 0}
        aria-valuetext={`${formatTime(currentTime)} of ${formatTime(duration)}`}
        className="progress-range w-full"
        style={{ "--progress": `${progress}%` }}
      />
      <div className="mt-2.5 flex justify-between text-[0.7rem] tracking-wide text-[var(--muted-2)]">
        <span>{formatTime(currentTime)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
