"use client";

import { useState, FormEvent } from "react";
import { Playlist } from "@/types/youtube";

interface PlaylistSidebarProps {
  playlists: Playlist[];
  activePlaylistId: string | null;
  isLoading: boolean;
  error: string | null;
  onAddPlaylist: (url: string) => Promise<void>;
  onSelectPlaylist: (id: string) => void;
  onRemovePlaylist: (id: string) => void;
}

export function PlaylistSidebar({
  playlists,
  activePlaylistId,
  isLoading,
  error,
  onAddPlaylist,
  onSelectPlaylist,
  onRemovePlaylist,
}: PlaylistSidebarProps) {
  const [inputUrl, setInputUrl] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!inputUrl.trim() || isLoading) return;

    await onAddPlaylist(inputUrl);
    setInputUrl("");
  };

  return (
    <aside className="w-full lg:w-80 bg-zinc-900 border-b lg:border-b-0 lg:border-r border-zinc-800 p-5 flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-bold text-purple-400">Your Library</h2>
        <p className="text-xs text-zinc-400 mt-1">
          Paste any YouTube or YT Music playlist link
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-2">
        <input
          type="text"
          value={inputUrl}
          onChange={(e) => setInputUrl(e.target.value)}
          placeholder="https://music.youtube.com/playlist?list=..."
          disabled={isLoading}
          className="w-full rounded-lg bg-zinc-950 border border-zinc-700 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-purple-500 disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={isLoading || !inputUrl.trim()}
          className="w-full rounded-lg bg-purple-600 hover:bg-purple-500 disabled:bg-zinc-800 disabled:text-zinc-500 px-4 py-2 text-sm font-medium text-white transition cursor-pointer disabled:cursor-not-allowed"
        >
          {isLoading ? "Fetching Playlist..." : "+ Add Playlist"}
        </button>
      </form>

      {error && (
        <div className="rounded-lg bg-red-950/60 border border-red-800 px-3 py-2 text-xs text-red-300">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-2 overflow-y-auto">
        <span className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
          Saved Playlists ({playlists.length})
        </span>

        {playlists.length === 0 && !isLoading ? (
          <p className="text-xs text-zinc-500 italic py-4">
            No playlists saved yet. Paste a link above to start.
          </p>
        ) : (
          playlists.map((playlist) => {
            const isActive = playlist.id === activePlaylistId;

            return (
              <div
                key={playlist.id}
                onClick={() => onSelectPlaylist(playlist.id)}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm cursor-pointer transition ${
                  isActive
                    ? "bg-purple-600/20 border border-purple-500/50 text-white"
                    : "bg-zinc-950/60 hover:bg-zinc-800/80 border border-transparent text-zinc-300"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <p className="font-medium truncate">{playlist.title}</p>
                  <p className="text-xs text-zinc-500">
                    {playlist.tracks.length} tracks
                  </p>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemovePlaylist(playlist.id);
                  }}
                  title="Remove playlist"
                  className="text-zinc-500 hover:text-red-400 px-1.5 py-0.5 rounded text-xs transition cursor-pointer"
                >
                  ✕
                </button>
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}