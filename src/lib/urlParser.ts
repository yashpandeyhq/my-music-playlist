export function extractPlaylistId(input: string): string | null {
  const trimmed = input.trim();

  if (!trimmed) {
    return null;
  }

  if (!trimmed.includes("/") && !trimmed.includes(".")) {
    return trimmed;
  }

  try {
    const parsedUrl = new URL(trimmed);
    return parsedUrl.searchParams.get("list");
  } catch {
    return null;
  }
}