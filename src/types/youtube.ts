export interface Track {
  videoId: string;
  title: string;
  channelTitle: string;
  thumbnailUrl: string;
}

export interface Playlist {
  id: string;
  title: string;
  tracks: Track[];
  lastFetched: number;
}