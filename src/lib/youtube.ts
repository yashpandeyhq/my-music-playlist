import { Playlist, Track } from "@/types/youtube";

interface YouTubePlaylistItem {
  snippet?: {
    title?: string;
    videoOwnerChannelTitle?: string;
    resourceId?: {
      videoId?: string;
    };
    thumbnails?: {
      medium?: { url?: string };
      default?: { url?: string };
    };
  };
}

interface YouTubePlaylistItemsResponse {
  nextPageToken?: string;
  items?: YouTubePlaylistItem[];
}

interface YouTubePlaylistsResponse {
  items?: Array<{
    snippet?: {
      title?: string;
    };
  }>;
}

export async function fetchPlaylistFromYouTube(
  playlistId: string
): Promise<Playlist> {
  const apiKey = process.env.YOUTUBE_API_KEY;

  if (!apiKey) {
    throw new Error("Missing YOUTUBE_API_KEY in server environment");
  }

  // 1. Fetch the playlist's title
  const metaUrl = `https://www.googleapis.com/youtube/v3/playlists?part=snippet&id=${encodeURIComponent(
    playlistId
  )}&key=${apiKey}`;

  const metaRes = await fetch(metaUrl, { next: { revalidate: 3600 } });
  if (!metaRes.ok) {
    throw new Error(`Failed to fetch playlist metadata (${metaRes.status})`);
  }

  const metaData: YouTubePlaylistsResponse = await metaRes.json();
  const playlistTitle =
    metaData.items?.[0]?.snippet?.title || "Untitled Playlist";

  // 2. Fetch all tracks across pages (up to 50 per request)
  const tracks: Track[] = [];
  let nextPageToken: string | undefined = undefined;

  do {
    const pageParam = nextPageToken ? `&pageToken=${nextPageToken}` : "";
    const itemsUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&maxResults=50&playlistId=${encodeURIComponent(
      playlistId
    )}${pageParam}&key=${apiKey}`;

    const itemsRes = await fetch(itemsUrl, { next: { revalidate: 3600 } });
    if (!itemsRes.ok) {
      throw new Error(`Failed to fetch playlist items (${itemsRes.status})`);
    }

    const itemsData: YouTubePlaylistItemsResponse = await itemsRes.json();

    for (const item of itemsData.items ?? []) {
      const snippet = item.snippet;
      const videoId = snippet?.resourceId?.videoId;
      const title = snippet?.title;

      if (
        !videoId ||
        !title ||
        title === "Deleted video" ||
        title === "Private video"
      ) {
        continue;
      }

      tracks.push({
        videoId,
        title,
        channelTitle: snippet?.videoOwnerChannelTitle || "Unknown Artist",
        thumbnailUrl:
          snippet?.thumbnails?.medium?.url ||
          snippet?.thumbnails?.default?.url ||
          "",
      });
    }

    nextPageToken = itemsData.nextPageToken;
  } while (nextPageToken);

  return {
    id: playlistId,
    title: playlistTitle,
    tracks,
    lastFetched: Date.now(),
  };
}