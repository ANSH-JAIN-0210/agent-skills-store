"""Triage license evidence without treating labels as legal clearance."""
import collections, json, os, re, subprocess
from pathlib import Path

out = Path('skills/index')
rows = json.loads((out/'catalog.json').read_text(encoding='utf8'))
rules = {'MIT': ['permission is hereby granted', 'without restriction','the software is provided'],
         'Apache-2.0':['apache license','version 2.0','terms and conditions'],
         'CC-BY-4.0':['creativecommons.org/licenses/by/4.0/']}
evidence = {}
for name, ref in json.loads((out/'audit.json').read_text())['sources'].items():
    src = os.getenv('SOURCE_DIR','.sources') if name.startswith('sickn33') else os.getenv('SECOND_DIR','.sources/jeff')
    git = ['git','-C',src]
    files = subprocess.check_output(git+['ls-tree','-r',ref]).decode().splitlines()
    paths = {}
    for item in files:
        header,path=item.split('\t',1)
        if header.startswith('100') and re.fullmatch(r'(.*/)?LICENSE(-CONTENT|\.md|\.txt)?',path,re.I):
            paths[path]=header.split()[-1]
    read = subprocess.Popen(git+['cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    cache = {}
    for row in rows:
        if not row['source'].startswith('https://github.com/'+name+'/'): continue
        folder=row['source'].split(ref+'/')[1].rsplit('/',1)[0]
        path=next((folder+'/'+x for x in ('LICENSE','LICENSE.md','LICENSE.txt') if folder+'/'+x in paths),None)
        if not path and name.startswith('Jeffallan'): path='LICENSE'
        if not path and row['license']=='CC-BY-4.0':path='LICENSE-CONTENT'
        status='manual review'
        if path in paths:
            oid=paths[path]
            if oid not in cache:
                read.stdin.write((oid+'\n').encode())
                read.stdin.flush()
                size=int(read.stdout.readline().split()[-1])
                cache[oid]=' '.join(read.stdout.read(size).decode(errors='replace').lower().split())
                read.stdout.read(1)
            if row['license'] in rules and all(t in cache[oid] for t in rules[row['license']]):
                status='adjacent notice matches' if '/' in path else 'repository notice matches'
        evidence[row['id']]={'declared':row['license'],'status':status,'notice':path}
    read.stdin.close()
    if read.wait():raise RuntimeError('Git read failed')
for row in rows:
    if row['original']:evidence[row['id']]={'declared':row['license'],'status':'original','notice':'LICENSE'}
import urllib.request
notices={}
for pick in json.loads(Path('skills/curated.json').read_text()):
    url='https://raw.githubusercontent.com/'+pick['repo']+'/'+pick['ref']+'/'+pick['notice']
    if url not in notices:
        with urllib.request.urlopen(url,timeout=25) as stream:
            notices[url]=' '.join(stream.read(200000).decode(errors='replace').lower().split())
    if not all(t in notices[url] for t in rules[pick['license']]): raise ValueError(url)
    status='adjacent notice matches' if '/' in pick['notice'] else 'repository notice matches'
    evidence[pick['id']]={'declared':pick['license'],'status':status,'notice':url}
assert len(evidence)==len(rows)
summary=dict(collections.Counter(x['status'] for x in evidence.values()))
(out/'license-evidence.json').write_text(json.dumps(dict(summary=summary,entries=evidence),indent=2)+'\n')
print(summary)
