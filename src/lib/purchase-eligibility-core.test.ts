import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  isOwnListing,
  ownListingReason,
  purchaseBlockReason,
} from "./purchase-eligibility-core.ts";

/**
 * Focused unit tests for the pure purchase-eligibility rules.
 *
 * Run with Node's built-in test runner (no extra dependency):
 *   node --test src/lib/purchase-eligibility-core.test.ts
 *
 * Node 24 strips the TypeScript types at load time. These cover the account
 * rule and the own-listing rule; the sign-in redirect and purchase-history
 * routing are exercised by the UI, not this pure module.
 */

describe("purchaseBlockReason (account-level eligibility)", () => {
  it("allows a regular buyer (role 'user')", () => {
    assert.equal(purchaseBlockReason({ role: "user" }), null);
  });

  it("allows an approved seller to purchase", () => {
    assert.equal(
      purchaseBlockReason({ role: "seller", sellerStatus: "approved" }),
      null
    );
  });

  it("blocks a seller whose application is not approved", () => {
    assert.notEqual(
      purchaseBlockReason({ role: "seller", sellerStatus: "pending" }),
      null
    );
    assert.notEqual(
      purchaseBlockReason({ role: "seller", sellerStatus: "rejected" }),
      null
    );
  });

  it("keeps admins blocked (unchanged permission)", () => {
    assert.notEqual(purchaseBlockReason({ role: "admin" }), null);
  });

  it("treats a rejected applicant (role reset to 'user') as a buyer", () => {
    assert.equal(
      purchaseBlockReason({ role: "user", sellerStatus: "rejected" }),
      null
    );
  });

  it("is eligible at the account level when no role is known (signed out); the UI redirects via `signedOut`", () => {
    assert.equal(purchaseBlockReason({}), null);
  });
});

describe("own-listing rule (seller cannot buy their own listing)", () => {
  it("blocks when the signed-in user is the listing's seller (sellerId)", () => {
    assert.equal(isOwnListing("u1", { sellerId: "u1" }), true);
    assert.notEqual(ownListingReason("u1", { sellerId: "u1" }), null);
  });

  it("blocks when ownership is carried on the embedded seller object", () => {
    assert.equal(isOwnListing("u1", { seller: { _id: "u1" } }), true);
  });

  it("allows buying another seller's listing", () => {
    assert.equal(isOwnListing("u1", { sellerId: "u2" }), false);
    assert.equal(ownListingReason("u1", { sellerId: "u2" }), null);
  });

  it("does not flag ownership when nobody is signed in", () => {
    assert.equal(isOwnListing(null, { sellerId: "u1" }), false);
    assert.equal(ownListingReason(undefined, { sellerId: "u1" }), null);
  });

  it("does not flag ownership when the listing has no seller id", () => {
    assert.equal(isOwnListing("u1", {}), false);
  });
});
