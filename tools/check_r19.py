"""Run the r19 suite on the actual packaged scripts, not the stable templates."""
from build_r19 import ROOT,build
import subprocess

out=ROOT/'local-output/r19'
build(out)
def test(name,*args):
    subprocess.run(['node',f'tests/test-{name}.mjs',*args],cwd=ROOT,check=True)
test('r19')
for name in ('floor','save-migration','module-hub','card-manager','plot-scope'):
    script='plot-window' if name=='plot-scope' else name
    test(name,'local-output/r19/runtime/'+script+'.js','0.32.0-r19' if name=='plot-scope' else 'r19')

