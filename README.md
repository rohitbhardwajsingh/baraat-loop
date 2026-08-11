# Baraat Loop

The songs you hear at every Indian wedding.

Press play. Stop worrying about what to play next.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How music works (saloon-style)

Playback uses the **official YouTube IFrame API** behind a custom player UI (hidden iframe).

Spotify / YouTube Music links in the top-right open your curated playlists on those platforms.

### Update the on-site playlist

Edit `data/playlist.js`:

```js
{
  id: "track-06",
  title: "Song Name",
  artist: "Artist Name",
  youtubeId: "YOUTUBE_VIDEO_ID",
  category: "wedding",
  // optional: cover: "/covers/track-06.jpg"
}
```

Covers default to the YouTube thumbnail when `cover` is omitted.

### Update external playlist links

In `data/playlist.js`:

```js
export const externalPlaylists = {
  spotify: "https://open.spotify.com/playlist/YOUR_PLAYLIST",
  youtubeMusic: "https://music.youtube.com/playlist?list=YOUR_LIST",
};
```

### Background image

Replace `public/bg.png` with your own shaadi atmosphere photo (full-bleed).

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — run production build
- `npm run lint` — eslint
