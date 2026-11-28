const second = 1000;
const minute = 60;
const hour = 60 * minute;
const day = 24 * hour;

export function remainingSeconds(target: number, now: number) {
  return Math.max(0, Math.ceil((target - now) / second));
}

export function launchState(target: number, now: number) {
  if (now >= target) return { online: true, units: [0, 0, 0, 0] as const };
  const seconds = remainingSeconds(target, now);
  const units = [
    Math.floor(seconds / day), Math.floor(seconds / hour) % 24,
    Math.floor(seconds / minute) % 60, seconds % 60,
  ] as const;
  return { online: false, units };
}

export function updateDelay(target: number, now: number) {
  if (now >= target) return 0;
  return (target - now) % second || second;
}
