import { test as base, expect } from "@playwright/test";

interface LayoutOverflowFinding {
  type: string;
  tag: string;
  text: string;
  overflowPx: number;
}

export const test = base.extend<{
  assertNoHorizontalOverflow: () => Promise<void>;
}>({
  assertNoHorizontalOverflow: async ({ page }, use) => {
    await use(async () => {
      const findings = await page.evaluate((): LayoutOverflowFinding[] => {
        const issues: LayoutOverflowFinding[] = [];

        const docOverflow =
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth;
        if (docOverflow > 1) {
          issues.push({
            type: "document-overflow",
            tag: "html",
            text: "",
            overflowPx: Math.round(docOverflow),
          });
        }

        const elements = document.querySelectorAll(
          "div, p, span, a, button, code, h1, h2, h3, nav, header, li, label",
        );

        for (const el of elements) {
          const style = window.getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") {
            continue;
          }
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) {
            continue;
          }

          const isHorizScrollable =
            style.overflowX === "auto" || style.overflowX === "scroll";
          const isTruncated =
            style.textOverflow === "ellipsis" && style.overflowX === "hidden";

          if (!isHorizScrollable && !isTruncated && el.clientWidth > 0) {
            const overflowX = el.scrollWidth - el.clientWidth;
            if (overflowX > 2) {
              issues.push({
                type: "element-overflow-x",
                tag: el.tagName.toLowerCase(),
                text: (el.textContent || "").trim().slice(0, 50),
                overflowPx: Math.round(overflowX),
              });
            }
          }

          if (rect.right > window.innerWidth + 2) {
            issues.push({
              type: "viewport-bleed",
              tag: el.tagName.toLowerCase(),
              text: (el.textContent || "").trim().slice(0, 50),
              overflowPx: Math.round(rect.right - window.innerWidth),
            });
          }

          const parent = el.parentElement;
          if (parent) {
            const pStyle = window.getComputedStyle(parent);
            const hasBorder =
              parseFloat(pStyle.borderRightWidth) > 0 ||
              parseFloat(pStyle.borderLeftWidth) > 0;
            const pClippedOrScroll =
              pStyle.overflowX === "auto" ||
              pStyle.overflowX === "scroll" ||
              pStyle.overflowX === "hidden";
            if (hasBorder && !pClippedOrScroll) {
              const pRect = parent.getBoundingClientRect();
              const rightDiff = rect.right - pRect.right;
              const leftDiff = pRect.left - rect.left;
              if (rightDiff > 2 || leftDiff > 2) {
                issues.push({
                  type: "child-bleeds-border",
                  tag: el.tagName.toLowerCase(),
                  text: (el.textContent || "").trim().slice(0, 50),
                  overflowPx: Math.round(Math.max(rightDiff, leftDiff)),
                });
              }
            }
          }
        }

        return issues.slice(0, 10);
      });

      expect(findings, JSON.stringify(findings, null, 2)).toEqual([]);
    });
  },
});

export { expect };
