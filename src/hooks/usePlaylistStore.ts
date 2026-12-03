"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Playlist } from "@/types/youtube";
import { extractPlaylistId } from "@/lib/urlParser";

const STORAGE_KEY_PLAYLISTS = "music_studio_playlists_v1";
const STORAGE_KEY_ACTIVE_ID = "music_studio_active_id_v1";

export function usePlaylistStore(defaultPlaylistId?: string) {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [activePlaylistId, setActivePlaylistId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

  const abortControllerRef = useRef<AbortController | null>(null);

  const fetchAndSavePlaylist = useCallback(async (playlistId: string) => {
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/playlist?list=${encodeURIComponent(playlistId)}`,
        { signal: controller.signal }
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load playlist.");
      }

      const newPlaylist: Playlist = data;

      setPlaylists((prev) => {
        const exists = prev.some((p) => p.id === newPlaylist.id);
        if (exists) {
          return prev.map((p) => (p.id === newPlaylist.id ? newPlaylist : p));
        }
        return [newPlaylist, ...prev];
      });

      setActivePlaylistId(newPlaylist.id);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : "Network error. Showing offline playlists.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 1. Hydrate state from localStorage asynchronously after browser mount
  useEffect(() => {
    let isMounted = true;

    const initializeStore = async () => {
      let loadedPlaylists: Playlist[] = [];
      let loadedActiveId: string | null = null;

      try {
        const rawPlaylists = window.localStorage.getItem(STORAGE_KEY_PLAYLISTS);
        const rawActiveId = window.localStorage.getItem(STORAGE_KEY_ACTIVE_ID);

        if (rawPlaylists) {
          loadedPlaylists = JSON.parse(rawPlaylists);
        }
        if (rawActiveId) {
          loadedActiveId = rawActiveId;
        }
      } catch {
        // Ignore corrupted localStorage data
      }

      if (!isMounted) return;

      if (loadedPlaylists.length > 0) {
        setPlaylists(loadedPlaylists);
        setActivePlaylistId(loadedActiveId || loadedPlaylists[0].id);
        setIsHydrated(true);
      } else if (defaultPlaylistId) {
        await fetchAndSavePlaylist(defaultPlaylistId);
        if (isMounted) setIsHydrated(true);
      } else {
        setIsHydrated(true);
      }
    };

    const timerId = setTimeout(() => {
      void initializeStore();
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timerId);
    };
  }, [defaultPlaylistId, fetchAndSavePlaylist]);

  // 2. Sync changes back to localStorage whenever playlists or active ID change
  useEffect(() => {
    if (!isHydrated) return;

    try {
      window.localStorage.setItem(
        STORAGE_KEY_PLAYLISTS,
        JSON.stringify(playlists)
      );
      if (activePlaylistId) {
        window.localStorage.setItem(STORAGE_KEY_ACTIVE_ID, activePlaylistId);
      } else {
        window.localStorage.removeItem(STORAGE_KEY_ACTIVE_ID);
      }
    } catch {
      // Handle storage quota exceeded silently
    }
  }, [playlists, activePlaylistId, isHydrated]);

  const addOrLoadPlaylist = async (rawInput: string) => {
    const playlistId = extractPlaylistId(rawInput);

    if (!playlistId) {
      setError("Invalid link. Paste a valid YouTube or YT Music playlist URL.");
      return;
    }

    const existing = playlists.find((p) => p.id === playlistId);
    if (existing) {
      setError(null);
      setActivePlaylistId(existing.id);
      return;
    }

    await fetchAndSavePlaylist(playlistId);
  };

  const selectPlaylist = (playlistId: string) => {
    setError(null);
    setActivePlaylistId(playlistId);
  };

  const removePlaylist = (playlistId: string) => {
    setPlaylists((prev) => {
      const updated = prev.filter((p) => p.id !== playlistId);
      if (activePlaylistId === playlistId) {
        setActivePlaylistId(updated[0]?.id ?? null);
      }
      return updated;
    });
  };

  const activePlaylist =
    playlists.find((p) => p.id === activePlaylistId) ?? null;

  return {
    playlists,
    activePlaylist,
    isLoading,
    error,
    isHydrated,
    addOrLoadPlaylist,
    selectPlaylist,
    removePlaylist,
  };
}