import { NextRequest, NextResponse } from "next/server";
import { extractPlaylistId } from "@/lib/urlParser";
import { fetchPlaylistFromYouTube } from "@/lib/youtube";

export async function GET(request: NextRequest) {
  const rawListParam = request.nextUrl.searchParams.get("list");

  if (!rawListParam) {
    return NextResponse.json(
      { error: "Missing 'list' query parameter." },
      { status: 400 }
    );
  }

  const playlistId = extractPlaylistId(rawListParam);

  if (!playlistId) {
    return NextResponse.json(
      { error: "Invalid YouTube or YouTube Music playlist URL." },
      { status: 400 }
    );
  }

  try {
    const playlist = await fetchPlaylistFromYouTube(playlistId);
    return NextResponse.json(playlist, { status: 200 });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch playlist.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}