"""Local Chrome, no live chat, network or model needed."""
import os,sys
revision=sys.argv[1] if len(sys.argv)>1 else 'r19'
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
floor=(root/'local-output'/revision/'runtime/floor.js').read_text(encoding='utf8')
dep=(root/f'loaders/{revision}-dependency.mjs').read_text(encoding='utf8')
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True)
    page=browser.new_page()
    page.set_content('<main class="mojin-floor-avatars"><div class="mes_text"><p></p></div></main>')
    page.add_style_tag(content='\n'.join(floor[floor.index('/* MJU dialogue'):].splitlines()[:13]))
    page.add_script_tag(content=floor[floor.index('export function dialogueLabel'):floor.index('export function abilityLabel')].replace('export ',''))
    for width in [320,390,844,1280]:
        page.set_viewport_size(dict(width=width,height=844))
        page.evaluate("""()=>{
          const p=document.querySelector('p');
          for(const player of [false,true]){
            p.innerHTML='【'+('长姓名'.repeat(9))+'】：「<strong>强调</strong>'+('很长的对白'.repeat(70))+'」';
            const html=p.innerHTML,first=p.firstChild;
            const chip=document.createElement('span');chip.className='mojin-floor-speaker';chip.innerHTML='<span class="mojin-floor-avatar">人</span>';
            const r=renderDialogueParagraph(p,dialogueParts(p.textContent),chip,player);
            const [a,n,b]=r.view.map(x=>x.getBoundingClientRect());
            if(n.bottom>b.top||a.left<0||a.right>innerWidth||b.right>innerWidth||b.left<0||
                (player?a.left<b.right:a.right>b.left)||!p.querySelector('strong')||p.textContent.includes('【'))throw Error('layout');
            restoreDialogueParagraph(r);
            if(p.innerHTML!==html||p.firstChild!==first)throw Error('restore');
          }
        }""")
    page.add_script_tag(content=dep)
    page.evaluate("""async()=>{
      const storage=new Map(),src='export const value=19';
      Object.defineProperty(window,'localStorage',{value:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}});
      window.digest=async t=>t===src?'ok':'bad';
      let calls=0;
      window.fetch=async url=>{calls++;return new Response(url.includes('testingcf')?'invalid':src)};
      const run=()=>pinnedImport('test','https://testingcf.jsdelivr.net/gh/test','ok');
      if((await run()).value!==19||calls!==2)throw Error('fallback');
      if((await run()).value!==19||calls!==2)throw Error('cache');
      storage.clear();window.fetch=async()=>new Response('bad');
      try{await run()}catch(e){if(e.message.includes('校验失败'))return;throw e}
      throw Error('tampering');
    }""")
    browser.close()
print('PASS Chrome dialogue layout/restore at 320,390,844,1280 and dependency mirror/cache/tamper')

