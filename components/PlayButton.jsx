"use client";

export default function PlayButton({ onClick, disabled = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Play Baraat"
      className="play-shaadi group relative inline-flex min-h-[4rem] min-w-[17rem] items-center justify-center gap-3 overflow-hidden rounded-full px-11 py-4 text-base font-semibold tracking-[0.16em] text-[#1a1208] transition-transform duration-300 ease-out hover:scale-[1.03] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)] sm:min-h-[4.5rem] sm:min-w-[19rem] sm:text-lg"
    >
      <span className="play-shaadi__glow" aria-hidden="true" />
      <span className="relative z-10 flex items-center gap-3">
        <span aria-hidden="true" className="text-xl leading-none sm:text-2xl">
          ▶
        </span>
        <span>PLAY BARAAT</span>
      </span>
    </button>
  );
}
