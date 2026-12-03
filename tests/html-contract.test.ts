import { readFileSync } from "node:fs";
import { JSDOM } from "jsdom";
import { describe, expect, it } from "vitest";
import { isRoute, ROUTES } from "../src/core/routes";

const html = readFileSync("index.html", "utf8");
const doc = new JSDOM(html).window.document;

describe("kontrak index.html ↔ TypeScript", () => {
  it("setiap route punya section dengan id yang sama", () => {
    for (const route of ROUTES) {
      const section = doc.getElementById(route);
      expect(section, `section #${route}`).not.toBeNull();
      expect(
        section?.hasAttribute("data-section"),
        `#${route} butuh data-section`,
      ).toBe(true);
    }
  });

  it("semua data-route bernilai route yang sah", () => {
    const values = [...doc.querySelectorAll("[data-route]")].map(
      (n) => n.getAttribute("data-route") ?? "",
    );

    expect(values.length).toBeGreaterThan(0);
    for (const value of values) {
      expect(isRoute(value), `data-route="${value}"`).toBe(true);
    }
  });

  it("elemen wajib project catalog ada dengan tipe yang benar", () => {
    const required: Record<string, string> = {
      "project-grid": "DIV",
      "project-filters": "DIV",
      "project-count": "P",
      "project-empty": "DIV",
      "project-error": "DIV",
      "project-reset": "BUTTON",
      "project-retry": "BUTTON",
    };

    for (const [id, tag] of Object.entries(required)) {
      expect(doc.getElementById(id)?.tagName, `#${id}`).toBe(tag);
    }
  });

  it("elemen wajib navbar dan versi ada", () => {
    expect(doc.getElementById("navbar")).not.toBeNull();
    expect(doc.getElementById("navMenu")).not.toBeNull();
    expect(doc.getElementById("menuToggle")).not.toBeNull();
    expect(doc.querySelector("[data-theme-toggle]")).not.toBeNull();
    expect(doc.querySelector("[data-app-version]")).not.toBeNull();
  });

  it("id unik di seluruh halaman", () => {
    const ids = [...doc.querySelectorAll("[id]")].map((n) => n.id);
    const duplicates = ids.filter((id, i) => ids.indexOf(id) !== i);

    expect(duplicates).toEqual([]);
  });

  it("skip link menunjuk ke elemen yang ada", () => {
    const target = doc.querySelector(".skip-link")?.getAttribute("href");

    expect(target).toBe("#main");
    expect(doc.getElementById("main")).not.toBeNull();
  });

  it("tautan eksternal memakai rel noopener", () => {
    for (const a of doc.querySelectorAll('a[target="_blank"]')) {
      expect(
        a.getAttribute("rel") ?? "",
        a.getAttribute("href") ?? "",
      ).toContain("noopener");
    }
  });

  it("tidak ada skrip inline yang dapat dieksekusi", () => {
    const inline = [...doc.querySelectorAll("script:not([src])")]
      .map((s) => s.getAttribute("type") ?? "text/javascript")
      // JSON-LD dan speculationrules adalah data, bukan skrip biasa.
      .filter(
        (type) => type !== "application/ld+json" && type !== "speculationrules",
      );

    expect(inline).toEqual([]);
  });

  it("skrip tema dimuat sinkron di head sebelum stylesheet utama", () => {
    const scripts = [...doc.head.querySelectorAll("script[src]")];
    const theme = scripts.find((s) =>
      s.getAttribute("src")?.endsWith("theme-boot.js"),
    );

    expect(theme, "theme-boot.js ada di <head>").toBeDefined();
    expect(theme?.hasAttribute("defer")).toBe(false);
    expect(theme?.hasAttribute("async")).toBe(false);
    expect(theme?.getAttribute("type")).not.toBe("module");

    const css = doc.head.querySelector('link[href$="main.css"]');
    expect(css, "main.css ada").not.toBeNull();
    const before = (theme?.compareDocumentPosition(css as Node) ?? 0) & 4; // 4 = css setelah theme
    expect(before).toBe(4);
  });
});
