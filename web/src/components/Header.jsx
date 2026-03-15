import { useStarter } from '../context/StarterContext';

export function Header() {
  const { starter, setStarter } = useStarter();

  return (
    <header className="shrink-0 border-b border-neutral-700 bg-surface-overlay px-4 py-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-neutral-50">
            Pokémon Sacred Gold
          </h1>
          <p className="text-xs text-neutral-400">
            Guía visual de entrenadores y equipos.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-neutral-200">
          <span className="hidden sm:inline text-[11px] uppercase tracking-wide text-neutral-400">
            Starter del jugador
          </span>
          <select
            value={starter}
            onChange={(e) => setStarter(e.target.value)}
            className="rounded-md border border-neutral-600 bg-neutral-800 px-2 py-1 text-xs text-neutral-100 shadow-sm focus:border-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-500"
          >
            <option value="chikorita">Chikorita / Meganium</option>
            <option value="cyndaquil">Cyndaquil / Typhlosion</option>
            <option value="totodile">Totodile / Feraligatr</option>
          </select>
        </div>
      </div>
    </header>
  );
}

