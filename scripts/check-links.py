"""Check GitHub source content sequentially, stopping on throttling."""
import hashlib,json,sys,time,urllib.request,urllib.error
from pathlib import Path
rows=json.loads(Path('skills/index/catalog.json').read_text(encoding='utf8'))
bad=checked=0
for row in rows[:int(sys.argv[1]) if len(sys.argv)>1 else None]:
    url=row["source"].replace("github.com/","raw.githubusercontent.com/").replace("/blob/","/")
    try:
        with urllib.request.urlopen(url,timeout=15) as response:
            if hashlib.sha256(response.read(1000001)).hexdigest()!=row["sha256"]:
                raise ValueError("content changed")
    except urllib.error.HTTPError as err:
        if err.code in (403,429):raise SystemExit("Throttled. Retry after "+str(err.headers.get("Retry-After")))
        print(row["id"],err)
        bad+=1
    except (OSError,ValueError) as err:
        print(row["id"],err)
        bad+=1
    checked+=1
    time.sleep(.5)
print(dict(checked=checked,failed=bad))
sys.exit(int(bad>0))
