"""Remote-only runtime. Character data, inline card and paired book stay at 0.33.0."""
import json, os, subprocess, tempfile
from pathlib import Path
from build_runtime import ROOT

V = '0.33.1'
REMOTE = f'MoJinUniverse-{V}-remote.json'
BASE = ROOT/'cards/0.33.0'

def verify(manifest):
    assert manifest['version']==V and manifest['cardVersion']=='0.33.0'
    with tempfile.TemporaryDirectory() as temp:
        env = dict(os.environ, MJU_FAST_OUT=temp)
        subprocess.run(['node','tools/build-fast.mjs','--ref='+manifest['ref']],env=env,cwd=ROOT,check=True)
        assert json.loads((Path(temp)/'candidate.json').read_bytes())==manifest
        assert (Path(temp)/'MoJinUniverse-fast-remote.json').read_bytes()==(ROOT/'cards'/V/REMOTE).read_bytes()

def export(manifest,output):
    verify(manifest)
    output.mkdir(parents=True,exist_ok=True)
    book=BASE/'MoJinUniverse-0.33.0-worldbook.json'
    for src in (ROOT/'cards'/V/REMOTE, BASE/'MoJinUniverse-0.33.0-inline.json', book):
        (output/src.name).write_bytes(src.read_bytes())
    return json.loads(book.read_bytes())
