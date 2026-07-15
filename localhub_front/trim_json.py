import json
from pathlib import Path

files = [Path('src/data/부산_관광지.json'), Path('src/data/부산_쇼핑.json')]

for path in files:
    data = json.loads(path.read_text(encoding='utf-8'))
    if isinstance(data.get('items'), list):
        data['items'] = data['items'][:150]
        data['total'] = len(data['items'])
        path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
        print(f'{path}: {len(data["items"])} items')
