const MOVEMENT_KEY = "fidget.movements";
const SOUND_KEY = "fidget.sound";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode); the app still works.
  }
}

export function loadMovements(): number {
  const raw = read(MOVEMENT_KEY);
  const parsed = raw === null ? 0 : Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function saveMovements(total: number) {
  write(MOVEMENT_KEY, String(Math.max(0, Math.floor(total))));
}

export function loadSoundEnabled(): boolean {
  return read(SOUND_KEY) === "on";
}

export function saveSoundEnabled(enabled: boolean) {
  write(SOUND_KEY, enabled ? "on" : "off");
}
