import { PokemonCard, PokemonCardSimple } from './PokemonCard';
import { useStarter } from '../context/StarterContext';

/** Rival usa el equipo que lleva el starter que te contradice: tú Chikorita → rival Cyndaquil; tú Cyndaquil → rival Totodile; tú Totodile → rival Chikorita. */
const RIVAL_STARTER_MAP = {
  chikorita: 'cyndaquil',
  cyndaquil: 'totodile',
  totodile: 'chikorita',
};

function pickTeam(trainer, starter) {
  if (!trainer.teams || !trainer.teams.length) return null;
  if (!trainer.teams[0].label) return trainer.teams[0];
  const teamLabel = trainer.name === 'Rival' ? RIVAL_STARTER_MAP[starter] : starter;
  const match = trainer.teams.find((t) => t.label === teamLabel);
  return match ?? trainer.teams[0];
}

export function TrainerCard({ trainer }) {
  const { starter } = useStarter();
  const team = pickTeam(trainer, starter);
  if (!team) return null;

  const isBoss = trainer.important;

  return (
    <section
      id={trainer.id}
      className="rounded-2xl border border-neutral-600/80 bg-surface-elevated/90 p-4 shadow-lg shadow-black/30"
    >
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-neutral-600 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-neutral-100">
              {trainer.class}
            </span>
            {trainer.important && (
              <span className="rounded-full bg-amber-500/90 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-900">
                Importante
              </span>
            )}
          </div>
          <h3 className="mt-1 text-lg font-semibold text-neutral-50">
            {trainer.name}
          </h3>
          {trainer.name === 'Rival' && (
            <p className="mt-1 text-xs text-neutral-400">
              Equipo mostrado para tu starter actual.
            </p>
          )}
        </div>
      </header>

      <div
        className={
          isBoss
            ? 'grid gap-4 md:grid-cols-2'
            : 'grid gap-2'
        }
      >
        {team.pokemon.map((mon) =>
          isBoss ? (
            <PokemonCard key={mon.species + mon.level} mon={mon} />
          ) : (
            <PokemonCardSimple key={mon.species + mon.level} mon={mon} />
          ),
        )}
      </div>
    </section>
  );
}

