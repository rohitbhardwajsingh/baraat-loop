"use client";

let apiPromise = null;

export function loadYouTubeIframeAPI() {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("YouTube API requires a browser."));
  }

  if (window.YT?.Player) {
    return Promise.resolve(window.YT);
  }

  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve, reject) => {
    const previous = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (typeof previous === "function") previous();
      if (window.YT?.Player) {
        resolve(window.YT);
      } else {
        reject(new Error("YouTube IFrame API failed to load."));
      }
    };

    const existing = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]',
    );

    if (!existing) {
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      tag.async = true;
      tag.onerror = () => {
        apiPromise = null;
        reject(new Error("Could not load YouTube IFrame API."));
      };
      document.head.appendChild(tag);
    }

    // API script may already be present; poll briefly.
    const started = Date.now();
    const poll = window.setInterval(() => {
      if (window.YT?.Player) {
        window.clearInterval(poll);
        resolve(window.YT);
      } else if (Date.now() - started > 12000) {
        window.clearInterval(poll);
        apiPromise = null;
        reject(new Error("Timed out loading YouTube IFrame API."));
      }
    }, 50);
  });

  return apiPromise;
}
