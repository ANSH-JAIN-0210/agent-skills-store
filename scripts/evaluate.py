"""Score externally collected, human-reviewed outcomes without running skills."""
import json,sys,statistics
from pathlib import Path
known={r['id']:r['sha256'] for r in json.loads(Path('skills/index/catalog.json').read_text(encoding='utf8'))}
groups={}
for line in sys.stdin:
    r=json.loads(line)
    if known[r['skill']]!=r['sha256'] or type(r['passed']) is not bool or r['milliseconds']<0:
        raise ValueError("Invalid outcome")
    key=(r['skill'],r['agent'],r['version'])
    groups.setdefault(key,[]).append(r)
for key,runs in groups.items():
    print(json.dumps(dict(target=key,runs=len(runs),passed=sum(r['passed'] for r in runs),medianMs=statistics.median(r['milliseconds'] for r in runs))))
