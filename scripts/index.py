"""Read Git objects without running upstream code. Run from repository root."""
import collections, datetime, hashlib, json, os, pathlib, re, subprocess, yaml
P=pathlib.Path
repo='sickn33/antigravity-awesome-skills'
ref=os.getenv('SOURCE_COMMIT','5e2576fe813d68e492c53034889d00022c74f3e1')
assert re.fullmatch('[0-9a-f]{40}',ref)
src=P(os.getenv('SOURCE_DIR','.sources'))
screen=subprocess.Popen(['node','--import','tsx','scripts/screen.ts'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
rows={}
stats=collections.Counter()
buckets=collections.defaultdict(list)
def add(path,data,local=False,pick=None):
    name=P(path).parent.name
    raw=data.decode('utf8').replace('\r\n','\n')
    head,body=raw[4:].split('\n---\n',1)
    if not raw.startswith('---\n') or len(head)>16000 or len(body.strip())<350: return 'structure'
    m=yaml.load(head,Loader=yaml.CSafeLoader)
    if not re.fullmatch('[a-z0-9]+(?:-[a-z0-9]+)*',name) or len(name)>64 or m['name']!=name: return 'name'
    d=' '.join(m['description'].split())
    if not 20<=len(d)<=1024 or re.search(r'lorem ipsum|placeholder description|^todo\b',d,re.I): return 'description'
    if re.search(r'hunt-|attack|bug-bounty|ffuf|penetration|metasploit|recon-|windows-ad|dast-scanning|darpa-audit|pentest|offensive|exploit|red-team|malware|bypass|payload|injection-attack|reconnaissance|brute-force|credential-theft|cryptanalys|bioinformatics|wet-lab|pathogen|virus|hacking|phishing|jailbreak|password-crack|vulnerability|reverse-engineer',name+' '+d,re.I) or str(m.get('risk')).lower()=='critical':return 'excluded'
    if re.search(r'ignore (all )?previous instructions|curl [^\n]*\|\s*(ba)?sh|rm -rf /|BEGIN .*PRIVATE KEY',body,re.I):return 'flagged'
    license=str(m.get('license','unspecified'))
    tokens=re.findall(r'\w+',body.lower())
    grams=set(hashlib.blake2b(' '.join(t).encode(),digest_size=8).digest() for t in zip(tokens,tokens[1:],tokens[2:],tokens[3:],tokens[4:]))
    if len(grams)<55:return 'short'
    sig=sorted(grams)[:10]
    if name in rows or any(len(grams&g)>.78*len(grams|g) for s in sig for g in buckets[s]):return 'duplicates'
    for s in sig:buckets[s].append(grams)
    screen.stdin.write((json.dumps(dict(text=data.decode('utf8'),id=name))+'\n').encode())
    screen.stdin.flush()
    verdict=screen.stdout.readline().strip()
    if verdict!=b'pass':
        if local or not verdict:raise ValueError('screen failed')
        return 'runtimeRejected'
    cat=next((k for k,v in {'Frontend':'react|css|angular|vue|frontend|nextjs|tailwind|web-design','DevOps':'docker|kubernetes|deploy|cloud|aws|azure|terraform|devops|ci-cd','Data':'data|sql|mongo|analytics|pandas','AI & agents':'agent|llm|mcp|prompt|openai|rag-|gpt|ai-','Design':'design|figma|ux-|illustrat|image','Testing':'test|debug|qa-|playwright','Backend':'api|backend|server|node|auth|django|rust','Product':'market|content|product|seo|sales|business'}.items() if re.search(v,name)),'Tools')
    owner='ANSH-JAIN-0210/agent-skills-store' if local else repo
    revision=subprocess.check_output(['git','log','-1','--format=%H','--',path]).decode().strip() if local else ref
    if not revision or (local and subprocess.check_output(['git','show',revision+':'+path])!=data): raise ValueError('Commit originals before indexing')
    digest=hashlib.sha256(data).hexdigest()
    rows[name]=dict(id=name,description=d,category=cat,tags=name.split('-'),source=f'https://github.com/{owner}/blob/{revision}/{path}',commit=revision,maintainer=owner.split('/')[0],attribution=str(m.get('license_attribution') or m.get('source') or owner)[:600],license=license,licenseSource=str(m.get('license_source','')),sha256=digest,version='1.0.0' if local else ref[:12],validation='metadata',security='text-screened',evaluation='untested',compatibility='SKILL.md • agent untested',deprecated=False,installs=None,dependencies=m.get('metadata',{}).get('dependencies','').split() if local else [],original=local)
    if pick:
        rows[name].update(description=pick['summary'],category=pick['category'],license=pick['license'],licenseSource=f"https://github.com/{repo}/blob/{ref}/{pick['notice']}",attribution=repo+' contributors')
    return 'accepted'
for p in sorted(P('skills/original').glob('*/SKILL.md')):
    if add(p.as_posix(),p.read_bytes(),True)!='accepted': raise ValueError(p)
sources={repo:ref,'Jeffallan/claude-skills':'2a775921812cc1621a104c29adc2a72d0d243b9d'}
for repo,ref in sources.items():
    prefix='skills' if repo.startswith('sickn33') else 'plugin/skills'
    if prefix!='skills':src=P(os.getenv('SECOND_DIR','.sources/jeff'))
    if not src.exists():
        subprocess.run(['git','init',str(src)],check=True)
    git=['git','-C',str(src)]
    if subprocess.call(git+['cat-file','-e',ref],stderr=subprocess.DEVNULL):
        subprocess.run(['git','-C',str(src),'fetch','--depth=1','https://github.com/'+repo,ref],check=True)

    tree=subprocess.check_output(git+['ls-tree','-r',ref,prefix]).decode('utf8')
    proc=subprocess.Popen(git+['cat-file','--batch'],stdin=subprocess.PIPE,stdout=subprocess.PIPE)
    for line in tree.splitlines():
        desc,path=line.split('\t',1)
        mode,kind,oid=desc.split()
        if mode not in ('100644','100755') or not re.fullmatch(prefix+'/[^/]+/SKILL.md',path):continue
        proc.stdin.write((oid+'\n').encode())
        proc.stdin.flush()
        size=int(proc.stdout.readline().split()[2])
        data=proc.stdout.read(size)
        if proc.stdout.read(1)!=b'\n':raise ValueError('git stream')
        if size>=250000:stats['large']+=1;continue
        try: stats[add(path,data)]+=1
        except (ValueError,TypeError,KeyError,AttributeError,yaml.YAMLError):stats['invalid']+=1
    proc.stdin.close()
    if proc.wait():raise RuntimeError('git cat-file failed')
import urllib.request
curated=json.loads(P('skills/curated.json').read_text(encoding='utf8'))
for pick in curated:
    repo,ref,path=pick['repo'],pick['ref'],pick['path']
    if not re.fullmatch(r'[\w.-]+/[\w.-]+',repo) or not re.fullmatch('[a-f0-9]{40}',ref) or path.split('/')[-2:]!=[pick['id'],'SKILL.md']: raise ValueError(pick)
    base=f'https://raw.githubusercontent.com/{repo}/{ref}/'
    cached=P(os.getenv('CURATED_CACHE','.sources/curated'))/(pick['id']+'.md')
    if cached.exists() and hashlib.sha256(cached.read_bytes()).hexdigest()==pick['sha256']:
        data=cached.read_bytes()
    else:
        with urllib.request.urlopen(base+path,timeout=30) as stream: data=stream.read(250001)
    if len(data)>250000 or hashlib.sha256(data).hexdigest()!=pick['sha256']: raise ValueError(path)
    if not cached.exists():
        cached.parent.mkdir(parents=True,exist_ok=True)
        cached.write_bytes(data)
    result=add(path,data,pick=pick)
    if result!='accepted':raise ValueError((path,result))
    stats['accepted']+=1
screen.stdin.close()
if screen.wait():raise RuntimeError('screen failed')
out=P('skills/index')
out.mkdir(exist_ok=True,parents=True)
(out/'catalog.json').write_text(json.dumps(list(rows.values()),ensure_ascii=False),encoding='utf8')
(out/'originals.json').write_text(json.dumps({p.parent.name:p.read_text(encoding='utf8') for p in P('skills/original').glob('*/SKILL.md')}))
audit=dict(schema=1,synced=datetime.datetime.now(datetime.timezone.utc).isoformat(),sources=sources,curatedSources={p["repo"]:p["ref"] for p in curated},indexed=len(rows),uniqueIds=len(rows),metadataValidated=len(rows),textScanned=len(rows),licenseReviewed=0,executionTested=0,brokenLinks=None,external=dict(stats),licenses=collections.Counter(r['license'] for r in rows.values()))
(out/'audit.json').write_text(json.dumps(audit,indent=2))
print(str(audit)[:650])
