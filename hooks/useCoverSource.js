"use client";

import { useEffect, useState } from "react";

/**
 * Returns a usable cover URL, or null if missing/failed to load.
 */
export function useCoverSource(src) {
  const [status, setStatus] = useState(src ? "loading" : "missing");
  const [trackedSrc, setTrackedSrc] = useState(src);

  if (src !== trackedSrc) {
    setTrackedSrc(src);
    setStatus(src ? "loading" : "missing");
  }

  useEffect(() => {
    if (!src) {
      return undefined;
    }

    let cancelled = false;

    const image = new window.Image();
    image.onload = () => {
      if (!cancelled) setStatus("ready");
    };
    image.onerror = () => {
      if (!cancelled) setStatus("missing");
    };
    image.src = src;

    return () => {
      cancelled = true;
    };
  }, [src]);

  return status === "ready" ? src : null;
}