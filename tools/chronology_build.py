"""Derive chronology evidence from the card; dates denote attestation, not origin."""
import re
from window_templates import HEADING,TAG

# Explicit precision is conservative: legacy boundary dates are not documentary dates.
YEAR={'1991-12-31','2013-01-01','2015-01-01','2016-01-01','2017-01-01','2018-01-01'}
MONTH={'2018-04-01','2018-06-01','2018-07-01','2018-08-01','2018-10-01','2018-12-01','2019-04-01'}
# A few literal names are absent from the location-directory wording.
ALIASES={'雾秋女子学院':['雾丘女学院','雾丘女子学院','雾秋女学院'],'风纪委员第177支部':['177支部','第177支部'],'恩底弥翁太空电梯':['恩底弥翁'],'常盘台学生宿舍':['常盘台中学女生宿舍','常盘台宿舍'],'治安组织':['风纪委员','警备员'],'暗部组织':['暗部','ITEM'],'研究机构':['研究员','研究所'],'学园都市学生':['特别班级','入读常盘台','学生们'],'风纪委员':['177支部','风纪委员'],'警备员':['警备员'],'大学生':['大学生']}
# Explicit existence: use earliest boundary for approximate creation; do not infer birth from debut.
CREATION={'鸣护艾丽莎':'2016-01-01'}

def chronology(db, entries):
    by_id={e['id']:e for e in db['events']}
    precision={}
    rank={'day':0,'month':1,'year':2}
    for e in db['events']:
        e.setdefault('datePrecision','year' if e['date'] in YEAR else 'month' if e['date'] in MONTH else 'day')
        e.setdefault('timePrecision','boundary' if e['time']=='23:59' else 'reference')
        assert e['datePrecision'] in rank and e['timePrecision'] in {'boundary','reference'}
        d=e['date'];p=e['datePrecision']
        if d not in precision or rank[p]>rank[precision[d]]:precision[d]=p
    first={};main={};places={'学园都市':'1962-10-09'}
    def add(index,k,d):
        if k not in index or d<index[k]:index[k]=d
    for e in db['events']:
        for label in db['eventCast'].get(e['id'],[]):
            for name in label[4:].split('&'):
                add(first,name,e['date'])
                if e['phase']=='main' and not e['id'].startswith('ACF-'):add(main,name,e['date'])
    for day,labels in db.get('historyCast',{}).items():
        date=('19' if int(day[:2])>=60 else '20')+day[:2]+'-'+day[2:4]+'-'+day[4:]
        for label in labels:
            for n in label[4:].split('&'):add(first,n,date)
    # Prior history explicitly establishes these two people and Aiwass.
    for n,d in {'亚雷斯塔·克劳利':'1947-12-01','冥土追魂':'1947-12-01','爱华斯':'1904-01-01'}.items():add(first,n,d)
    names={e['comment'].split(']',1)[1] for e in entries if re.match(r'^\[(学校|地点|机构)\]',e['comment'])}
    names|=set(ALIASES)|{'常盘台','第177支部','学园都市学生','风纪委员','警备员','大学生'}
    for e in entries:
        if not re.match(r'^\[\d{6}\]',e['comment']):continue
        content=e['content'];matches=list(HEADING.finditer(content))
        for i,h in enumerate(matches):
            text=TAG.sub('',content[h.start():matches[i+1].start() if i+1<len(matches) else len(content)])
            text=re.sub(r'^- 前提事件[^\n]*','',text,flags=re.M)
            d=by_id[h[1]]['date']
            for name in names:
                if any(n in text for n in [name,*ALIASES.get(name,[])]):add(places,name,d)
            for m in re.finditer(r'第([0-9一二三四五六七八九十]+)学区',text):
                add(places,m[0],d)
    # Evidence explicitly describes the beginning of construction/development, not completion.
    for k,v in {'常盘台中学':'2018-04-01','才人工房':'2017-01-01','先进教育局':'2018-01-01','风纪委员第177支部':'2018-10-01','常盘台学生宿舍':'2019-06-23'}.items():add(places,k,v)
    # Normalize spellings used by the selection directory.
    if '雾丘女学院' in places:add(places,'雾秋女子学院',places['雾丘女学院'])
    if '雾丘女子学院' in places:add(places,'雾秋女子学院',places['雾丘女子学院'])
    # A year/month boundary is still a selectable reference time, not an exact canon date.
    return {'people':first,'mainPeople':main,'places':dict(sorted(places.items())),'knownCreation':CREATION,'precision':precision}

def apply_worldbook(entries, facts):
    for e in entries:
        label=e['comment'];content=e['content']
        if label.startswith('[人物]') and "histDateMJU<'2019-07-11'" in content:
            names=label[4:].split('&')
            # For undated characters use the actual save (including explicit initial relations) as evidence.
            names_js=__import__('json').dumps(names,ensure_ascii=False)
            gate=f"!__mjuEvent.profileReady({names_js})"
            content=content.replace("histDateMJU && histDateMJU<'2019-07-11'",gate,1)
            content=content.replace('<历史时期人物参考>','<同期人物参考>\n- 下列仅为已确认的原作前情；未确定的年龄、身份、能力与关系以本局为准。',1).replace('</历史时期人物参考>','</同期人物参考>',1)
            if '<%_ } else { _%>' in content:
                # Add a caution only outside the early historical branch, without touching event predicates.
                marker='</同期人物参考>\n<%_ } else { _%>'
                content=content.replace(marker,marker+'\n<人物资料约束>以下为原作参考档案，当前年龄、身份、关系和能力以本局实际已确立事实为准；未发生的原作结果不得提前成立。</人物资料约束>',1)
        elif label=='[世界观]学园都市':
            content=content.replace("(d && d<'2019-07-11')", "!__mjuEvent.cityProfileReady",1)
            content=content.replace('# 城市概况','# 城市概况\n以下为原作成熟阶段的城市参考，未确认建成的设施和技术不得提前视为存在。',1)
        elif re.search(r"d=>!d\|\|d>='2019-07-11'",content):
            name=label.split(']',1)[1] if ']' in label else '暗部组织'
            name='雾秋女子学院' if name in ('雾丘女学院','雾丘女子学院') else name
            content=re.sub(r"\(d=>!d\|\|d>='2019-07-11'\|\|d>='\d{4}-\d{2}-\d{2}'\)\(__mjuEvent.date\|\|''\)",f'__mjuEvent.placeReady({__import__("json").dumps(name,ensure_ascii=False)})',content)
        if '雾丘女学院' in label:e['comment']=label.replace('雾丘女学院','雾秋女子学院')
        e['content']=content.replace('雾丘女学院','雾秋女子学院').replace('雾丘女子学院','雾秋女子学院')
