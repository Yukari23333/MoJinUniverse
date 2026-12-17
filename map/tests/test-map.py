from pathlib import Path
import json
from shapely.geometry import Polygon, Point
from shapely.ops import unary_union
R=Path(__file__).resolve().parents[1]
d=json.loads((R/'data/map/academy-city.json').read_text())['districts'];l=json.loads((R/'data/map/locations.json').read_text())['locations'];by={x['id']:x for x in d};p={x['id']:Polygon(x['polygon']) for x in d}
assert sorted(x['number'] for x in d)==list(range(1,24)); assert len(p)==23
assert all(v.is_valid and v.covers(Point(*by[k]['label'])) for k,v in p.items())
u=unary_union(list(p.values()));assert u.geom_type=='Polygon' and not u.interiors; assert abs(sum(v.area for v in p.values())-u.area)<1e-4
for k,v in p.items():
 assert sorted(by[k]['neighbors'])==sorted(o for o,w in p.items() if o!=k and w.boundary.intersection(v.boundary).length>1)
assert len({x['id'] for x in l})==len(l);assert sorted(x.get('referenceCode') for x in l if x.get('referenceCode'))==list('ABCDEFGHIJKLMNO')
for x in l:
 assert not x['district'] or x['district'] in by
 assert not x['parent'] or x['parent'] in {y['id'] for y in l}
 if x['point']:
  assert [k for k,v in p.items() if v.covers(Point(*x['point']))]==([x['district']] if x['district'] else [])
print('PASS: 23 valid districts, shared borders, no gaps or overlaps, 15 reference markers, location IDs and relationships')
