import {
  setupAdhocQueryMetadataEndpoint,
  setupCardDataset,
  setupCollectionByIdEndpoint,
  setupNotificationChannelsEndpoints,
} from "__support__/server-mocks";
import {
  mockGetBoundingClientRect,
  screen,
  waitForLoaderToBeRemoved,
  within,
} from "__support__/ui";
import { renderWithSDKProviders } from "embedding-sdk-bundle/test/__support__/ui";
import { createMockSdkConfig } from "embedding-sdk-bundle/test/mocks/config";
import { setupSdkState } from "embedding-sdk-bundle/test/server-mocks/sdk-init";
import type { MetabaseCard } from "embedding-sdk-bundle/types/question";
import { utf8_to_b64url } from "metabase/utils/encoding";
import {
  createMockCardQueryMetadata,
  createMockCollection,
  createMockDataset,
  createMockDatasetData,
} from "metabase-types/api/mocks";

import { TEST_COLUMN, TEST_DB, TEST_TABLE } from "./constants.spec";

export function addCardPropTests({
  Component,
}: {
  Component: (props: { card: string | MetabaseCard }) => React.ReactNode;
}) {
  describe("card prop", () => {
    const DATASET_QUERY = {
      database: TEST_DB.id,
      type: "query" as const,
      query: { "source-table": TEST_TABLE.id },
    };

    const CARD_STRING = utf8_to_b64url(
      JSON.stringify({ dataset_query: DATASET_QUERY }),
    );

    const CARD_OBJECT: MetabaseCard = {
      datasetQuery: DATASET_QUERY,
      visualization: "table",
      visualizationSettings: {},
    };

    async function setup(card: string | MetabaseCard) {
      const { state } = setupSdkState();

      setupNotificationChannelsEndpoints({ email: { configured: false } });
      setupAdhocQueryMetadataEndpoint(
        createMockCardQueryMetadata({ databases: [TEST_DB] }),
      );
      // Needs >1 row so Question.maybeResetDisplay doesn't force scalar.
      setupCardDataset({
        dataset: createMockDataset({
          data: createMockDatasetData({
            cols: [TEST_COLUMN],
            rows: [["Test Row"], ["Test Row 2"]],
          }),
        }),
      });
      setupCollectionByIdEndpoint({
        collections: [createMockCollection({ id: 1 })],
      });

      renderWithSDKProviders(<Component card={card} />, {
        componentProviderProps: { authConfig: createMockSdkConfig() },
        storeInitialState: state,
      });

      await waitForLoaderToBeRemoved();
    }

    beforeAll(() => {
      mockGetBoundingClientRect();
    });

    it("should render a visualization when given a serialized card string", async () => {
      await setup(CARD_STRING);

      expect(screen.getByTestId("query-visualization-root")).toBeVisible();
      expect(
        within(screen.getByTestId("table-root")).getByText(
          TEST_COLUMN.display_name,
        ),
      ).toBeVisible();
    });

    it("should render a visualization when given a card object", async () => {
      await setup(CARD_OBJECT);

      expect(screen.getByTestId("query-visualization-root")).toBeVisible();
      expect(
        within(screen.getByTestId("table-root")).getByText(
          TEST_COLUMN.display_name,
        ),
      ).toBeVisible();
    });
  });
}
