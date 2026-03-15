import { TypeBadge } from './TypeBadge';
import { StatBar } from './StatBar';
import pokemonData from '../data/pokemon.json';
import movesData from '../data/moves.json';

function getPokemonInfo(species) {
  return pokemonData[species] ?? null;
}

function getMoveInfo(name) {
  return movesData[name] ?? null;
}

export function PokemonCard({ mon }) {
  const info = getPokemonInfo(mon.species);
  const bst = info
    ? Object.values(info.stats).reduce((acc, v) => acc + v, 0)
    : null;

  const displayStats = info
    ? [
        'hp',
        'attack',
        'defense',
        'special-attack',
        'special-defense',
        'speed',
      ].map((key) => ({ key, value: info.stats[key] }))
    : [];

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-neutral-600 bg-surface-elevated/90 p-4 shadow-md shadow-black/30">
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {info?.sprite && (
            <img
              src={info.sprite}
              alt={mon.species}
              className="h-14 w-14 rounded-full bg-neutral-800 object-contain ring-2 ring-neutral-600"
            />
          )}
          <div>
            <div className="flex items-baseline gap-2">
              <h3 className="text-lg font-semibold text-neutral-50">
                {mon.species}
              </h3>
              <span className="text-xs uppercase tracking-wide text-neutral-400">
                Lv. {mon.level}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap gap-1">
              {info?.types?.map((t) => (
                <TypeBadge key={t} type={t} />
              ))}
            </div>
          </div>
        </div>
        {bst != null && (
          <div className="text-right text-xs text-neutral-400">
            <div className="font-semibold text-neutral-200">BST</div>
            <div className="text-lg font-bold tabular-nums text-amber-300">
              {bst}
            </div>
          </div>
        )}
      </header>

      <div className="grid grid-cols-2 gap-3 text-xs text-neutral-200">
        {mon.ability && (
          <div>
            <div className="text-[10px] uppercase tracking-wide text-neutral-400">
              Habilidad
            </div>
            <div className="font-medium">{mon.ability}</div>
          </div>
        )}
        {mon.item && (
          <div>
            <div className="text-[10px] uppercase tracking-wide text-neutral-400">
              Objeto
            </div>
            <div className="font-medium">{mon.item}</div>
          </div>
        )}
      </div>

      {mon.moves?.length ? (
        <div>
          <div className="mb-1 text-[10px] uppercase tracking-wide text-neutral-400">
            Movimientos
          </div>
          <ul className="grid grid-cols-2 gap-1 text-xs">
            {mon.moves.map((mv) => {
              const infoMove = getMoveInfo(mv);
              return (
                <li
                  key={mv}
                  className="flex items-center justify-between gap-2 rounded-md bg-neutral-800/80 px-2 py-1"
                >
                  <span className="font-medium text-neutral-100">{mv}</span>
                  {infoMove && (
                    <div className="flex items-center gap-1 text-[10px]">
                      <TypeBadge type={infoMove.type} />
                      {infoMove.power != null && (
                        <span className="rounded bg-neutral-700 px-1 py-0.5 tabular-nums text-neutral-200">
                          {infoMove.power}
                        </span>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}

      {displayStats.length ? (
        <div className="mt-1 space-y-1.5">
          {displayStats.map(({ key, value }) => (
            <StatBar key={key} statKey={key} value={value} />
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function PokemonCardSimple({ mon }) {
  const info = getPokemonInfo(mon.species);

  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-neutral-600 bg-surface-elevated/80 px-3 py-2">
      <div className="flex items-center gap-3">
        {info?.sprite && (
          <img
            src={info.sprite}
            alt={mon.species}
            className="h-10 w-10 rounded-full bg-neutral-800 object-contain"
          />
        )}
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-medium text-neutral-50">
              {mon.species}
            </span>
            <span className="text-[11px] uppercase tracking-wide text-neutral-400">
              Lv. {mon.level}
            </span>
          </div>
          <div className="mt-0.5 flex flex-wrap gap-1">
            {info?.types?.map((t) => (
              <TypeBadge key={t} type={t} />
            ))}
          </div>
        </div>
      </div>
      {mon.item && (
        <span className="rounded-md bg-neutral-700 px-2 py-0.5 text-[11px] text-amber-200">
          {mon.item}
        </span>
      )}
    </div>
  );
}

