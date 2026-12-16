// Canon chapter names/statuses are projections; original chapters retain author-defined state.
export function deriveChapterStates(snapshot, flags, timeline, chapterMeta, preEvents) {
  const date = snapshot?.时空?.日期 ?? '', lines = snapshot?.篇章管理?.篇章 ?? {};
  const focus = snapshot?.篇章管理?.焦点篇章;
  const result = {};
  if (!date) return result;
  const grouped = new Map();
  for (const row of timeline) {
    const k = row[1].split('-')[0];
    if (!grouped.has(k)) grouped.set(k, []);
    grouped.get(k).push(row);
  }
  for (const [k, meta] of Object.entries(chapterMeta)) {
    const rows = grouped.get(k) ?? [], line = lines[k];
    const today = k === 'ACF' ? rows.some(([at,id]) => !preEvents.has(id) && at.slice(0,10) === date) : date >= meta.start && date <= meta.end;
    const preToday = rows.some(([at,id]) => preEvents.has(id) && at.slice(0,10) === date);
    if (!line && !today && !preToday) continue;
    const pending = rows.filter(([,id]) => !flags.next[id] && !flags.blocked[id]);
    if (line?.中止 === true) result[k] = '已中止';
    else if (!pending.length) result[k] = '已结束';
    else if (today && pending.some(([,id]) => !preEvents.has(id))) result[k] = '进行中';
    else if (preToday || (date < meta.start && rows.some(([,id]) => preEvents.has(id) && flags.next[id]))) result[k] = '前史';
    else if (date < meta.start) result[k] = '未开始';
    else if (date > meta.end && focus === k && pending.some(([at]) => at.slice(0,10) <= date)) result[k] = '进行中';
    else result[k] = '暂停';
  }
  for (const [k,line] of Object.entries(lines)) if (!Object.hasOwn(chapterMeta,k)) result[k] = line.状态 ?? '暂停';
  return result;
}
