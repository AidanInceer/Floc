export function showArchivedLink({ liveCount, archivedCount }: { liveCount: number; archivedCount: number }): boolean {
  return liveCount > 0 || archivedCount > 0;
}
