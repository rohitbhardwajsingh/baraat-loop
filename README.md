# Baraat Loop

The songs you hear at every Indian wedding.

Press play. Stop worrying about what to play next.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Netlify

This project is Netlify-ready (`netlify.toml` + Next.js runtime plugin).

1. Push this repo to GitHub
2. In [Netlify](https://app.netlify.com): **Add new site → Import an existing project**
3. Select the GitHub repo
4. Build settings come from `netlify.toml` (`npm run build`)
5. Deploy

## How music works

On-site playback uses the **YouTube IFrame API** behind a custom player UI.

Spotify / YouTube Music links open your curated playlists on those platforms.

### Update the on-site playlist

Edit `data/playlist.js` and add:

```js
{
  id: "track-06",
  title: "Song Name",
  artist: "Artist Name",
  youtubeId: "YOUTUBE_VIDEO_ID",
  category: "wedding",
}
```

### External playlist links

In `data/playlist.js`:

```js
export const externalPlaylists = {
  spotify: "https://open.spotify.com/playlist/YOUR_PLAYLIST",
  youtubeMusic: "https://music.youtube.com/playlist?list=YOUR_LIST",
}
```

### Background

Replace `public/bg.png` with your full-bleed art.

## Scripts

- `npm run dev`
- `npm run build`
- `npm run start`
- `npm run lint`
