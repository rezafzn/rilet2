import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";
import { createPortal } from "react-dom";
import styles from "./Tooltip.module.css";

type Placement = "right" | "left" | "top" | "bottom";

interface TooltipRequest {
  text: string;
  anchor: HTMLElement;
  preferred?: Placement;
  truncateOnly?: boolean;
  clampContainer?: HTMLElement | null;
}

interface TooltipContextValue {
  show: (req: TooltipRequest, delayMs?: number) => void;
  hide: () => void;
}

const TooltipContext = createContext<TooltipContextValue | null>(null);

function isLabelTruncated(el: HTMLElement): boolean {
  if (el.scrollWidth > el.clientWidth + 1) {
    return true;
  }
  const range = document.createRange();
  range.selectNodeContents(el);
  return range.getBoundingClientRect().width > el.getBoundingClientRect().width + 0.5;
}

export function TooltipProvider({ children }: { children: ReactNode }) {
  const tipRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const activeAnchorRef = useRef<HTMLElement | null>(null);
  const [active, setActive] = useState<TooltipRequest | null>(null);
  const [visible, setVisible] = useState(false);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const hide = useCallback(() => {
    clearTimer();
    if (activeAnchorRef.current) {
      activeAnchorRef.current.removeAttribute("aria-describedby");
      activeAnchorRef.current = null;
    }
    setVisible(false);
    setActive(null);
  }, [clearTimer]);

  const show = useCallback(
    (req: TooltipRequest, delayMs = 500) => {
      clearTimer();
      const execute = () => {
        if (req.truncateOnly && !isLabelTruncated(req.anchor)) {
          hide();
          return;
        }
        if (activeAnchorRef.current && activeAnchorRef.current !== req.anchor) {
          activeAnchorRef.current.removeAttribute("aria-describedby");
        }
        activeAnchorRef.current = req.anchor;
        req.anchor.setAttribute("aria-describedby", "rilet-shared-tooltip");
        setActive(req);
        setVisible(true);
      };
      if (delayMs === 0) {
        execute();
      } else {
        timerRef.current = window.setTimeout(execute, delayMs);
      }
    },
    [clearTimer, hide]
  );

  useLayoutEffect(() => {
    if (!active || !visible || !tipRef.current) {
      return;
    }
    const tip = tipRef.current;
    tip.style.left = "0px";
    tip.style.top = "0px";
    const rect = active.anchor.getBoundingClientRect();
    const containerRight = active.clampContainer
      ? active.clampContainer.getBoundingClientRect().right
      : null;
    const anchorRight =
      containerRight !== null ? Math.min(rect.right, containerRight) : rect.right;
    const tipRect = tip.getBoundingClientRect();
    const gap = 10;
    const margin = 12;

    let placement: Placement = active.preferred ?? "top";
    if (placement === "right" && window.innerWidth - anchorRight < tipRect.width + gap + margin) {
      placement = "top";
    }
    if (placement === "left" && rect.left < tipRect.width + gap + margin) {
      placement = "top";
    }
    if (placement === "bottom" && rect.bottom + tipRect.height + gap + margin > window.innerHeight) {
      placement = "top";
    }

    tip.dataset.placement = placement;

    if (placement === "right") {
      const left = anchorRight + gap;
      const idealTop = rect.top + (rect.height - tipRect.height) / 2;
      const top = Math.max(margin, Math.min(idealTop, window.innerHeight - tipRect.height - margin));
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    } else if (placement === "left") {
      const left = Math.max(margin, rect.left - tipRect.width - gap);
      const idealTop = rect.top + (rect.height - tipRect.height) / 2;
      const top = Math.max(margin, Math.min(idealTop, window.innerHeight - tipRect.height - margin));
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
    } else if (placement === "bottom") {
      const left = Math.max(
        margin,
        Math.min(rect.left + (rect.width - tipRect.width) / 2, window.innerWidth - tipRect.width - margin)
      );
      const top = Math.min(rect.bottom + gap, window.innerHeight - tipRect.height - margin);
      const arrowX = Math.max(12, Math.min(rect.left + rect.width / 2 - left, tipRect.width - 12));
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
      tip.style.setProperty("--arrow-x", `${arrowX}px`);
    } else {
      const left = Math.max(
        margin,
        Math.min(rect.left + (rect.width - tipRect.width) / 2, window.innerWidth - tipRect.width - margin)
      );
      const top = Math.max(margin, rect.top - tipRect.height - gap);
      const arrowX = Math.max(12, Math.min(rect.left + rect.width / 2 - left, tipRect.width - 12));
      tip.style.left = `${left}px`;
      tip.style.top = `${top}px`;
      tip.style.setProperty("--arrow-x", `${arrowX}px`);
    }
  }, [active, visible]);

  useEffect(() => {
    const onScrollOrResize = () => hide();
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("scroll", onScrollOrResize, true);
    return () => {
      clearTimer();
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("scroll", onScrollOrResize, true);
    };
  }, [clearTimer, hide]);

  const value = useMemo<TooltipContextValue>(() => ({ show, hide }), [show, hide]);

  return (
    <TooltipContext.Provider value={value}>
      {children}
      {createPortal(
        <div
          id="rilet-shared-tooltip"
          ref={tipRef}
          className={`${styles.tooltip} ${visible ? styles.isVisible : ""}`}
          role="tooltip"
          aria-hidden={!visible}
        >
          {active?.text ?? ""}
        </div>,
        document.body
      )}
    </TooltipContext.Provider>
  );
}

export function useTooltip(): TooltipContextValue {
  const ctx = useContext(TooltipContext);
  if (!ctx) {
    throw new Error("useTooltip must be used inside TooltipProvider");
  }
  return ctx;
}
