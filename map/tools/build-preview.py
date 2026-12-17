from pathlib import Path
R=Path(__file__).resolve().parents[1]
core=(R/'src/map-core.js').read_text().replace('export function','function')
view=(R/'src/map-view.js').read_text().split('\n',1)[1].replace('export function','function')
city=(R/'data/map/academy-city.json').read_text(); book=(R/'data/map/locations.json').read_text(); css=(R/'assets/maps/map.css').read_text(); extra=(R/'data/map/district-details.json').read_text()
html=f'''<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MJU 学园都市地图</title><style>body{{margin:0;background:#10191e;padding:8px;}}{css}</style></head><body><main id="atlas"></main><script>{core}\n{view}\nwindow.atlas=mountMap(document.getElementById('atlas'),{city},{book},{extra});</script></body></html>'''
(R/'preview.html').write_text(html)
