export interface CountdownStrings {
  countdownMany: string;
  countdownOne: string;
  countdownToday: string;
  countdownAfter: string;
}

/** The countdown sentence for a number of days left (negative once the date has passed). */
export function countdownText(days: number, s: CountdownStrings): string {
  if (days > 1) return s.countdownMany.replace('{n}', String(days));
  if (days === 1) return s.countdownOne;
  if (days === 0) return s.countdownToday;
  return s.countdownAfter;
}
