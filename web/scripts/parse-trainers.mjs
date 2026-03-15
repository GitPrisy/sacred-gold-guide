import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = resolve(process.cwd(), '..');
const INPUT_PATH = resolve(ROOT, 'SS_SG Trainer Pokemon.txt');
const OUTPUT_PATH = resolve(process.cwd(), 'src/data/trainers.json');

const STARTER_TAGS = {
  grass: ['Bayleef', 'Meganium', 'Chikorita'],
  fire: ['Quilava', 'Typhlosion', 'Cyndaquil'],
  water: ['Croconaw', 'Feraligatr', 'Totodile'],
};

function readLines() {
  const raw = readFileSync(INPUT_PATH, 'utf8');
  return raw.split(/\r?\n/);
}

function isSeparator(line) {
  return /^=+$/.test(line.trim());
}

function parsePokemonList(text) {
  return text.split(',').map((chunk) => {
    const trimmed = chunk.trim();
    if (!trimmed) return null;

    // e.g. "Spearow Lv. 11"
    const match = /^(.+?)\s+Lv\.?\s*(\d+)/i.exec(trimmed);
    if (!match) {
      return { raw: trimmed };
    }
    const [, species, level] = match;
    return {
      species: species.trim(),
      level: Number.parseInt(level, 10),
    };
  }).filter(Boolean);
}

function parseDetailedMon(line) {
  // Example:
  // Pidgeotto (Lv. 15) @ Oran Berry     /   Tangled Feet    /   Roost, Aerial Ace, Tackle, Mud Slap
  const mon = {
    species: null,
    level: null,
    item: null,
    ability: null,
    moves: [],
  };

  const [left, abilityPart, movesPart] = line.split('/').map((s) => s.trim());
  if (!left || !abilityPart) return null;

  const nameMatch = /^(.+?)\s*\(Lv\.?\s*(\d+)\)\s*@\s*(.+)$/i.exec(left);
  if (!nameMatch) return null;
  mon.species = nameMatch[1].trim();
  mon.level = Number.parseInt(nameMatch[2], 10);
  const rawItem = nameMatch[3].trim();
  mon.item = rawItem === 'None' ? null : rawItem;

  mon.ability = abilityPart.replace(/\s+/g, ' ').trim();
  if (movesPart) {
    mon.moves = movesPart.split(',').map((m) => m.trim()).filter(Boolean);
  }
  return mon;
}

function detectStarterVariant(team) {
  const last = team[team.length - 1];
  if (!last || !last.species) return null;
  const species = last.species;

  if (STARTER_TAGS.grass.some((name) => species.includes(name))) return 'chikorita';
  if (STARTER_TAGS.fire.some((name) => species.includes(name))) return 'cyndaquil';
  if (STARTER_TAGS.water.some((name) => species.includes(name))) return 'totodile';
  return null;
}

function parse() {
  const lines = readLines();

  const locations = [];
  let currentLocation = null;
  let i = 0;

  // Helper to advance while within bounds
  const next = () => {
    i += 1;
    return lines[i];
  };

  while (i < lines.length) {
    const line = lines[i] ?? '';
    const trimmed = line.trim();

    // Detect location header: name line followed by separator
    if (trimmed && !isSeparator(trimmed) && isSeparator(lines[i + 1]?.trim() ?? '')) {
      currentLocation = {
        name: trimmed,
        trainers: [],
      };
      locations.push(currentLocation);
      i += 2;
      continue;
    }

    if (!currentLocation) {
      i += 1;
      continue;
    }

    if (trimmed === 'Rematches') {
      // Skip rematches block until next blank line or location header
      i += 1;
      while (i < lines.length) {
        const l = lines[i] ?? '';
        if (!l.trim()) {
          break;
        }
        if (!isSeparator(l.trim()) && isSeparator(lines[i + 1]?.trim() ?? '')) {
          // next location, back up so outer loop can handle header
          i -= 1;
          break;
        }
        i += 1;
      }
      i += 1;
      continue;
    }

    // Detailed trainer block title, e.g. "Leader Falkner"
    if (trimmed && !trimmed.includes('Lv.') && /^[A-Za-z0-9 '().&-]+$/.test(trimmed)) {
      // Heuristic: if there is a following line containing "(Lv." it's a detailed block.
      if (/\(Lv\./.test(lines[i + 1] ?? '')) {
        const trainerNameRaw = trimmed.replace('(!)', '').trim();
        const [maybeClass, ...nameParts] = trainerNameRaw.split(/\s+/);
        const id = `${currentLocation.name}-${trainerNameRaw}`.replace(/\s+/g, '_');

        // Try to reuse an existing simple trainer (e.g. Leader Falkner) and
        // overwrite its team with the detailed data so we do not duplicate cards.
        let trainer = currentLocation.trainers.find((t) => t.id === id);
        if (!trainer) {
          trainer = {
            id,
            class: maybeClass,
            name: nameParts.join(' ') || maybeClass,
            important: true,
            teams: [
              {
                label: null,
                pokemon: [],
              },
            ],
          };
          currentLocation.trainers.push(trainer);
        } else {
          trainer.class = maybeClass;
          trainer.name = nameParts.join(' ') || maybeClass;
          trainer.important = true;
          if (!trainer.teams || !trainer.teams.length) {
            trainer.teams = [{ label: null, pokemon: [] }];
          }
        }

        const detailedMons = [];
        let j = i + 1;
        while (j < lines.length) {
          const detailLine = lines[j] ?? '';
          if (!detailLine.trim()) break;
          if (!detailLine.includes('(Lv.')) break;
          const mon = parseDetailedMon(detailLine.trim());
          if (mon) {
            detailedMons.push(mon);
          }
          j += 1;
        }

        trainer.teams[0].pokemon = detailedMons;
        i = j;
        continue;
      }
    }

    // Simple trainer line: "Leader Falkner               Doduo Lv. 12, ..."
    if (trimmed && trimmed.includes(' Lv.')) {
      const parts = trimmed.split(/\s{2,}/);
      const left = parts[0] ?? '';
      const right = parts[1] ?? '';
      if (!right) {
        i += 1;
        continue;
      }

      const trainerNameRaw = left.replace('(!)', '').trim();
      const tokens = trainerNameRaw.split(/\s+/);
      const cls = tokens[0];
      const name = tokens.slice(1).join(' ') || cls;

      const mons = parsePokemonList(right);
      const trainer = {
        id: `${currentLocation.name}-${trainerNameRaw}`.replace(/\s+/g, '_'),
        class: cls,
        name,
        important: cls === 'Leader' || trainerNameRaw.startsWith('Elite Four') || trainerNameRaw.startsWith('Champion') || trainerNameRaw.startsWith('Rival') || trainerNameRaw.includes('Kimono Girl'),
        teams: [
          {
            label: null,
            pokemon: mons,
          },
        ],
      };

      currentLocation.trainers.push(trainer);
      i += 1;
      continue;
    }

    i += 1;
  }

  // Post-processing: group Rival variants by starter
  for (const location of locations) {
    const grouped = [];
    const rivalBuffer = {};

    for (const trainer of location.trainers) {
      if (trainer.name === 'Rival') {
        const variantLabel = detectStarterVariant(trainer.teams[0].pokemon);
        if (!variantLabel) {
          grouped.push(trainer);
          continue;
        }
        const key = trainer.id.replace(/-Rival.*/, '-Rival');
        if (!rivalBuffer[key]) {
          rivalBuffer[key] = {
            ...trainer,
            teams: [],
          };
        }
        rivalBuffer[key].teams.push({
          label: variantLabel,
          pokemon: trainer.teams[0].pokemon,
        });
      } else {
        grouped.push(trainer);
      }
    }

    for (const combined of Object.values(rivalBuffer)) {
      grouped.push(combined);
    }

    location.trainers = grouped;
  }

  const result = {
    generatedAt: new Date().toISOString(),
    locations,
  };

  writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2), 'utf8');
  // eslint-disable-next-line no-console
  console.log(`Wrote trainer data to ${OUTPUT_PATH}`);
}

parse();

