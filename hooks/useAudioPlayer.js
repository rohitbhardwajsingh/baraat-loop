"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function shuffleIndices(length, currentIndex) {
  const indices = Array.from({ length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  // Keep the current track first so shuffle doesn't skip mid-song abruptly.
  if (currentIndex >= 0 && currentIndex < length) {
    const from = indices.indexOf(currentIndex);
    if (from > 0) {
      indices.splice(from, 1);
      indices.unshift(currentIndex);
    }
  }

  return indices;
}

export function useAudioPlayer(tracks) {
  const audioRef = useRef(null);
  const orderRef = useRef(tracks.map((_, i) => i));
  const indexRef = useRef(0);
  const loopModeRef = useRef("all");
  const tracksRef = useRef(tracks);
  const skipAttemptsRef = useRef(0);
  const skipTimerRef = useRef(null);
  const loadGenerationRef = useRef(0);
  const canPlayHandlerRef = useRef(null);
  const handleTrackEndedRef = useRef(() => {});
  const skipToNextRef = useRef(() => {});

  const [order, setOrder] = useState(() => tracks.map((_, i) => i));
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.85);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [loopMode, setLoopMode] = useState("all"); // "all" | "one"
  const [error, setError] = useState(null);
  const [hasStarted, setHasStarted] = useState(false);
  const [trackedTracks, setTrackedTracks] = useState(tracks);

  // Reset playlist order when the tracks prop identity changes (React-recommended pattern).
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

  const clearCanPlayListener = useCallback((audio) => {
    if (canPlayHandlerRef.current && audio) {
      audio.removeEventListener("canplay", canPlayHandlerRef.current);
      canPlayHandlerRef.current = null;
    }
  }, []);

  const playWhenReady = useCallback(
    (audio, generation) => {
      const tryPlay = () => {
        if (generation !== loadGenerationRef.current) return;
        if (audioRef.current !== audio) return;

        audio
          .play()
          .then(() => {
            if (generation !== loadGenerationRef.current) return;
            setIsPlaying(true);
            skipAttemptsRef.current = 0;
            setError(null);
          })
          .catch(() => {
            if (generation !== loadGenerationRef.current) return;
            setIsPlaying(false);
            setError("Tap play to start — your browser blocked autoplay.");
          });
      };

      clearCanPlayListener(audio);

      if (audio.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        tryPlay();
        return;
      }

      const onCanPlay = () => {
        audio.removeEventListener("canplay", onCanPlay);
        if (canPlayHandlerRef.current === onCanPlay) {
          canPlayHandlerRef.current = null;
        }
        tryPlay();
      };

      canPlayHandlerRef.current = onCanPlay;
      audio.addEventListener("canplay", onCanPlay);
    },
    [clearCanPlayListener],
  );

  const currentTrack =
    order.length > 0 && tracks[order[currentIndex]]
      ? tracks[order[currentIndex]]
      : null;

  const loadTrack = useCallback(
    (orderIndex, { autoplay = false } = {}) => {
      const audio = audioRef.current;
      const list = tracksRef.current;
      const playbackOrder = orderRef.current;

      clearSkipTimer();
      clearCanPlayListener(audio);

      if (!audio || list.length === 0 || playbackOrder.length === 0) {
        setError(list.length === 0 ? "Playlist is empty." : "Nothing to play.");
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

      if (!track?.src) {
        setError("Track is missing an audio file.");
        setIsPlaying(false);
        return;
      }

      audio.src = track.src;
      audio.load();

      if (autoplay) {
        playWhenReady(audio, generation);
      } else {
        setIsPlaying(false);
      }
    },
    [clearCanPlayListener, clearSkipTimer, playWhenReady],
  );

  // Natural end: respect loop-one by replaying; otherwise advance.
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

  // Manual next / error skip: always advance, even in loop-one.
  const skipToNext = useCallback(
    ({ autoplay = true } = {}) => {
      const playbackOrder = orderRef.current;
      if (playbackOrder.length === 0) return;

      const nextIndex = (indexRef.current + 1) % playbackOrder.length;
      loadTrack(nextIndex, { autoplay });
    },
    [loadTrack],
  );

  const playPrevious = useCallback(
    ({ autoplay = false } = {}) => {
      const audio = audioRef.current;
      const playbackOrder = orderRef.current;
      if (playbackOrder.length === 0) return;

      // Restart current track if we're more than 3 seconds in.
      if (audio && audio.currentTime > 3) {
        audio.currentTime = 0;
        setCurrentTime(0);
        return;
      }

      const prevIndex =
        (indexRef.current - 1 + playbackOrder.length) % playbackOrder.length;
      loadTrack(prevIndex, { autoplay });
    },
    [loadTrack],
  );

  useEffect(() => {
    handleTrackEndedRef.current = handleTrackEnded;
    skipToNextRef.current = skipToNext;
  });

  useEffect(() => {
    const audio = new Audio();
    audio.preload = "metadata";
    audio.volume = volume;
    audioRef.current = audio;

    const onLoadedMetadata = () => {
      setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const onEnded = () => {
      handleTrackEndedRef.current();
    };

    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);

    const onError = () => {
      const attempts = skipAttemptsRef.current + 1;
      skipAttemptsRef.current = attempts;
      setError("Couldn't load this track. Skipping…");
      setIsPlaying(false);

      if (attempts >= tracksRef.current.length) {
        setError("No playable tracks found. Add files to /public/music.");
        return;
      }

      clearSkipTimer();
      skipTimerRef.current = window.setTimeout(() => {
        skipTimerRef.current = null;
        // Always advance past a broken track (do not replay under loop-one).
        skipToNextRef.current({ autoplay: true });
      }, 400);
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("error", onError);

    return () => {
      clearSkipTimer();
      clearCanPlayListener(audio);
      loadGenerationRef.current += 1;
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("error", onError);
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once; handlers via refs
  }, [clearCanPlayListener, clearSkipTimer]);

  const startShaadi = useCallback(() => {
    if (tracksRef.current.length === 0) {
      setError("Playlist is empty.");
      return;
    }

    setHasStarted(true);
    skipAttemptsRef.current = 0;
    loadTrack(0, { autoplay: true });
  }, [loadTrack]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!hasStarted) {
      startShaadi();
      return;
    }

    if (audio.paused) {
      audio
        .play()
        .then(() => {
          setIsPlaying(true);
          setError(null);
        })
        .catch(() => {
          setError("Playback was blocked. Try pressing play again.");
          setIsPlaying(false);
        });
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }, [hasStarted, startShaadi]);

  const seek = useCallback((time) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(time)) return;
    audio.currentTime = Math.max(0, Math.min(time, audio.duration || time));
    setCurrentTime(audio.currentTime);
  }, []);

  const setVolume = useCallback((value) => {
    const audio = audioRef.current;
    const next = Math.max(0, Math.min(1, value));
    setVolumeState(next);
    if (audio) {
      audio.volume = next;
      if (next > 0 && audio.muted) {
        audio.muted = false;
        setIsMuted(false);
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    const next = !audio.muted;
    audio.muted = next;
    setIsMuted(next);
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

      // Stay on the same song; just rewrite its position in the new order.
      const newPos = nextOrder.indexOf(currentTrackIndex);
      indexRef.current = newPos >= 0 ? newPos : 0;
      setCurrentIndex(indexRef.current);

      return enabling;
    });
  }, []);

  const toggleLoop = useCallback(() => {
    setLoopMode((prev) => (prev === "all" ? "one" : "all"));
  }, []);

  const upNextTrack = (() => {
    if (!currentTrack || order.length === 0) return null;
    if (loopMode === "one") return currentTrack;
    const nextOrderIndex = (currentIndex + 1) % order.length;
    return tracks[order[nextOrderIndex]] ?? null;
  })();

  return {
    currentTrack,
    upNextTrack,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    loopMode,
    error,
    hasStarted,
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
