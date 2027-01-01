import { useCallback, useEffect, useRef, type RefObject } from "react";

const PAD = 12;

function isRowVisible(row: Element, treePanelClass: string): boolean {
  if (row.closest("[hidden]")) {
    return false;
  }
  let panel = row.closest(`.${treePanelClass}`);
  while (panel) {
    if (panel instanceof HTMLElement && panel.dataset.expanded === "false") {
      return false;
    }
    panel = panel.parentElement?.closest(`.${treePanelClass}`) ?? null;
  }
  return true;
}

export function useHorizontalTreeScroller(
  scrollRef: RefObject<HTMLElement | null>,
  treeRef: RefObject<HTMLElement | null>,
  classes: {
    row: string;
    label: string;
    panel: string;
    commitMeta?: string;
  },
  deps: readonly unknown[]
): () => void {
  const contentWidthRef = useRef(0);

  const applyPadding = useCallback(() => {
    const scrollEl = scrollRef.current;
    const treeEl = treeRef.current;
    if (!scrollEl || !treeEl) {
      return;
    }
    const availW = scrollEl.clientWidth - PAD;
    if (availW <= 0) {
      return;
    }
    if (contentWidthRef.current > availW) {
      const padRight = Math.max(PAD, contentWidthRef.current - (availW + scrollEl.scrollLeft - PAD));
      treeEl.style.paddingRight = `${padRight}px`;
    } else {
      treeEl.style.paddingRight = `${PAD}px`;
    }
  }, [scrollRef, treeRef]);

  const measure = useCallback(() => {
    const scrollEl = scrollRef.current;
    const treeEl = treeRef.current;
    if (!scrollEl || !treeEl) {
      return;
    }
    const availW = scrollEl.clientWidth - PAD;
    if (availW <= 0) {
      return;
    }
    const treeLeft = treeEl.getBoundingClientRect().left;
    const range = document.createRange();
    let maxNeeded = 0;

    treeEl.querySelectorAll(`.${classes.row}`).forEach((row) => {
      if (!isRowVisible(row, classes.panel)) {
        return;
      }
      const rowRect = row.getBoundingClientRect();
      const rowLeft = rowRect.left - treeLeft;
      const label = row.querySelector(`.${classes.label}`);
      let naturalRowW = rowRect.width;

      if (label) {
        const labelRect = label.getBoundingClientRect();
        range.selectNodeContents(label);
        const fullTextW = range.getBoundingClientRect().width;
        const chromeW = rowRect.width - labelRect.width;
        naturalRowW = Math.max(0, chromeW) + fullTextW;
      }

      if (classes.commitMeta) {
        const commitMeta = row.querySelector(`.${classes.commitMeta}`);
        if (commitMeta) {
          const metaExtra = commitMeta.scrollWidth - commitMeta.clientWidth;
          if (metaExtra > 0) {
            naturalRowW = Math.max(naturalRowW, rowRect.width + metaExtra);
          }
        }
      }

      maxNeeded = Math.max(maxNeeded, rowLeft + naturalRowW + PAD);
    });

    contentWidthRef.current = Math.ceil(maxNeeded);
    if (contentWidthRef.current > availW) {
      treeEl.style.width = `${contentWidthRef.current}px`;
    } else {
      treeEl.style.width = "100%";
    }
    applyPadding();
  }, [scrollRef, treeRef, classes.row, classes.label, classes.panel, classes.commitMeta, applyPadding]);

  useEffect(() => {
    const scrollEl = scrollRef.current;
    if (!scrollEl) {
      return;
    }
    scrollEl.addEventListener("scroll", applyPadding, { passive: true });
    let observer: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(() => measure());
      observer.observe(scrollEl);
    }
    return () => {
      scrollEl.removeEventListener("scroll", applyPadding);
      observer?.disconnect();
    };
  }, [scrollRef, applyPadding, measure]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => measure());
    return () => window.cancelAnimationFrame(frame);
  }, [measure, ...deps]);

  return measure;
}
