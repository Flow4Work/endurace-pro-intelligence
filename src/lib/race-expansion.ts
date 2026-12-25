import 'server-only';
import snapshot from '../../data/pm-expansion.json';

export function getRaceExpansion() {
  const { listed, total, states, organizers } = snapshot;
  const focusStates = [...states]
    .filter(({ rival, ours }) => rival > ours)
    .sort((a, b) => (b.rival - b.ours) - (a.rival - a.ours))
    .slice(0, 4)
    .map(({ code, name, nameKo, ours, rival }) => ({ code, name, nameKo, endurace: ours, ahotu: rival }));

  return {
    listingGap: total - listed,
    focusStates,
    organizersWithoutPages: organizers.distinct - organizers.withPages,
  };
}

export type RaceExpansion = ReturnType<typeof getRaceExpansion>;
