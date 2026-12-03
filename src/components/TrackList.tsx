"use client";

import { useState, useMemo } from "react";
import { Track } from "@/types/youtube";

interface TrackListProps {
  tracks: Track[];
  currentVideoId: string | null;
  isLoading: boolean;
  onSelectTrack: (track: Track) => void;
}

export function TrackList({
  tracks,
  currentVideoId,
  isLoading,
  onSelectTrack,
}: TrackListProps) {
  const [searchQuery, setSearchQuery] = useState("");

  // Code optimization: only re-filter when tracks or searchQuery change
  const filteredTracks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return tracks;

    return tracks.filter(
      (track) =>
        track.title.toLowerCase().includes(query) ||
        track.channelTitle.toLowerCase().includes(query)
    );
  }, [tracks, searchQuery]);

  if (isLoading && tracks.length === 0) {
    return (
      <div className="rounded-xl bg-zinc-900 border border-zinc-800 p-6 flex flex-col gap-3">
        <div className="h-5 w-40 bg-zinc-800 rounded animate-pulse" />
        <div className="h-14 w-full bg-zinc-800/70 rounded-lg animate-pulse" />
        <div className="h-14 w-full bg-zinc-800/70 rounded-lg animate-pulse" />
        <div className="h-14 w-full bg-zinc-800/70 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (tracks.length === 0) {
    return null;
  }

  return (
    <section className="rounded-xl bg-zinc-900 border border-zinc-800 p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h3 className="text-base font-bold text-white">
          Playlist Tracks{" "}
          <span className="text-zinc-500 font-normal text-sm">
            ({filteredTracks.length}
            {searchQuery.trim() ? ` of ${tracks.length}` : ""})
          </span>
        </h3>

        <div className="relative w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search song or artist..."
            className="w-full rounded-lg bg-zinc-950 border border-zinc-700 px-3 py-1.5 pr-8 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {filteredTracks.length === 0 ? (
        <p className="text-sm text-zinc-400 py-8 text-center">
          No tracks match &ldquo;{searchQuery}&rdquo;.
        </p>
      ) : (
        <div className="flex flex-col gap-1.5 max-h-[480px] overflow-y-auto pr-1">
          {filteredTracks.map((track, index) => {
            const isPlaying = track.videoId === currentVideoId;

            return (
              <button
                key={`${track.videoId}-${index}`}
                type="button"
                onClick={() => onSelectTrack(track)}
                className={`w-full flex items-center gap-3 rounded-lg p-2 text-left transition cursor-pointer ${
                  isPlaying
                    ? "bg-purple-600/20 border border-purple-500/50"
                    : "hover:bg-zinc-800/70 border border-transparent"
                }`}
              >
                <span className="w-6 text-center text-xs font-mono text-zinc-500 shrink-0">
                  {isPlaying ? "▶" : index + 1}
                </span>

                {track.thumbnailUrl ? (
                  <img
                    src={track.thumbnailUrl}
                    alt={track.title}
                    loading="lazy"
                    className="w-12 h-9 rounded object-cover bg-zinc-800 shrink-0"
                  />
                ) : (
                  <div className="w-12 h-9 rounded bg-zinc-800 flex items-center justify-center text-xs text-zinc-500 shrink-0">
                    ♪
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-medium truncate ${
                      isPlaying ? "text-purple-300" : "text-zinc-100"
                    }`}
                  >
                    {track.title}
                  </p>
                  <p className="text-xs text-zinc-400 truncate">
                    {track.channelTitle}
                  </p>
                </div>

                {isPlaying && (
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-400 px-2 py-0.5 rounded bg-purple-950/80 shrink-0">
                    Playing
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}