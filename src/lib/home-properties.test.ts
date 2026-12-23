import { describe, test } from "node:test";
import { deepStrictEqual, strictEqual } from "node:assert";
import { selectHomeProperties } from "./home-properties";

const rows = Array.from({ length: 7 }, (_, i) => ({
  id: i, status: "published", featured: i === 0, created_at: `2026-11-0${i + 1}T00:00:00Z`,
}));

describe("homepage property selection", () => {
  test("shows every published property without a five property limit", () => {
    strictEqual(selectHomeProperties(rows).length, 7);
  });
  test("prioritises featured listings then newest", () => {
    deepStrictEqual(selectHomeProperties(rows).map(row => row.id), [0, 6, 5, 4, 3, 2, 1]);
  });
  test("never shows listings awaiting review", () => {
    const pending = { id: 10, featured: true, created_at: "2026-11-01T00:00:00Z", status: "pending_review" };
    deepStrictEqual(selectHomeProperties([pending]), []);
  });
  test("shows available properties without inventing missing listings", () => {
    strictEqual(selectHomeProperties(rows.slice(0, 2)).length, 2);
  });
});