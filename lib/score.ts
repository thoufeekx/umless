// Pure scoring helpers, shared by the pipeline (server) and the result screen (browser). No Node imports here.
export const FILLERS = new Set(["um", "umm", "uh", "uhh", "uhm", "erm", "er", "ah", "ahh", "hmm", "mm", "mhm", "eh"]);
export const norm = (t: string) => t.toLowerCase().replace(/[^a-z0-9']/g, "");
export const isFiller = (t: string, fillers: ReadonlySet<string> = FILLERS) => fillers.has(norm(t));

// Resolve both CLI lists per run. Exclusions always win, regardless of flag order.
export function resolveFillers(replace?: string, keep?: string): ReadonlySet<string> {
  const list = (value: string, flag: string) => value.split(",").map((item) => {
    const word = item.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9']*$/.test(word)) throw new Error(`${flag} expects comma-separated single words (e.g. um,uh)`);
    return word;
  });
  const fillers = new Set(replace === undefined ? FILLERS : list(replace, "--fillers"));
  if (keep !== undefined) for (const word of list(keep, "--keep-fillers")) fillers.delete(word);
  return fillers;
}

// Um Score, 0-100, higher = cleaner delivery. Calibrated so a polished speaker lands ~90+,
// a typical nervous one-take demo ~40-60.
export function umScore(x: { fillerCount: number; stumbleCount: number; deadAirSec: number; duration: number }): number {
  const minutes = Math.max(x.duration / 60, 0.1);
  const penalty = (x.fillerCount / minutes) * 2.5 + (x.stumbleCount / minutes) * 1 + (x.deadAirSec / Math.max(x.duration, 0.1)) * 50;
  return Math.max(0, Math.min(100, Math.round(100 - penalty)));
}
