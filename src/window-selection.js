// Pure reference-window selection. Persisted MVU data is never mutated here.
export function selectReferenceWindow(snapshot, flags, timeline, eventCast, preEvents, chapterStates) {
  const date = snapshot?.时空?.日期 ?? '';
  const first = Date.parse(date + 'T00:00:00Z');
  const pending = {}, completed = {}, overdue = {}, chapters = {}, main = {};
  const days = new Set(), labels = new Set(), castByChapter = {};
  if (!Number.isFinite(first) || new Date(first).toISOString().slice(0,10) !== date)
    return {pending, completed, overdue, chapters, main, days: [], labels: [], castByChapter};
  const dayKey = day => day.slice(2).replaceAll('-', '');
  const cutoff = new Date(first + 2*86400000).toISOString().slice(0,10);
  const recent = new Date(first - 2*86400000).toISOString().slice(0,10);
  const lines = snapshot?.篇章管理?.篇章 ?? {};
  const focus = snapshot?.篇章管理?.焦点篇章;
  const tracked = new Set(Object.values(snapshot?.世界线变动 ?? {}).flatMap(v => Array.isArray(v?.待核对事件) ? v.待核对事件 : []));
  const late = [];
  const add = (id, day, delayed = false) => {
    const k = id.split('-')[0];
    pending[id] = true; if (delayed) overdue[id] = true;
    chapters[k] = true; if (!preEvents.has(id)) main[k] = true;
    days.add(dayKey(day));
    const cast = castByChapter[k] ??= new Set();
    for (const label of eventCast[id] ?? []) { labels.add(label); cast.add(label); }
  };
  for (const [at, id, pre] of timeline) {
    const day = at.slice(0,10), k = id.split('-')[0], status = chapterStates[k];
    if (flags.next[id]) {
      if (day === date) { completed[id] = true; days.add(dayKey(day)); }
      continue;
    }
    if (flags.blocked[id] || status === '已中止') continue;
    if (day >= date && day <= cutoff) add(id, day);
    else if (day < date && (k === focus || tracked.has(id) || status === '进行中' || (day >= recent && status === '暂停'))) {
      const ready = pre.every(p => flags.next[p] && !flags.blocked[p]);
      late.push({id, day, at, k, ready, tracked: tracked.has(id)});
    }
  }
  // Focus first, then ready events; per-chapter and total caps prevent backlog floods.
  late.sort((a,b) => Number(b.k === focus)-Number(a.k === focus) || Number(b.tracked)-Number(a.tracked) || Number(b.ready)-Number(a.ready) || a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  const counts = {}; let total = 0;
  for (const row of late) {
    if (total >= 6) break;
    if ((counts[row.k] ?? 0) >= 3) continue;
    counts[row.k] = (counts[row.k] ?? 0) + 1; total++;
    add(row.id, row.day, true);
  }
  return {pending, completed, overdue, chapters, main, days: [...days].sort(), labels: [...labels].sort(), castByChapter: Object.fromEntries(Object.entries(castByChapter).map(([k,v])=>[k,[...v].sort()]))};
}
