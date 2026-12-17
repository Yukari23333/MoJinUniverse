"""Local r20. Both editions use the same source transformation and pinned base."""
from build_r19 import ROOT, build, read, once, revise, loader_code, NOTE, HASH
import argparse
from pathlib import Path

VERSION='0.32.0-r20'
NOTES='本地维护版。修正跳时中断、版本管理隔离、依赖加载与频道切换。使用固定 r18 世界书（协议 2）。请绑定随卡世界书并新开聊天。'

def transform(name,source):
    if name=='time-jump':
        return read(ROOT/'src/r20/time-jump.js')
    s=revise(name,source)
    if name in HASH:
        return once(s,read(ROOT/'loaders/r19-dependency.mjs'),read(ROOT/'loaders/r20-dependency.mjs'))
    if name!='book-manager':
        s=s.replace('0.32.0-r19',VERSION).replace(' · r19 · ',' · r20 · ')
    s=s.replace('__MOJIN_STARTUP_V2_R19__','__MOJIN_STARTUP_V2_R20__')
    s=s.replace('W.__MOJIN_RELEASE_UI__','window.__MJU_RELEASE_R20__')
    if name=='card-manager':
        s=once(s,NOTE,NOTES)
    if name=='book-manager':
        assert s.count('检查远程发布')==3
        s=s.replace('检查远程发布','获取本卡配套世界书（固定 r18）')
        s=once(s,'确认创建并绑定新版世界书？','确认创建并绑定所选配套世界书？')
    if name=='plot-window':
        s=once(s,'const token={owner:r,until:', 'const token={owner:r,jump:win.__MJU_TIME_JUMP__?.updateToken(),until:')
        start=s.index('  const jump=win.__MJU_TIME_JUMP__,settled=')
        end=s.index('  if(v?.stat_data)await syncWindow',start)
        body=s[start:end].replace('const jump=win.__MJU_TIME_JUMP__,settled=', 'const settled=')
        s=s[:start]+"""  const jump=win.__MJU_TIME_JUMP__;
  function finish(v,old){
"""+body+"""   return !!settled;
  }
  if(jump?.holdUpdate(v,old,owner?.jump,finish))return;
  finish(v,old);
"""+s[end:]
    return s

def bootstrap(code,recipes):
    s=loader_code(code,recipes)
    # Only modify the loader, never text inside the embedded line edits.
    head,tail=s.split('const localEdits=',1)
    edits,tail=tail.split(';\n',1)
    tail=tail.replace('0.32.0-r19',VERSION).replace('R19__','R20__').replace('r19','r20')
    tail=tail.replace('W.__MOJIN_RELEASE_UI__','window.__MJU_RELEASE_R20__')
    tail=once(tail,'return {valid,compatible,cmp,verified,','return {cache,valid,compatible,cmp,verified,')
    start=tail.index(' function toggleChannel()')
    end=tail.index(' const diagnostics=',start)
    tail=tail[:start]+read(ROOT/'loaders/r20-channel.mjs')+'\n'+tail[end:]
    return head+'const localEdits='+edits+';\n'+tail

def build_r20(out):
    build(out,version=VERSION,notes=NOTES,transform=transform,bootstrap=bootstrap)

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--output',type=Path,default=ROOT/'local-output/r20')
    build_r20(parser.parse_args().output)

