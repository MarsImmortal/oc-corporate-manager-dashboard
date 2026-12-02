// Identity is supplied by evidence review, never guessed from a subject or address.
export function groupOpenByBuilding(open = []) {
  const buildings = new Map(), seen = new Set(), issueBuildings = new Map();
  for (const item of open) {
    if (item.status && item.status !== 'open') continue;
    const matterId = item.id || item.ref;
    if (!matterId) throw new Error('Building counts require stable matter IDs');
    if (seen.has(matterId)) continue;
    seen.add(matterId);
    if (Boolean(item.buildingId) !== Boolean(item.buildingName)) throw new Error('Reviewed building ID and name must be supplied together');
    const name = item.buildingName || item.property?.trim() || 'Building unconfirmed';
    const id = item.buildingId || `property:${name}`;
    const issueId = item.issueId || matterId;
    if (issueBuildings.has(issueId) && issueBuildings.get(issueId) !== id) throw new Error('One reviewed issue cannot be assigned to different buildings');
    issueBuildings.set(issueId, id);
    if (!buildings.has(id)) buildings.set(id, {id, name, issues: new Map()});
    const building = buildings.get(id);
    if (!building.issues.has(issueId)) building.issues.set(issueId, {id: issueId, items: []});
    building.issues.get(issueId).items.push(item);
  }
  return [...buildings.values()].map(building => ({...building, issues: [...building.issues.values()]}))
    .sort((a,b) => b.issues.length-a.issues.length || a.name.localeCompare(b.name, 'en-AU'));
}
