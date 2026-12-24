"""Generate per-pin review signals. Never execute instructions or follow links."""
import collections, hashlib, json, os, re, subprocess
from pathlib import Path

out = Path('skills/index')
rows = json.loads((out/'catalog.json').read_bytes())
licenses = json.loads((out/'license-evidence.json').read_bytes())['entries']
rules = {
    'privileged commands': r'\b(?:sudo|runas|chmod\s+\+x)\b',
    'remote shell pipeline': r'\b(?:curl|wget)\b[^\n|]*\|\s*(?:sudo\s+)?(?:sh|bash|zsh)\b',
    'credential references': r'\b(?:api[_ -]?key|private[_ -]?key|password|access[_ -]?token|credentials?)\b',
    'deletion commands': r'\b(?:rm\s+-[rf]+|remove-item|drop\s+(?:database|table))\b',
    'package installation': r'\b(?:(?:npm|pnpm|pip3?|brew)\s+(?:install|add)|npx|uvx)\s',
    'external links': r'https?://',
    'relative resources': r'\]\((?:\.\.?/|(?:scripts|references|assets)/)',
}
entries = {}
counts = collections.Counter()
for owner, folder in [('sickn33',os.getenv('SOURCE_DIR','.sources')),('Jeffallan',os.getenv('SECOND_DIR','.sources/jeff')),('ANSH-JAIN-0210','.')]:
    group = [r for r in rows if r['maintainer']==owner]
    queries = [r['commit']+':'+r['source'].split('/blob/'+r['commit']+'/')[1] for r in group]
    import io
    stream = io.BytesIO(subprocess.check_output(['git','-C',folder,'cat-file','--batch'],input=('\n'.join(queries)+'\n').encode()))
    for row in group:
        _, kind, size = stream.readline().split()
        if kind != b'blob': raise ValueError(row['id'])
        row['data'] = stream.read(int(size))
        stream.read(1)
for row in rows:
    name = row['id']
    raw = row.get('data')
    if raw is None:
        raw = (Path(os.getenv('CURATED_CACHE','.sources/curated'))/(name+'.md')).read_bytes()
    if hashlib.sha256(raw).hexdigest()!=row['sha256']: raise ValueError(name)
    content = raw.decode('utf8')
    signals = [label for label,pattern in rules.items() if re.search(pattern, content, re.I)]
    counts.update(signals)
    entries[name] = dict(sha256=row['sha256'],signals=signals,licenseEvidence=licenses[name]['status'])
if len(entries)!=len(rows): raise ValueError('Duplicate ID')
(out/'reviews.json').write_text(json.dumps(dict(counts=counts,entries=entries),indent=2)+'\n',encoding='utf8',newline='\n')
print(len(entries),counts)
