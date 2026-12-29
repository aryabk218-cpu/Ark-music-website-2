# ARK Music website

A responsive, static website for **ARK Music — Where Rhythm Finds Its Voice**, under NAG Studios.

## Included

- Black and metallic-gold streaming-platform design
- User-supplied ARK Music logo in the loading screen, header, About section and favicon
- Home, Music, About and Contact sections
- Automatic latest uploads and most-viewed videos (6 each) from `@arkmusic.official`
- Video cards open directly on YouTube
- ARK Originals, Romantic Songs, Albums and NAG Music Archives catalogue sections
- Upcoming-release placeholder (no unconfirmed dates or titles invented)
- Instagram and email links
- Responsive mobile layout, smooth reveal animations and back-to-top link

## Important: activate live YouTube videos

The website files are ready, but automatic YouTube video data needs a YouTube Data API key. The key is kept server-side in a Cloudflare Pages Function, not in public browser JavaScript.

1. Open Google Cloud Console: https://console.cloud.google.com/
2. Create a project (or select an existing project).
3. Enable **YouTube Data API v3**.
4. Create an API key. Restrict it to YouTube Data API v3 where possible.
5. In Cloudflare, create a Pages project and deploy this folder or connect a Git repository containing it.
6. In Cloudflare Pages, open **Settings → Variables and Secrets** (or **Environment variables**).
7. Add `YOUTUBE_API_KEY` as a **secret** and paste the key.
8. Optionally add `YOUTUBE_HANDLE` with value `arkmusic.official`. If omitted, the function already uses that handle.
9. Redeploy the site.

The function checks the channel's uploads playlist, reads up to 50 recent public videos, then selects the 6 newest and 6 highest-viewed from that fetched set. It caches the response for 30 minutes. This is not a lifetime ranking of every video ever uploaded; older videos outside the latest 50 are not considered. If you want all-time popular videos, we can build a larger, paginated sync later.

## Free deployment with Cloudflare Pages

### Easiest: direct upload

1. Extract `ark-music-website.zip`.
2. Sign in or create a Cloudflare account: https://dash.cloudflare.com/
3. Go to **Workers & Pages → Create → Pages → Upload assets** (wording may change).
4. Upload the extracted website folder contents. Keep the `functions` folder at the project root so Cloudflare deploys the `/api/videos` function.
5. Choose a project name. Try `arkmusic`; if unavailable, choose a close variation.
6. Cloudflare will provide a `*.pages.dev` address.

**Note:** Cloudflare's dashboard direct-upload support for Pages Functions can vary by workflow. If the dashboard upload flow does not deploy the `functions` folder, use the Git method below.

### Reliable method: Git integration

1. Create a GitHub repository and upload all files in this folder, preserving the folder structure.
2. In Cloudflare Pages, choose **Connect to Git** and select that repository.
3. Framework preset: **None**.
4. Build command: leave blank.
5. Build output directory: `/` (the repository root).
6. Deploy. The `functions/api/videos.js` file is deployed as a Pages Function.
7. Add the `YOUTUBE_API_KEY` secret as described above and redeploy.

## Domain

Cloudflare assigns a free `project-name.pages.dev` address. `arkmusic.pages.dev` is only available if no one else has claimed it; I cannot reserve or confirm it from these files.

## Editing the site

- Main page: `index.html`
- Design: `styles.css`
- YouTube card rendering: `script.js`
- Secure YouTube API endpoint: `functions/api/videos.js`
- Logo: `assets/ark-music-logo.png`

The upcoming-release area is intentionally a placeholder until you provide confirmed project titles and dates.

## Before launch

- Upload/confirm the final logo file (the current supplied logo is already included).
- Confirm the channel handle and that the videos should be public.
- Add and test the YouTube API secret.
- Check the site on a phone and desktop.
- Confirm email and social links.
