# @ansh-jain/agentstore-sdk

ESM package for Node 24. Build in the workspace using pnpm build. Tests live in ../../tests.

```
import { AgentStore } from '@ansh-jain/agentstore-sdk'
console.log(await new AgentStore().skills.search({query: 'react'}))
```

Use Reader from @ansh-jain/agentstore-sdk/browser for discovery only. Discovery defaults to https://agent-skills-store.onrender.com. Installation uses the bundled snapshot regardless of registryUrl. Pass confirm:true only after reviewing source.
