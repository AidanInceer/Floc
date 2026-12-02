export type SaveResult = { error?: string } | void;

export const SAVE_FAILED = "That did not save. Try again.";

export function saveError(result: SaveResult): string | null {
  return (result && result.error) || null;
}

export async function settleSave(run: () => Promise<SaveResult>): Promise<{ error?: string }> {
  try {
    const error = saveError(await run());
    return error ? { error } : {};
  } catch {
    return { error: SAVE_FAILED };
  }
}

export function addPlace(places: string[], typed: string, cap: number): string[] {
  const place = typed.trim();
  if (!place || places.length >= cap || places.some((p) => p.toLowerCase() === place.toLowerCase())) return places;
  return [...places, place];
}
