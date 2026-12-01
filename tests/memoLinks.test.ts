import { describe, expect, it } from "vitest";
import { splitMemoLinks } from "../src/domain/memoLinks";

describe("memo links", () => {
  it("recognizes web URLs, email addresses, and phone numbers", () => {
    const parts = splitMemoLinks("Web https://example.com/path?q=1&x=2。 www.example.org, alice@example.com; 090-1234-5678");
    expect(parts.filter((part) => part.href).map((part) => [part.text, part.href])).toEqual([
      ["https://example.com/path?q=1&x=2", "https://example.com/path?q=1&x=2"],
      ["www.example.org", "https://www.example.org"],
      ["alice@example.com", "mailto:alice@example.com"],
      ["090-1234-5678", "tel:+819012345678"]
    ]);
    expect(parts.map((part) => part.text).join("")).toBe("Web https://example.com/path?q=1&x=2。 www.example.org, alice@example.com; 090-1234-5678");
  });

  it("stops a URL at Japanese punctuation without requiring a space", () => {
    const memo = "https://example.com/ticket。連絡先";
    const parts = splitMemoLinks(memo);
    expect(parts.filter((part) => part.href).map((part) => part.href)).toEqual(["https://example.com/ticket"]);
    expect(parts.map((part) => part.text).join("")).toBe(memo);
  });

  it("supports explicit mailto and tel schemes and leaves unsafe schemes as text", () => {
    const parts = splitMemoLinks("mailto:team@example.com tel:+1-202-555-0123 javascript:alert(1)");
    expect(parts.filter((part) => part.href).map((part) => part.href)).toEqual([
      "mailto:team@example.com",
      "tel:+12025550123"
    ]);
    expect(parts.map((part) => part.text).join("")).toBe("mailto:team@example.com tel:+1-202-555-0123 javascript:alert(1)");
  });

  it("keeps line breaks and ordinary memo text unchanged", () => {
    const memo = "1行目\n確認事項なし";
    expect(splitMemoLinks(memo)).toEqual([{ text: memo }]);
  });
});
