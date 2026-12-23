import { catalog } from "../../../packages/registry";
import Store from "./store";
export default function Page() {
  return (
    <Store
      rows={catalog.map(
        ({
          id,
          description,
          category,
          source,
          license,
          original,
          attribution,
          sha256,
        }) => ({
          id,
          description,
          category,
          source,
          license,
          original,
          attribution,
          sha256,
        }),
      )}
    />
  );
}
