import type { MetabaseCard } from "embedding-sdk-bundle/types/question";
import { deserializeCardFromQuery } from "metabase/common/utils/card";
import { utf8_to_b64url } from "metabase/utils/encoding";
import type { Card } from "metabase-types/api";

/**
 * Maps the public `card` prop (either a serialized question-URL hash string or a
 * {@link MetabaseCard} object) to the internal `deserializedCard` a question
 * component renders.
 *
 * Returns `null` for an unparseable string so the caller can render an error
 * state instead of crashing.
 */
export function resolveCardProp(input: string | MetabaseCard): Card | null {
  if (typeof input === "string") {
    // A card copied from a question URL hash (`/question#<base64>` or bare base64).
    try {
      return deserializeCardFromQuery(input);
    } catch {
      return null;
    }
  }

  // Round-trip a programmatically-built card through the same deserializer so we
  // reuse its `Card`-typed return without a cast.
  return deserializeCardFromQuery(
    "/question#" +
      utf8_to_b64url(
        JSON.stringify({
          dataset_query: input.datasetQuery,
          // Public-facing `visualization` maps to the internal card `display`.
          display: input.visualization,
          // Default to locking the chosen display so the query builder doesn't
          // reset it to a "sensible default" after results load. Consumers can
          // opt out with `displayIsLocked: false` (matching the URL hash field).
          displayIsLocked: input.displayIsLocked ?? true,
          visualization_settings: input.visualizationSettings,
        }),
      ),
  );
}
