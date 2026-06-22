import type { MetabaseCard } from "embedding-sdk-bundle/types/question";
import { utf8_to_b64url } from "metabase/utils/encoding";
import type { DatasetQuery } from "metabase-types/api";

import { resolveCardProp } from "./resolve-card-prop";

const DATASET_QUERY: DatasetQuery = {
  database: 1,
  type: "query",
  query: { "source-table": 2 },
};

const serialize = (card: object) => utf8_to_b64url(JSON.stringify(card));

describe("resolveCardProp", () => {
  it("parses a bare base64 string", () => {
    const card = resolveCardProp(serialize({ dataset_query: DATASET_QUERY }));

    expect(card?.dataset_query).toEqual(DATASET_QUERY);
  });

  it("parses a `/question#<base64>` prefixed string", () => {
    const card = resolveCardProp(
      "/question#" + serialize({ dataset_query: DATASET_QUERY }),
    );

    expect(card?.dataset_query).toEqual(DATASET_QUERY);
  });

  it("returns null for an unparseable string", () => {
    expect(resolveCardProp("not-a-real-card")).toBeNull();
  });

  it("maps a camelCase MetabaseCard object to a snake_case Card", () => {
    const input: MetabaseCard = {
      datasetQuery: DATASET_QUERY,
      visualization: "bar",
      visualizationSettings: { "graph.dimensions": ["x"] },
    };

    const card = resolveCardProp(input);

    expect(card).toMatchObject({
      dataset_query: DATASET_QUERY,
      display: "bar",
      visualization_settings: { "graph.dimensions": ["x"] },
    });
  });
});
