# Python 3.11+
Run pip install ./packages/python from the repository. With pnpm api running, use the following.

```python
from agentstore import AgentStore
print(AgentStore().skills.search(query="data analysis", limit=10))
```
Planning and installation use a trusted local CLI path with Node 24 and its bundled registry. See test_client.py. No PyPI release yet.
