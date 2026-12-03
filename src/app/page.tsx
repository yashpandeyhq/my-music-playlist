
import { MusicStudio } from "@/components/MusicStudio";

export default function Home() {
  const defaultPlaylistId = process.env.YOUTUBE_PLAYLIST_ID;

  return <MusicStudio defaultPlaylistId={defaultPlaylistId} />;
}

