import { describe, expect, test } from "bun:test";
import { selectHomeProperties } from "./home-properties";

const rows = Array.from({ length: 7 }, (_, i) => ({
  id: i, status: "published", featured: i === 0, created_at: `2026-11-0${i + 1}T00:00:00Z`,
}));

describe("homepage property selection", () => {
  test("shows at most five properties", () => {
    expect(selectHomeProperties(rows)).toHaveLength(5);
  });
  test("prioritises featured listings then newest", () => {
    expect(selectHomeProperties(rows).map(row => row.id)).toEqual([0, 6, 5, 4, 3]);
  });
  test("never shows listings awaiting review", () => {
    expect(selectHomeProperties([{ ...rows[0], id: 10, status: "pending_review" }])).toEqual([]);
  });
  test("shows available properties without inventing missing listings", () => {
    expect(selectHomeProperties(rows.slice(0, 2))).toHaveLength(2);
  });
});