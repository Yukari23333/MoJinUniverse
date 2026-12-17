#!/usr/bin/env python3
"""Build a local inline card from a canonical dataset; no Git or release actions."""
import argparse, collections, json, pathlib, re, subprocess
ROOT=pathlib.Path(__file__).resolve().parents[1]
MODULES=['mvu-loader','schema','plot-window','opening','status-bar','book-manager','card-manager','floor','module-hub','save-migration']
def compact(v):return json.dumps(v,ensure_ascii=False,separators=(',',':'))
def build(input_file,output_file,check=True):
 db=json.loads((ROOT/'data/chapters.json').read_text());events=db['events'];meta=db['chapters'];ids=[e['id'] for e in events];byid={e['id']:e for e in events};assert len(byid)==len(ids);assert set(meta)=={id[:3] for id in ids}
 done=set();active=set()
 def visit(id):
  if id in active:raise ValueError('cycle: '+id)
  if id in done:return
  active.add(id)
  for p in byid[id]['prerequisites']:visit(p)
  active.remove(id);done.add(id)
 for id in ids:visit(id)
 days=collections.defaultdict(list)
 for e in events:days[e['date']].append(e)
 syn={day:[[e['id'][:3],e['title'],e['synopsis']] for e in sorted(ls,key=lambda e:e['synopsisOrder'])] for day,ls in days.items()}
 x=json.loads(pathlib.Path(input_file).read_text());d=x['data'];entries=d['character_book']['entries'];scripts=d['extensions']['tavern_helper']['scripts'];assert d['character_version']==db['cardVersion'];assert len(scripts)==len(MODULES)
 observed={};chapter_ids=[]
 for entry in entries:
  name=entry['comment'];m=re.match(r'\[(\d{6})\]',name);c=re.match(r'\[篇章([A-Z]{3})\]',name)
  if c:chapter_ids.append(c[1])
  if not m:continue
  def sync(match):
   id,title,body=match[1],match[2],match[3];e=byid[id];assert id not in observed and id[4:10]==m[1];assert title==e['title'],f'title mismatch: {id}'
   observed[id]=m[1];old={};other=[]
   for line in body.splitlines(keepends=True):
    ref=re.match(r'      - 前提事件　([A-Z]{3}-\d{6}-[A-Z]+)「.*?」(.*?)(?:\n|$)',line)
    if ref:old[ref[1]]=ref[2]
    else:other.append(line)
   # Keep only hard prerequisites from canonical graph; keep original reason suffix if supplied.
   notes=''.join(f'      - 前提事件　{p}「{byid[p]["title"]}」{old.get(p,"")}\n' for p in e['prerequisites'])
   return f'  - 事件: "{id} · {title}"\n    内容:\n'+notes+''.join(other)
  entry['content']=re.sub(r'(?m)^  - 事件: "([A-Z]{3}-\d{6}-[A-Z]+) · (.*?)"\n    内容:\n([\s\S]*?)(?=^<%|\Z)',sync,entry['content'])
 assert set(observed)==set(ids),(len(observed),len(ids));assert set(chapter_ids)==set(meta)
 contract={'events':dict(sorted(observed.items())),'chapters':sorted(chapter_ids),'rules':db['bookRules']}
 # Preserve the contract's canonical chapter order from the source book; set equality was checked.
 contract['chapters']=sorted(chapter_ids)
 values={'EVENT_IDS':ids,'CHAPTER_IDS':list(meta),'TIMELINE':[[e['id'],e['time'],e['prerequisites'],e['span']] for e in events],'META':meta,'PRE_EVENTS':[e['id'] for e in events if e['phase']=='pre'],'EVENT_CAST':{e['id']:e['cast'] for e in events},'EVENT_CAST_NAME_OVERRIDES':{e['id']:e['castNameOverride'] for e in events if 'castNameOverride' in e},'CHRONOLOGY':db['chronology'],'OPENING_CHAPTERS':db['openingChapters'],'DAY_SYNOPSIS':syn,'BOOK_CONTRACT':contract,'ARC_NAMES':{k:v['name'] for k,v in meta.items()},'EVENT_TITLES':{e['id']:e['title'] for e in events}}
 for name,script in zip(MODULES,scripts):
  template=(ROOT/'src/templates'/f'{name}.mjs.in').read_text();code=re.sub(r'/\*@DATA:([A-Z_]+)@\*/',lambda m:compact(values[m[1]]),template).replace('@@BOOK_REVISION@@',db['bookRevision']);assert '/*@DATA:' not in code
  if check:subprocess.run(['node','--input-type=module','--check'],input=code,text=True,check=True,capture_output=True)
  script['content']=code
 marker=[e for e in entries if e['comment']=='[变量]变量列表'];assert len(marker)==1
 marker[0]['content']=re.sub(r'【MJU·世界书修订：[^】]+】','【MJU·世界书修订：'+db['bookRevision']+'】',marker[0]['content']);assert '【MJU·世界书修订：'+db['bookRevision']+'】' in marker[0]['content']
 d['character_book']['extensions']['mju_book_revision']=db['bookRevision'];pathlib.Path(output_file).write_text(json.dumps(x,ensure_ascii=False,indent=2)+'\n');print(f'Built {len(events)} events / {len(entries)} entries / {len(scripts)} scripts')
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('input');p.add_argument('output');a=p.parse_args();build(a.input,a.output)
