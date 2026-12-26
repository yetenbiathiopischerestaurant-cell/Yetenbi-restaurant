import { describe, expect, it } from "vitest";
import { titleWithCount } from "@/lib/tab-title";

describe("titleWithCount", () => {
  it("puts the count in front, replaces an old one and removes it at zero", () => {
    expect(titleWithCount("Verwaltung", 2)).toBe("(2) Verwaltung");
    expect(titleWithCount("(2) Verwaltung", 3)).toBe("(3) Verwaltung");
    expect(titleWithCount("(2) Verwaltung", 0)).toBe("Verwaltung");
  });

  // The title is empty for a moment while Next.js changes pages. Browsers trim document.title, so a result
  // that changes when trimmed is written again and again by the observer in LiveAlerts and freezes the tab.
  it.each(["", "(3)", "Verwaltung", "(1) Verwaltung"])("settles after one write for %j", (title) => {
    const written = titleWithCount(title, 3).trim();
    expect(titleWithCount(written, 3)).toBe(written);
  });
});
