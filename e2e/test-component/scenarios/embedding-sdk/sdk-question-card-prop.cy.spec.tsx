import {
  InteractiveQuestion,
  StaticQuestion,
} from "@metabase/embedding-sdk-react";

import { SAMPLE_DB_ID } from "e2e/support/cypress_data";
import { SAMPLE_DATABASE } from "e2e/support/cypress_sample_database";
import { getSdkRoot } from "e2e/support/helpers/e2e-embedding-sdk-helpers";
import { mountSdkContent } from "e2e/support/helpers/embedding-sdk-component-testing";
import { signInAsAdminAndEnableEmbeddingSdk } from "e2e/support/helpers/embedding-sdk-testing";
import { mockAuthProviderAndJwtSignIn } from "e2e/support/helpers/embedding-sdk-testing/embedding-sdk-helpers";

const { ORDERS, ORDERS_ID } = SAMPLE_DATABASE;

// A serialized card string, like the hash of a question URL (`/question#<base64>`).
// The object→Card mapping of the `card` prop is unit-tested in resolve-card-prop.unit.spec.ts;
// here we verify the public prop renders an ad-hoc chart end-to-end.
const cardString = `/question#${btoa(
  JSON.stringify({
    dataset_query: {
      database: SAMPLE_DB_ID,
      type: "query",
      query: {
        "source-table": ORDERS_ID,
        aggregation: [["max", ["field", ORDERS.QUANTITY, null]]],
        breakout: [["field", ORDERS.PRODUCT_ID, null]],
        limit: 2,
      },
    },
    display: "table",
    visualization_settings: {},
  }),
)}`;

describe("scenarios > embedding-sdk > sdk-question card prop", () => {
  beforeEach(() => {
    signInAsAdminAndEnableEmbeddingSdk();

    cy.signOut();
    mockAuthProviderAndJwtSignIn();

    cy.intercept("POST", "/api/dataset").as("dataset");
  });

  it("InteractiveQuestion should render an ad-hoc question passed via the `card` prop", () => {
    mountSdkContent(<InteractiveQuestion card={cardString} />);

    cy.wait("@dataset").then(({ response }) => {
      expect(response?.statusCode).to.equal(202);
    });

    getSdkRoot().within(() => {
      cy.findByTestId("visualization-root").should("be.visible");

      cy.findByText("Product ID").should("be.visible");
      cy.findByText("Max of Quantity").should("be.visible");
    });
  });

  it("StaticQuestion should render an ad-hoc question passed via the `card` prop", () => {
    mountSdkContent(<StaticQuestion card={cardString} />);

    cy.wait("@dataset").then(({ response }) => {
      expect(response?.statusCode).to.equal(202);
    });

    getSdkRoot().within(() => {
      cy.findByTestId("visualization-root").should("be.visible");

      cy.findByText("Product ID").should("be.visible");
      cy.findByText("Max of Quantity").should("be.visible");
    });
  });
});
