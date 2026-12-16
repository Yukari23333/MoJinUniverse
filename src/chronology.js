// Dates are reference evidence, not inferred birth/founding dates.
export function chronologyDateLabel(date, precision = 'day') {
  if (precision === 'year') return date.slice(0, 4) + '年（约）';
  if (precision === 'month') return date.slice(0, 4) + '年' + Number(date.slice(5, 7)) + '月（约）';
  return date.replaceAll('-', '/');
}
export function earliestEvidence(index, name) {
  return Object.hasOwn(index, name) ? index[name] : null;
}
export function evidenceStatus(index, name, date) {
  const since = earliestEvidence(index, name);
  return !since ? '未核实' : date >= since ? '已有依据' : '尚无同期依据';
}
export function locationEvidence(index, text, date) {
  const parts = text.split('-').filter(Boolean), detail = parts.at(-1) || '';
  const matches = Object.keys(index).filter(name => detail.includes(name)).sort((a,b) => b.length-a.length);
  return matches.length ? evidenceStatus(index, matches[0], date) : '未核实';
}
export function initialRelationAllowed(name, date, knownCreation = {}) {
  const since = earliestEvidence(knownCreation, name);
  return !since || date >= since;
}
export function openingMetadata(draft) {
  return {version: 3, ready: true, preset: draft.preset, side: draft.side, avatar: draft.avatar || ''};
}
export function deriveChronologyView(snapshot, chronology) {
  const date = snapshot?.时空?.日期 ?? '';
  const active = name => Object.hasOwn(snapshot?.人物 ?? {}, name) || Object.hasOwn(snapshot?.主角?.关系 ?? {}, name);
  const profileReady = names => !!date && names.every(name => {
    if (!initialRelationAllowed(name, date, chronology.knownCreation)) return false;
    const main = earliestEvidence(chronology.mainPeople, name), first = earliestEvidence(chronology.people, name);
    return main ? date >= main : active(name) && (!first || date >= first);
  });
  const placeReady = name => !!date && (evidenceStatus(chronology.places, name, date) === '已有依据' || String(snapshot?.时空?.地点 ?? '').includes(name));
  const cityProfileReady = Object.keys(chronology.places).some(name => /^第[0-9一二三四五六七八九十]+学区$/.test(name) && evidenceStatus(chronology.places, name, date) === '已有依据');
  return {profileReady, placeReady, cityProfileReady};
}
