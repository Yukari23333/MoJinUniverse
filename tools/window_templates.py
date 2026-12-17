"""Compile reference-only EJS views without changing the underlying narrative."""
import re

HEADING = re.compile(r'^###\s+([A-Z]{3}-\d{6}-[A-Z]+)\s*·\s*([^\n]+)', re.M)
TAG = re.compile(r'(<%[\s\S]*?%>)')
DAILY = re.compile(r'^\[(\d{6})\]')
CHAPTER = re.compile(r'^\[篇章([A-Z]{3})\]')
READ = 'globalThis.__MJU24_EVENT_STATE__.read()'


def derive_cast(entries, db):
    """Only literal person names and name-derived aliases, never broad trigger keywords."""
    people = {}
    for entry in entries:
        label = entry['comment']
        if not label.startswith('[人物]'):
            continue
        names = label[4:].split('&')
        aliases = {n for n in names if len(n) >= 2}
        aliases |= {key for key in entry.get('keys', []) if len(key) >= 2 and any(key in n for n in names)}
        people[label] = (names, aliases)
    cast = {}
    for entry in entries:
        m = DAILY.match(entry['comment'])
        if not m:
            continue
        day = m[1]
        candidates = set(db['dateCast'].get(day, []))
        content = entry['content']
        matches = list(HEADING.finditer(content))
        for i, h in enumerate(matches):
            literal = TAG.sub('', content[h.start():matches[i+1].start() if i+1 < len(matches) else len(content)])
            # Exclude dependency annotation text, which may name actors absent in this event.
            literal = re.sub(r'^- 前提事件[^\n]*', '', literal, flags=re.M)
            selected = []
            for label, (names, aliases) in people.items():
                # Full names may occur outside the older date index. Shorter name aliases
                # are only used for characters already associated with the date.
                if any(n in literal for n in names if len(n) >= 2) or (label in candidates and any(a in literal for a in aliases)):
                    selected.append(label)
            cast[h[1]] = sorted(set(selected))
    assert set(cast) == {e['id'] for e in db['events']}
    return cast


def daily_view(content):
    matches = list(HEADING.finditer(content))
    assert matches
    # Retain every old control-flow block; wrap only literal output, not JS scopes.
    # A block may extend across several event headings or include nested conditions.
    content = content.replace(READ, '__window')
    parts = []
    current = None
    def emit(s):
        if not s:
            return
        if current is None or not s.strip():
            parts.append(s)
        else:
            parts.append(f"<% if (__window.pending['{current}']) {{ %>" + ('\n' if s.startswith('###') else '') + s + '<% } %>')
    for token in TAG.split(content):
        if token.startswith('<%'):
            parts.append(token)
            continue
        pos = 0
        for h in HEADING.finditer(token):
            emit(token[pos:h.start()])
            current = h[1]
            pos = h.start()
        emit(token[pos:])
    # Completed events only carry titles, never the original scene or its unverified details.
    completed = ','.join(repr(h[1]) for h in matches)
    out = [f'<%_ {{ const __window={READ}; _%>\n',
           '<%_ if (__window.date && '+repr(matches[0][1].split('-')[1])+' < __window.date.slice(2).replaceAll("-", "")) { _%>\n',
           '【逾期参考】以下是尚未处理的原作参考事件，原定日期不等于本局实际发生日期。\n',
           '<%_ } _%>\n', ''.join(parts), '\n',
           f'<%_ if ([{completed}].some(id=>__window.completed[id])) {{ _%>\n',
           '已确认完成（仅参考编号与标题，具体经过以本局事实为准）：\n']
    for h in matches:
        out += [f"<%_ if (__window.completed['{h[1]}']) {{ _%>\n", f'- {h[1]} · {h[2]}\n', '<%_ } _%>\n']
    out += ['<%_ } _%>\n', '<%_ } _%>']
    # Use date comparison by full year, not two-digit lexical ordering, for 1962/1991.
    yy,mm,dd=matches[0][1].split('-')[1][:2],matches[0][1].split('-')[1][2:4],matches[0][1].split('-')[1][4:]
    date=('19' if int(yy)>=60 else '20')+yy+'-'+mm+'-'+dd
    out[1]=f'<%_ if (__window.date && {date!r} < __window.date) {{ _%>\n'
    return ''.join(out)


def chapter_view(code, content):
    start = content.index('核心人物:')
    bg = content.index('剧情背景:', start)
    events = content.index('主要事件:', bg)
    cast = (f'核心人物（本窗口涉及）:\n<%_ for (const label of (__mjuEvent.castByChapter["{code}"] || [])) {{ _%>\n'
            '  - <%- label.slice(4).split("&").join("、") %>\n<%_ } _%>\n\n')
    back = content[bg:events]
    content = (content[:start]+cast+f'<%_ if (__mjuEvent.main["{code}"]) {{ _%>\n'+back+
        '<%_ } else { _%>\n剧情背景:\n  当前仅涉及本篇的前史事件，背景以当期事件及已确立事实为准。\n\n'
        '核心矛盾:\n  只处理当前前史的实际目标与冲突，不提前展开主体故事。\n<%_ } _%>\n\n'+content[events:])
    content, n = re.subn(r"if \(!indexBlocked\('([A-Z]{3}-\d{6}-[A-Z]+)'\)\)", r"if (__mjuEvent.pending['\1'])", content)
    assert n
    # Related arcs not currently selected are not needed by the model.
    if '关联篇章:' in content:
        i=content.index('关联篇章:')
        content=content[:i]+re.sub(r'(?m)^  ([A-Z]{3}): ([^\n]+)$',r'<%_ if (__mjuEvent.chapters["\1"]) { _%>\n  \1: \2\n<%_ } _%>',content[i:])
    return content


def compile_views(entries):
    for e in entries:
        if DAILY.match(e['comment']):
            e['content'] = daily_view(e['content'])
        elif (m := CHAPTER.match(e['comment'])):
            e['content'] = chapter_view(m[1], e['content'])
