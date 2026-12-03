"use client";

import { Track } from "@/types/youtube";

interface MusicPlayerProps {
  currentTrack: Track | null;
  playlistTitle?: string;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

export function MusicPlayer({
  currentTrack,
  playlistTitle,
  hasPrevious,
  hasNext,
  onPrevious,
  onNext,
}: MusicPlayerProps) {
  if (!currentTrack) {
    return (
      <section className="rounded-xl bg-zinc-900/80 border border-zinc-800 p-8 text-center">
        <p className="text-zinc-400 text-sm">
          No track selected. Pick a song from the playlist below to start listening.
        </p>
      </section>
    );
  }

  const embedUrl = `https://www.youtube.com/embed/${currentTrack.videoId}?autoplay=1&rel=0`;

  return (
    <section className="rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden shadow-lg">
      <div className="aspect-video w-full max-h-[360px] bg-black">
        <iframe
          key={currentTrack.videoId}
          src={embedUrl}
          title={currentTrack.title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>

      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          {playlistTitle && (
            <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-purple-400 mb-1">
              Playing from • {playlistTitle}
            </span>
          )}
          <h2 className="text-lg font-bold text-white truncate">
            {currentTrack.title}
          </h2>
          <p className="text-sm text-zinc-400 truncate">
            {currentTrack.channelTitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onPrevious}
            disabled={!hasPrevious}
            className="rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-900 disabled:text-zinc-600 border border-zinc-700 disabled:border-zinc-800 px-4 py-2 text-sm font-medium text-white transition cursor-pointer disabled:cursor-not-allowed"
          >
            ← Prev
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            className="rounded-lg bg-purple-600 hover:bg-purple-500 disabled:bg-zinc-900 disabled:text-zinc-600 border border-purple-500 disabled:border-zinc-800 px-4 py-2 text-sm font-medium text-white transition cursor-pointer disabled:cursor-not-allowed"
          >
            Next →
          </button>
        </div>
      </div>
    </section>
  );
}