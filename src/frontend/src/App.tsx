import { FidgetStage } from "@/components/fidget/FidgetStage";
import { playClick } from "@/lib/clickSound";
import {
  loadMovements,
  loadSoundEnabled,
  saveMovements,
  saveSoundEnabled,
} from "@/lib/storage";
import { useCallback, useEffect, useRef, useState } from "react";

export default function App() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [movements, setMovements] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  const movementsRef = useRef(0);

  useEffect(() => {
    const stored = loadMovements();
    movementsRef.current = stored;
    setMovements(stored);
    setSoundEnabled(loadSoundEnabled());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveMovements(movements);
  }, [movements, hydrated]);

  const handleGesture = useCallback(() => {
    movementsRef.current += 1;
    setMovements(movementsRef.current);
    if (soundEnabled) playClick();
  }, [soundEnabled]);

  const toggleSound = useCallback(() => {
    setSoundEnabled((current) => {
      const next = !current;
      saveSoundEnabled(next);
      if (next) playClick(0.7);
      return next;
    });
  }, []);

  const resetMovements = useCallback(() => {
    movementsRef.current = 0;
    setMovements(0);
    saveMovements(0);
  }, []);

  const display = String(movements).padStart(3, "0");

  return (
    <div className="relative flex h-full min-h-dvh w-full flex-col overflow-hidden bg-background">
      <div className="pointer-events-none absolute inset-0 dot-grid opacity-40" />

      <header className="relative z-10 flex items-center justify-between px-5 pt-6 sm:px-8">
        <h1 className="font-display text-sm font-medium uppercase tracking-[0.3em] text-foreground/90">
          Fidget
        </h1>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={toggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Desactivar sonido" : "Activar sonido"}
            data-ocid="fidget.sound_toggle"
            className={`flex h-10 w-10 items-center justify-center rounded-full border transition-smooth active:scale-95 ${
              soundEnabled
                ? "border-accent/60 bg-card text-accent ring-1 ring-accent/30"
                : "border-border bg-card/70 text-muted-foreground hover:bg-card hover:text-foreground"
            }`}
          >
            <SoundIcon muted={!soundEnabled} />
          </button>
          <button
            type="button"
            onClick={resetMovements}
            aria-label="Reiniciar contador de movimientos"
            data-ocid="fidget.reset_button"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-card/70 text-muted-foreground transition-smooth hover:bg-card hover:text-foreground active:scale-95"
          >
            <ResetIcon />
          </button>
        </div>
      </header>

      <main className="relative z-0 flex-1">
        <FidgetStage soundEnabled={soundEnabled} onGesture={handleGesture} />
      </main>

      <footer className="relative z-10 flex flex-col items-center gap-1 pb-8 pt-4">
        <span
          className="font-display text-6xl font-light tabular tracking-tight text-foreground"
          data-ocid="fidget.movement_count"
        >
          {display}
        </span>
        <span className="label-caps text-muted-foreground">Movimientos</span>
      </footer>
    </div>
  );
}

function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M11 5 6 9H3v6h3l5 4V5Z" />
      {muted ? (
        <path d="m16 9 5 6M21 9l-5 6" />
      ) : (
        <>
          <path d="M15.5 8.5a5 5 0 0 1 0 7" />
          <path d="M18.5 6a9 9 0 0 1 0 12" />
        </>
      )}
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  );
}
