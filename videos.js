// Cloudflare Pages Function: /api/videos
// Add YOUTUBE_API_KEY as a secret in Cloudflare Pages settings.
// Optional: set YOUTUBE_HANDLE to override the default channel handle.
const API = "https://www.googleapis.com/youtube/v3";

export async function onRequestGet({ env, request }) {
  const key = env.YOUTUBE_API_KEY;
  if (!key) return json({ error: "Missing YOUTUBE_API_KEY" }, 503);

  const handle = (env.YOUTUBE_HANDLE || "arkmusic.official").replace(/^@/, "");
  const cache = caches.default;
  const cacheKey = new Request(new URL(request.url).origin + "/api/videos?feed=arkmusic-v1");
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  try {
    const channelData = await youtube(`${API}/channels?part=contentDetails&forHandle=${encodeURIComponent(handle)}&key=${encodeURIComponent(key)}`);
    const channel = channelData.items?.[0];
    if (!channel) return json({ error: `YouTube channel @${handle} was not found.` }, 404);

    const uploadsId = channel.contentDetails.relatedPlaylists.uploads;
    const playlistData = await youtube(`${API}/playlistItems?part=snippet,contentDetails&playlistId=${encodeURIComponent(uploadsId)}&maxResults=50&key=${encodeURIComponent(key)}`);
    const ids = (playlistData.items || []).map(item => item.contentDetails?.videoId).filter(Boolean);
    if (!ids.length) return json({ latest: [], popular: [] });

    const details = await youtube(`${API}/videos?part=snippet,statistics,status&id=${ids.join(",")}&key=${encodeURIComponent(key)}`);
    const videos = (details.items || [])
      .filter(v => v.status?.privacyStatus === "public" && v.snippet?.title)
      .map(v => ({
        id: v.id,
        title: v.snippet.title,
        publishedAt: v.snippet.publishedAt,
        viewCount: Number(v.statistics?.viewCount || 0)
      }));

    const latest = [...videos].sort((a,b) => new Date(b.publishedAt) - new Date(a.publishedAt)).slice(0,6);
    const popular = [...videos].sort((a,b) => b.viewCount - a.viewCount).slice(0,6);
    const response = json({
      latest, popular,
      notice: "Latest uploads and most-viewed public videos from ARK Music on YouTube."
    }, 200, {"Cache-Control":"public, max-age=1800"});
    await cache.put(cacheKey, response.clone());
    return response;
  } catch (err) {
    return json({ error: err.message || "Unable to load YouTube videos." }, 502);
  }
}

async function youtube(url) {
  const response = await fetch(url);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "YouTube API request failed.");
  return data;
}
function json(data, status=200, headers={}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {"Content-Type":"application/json; charset=utf-8", ...headers}
  });
}
