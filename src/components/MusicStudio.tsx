"use client";

import { useState } from "react";
import { usePlaylistStore } from "@/hooks/usePlaylistStore";
import { PlaylistSidebar } from "@/components/PlaylistSidebar";
import { MusicPlayer } from "@/components/MusicPlayer";
import { TrackList } from "@/components/TrackList";

interface MusicStudioProps {
  defaultPlaylistId?: string;
}

export function MusicStudio({ defaultPlaylistId }: MusicStudioProps) {
  const {
    playlists,
    activePlaylist,
    isLoading,
    error,
    addOrLoadPlaylist,
    selectPlaylist,
    removePlaylist,
  } = usePlaylistStore(defaultPlaylistId);

  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);

  // Derive the active track directly during render (no useEffect needed!)
  const tracks = activePlaylist?.tracks ?? [];
  const foundIndex = selectedVideoId
    ? tracks.findIndex((track) => track.videoId === selectedVideoId)
    : -1;

  // If the user switched to a different playlist, default cleanly to its first song
  const effectiveIndex =
    foundIndex >= 0 ? foundIndex : tracks.length > 0 ? 0 : -1;

  const currentTrack = effectiveIndex >= 0 ? tracks[effectiveIndex] : null;
  const hasPrevious = effectiveIndex > 0;
  const hasNext = effectiveIndex >= 0 && effectiveIndex < tracks.length - 1;

  const handlePrevious = () => {
    if (!hasPrevious) return;
    setSelectedVideoId(tracks[effectiveIndex - 1].videoId);
  };

  const handleNext = () => {
    if (!hasNext) return;
    setSelectedVideoId(tracks[effectiveIndex + 1].videoId);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white flex flex-col lg:flex-row">
      <PlaylistSidebar
        playlists={playlists}
        activePlaylistId={activePlaylist?.id ?? null}
        isLoading={isLoading}
        error={error}
        onAddPlaylist={addOrLoadPlaylist}
        onSelectPlaylist={selectPlaylist}
        onRemovePlaylist={removePlaylist}
      />

      <main className="flex-1 p-4 sm:p-8 max-w-5xl mx-auto w-full flex flex-col gap-6">
        <header className="flex items-center justify-between border-b border-zinc-800/80 pb-4">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Music Studio
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Offline-ready YouTube &amp; YT Music Playlist Player
            </p>
          </div>
          <span className="text-xs font-medium text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2.5 py-1 rounded-full">
            Local Cache Active
          </span>
        </header>

        <MusicPlayer
          currentTrack={currentTrack}
          playlistTitle={activePlaylist?.title}
          hasPrevious={hasPrevious}
          hasNext={hasNext}
          onPrevious={handlePrevious}
          onNext={handleNext}
        />

        <TrackList
          tracks={tracks}
          currentVideoId={currentTrack?.videoId ?? null}
          isLoading={isLoading}
          onSelectTrack={(track) => setSelectedVideoId(track.videoId)}
        />
      </main>
    </div>
  );
}