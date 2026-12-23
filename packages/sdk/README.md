# @agentstore/sdk

Unpublished ESM candidate for Node 24. Build in the workspace using pnpm build. Tests live in ../../tests.

```
import { AgentStore } from '@agentstore/sdk'
console.log(await new AgentStore().skills.search({query: 'react'}))
```

Use Reader from @agentstore/sdk/browser for discovery only. Default HTTP service runs at localhost:4100. Installation uses the bundled snapshot regardless of registryUrl. Pass confirm:true only after reviewing source.
