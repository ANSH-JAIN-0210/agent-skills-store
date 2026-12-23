# Python 3.11+
Run pip install ./packages/python from the repository. Discovery uses the public registry by default. Pass registry_url to override it.

```python
from agentstore import AgentStore
print(AgentStore().skills.search(query="data analysis", limit=10))
```
Planning and installation use a trusted local CLI path with Node 24 and its bundled registry. See test_client.py. No PyPI release yet.
