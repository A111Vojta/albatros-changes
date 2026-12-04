export const recordGroups = ['nations', 'diplomacy', 'conflicts', 'timeline', 'map'];

export function newest(records) {
  return [...records].sort((a, b) => b.recordedDate.localeCompare(a.recordedDate));
}

export function archiveCounts({ nations, diplomacy, conflicts, map }) {
  const count = (rows, key, value) => rows.filter(row => row[key] === value).length;
  return {
    officialCount: count(nations.filter(n => n.status === 'current'), 'state', 'official'),
    provisionalCount: count(nations.filter(n => n.status === 'current'), 'state', 'provisional'),
    entitiesCount: nations.length, recognitionCount: count(diplomacy, 'kind', 'recognition') + count(diplomacy, 'kind', 'mutual'),
    alliancesCount: count(diplomacy, 'kind', 'alliance'), warsCount: count(conflicts, 'kind', 'war'),
    disputesCount: count(conflicts, 'kind', 'dispute'), mapsCount: map.filter(record => record.image).length,
  };
}

const dayNumber = day => Date.parse(day + 'T00:00:00Z') / 86_400_000;

export function elapsedDays(instant, launch, timezone) {
  const calendar = new Intl.DateTimeFormat('sv-SE', { timeZone: timezone, year: 'numeric', month: '2-digit', day: '2-digit' });
  return dayNumber(calendar.format(new Date(instant))) - dayNumber(calendar.format(new Date(launch)));
}

export function nationMatches(nation, filter) {
  if (filter === 'all') return true;
  if (filter === 'active') return nation.status === 'current' && (nation.state === 'declared' || nation.state === 'official');
  if (filter === 'provisional') return nation.state === 'provisional' && nation.status === 'current';
  if (filter === 'disputed') return nation.disputed === true;
  return nation.status === filter;
}
