// Optional read-only live check. No downloaded source is executed.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const rev=process.argv[2]||'r19';
const js=JSON.parse(read('local-output/'+rev+'/MoJinUniverse-0.32.0-'+rev+'-remote.json')).data.extensions.tavern_helper.scripts[0].content;
const m=JSON.parse(js.match(/void bootstrap\((.*)\);\n$/)[1]);
const hash=s=>createHash('sha256').update(s).digest('hex');
const S=Function(js.slice(0,js.indexOf('const escapeHTML'))+'return createService')()({fetch,crypto});
const {bundle}=await S.select(m,'testing');
for(const n of m.modules)assert.equal(hash(bundle.sources[n]),hash(read('local-output/'+rev+'/runtime/'+n+'.js')));
console.log('PASS 11 live modules reconstructed and verified');
for(const n of ['schema','mvu-loader']){
 const [,url,expected]=bundle.sources[n].match(/await pinnedImport\("[^"]+","([^"]+)","([a-f0-9]+)"\)/);
 const ok=await Promise.all(['testingcf.jsdelivr.net','cdn.jsdelivr.net'].map(async host=>{
   const response=await fetch(url.replace('testingcf.jsdelivr.net',host),{signal:AbortSignal.timeout(20000)});
   const body=await response.text(),valid=response.ok&&hash(body)===expected;
   console.log(n,host,response.status,valid);
   return valid;
 }));
 assert.ok(ok.some(Boolean));
}

