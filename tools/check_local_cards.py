"""Independent of the online channel. Build each local revision before testing."""
import subprocess
from build_r19 import ROOT,build
from build_r20 import build_r20

def test(name,*args):
    subprocess.run(['node',f'tests/test-{name}.mjs',*args],cwd=ROOT,check=True)

for revision,builder in [('r19',build),('r20',build_r20)]:
    print('Checking local',revision,flush=True)
    builder(ROOT/'local-output'/revision)
    test('r19',revision)
    if revision=='r20':test('r20')
    for name in ('floor','save-migration','module-hub','card-manager','plot-scope'):
        script='plot-window' if name=='plot-scope' else name
        test(name,f'local-output/{revision}/runtime/{script}.js','0.32.0-'+revision if name=='plot-scope' else 'r19')

