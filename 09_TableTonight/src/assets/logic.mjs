export function normalize(value) {
  return value.toLowerCase().replace(/[’'!:.,\-]/g, '').replace(/\s+/g, ' ').trim();
}

export function matches(game, filters) {
  return (!filters.players || (filters.players >= game.min && filters.players <= game.max)) &&
    (!filters.time || game.time <= filters.time) &&
    (!filters.age || game.age <= filters.age) &&
    (!filters.coop || game.cooperative) &&
    (filters.kind === 'all' || filters.kind === game.kind) &&
    normalize(game.name).includes(normalize(filters.query)) &&
    (!filters.savedOnly || filters.saved.includes(game.id));
}

export function suggestions(games, filters) {
  const changes = [
    ['savedOnly', false, 'Search all games'],
    ['kind', 'all', 'Try any play style'],
    ['coop', false, 'Include competitive games'],
    ...[15, 20, 30, 45].filter(t => filters.time && t > filters.time)
      .map(t => ['time', t, 'Allow ' + t + ' minutes']),
    ['query', '', 'Clear the title']
  ];
  for (const [field, value, label] of changes) {
    if (filters[field] === value) continue;
    const count = games.filter(g => matches(g, {...filters, [field]: value})).length;
    if (count) return {field, value, label, count};
  }
  return null;
}

export function sharedIds(hash, allowed) {
  if (!hash.startsWith('#shortlist=')) return null;
  return [...new Set(hash.slice('#shortlist='.length).split(',').filter(id => allowed.includes(id)))];
}

export function exportText(games) {
  const lines = games.map(g => [g.name, g.stats, g.play, g.caveat, g.source].join('\n'));
  return ['TableTonight — our game-night shortlist', ...lines, 'Allow extra time for teaching and setup.'].join('\n\n');
}
