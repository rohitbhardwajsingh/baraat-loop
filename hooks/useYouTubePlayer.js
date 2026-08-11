"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadYouTubeIframeAPI } from "@/lib/youtubeApi";

function shuffleIndices(length, currentIndex) {
  const indices = Array.from({ length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  if (currentIndex >= 0 && currentIndex < length) {
    const from = indices.indexOf(currentIndex);
    if (from > 0) {
      indices.splice(from, 1);
      indices.unshift(currentIndex);
    }
  }

  return indices;
}

const YT_PLAYING = 1;
const YT_PAUSED = 2;
const YT_ENDED = 0;
const YT_CUED = 5;

/**
 * Saloon-style player: custom UI controlling a hidden YouTube iframe.
 */
export function useYouTubePlayer(tracks) {
  const playerRef = useRef(null);
  const hostRef = useRef(null);
  const orderRef = useRef(tracks.map((_, i) => i));
  const indexRef = useRef(0);
  const loopModeRef = useRef("all");
  const tracksRef = useRef(tracks);
  const skipAttemptsRef = useRef(0);
  const skipTimerRef = useRef(null);
  const loadGenerationRef = useRef(0);
  const wantsPlayRef = useRef(false);
  const pendingStartRef = useRef(false);
  const handleTrackEndedRef = useRef(() => {});
  const skipToNextRef = useRef(() => {});
  const pollRef = useRef(null);

  const [order, setOrder] = useState(() => tracks.map((_, i) => i));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [loopMode, setLoopMode] = useState("all");
  const [error, setError] = useState(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [isApiReady, setIsApiReady] = useState(false);
  const [trackedTracks, setTrackedTracks] = useState(tracks);

  if (tracks !== trackedTracks) {
    setTrackedTracks(tracks);
    setOrder(tracks.map((_, i) => i));
    setCurrentIndex(0);
  }

  useEffect(() => {
    tracksRef.current = tracks;
  }, [tracks]);

  useEffect(() => {
    orderRef.current = order;
  }, [order]);

  useEffect(() => {
    indexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    loopModeRef.current = loopMode;
  }, [loopMode]);

  const clearSkipTimer = useCallback(() => {
    if (skipTimerRef.current != null) {
      window.clearTimeout(skipTimerRef.current);
      skipTimerRef.current = null;
    }
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current != null) {
      window.clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    pollRef.current = window.setInterval(() => {
      const player = playerRef.current;
      if (!player?.getCurrentTime) return;
      try {
        const time = player.getCurrentTime() || 0;
        const dur = player.getDuration?.() || 0;
        setCurrentTime(time);
        if (Number.isFinite(dur) && dur > 0) setDuration(dur);
      } catch {
        // Player may be mid-destroy.
      }
    }, 250);
  }, [stopPolling]);

  const currentTrack =
    order.length > 0 && tracks[order[currentIndex]]
      ? tracks[order[currentIndex]]
      : null;

  const loadTrack = useCallback(
    (orderIndex, { autoplay = false } = {}) => {
      const player = playerRef.current;
      const list = tracksRef.current;
      const playbackOrder = orderRef.current;

      clearSkipTimer();

      if (!player || list.length === 0 || playbackOrder.length === 0) {
        setError(list.length === 0 ? "Playlist is empty." : "Player not ready.");
        setIsPlaying(false);
        return;
      }

      const safeIndex =
        ((orderIndex % playbackOrder.length) + playbackOrder.length) %
        playbackOrder.length;
      const track = list[playbackOrder[safeIndex]];

      loadGenerationRef.current += 1;
      const generation = loadGenerationRef.current;

      indexRef.current = safeIndex;
      setCurrentIndex(safeIndex);
      setCurrentTime(0);
      setDuration(0);
      setError(null);
      wantsPlayRef.current = autoplay;

      if (!track?.youtubeId) {
        setError("Track is missing a YouTube video id.");
        setIsPlaying(false);
        return;
      }

      try {
        if (autoplay) {
          player.loadVideoById({
            videoId: track.youtubeId,
            startSeconds: 0,
          });
        } else {
          player.cueVideoById({
            videoId: track.youtubeId,
            startSeconds: 0,
          });
          setIsPlaying(false);
        }
      } catch {
        if (generation !== loadGenerationRef.current) return;
        setError("Couldn't load this track. Skipping…");
        setIsPlaying(false);
      }
    },
    [clearSkipTimer],
  );

  const handleTrackEnded = useCallback(() => {
    const playbackOrder = orderRef.current;
    if (playbackOrder.length === 0) return;

    if (loopModeRef.current === "one") {
      loadTrack(indexRef.current, { autoplay: true });
      return;
    }

    const nextIndex = (indexRef.current + 1) % playbackOrder.length;
    loadTrack(nextIndex, { autoplay: true });
  }, [loadTrack]);

  const skipToNext = useCallback(
    ({ autoplay = true } = {}) => {
      const playbackOrder = orderRef.current;
      if (playbackOrder.length === 0) return;
      const nextIndex = (indexRef.current + 1) % playbackOrder.length;
      setHasStarted(true);
      loadTrack(nextIndex, { autoplay });
    },
    [loadTrack],
  );

  const playPrevious = useCallback(
    ({ autoplay = false } = {}) => {
      const player = playerRef.current;
      const playbackOrder = orderRef.current;
      if (playbackOrder.length === 0) return;

      let time = 0;
      try {
        time = player?.getCurrentTime?.() || 0;
      } catch {
        time = 0;
      }

      if (hasStarted && time > 3) {
        try {
          player.seekTo(0, true);
          setCurrentTime(0);
        } catch {
          // ignore
        }
        return;
      }

      const prevIndex =
        (indexRef.current - 1 + playbackOrder.length) % playbackOrder.length;
      setHasStarted(true);
      loadTrack(prevIndex, { autoplay });
    },
    [hasStarted, loadTrack],
  );

  useEffect(() => {
    handleTrackEndedRef.current = handleTrackEnded;
    skipToNextRef.current = skipToNext;
  });

  // Create hidden YouTube player once.
  useEffect(() => {
    let cancelled = false;
    const host = document.createElement("div");
    host.id = "shaadi-yt-host";
    host.setAttribute("aria-hidden", "true");
    Object.assign(host.style, {
      position: "fixed",
      width: "1px",
      height: "1px",
      opacity: "0",
      pointerEvents: "none",
      overflow: "hidden",
      left: "0",
      bottom: "0",
      zIndex: "-1",
    });
    document.body.appendChild(host);
    hostRef.current = host;

    const mountId = "shaadi-yt-player";
    const mount = document.createElement("div");
    mount.id = mountId;
    host.appendChild(mount);

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled) return;

        playerRef.current = new YT.Player(mountId, {
          width: 320,
          height: 180,
          playerVars: {
            controls: 0,
            disablekb: 1,
            fs: 0,
            modestbranding: 1,
            rel: 0,
            playsinline: 1,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              try {
                event.target.setVolume(Math.round(volume * 100));
              } catch {
                // ignore
              }
              setIsApiReady(true);
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const state = event.data;

              if (state === YT_PLAYING) {
                setIsPlaying(true);
                setError(null);
                skipAttemptsRef.current = 0;
                startPolling();
                try {
                  const dur = event.target.getDuration?.() || 0;
                  if (Number.isFinite(dur) && dur > 0) setDuration(dur);
                } catch {
                  // ignore
                }
              } else if (state === YT_PAUSED) {
                setIsPlaying(false);
                stopPolling();
              } else if (state === YT_ENDED) {
                setIsPlaying(false);
                stopPolling();
                handleTrackEndedRef.current();
              } else if (state === YT_CUED && wantsPlayRef.current) {
                try {
                  event.target.playVideo();
                } catch {
                  // ignore
                }
              }
            },
            onError: () => {
              if (cancelled) return;
              const attempts = skipAttemptsRef.current + 1;
              skipAttemptsRef.current = attempts;
              setIsPlaying(false);
              setError("Couldn't play this track. Skipping…");

              if (attempts >= tracksRef.current.length) {
                setError(
                  "No playable tracks found. Check YouTube embeds / video ids.",
                );
                return;
              }

              clearSkipTimer();
              skipTimerRef.current = window.setTimeout(() => {
                skipTimerRef.current = null;
                skipToNextRef.current({ autoplay: true });
              }, 400);
            },
          },
        });
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || "YouTube player failed to load.");
        }
      });

    return () => {
      cancelled = true;
      clearSkipTimer();
      stopPolling();
      loadGenerationRef.current += 1;
      try {
        playerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      playerRef.current = null;
      host.remove();
      hostRef.current = null;
      setIsApiReady(false);
    };
    // volume used only for initial setVolume on ready
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearSkipTimer, startPolling, stopPolling]);

  const startShaadi = useCallback(() => {
    if (tracksRef.current.length === 0) {
      setError("Playlist is empty.");
      return;
    }

    setHasStarted(true);
    setError(null);
    skipAttemptsRef.current = 0;

    if (!playerRef.current || !isApiReady) {
      pendingStartRef.current = true;
      return;
    }

    pendingStartRef.current = false;
    loadTrack(0, { autoplay: true });
  }, [isApiReady, loadTrack]);

  // Honor play if it was pressed before the YouTube API finished loading.
  useEffect(() => {
    if (!pendingStartRef.current || !isApiReady || !playerRef.current) return;
    pendingStartRef.current = false;
    skipAttemptsRef.current = 0;
    loadTrack(0, { autoplay: true });
  }, [isApiReady, loadTrack]);

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;

    if (!hasStarted) {
      startShaadi();
      return;
    }

    try {
      const state = player.getPlayerState?.();
      if (state === YT_PLAYING) {
        player.pauseVideo();
        setIsPlaying(false);
      } else {
        player.playVideo();
      }
    } catch {
      setError("Playback was blocked. Try pressing play again.");
      setIsPlaying(false);
    }
  }, [hasStarted, startShaadi]);

  const seek = useCallback((time) => {
    const player = playerRef.current;
    if (!player || !Number.isFinite(time)) return;
    try {
      const dur = player.getDuration?.() || time;
      const next = Math.max(0, Math.min(time, dur));
      player.seekTo(next, true);
      setCurrentTime(next);
    } catch {
      // ignore
    }
  }, []);

  const setVolume = useCallback((value) => {
    const player = playerRef.current;
    const next = Math.max(0, Math.min(1, value));
    setVolumeState(next);
    if (!player) return;
    try {
      player.setVolume(Math.round(next * 100));
      if (next > 0 && player.isMuted?.()) {
        player.unMute();
        setIsMuted(false);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleMute = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (player.isMuted?.()) {
        player.unMute();
        setIsMuted(false);
      } else {
        player.mute();
        setIsMuted(true);
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleShuffle = useCallback(() => {
    setShuffle((prev) => {
      const enabling = !prev;
      const list = tracksRef.current;
      const currentTrackIndex = orderRef.current[indexRef.current] ?? 0;
      const nextOrder = enabling
        ? shuffleIndices(list.length, currentTrackIndex)
        : list.map((_, i) => i);

      orderRef.current = nextOrder;
      setOrder(nextOrder);
      const newPos = nextOrder.indexOf(currentTrackIndex);
      indexRef.current = newPos >= 0 ? newPos : 0;
      setCurrentIndex(indexRef.current);
      return enabling;
    });
  }, []);

  const toggleLoop = useCallback(() => {
    setLoopMode((prev) => (prev === "all" ? "one" : "all"));
  }, []);

  return {
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    loopMode,
    error,
    hasStarted,
    isApiReady,
    startShaadi,
    togglePlay,
    playNext: () => skipToNext({ autoplay: true }),
    playPrevious: () => playPrevious({ autoplay: isPlaying }),
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleLoop,
  };
}
