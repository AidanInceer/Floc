export function showBookings({ legCount, ended }: { legCount: number; ended: boolean }): boolean {
  return legCount > 0 && !ended;
}
