"use client";

import { playlist, externalPlaylists } from "@/data/playlist";
import { useYouTubePlayer } from "@/hooks/useYouTubePlayer";
import PlatformLinks from "./PlatformLinks";
import DockPlayer from "./DockPlayer";
import BrandMark from "./BrandMark";
import SkyShots from "./SkyShots";
import AnimatedShaadiBg from "./AnimatedShaadiBg";

export default function ShaadiApp() {
  const player = useYouTubePlayer(playlist);
  const track = player.currentTrack || playlist[0] || null;

  return (
    <div className="shaadi-root">
      <AnimatedShaadiBg />

      <header className="top-bar z-20">
        <PlatformLinks
          spotifyUrl={externalPlaylists.spotify}
          youtubeMusicUrl={externalPlaylists.youtubeMusic}
        />
      </header>

      <main className="stage">
        <SkyShots />
        <div className="stage__brand view-enter">
          <div className="stage__seal" aria-hidden="true">
            <BrandMark className="stage__mark" />
          </div>
          <h1 className="stage__title">
            <span className="stage__title-main">Baraat</span>
            <span className="stage__title-accent">Loop</span>
          </h1>
        </div>
      </main>

      <div className="dock-wrap z-20">
        <DockPlayer
          track={track}
          isPlaying={player.isPlaying}
          currentTime={player.currentTime}
          duration={player.duration}
          error={player.error}
          onTogglePlay={player.togglePlay}
          onPrevious={player.playPrevious}
          onNext={player.playNext}
          onSeek={player.seek}
        />
      </div>
    </div>
  );
}
