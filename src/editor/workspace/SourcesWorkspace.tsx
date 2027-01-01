import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent as ReactFocusEvent,
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type ReactNode
} from "react";
import {
  CheckIcon,
  ChevronLeftIcon,
  CopyIcon,
  DownloadIcon,
  UploadIcon
} from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import { readStorage, writeStorage } from "../toolbar/data";
import dwStyles from "./DesignWorkspace.module.css";
import quizStyles from "../quiz/QuizWorkspace.module.css";
import type { CitationDraft } from "./CitationDialog";
import { sourceUrl } from "./citationUrl";
import { contributorName } from "./citationDetails";
import type { ProjectRecord } from "../home/data";
import { AutoWaveGradient } from "./AutoWaveGradient";
import { EntryList, SourceTypesModal } from "./SourcesPanels";
import {
  filterPaperEntries,
  PapersManager,
  PapersMetricsBar,
  type MetricFilter
} from "./PapersManager";
import {
  buildAutoUnionPath,
  buildBibtexForEntries,
  buildChromeTabPath,
  CITATION_STYLES,
  createCitationEntry,
  DEFAULT_STYLE,
  DEFAULT_TABS,
  FILTER_OPTIONS,
  filterEntries,
  formatBibliographyText,
  makeEntryKey,
  parseImportFile,
  SORT_OPTIONS,
  sortEntries,
  SOURCE_CONFIG,
  SOURCES_STORAGE_KEY,
  type CitationEntry,
  type CitationStyleDef,
  type CitationTabDef,
  type FilterKey,
  type SortDirection,
  type SortField,
  type SourceTypeDef
} from "./sourcesData";
import styles from "./SourcesWorkspace.module.css";

const CitationDialog = lazy(async () => ({ default: (await import("./CitationDialog")).CitationDialog }));

interface SourcesWorkspaceProps {
  onBack?: (() => void) | undefined;
  chatToggle?: ReactNode | undefined;
  mode?: "sources" | "papers" | undefined;
  projects?: ProjectRecord[] | undefined;
  projectId?: string | undefined;
}

type PopoverName = "style" | "sort" | "filter" | null;

interface FeedbackState {
  message: string;
  type: "success" | "error";
}

interface PopoverCoords {
  top: number;
  left: number;
}

interface AnimState {
  l: number;
  r: number;
  tl: number;
  tr: number;
  dir: number;
  amber: number;
  tAmber: number;
  ready: boolean;
  raf: number;
  lastTime: number;
  bounds: Bounds | null;
}

interface Bounds {
  w: number;
  h: number;
  yTop: number;
  yBase: number;
  rt: number;
  rb: number;
  shelfLeft: number;
  shelfRight: number;
  activeLeft: number;
  activeRight: number;
  targetAmber: number;
  wrapW: number;
  wrapH: number;
  stageOffsetX: number;
  pillLeft: number;
  pillRight: number;
  pillTop: number;
  pillBottom: number;
}

function getBaseAmberWidth(): number {
  return typeof window !== "undefined" && window.innerWidth <= 560 ? 30 : 40;
}

export function SourcesWorkspace({
  onBack,
  chatToggle,
  mode = "sources",
  projects = [],
  projectId
}: SourcesWorkspaceProps) {
  const isPapers = mode === "papers";
  const workspaceRef = useRef<HTMLElement | null>(null);
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const autoClipPathRef = useRef<SVGPathElement | null>(null);
  const autoUnionSvgRef = useRef<SVGSVGElement | null>(null);
  const autoUnionStrokeRef = useRef<SVGPathElement | null>(null);
  const buttonsWrapRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pillRef = useRef<HTMLFormElement | null>(null);
  const amberFillRef = useRef<SVGPathElement | null>(null);
  const amberStrokeRef = useRef<SVGPathElement | null>(null);
  const amberDotsRef = useRef<(SVGCircleElement | null)[]>([]);
  const shelfFillRef = useRef<SVGPathElement | null>(null);
  const shelfStrokeRef = useRef<SVGPathElement | null>(null);
  const activeFillRef = useRef<SVGPathElement | null>(null);
  const activeStrokeRef = useRef<SVGPathElement | null>(null);
  const overflowBtnRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileImportRef = useRef<HTMLInputElement | null>(null);
  const styleBtnRef = useRef<HTMLButtonElement | null>(null);
  const sortBtnRef = useRef<HTMLButtonElement | null>(null);
  const filterBtnRef = useRef<HTMLButtonElement | null>(null);
  const styleMenuRef = useRef<HTMLDivElement | null>(null);
  const sortMenuRef = useRef<HTMLDivElement | null>(null);
  const filterMenuRef = useRef<HTMLDivElement | null>(null);
  const amberHoveredRef = useRef(false);
  const modalOpenRef = useRef(false);
  const activeIndexRef = useRef(0);
  const isAutoRef = useRef(true);
  const animRef = useRef<AnimState>({
    l: 0,
    r: 0,
    tl: 0,
    tr: 0,
    dir: 1,
    amber: 40,
    tAmber: 40,
    ready: false,
    raf: 0,
    lastTime: 0,
    bounds: null
  });

  const [tabs, setTabs] = useState<CitationTabDef[]>(() =>
    DEFAULT_TABS.map((tab) => ({ ...tab }))
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [pendingUrl, setPendingUrl] = useState<URL | null>(null);
  const [placeholderPrev, setPlaceholderPrev] = useState<string | null>(null);
  const [placeholderDir, setPlaceholderDir] = useState(1);
  const [placeholderKey, setPlaceholderKey] = useState(0);
  const [placeholderEntered, setPlaceholderEntered] = useState(true);
  const [activeStyle, setActiveStyle] = useState<CitationStyleDef>(DEFAULT_STYLE);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>("asc");
  const [activeFilters, setActiveFilters] = useState<Set<FilterKey>>(() => new Set());
  const [openPopover, setOpenPopover] = useState<PopoverName>(null);
  const [popoverCoords, setPopoverCoords] = useState<
    Partial<Record<Exclude<PopoverName, null>, PopoverCoords>>
  >({});
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState | null>(null);
  const [metricFilter, setMetricFilter] = useState<MetricFilter>("all");
  const [paperSearch, setPaperSearch] = useState("");
  const [fileScope, setFileScope] = useState<string>("all");
  const [selectedPaperIds, setSelectedPaperIds] = useState<Set<string>>(() => new Set());
  const [entries, setEntries] = useState<CitationEntry[]>(() => {
    const saved = readStorage<CitationEntry[]>(SOURCES_STORAGE_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });

  const activeTab = tabs[activeIndex] ?? (DEFAULT_TABS[0] as CitationTabDef);
  const activeSource = activeTab.source;
  const isAuto = activeSource === "auto";
  const autoClipId = "cite-auto-union-clip";
  const [mountAutoLayer, setMountAutoLayer] = useState(isAuto);
  const [autoVisualOn, setAutoVisualOn] = useState(isAuto);

  useEffect(() => {
    if (isAuto) {
      setMountAutoLayer(true);
      const raf = window.requestAnimationFrame(() => {
        setAutoVisualOn(true);
      });
      return () => window.cancelAnimationFrame(raf);
    }
    setAutoVisualOn(false);
    return undefined;
  }, [isAuto]);
  const activeConfig = SOURCE_CONFIG[activeSource] ?? {
    label: activeTab.label,
    placeholder: "Enter or Paste a URL"
  };

  useEffect(() => {
    writeStorage(SOURCES_STORAGE_KEY, entries);
  }, [entries]);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
    isAutoRef.current = (tabs[activeIndex]?.source ?? "auto") === "auto";
  }, [activeIndex, tabs]);

  useEffect(() => {
    modalOpenRef.current = modalOpen;
  }, [modalOpen]);

  useEffect(() => {
    return () => {
      if (animRef.current.raf) {
        window.cancelAnimationFrame(animRef.current.raf);
      }
    };
  }, []);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 1800);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const showFeedback = useCallback((message: string, type: "success" | "error" = "success") => {
    setFeedback({ message, type });
  }, []);

  const tooltip = useTooltip();
  const tip = (text: string) => ({
    onMouseEnter: (event: ReactMouseEvent<HTMLElement>) =>
      tooltip.show({ text, anchor: event.currentTarget, preferred: "bottom" }),
    onFocus: (event: ReactFocusEvent<HTMLElement>) =>
      tooltip.show({ text, anchor: event.currentTarget, preferred: "bottom" }, 0),
    onMouseLeave: tooltip.hide,
    onBlur: tooltip.hide
  });

  const prefersReducedMotion = useCallback(() => {
    return (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  const measureBounds = useCallback((): Bounds | null => {
    const workspace = workspaceRef.current;
    const stage = stageRef.current;
    const pill = pillRef.current;
    const wrap = buttonsWrapRef.current;
    const lastTab = tabRefs.current[tabs.length - 1];
    const currentTab = tabRefs.current[activeIndexRef.current];
    if (!workspace || !stage || !pill || !wrap || !lastTab || !currentTab) {
      return null;
    }

    const stageRect = stage.getBoundingClientRect();
    if (stageRect.width <= 0 || stageRect.height <= 0) {
      return null;
    }

    const pillRect = pill.getBoundingClientRect();
    const wrapContainer = stageWrapRef.current;
    const wrapRect = wrapContainer ? wrapContainer.getBoundingClientRect() : stageRect;
    const cs = window.getComputedStyle(workspace);
    const rt = Number.parseFloat(cs.getPropertyValue("--tab-rt")) || 14;
    const rb = Number.parseFloat(cs.getPropertyValue("--tab-rb")) || 13;
    const wrapLeft = wrap.offsetLeft;
    const yTop = 0.5;
    const yBase = Math.max(24, pillRect.top - stageRect.top) + 0.5;
    const shelfLeft = wrapLeft;
    const shelfRight = wrapLeft + lastTab.offsetLeft + lastTab.offsetWidth;
    const activeLeft = wrapLeft + currentTab.offsetLeft;
    const activeRight = activeLeft + currentTab.offsetWidth;
    const pillRadius = pillRect.height / 2;
    const pillFlatRight = pillRect.right - stageRect.left - pillRadius;
    const maxAmber = Math.max(24, pillFlatRight - shelfRight - rb - 4);
    const baseAmber = Math.min(getBaseAmberWidth(), maxAmber);
    const expand = amberHoveredRef.current || modalOpenRef.current ? 6 : 0;
    const targetAmber = Math.min(baseAmber + expand, maxAmber);

    return {
      w: stageRect.width,
      h: stageRect.height,
      yTop,
      yBase,
      rt,
      rb,
      shelfLeft,
      shelfRight,
      activeLeft,
      activeRight,
      targetAmber,
      wrapW: wrapRect.width,
      wrapH: wrapRect.height,
      stageOffsetX: stageRect.left - wrapRect.left,
      pillLeft: pillRect.left - wrapRect.left + 0.5,
      pillRight: pillRect.right - wrapRect.left - 0.5,
      pillTop: pillRect.top - wrapRect.top + 0.5,
      pillBottom: pillRect.bottom - wrapRect.top - 0.5
    };
  }, [tabs.length]);

  const drawSvg = useCallback((m: Bounds) => {
    const svg = svgRef.current;
    const amberFill = amberFillRef.current;
    const amberStroke = amberStrokeRef.current;
    const shelfFill = shelfFillRef.current;
    const shelfStroke = shelfStrokeRef.current;
    const activeFill = activeFillRef.current;
    const activeStroke = activeStrokeRef.current;
    const overflowBtn = overflowBtnRef.current;
    const anim = animRef.current;
    if (!svg || !amberFill || !amberStroke || !shelfFill || !shelfStroke || !activeFill || !activeStroke) {
      return;
    }

    svg.setAttribute("viewBox", `0 0 ${m.w} ${m.h}`);

    const amberLeft = Math.max(m.shelfLeft + 4, m.shelfRight - 24);
    const amberRight = m.shelfRight + anim.amber;
    const amberGeom = buildChromeTabPath(amberLeft, amberRight, m.yTop, m.yBase - 0.5, m.rt, m.rb, {
      fillBottom: m.yBase
    });
    amberFill.setAttribute("d", amberGeom.fillD);
    amberStroke.setAttribute("d", amberGeom.strokeD);

    const dotX = m.shelfRight + anim.amber * 0.5;
    const midY = (m.yTop + m.yBase) * 0.5;
    const dotGap = m.h < 38 ? 5.2 : 6;
    const offsets = [-dotGap, 0, dotGap];
    offsets.forEach((dy, idx) => {
      const dot = amberDotsRef.current[idx];
      if (dot) {
        dot.setAttribute("cx", String(dotX));
        dot.setAttribute("cy", String(midY + dy));
      }
    });

    if (overflowBtn) {
      overflowBtn.style.left = `${m.shelfRight}px`;
      overflowBtn.style.width = `${Math.max(24, anim.amber + m.rb)}px`;
    }

    const shelfGeom = buildChromeTabPath(m.shelfLeft, m.shelfRight, m.yTop, m.yBase, m.rt, m.rb, {
      fillBottom: m.yBase
    });
    shelfFill.setAttribute("d", shelfGeom.fillD);
    shelfStroke.setAttribute("d", shelfGeom.strokeD);

    const activeGeom = buildChromeTabPath(anim.l, anim.r, m.yTop, m.yBase, m.rt, m.rb, {
      fillBottom: m.yBase + 2.5,
      tail: 1.5
    });
    activeFill.setAttribute("d", activeGeom.fillD);
    activeStroke.setAttribute("d", activeGeom.strokeD);

    const autoActive = isAutoRef.current;
    activeFill.style.opacity = autoActive ? "0" : "1";
    activeStroke.style.opacity = autoActive ? "0" : "1";

    const unionD = buildAutoUnionPath(
      m.stageOffsetX + anim.l,
      m.stageOffsetX + anim.r,
      0.5,
      m.pillTop,
      m.rt,
      m.rb,
      m.pillLeft,
      m.pillRight,
      m.pillBottom
    );
    autoClipPathRef.current?.setAttribute("d", unionD);
    autoUnionSvgRef.current?.setAttribute("viewBox", `0 0 ${m.wrapW} ${m.wrapH}`);
    autoUnionStrokeRef.current?.setAttribute("d", unionD);
  }, []);

  const stepAnim = useCallback(
    (now: number) => {
      const anim = animRef.current;
      const m = anim.bounds;
      if (!m) {
        anim.raf = 0;
        anim.lastTime = 0;
        return;
      }

      const dt = Math.min(0.05, (now - (anim.lastTime || now)) / 1000);
      anim.lastTime = now;
      const reduced = prefersReducedMotion();
      const kLead = 26;
      const kTrail = 16;
      const kLeft = anim.dir < 0 ? kLead : kTrail;
      const kRight = anim.dir > 0 ? kLead : kTrail;

      const fL = reduced ? 1 : 1 - Math.exp(-kLeft * dt);
      const fR = reduced ? 1 : 1 - Math.exp(-kRight * dt);
      const fA = reduced ? 1 : 1 - Math.exp(-22 * dt);

      anim.l += (anim.tl - anim.l) * fL;
      anim.r += (anim.tr - anim.r) * fR;
      anim.amber += (anim.tAmber - anim.amber) * fA;

      drawSvg(m);

      const done =
        Math.abs(anim.tl - anim.l) < 0.08 &&
        Math.abs(anim.tr - anim.r) < 0.08 &&
        Math.abs(anim.tAmber - anim.amber) < 0.08;

      if (done) {
        anim.l = anim.tl;
        anim.r = anim.tr;
        anim.amber = anim.tAmber;
        drawSvg(m);
        anim.raf = 0;
        anim.lastTime = 0;
      } else {
        anim.raf = window.requestAnimationFrame(stepAnim);
      }
    },
    [drawSvg, prefersReducedMotion]
  );

  const syncGeometry = useCallback(
    (snap = false) => {
      const m = measureBounds();
      if (!m) {
        return;
      }
      const anim = animRef.current;
      anim.bounds = m;
      if (m.activeLeft !== anim.tl) {
        anim.dir = m.activeLeft > anim.l ? 1 : -1;
      }
      anim.tl = m.activeLeft;
      anim.tr = m.activeRight;
      anim.tAmber = m.targetAmber;

      if (!anim.ready || snap || prefersReducedMotion()) {
        anim.ready = true;
        anim.l = anim.tl;
        anim.r = anim.tr;
        anim.amber = anim.tAmber;
        drawSvg(m);
        return;
      }

      if (!anim.raf) {
        anim.lastTime = performance.now();
        anim.raf = window.requestAnimationFrame(stepAnim);
      }
    },
    [drawSvg, measureBounds, prefersReducedMotion, stepAnim]
  );

  const setAmberTone = useCallback((active: boolean) => {
    amberFillRef.current?.setAttribute("fill", active ? "#cf7904" : "#e5880a");
    amberStrokeRef.current?.setAttribute("stroke", active ? "#b86b00" : "#c47200");
  }, []);

  useLayoutEffect(() => {
    syncGeometry(!animRef.current.ready);
  }, [activeIndex, tabs, syncGeometry]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }
    let lastW = stage.getBoundingClientRect().width;
    const ro = new ResizeObserver(() => {
      const nextW = stage.getBoundingClientRect().width;
      if (nextW > 0 && Math.abs(nextW - lastW) > 0.5) {
        lastW = nextW;
        syncGeometry(true);
      }
    });
    ro.observe(stage);

    let cancelled = false;
    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) {
          lastW = stage.getBoundingClientRect().width;
          syncGeometry(true);
        }
      });
    }

    return () => {
      cancelled = true;
      ro.disconnect();
    };
  }, [syncGeometry]);

  useEffect(() => {
    if (placeholderEntered) {
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      setPlaceholderEntered(true);
    });
    const timer = window.setTimeout(() => {
      setPlaceholderPrev(null);
    }, 320);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, [placeholderEntered, placeholderKey]);

  const computePopoverCoords = useCallback((name: Exclude<PopoverName, null>) => {
    const btn =
      name === "style" ? styleBtnRef.current : name === "sort" ? sortBtnRef.current : filterBtnRef.current;
    const menu =
      name === "style" ? styleMenuRef.current : name === "sort" ? sortMenuRef.current : filterMenuRef.current;
    if (!btn || !menu) {
      return;
    }
    const align = name === "style" ? "left" : "right";
    const rect = btn.getBoundingClientRect();
    const mRect = menu.getBoundingClientRect();
    const margin = 12;
    const gap = 8;
    const width = mRect.width || (name === "style" ? 316 : 196);
    const height = mRect.height || 180;

    let left = align === "right" ? rect.right - width : rect.left;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));
    let top = rect.bottom + gap;
    if (top + height > window.innerHeight - margin && rect.top > height + margin) {
      top = rect.top - height - gap;
    }
    setPopoverCoords((prev) => {
      const current = prev[name];
      if (current && current.top === top && current.left === left) {
        return prev;
      }
      return { ...prev, [name]: { top, left } };
    });
  }, []);

  const togglePopover = useCallback(
    (name: Exclude<PopoverName, null>) => {
      setOpenPopover((prev) => {
        if (prev === name) {
          return null;
        }
        computePopoverCoords(name);
        return name;
      });
    },
    [computePopoverCoords]
  );

  useLayoutEffect(() => {
    if (!openPopover) {
      return;
    }
    computePopoverCoords(openPopover);
  }, [openPopover, computePopoverCoords]);

  useEffect(() => {
    if (!openPopover) {
      return;
    }
    const onResize = () => computePopoverCoords(openPopover);
    const onClickOutside = (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (!target) {
        return;
      }
      if (
        styleMenuRef.current?.contains(target) ||
        sortMenuRef.current?.contains(target) ||
        filterMenuRef.current?.contains(target) ||
        styleBtnRef.current?.contains(target) ||
        sortBtnRef.current?.contains(target) ||
        filterBtnRef.current?.contains(target)
      ) {
        return;
      }
      setOpenPopover(null);
    };
    window.addEventListener("resize", onResize);
    document.addEventListener("click", onClickOutside);
    return () => {
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", onClickOutside);
    };
  }, [openPopover, computePopoverCoords]);

  const closeModal = useCallback(
    (restoreFocus = true) => {
      setModalOpen(false);
      modalOpenRef.current = false;
      syncGeometry();
      setAmberTone(amberHoveredRef.current);
      if (restoreFocus) {
        overflowBtnRef.current?.focus();
      }
    },
    [setAmberTone, syncGeometry]
  );

  const openModal = useCallback(() => {
    setOpenPopover(null);
    setModalOpen(true);
    modalOpenRef.current = true;
    syncGeometry();
    setAmberTone(true);
  }, [setAmberTone, syncGeometry]);

  useEffect(() => {
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }
      if (modalOpen) {
        closeModal(true);
        return;
      }
      if (openPopover) {
        const focusTarget =
          openPopover === "style"
            ? styleBtnRef.current
            : openPopover === "sort"
              ? sortBtnRef.current
              : filterBtnRef.current;
        setOpenPopover(null);
        focusTarget?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, openPopover, closeModal]);

  const selectTab = useCallback(
    (index: number, nextPlaceholder?: string, focusTab = false) => {
      const prevTab = tabs[activeIndexRef.current];
      const prevPlaceholder = prevTab
        ? (SOURCE_CONFIG[prevTab.source]?.placeholder ?? "Enter or Paste a URL")
        : "Enter or Paste a URL";
      const targetTab = tabs[index];
      const resolvedNext =
        nextPlaceholder ??
        (targetTab ? (SOURCE_CONFIG[targetTab.source]?.placeholder ?? "Enter or Paste a URL") : prevPlaceholder);
      const direction = index > activeIndexRef.current ? 1 : -1;

      setActiveIndex(index);
      activeIndexRef.current = index;
      isAutoRef.current = (targetTab?.source ?? "auto") === "auto";

      if (resolvedNext !== prevPlaceholder) {
        if (prefersReducedMotion()) {
          setPlaceholderPrev(null);
          setPlaceholderEntered(true);
        } else {
          setPlaceholderPrev(prevPlaceholder);
          setPlaceholderDir(direction);
          setPlaceholderKey((prev) => prev + 1);
          setPlaceholderEntered(false);
        }
      }

      if (focusTab) {
        window.requestAnimationFrame(() => tabRefs.current[index]?.focus());
      }
    },
    [tabs, prefersReducedMotion]
  );

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      selectTab((index + 1) % tabs.length, undefined, true);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      selectTab((index - 1 + tabs.length) % tabs.length, undefined, true);
    } else if (event.key === "Home") {
      event.preventDefault();
      selectTab(0, undefined, true);
    } else if (event.key === "End") {
      event.preventDefault();
      selectTab(tabs.length - 1, undefined, true);
    }
  };

  const handleSelectExtraSource = useCallback((item: SourceTypeDef) => {
    if (typeof item.tabIndex === "number") {
      if (item.tabIndex === 1) {
        setTabs((prev) =>
          prev.map((tab, idx) =>
            idx === 1 ? { ...tab, source: "website", label: "Website" } : tab
          )
        );
      }
      selectTab(item.tabIndex, item.placeholder, false);
    } else {
      setTabs((prev) =>
        prev.map((tab, idx) =>
          idx === 1 ? { ...tab, source: item.key, label: item.label } : tab
        )
      );
      selectTab(1, item.placeholder, false);
    }
    closeModal(false);
    inputRef.current?.focus();
    showFeedback(`Source switched to ${item.label}.`, "success");
  }, [selectTab, closeModal, showFeedback]);

  const handleCloseModal = useCallback(() => closeModal(true), [closeModal]);

  const handleRemoveEntry = useCallback((entry: CitationEntry) => {
    setEntries((prev) => prev.filter((item) => item.id !== entry.id));
    showFeedback(`Removed "${entry.title}".`, "success");
  }, [showFeedback]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const raw = inputValue.trim();
    if (!raw) {
      inputRef.current?.focus();
      showFeedback(`Please enter a ${activeConfig.label.toLowerCase()} reference first.`, "error");
      return;
    }
    const url = sourceUrl(raw);
    if (url) {
      setFeedback(null);
      setPendingUrl(url);
      return;
    }
    if (activeSource === "website") {
      inputRef.current?.focus();
      showFeedback("Enter a valid website URL.", "error");
      return;
    }
    const inferredSource =
      activeSource === "auto"
        ? /\b10\.\d{4,9}\//i.test(raw)
          ? "journal"
          : /^\s*(?:isbn[:\s-]*)?(?:\d[\d\s-]{8,}\d|[\d\s-]{9,}[xX])\s*$/i.test(raw)
            ? "book"
            : "preformatted"
        : activeSource;
    saveEntry(createCitationEntry(raw, inferredSource, activeFilters));
  };

  const saveCitation = (fields: CitationDraft) => {
    if (!pendingUrl) return;
    const entry = createCitationEntry(inputValue, fields.source, activeFilters);
    delete entry.doi;
    const title = fields.title.trim();
    const year = fields.year ? Number(fields.year) : null;
    const doi = fields.doi.trim().replace(/^https?:[/]{2}(?:dx\.)?doi\.org[/]/i, "");
    saveEntry({
      ...entry,
      key: makeEntryKey(title, year, entry.addedAt),
      title,
      year,
      authors: fields.contributors.filter(person => person.role === "author").map(contributorName),
      contributors: fields.contributors,
      details: fields.details,
      venue: fields.venue.trim(),
      url: pendingUrl.href,
      ...(doi && { doi })
    });
    setPendingUrl(null);
  };

  const saveEntry = (entry: CitationEntry) => {
    const taggedEntry: CitationEntry = projectId
      ? { ...entry, projectIds: [projectId] }
      : entry;
    setEntries((prev) => [taggedEntry, ...prev]);
    showFeedback("Citation added");
    setInputValue("");
  };

  const handleToggleProject = useCallback((entryId: string, targetProjectId: string) => {
    setEntries((prev) =>
      prev.map((item) => {
        if (item.id !== entryId) {
          return item;
        }
        const current = Array.isArray(item.projectIds) ? item.projectIds : [];
        const exists = current.includes(targetProjectId);
        return {
          ...item,
          projectIds: exists
            ? current.filter((id) => id !== targetProjectId)
            : [...current, targetProjectId]
        };
      })
    );
  }, []);

  const handleBulkAssignProject = useCallback(
    (entryIds: string[], targetProjectId: string) => {
      const idSet = new Set(entryIds);
      setEntries((prev) =>
        prev.map((item) => {
          if (!idSet.has(item.id)) {
            return item;
          }
          const current = Array.isArray(item.projectIds) ? item.projectIds : [];
          if (current.includes(targetProjectId)) {
            return item;
          }
          return {
            ...item,
            projectIds: [...current, targetProjectId]
          };
        })
      );
      showFeedback(`Assigned ${entryIds.length} paper${entryIds.length === 1 ? "" : "s"} to file.`);
    },
    [showFeedback]
  );

  const handleBulkRemove = useCallback(
    (entryIds: string[]) => {
      const idSet = new Set(entryIds);
      setEntries((prev) => prev.filter((item) => !idSet.has(item.id)));
      showFeedback(`Removed ${entryIds.length} citation${entryIds.length === 1 ? "" : "s"}.`);
    },
    [showFeedback]
  );

  const handleCopyEntry = useCallback(
    async (entry: CitationEntry) => {
      const text = formatBibliographyText([entry], activeStyle);
      try {
        await navigator.clipboard.writeText(text);
        showFeedback("Citation copied");
      } catch {
        showFeedback("Could not copy citation.", "error");
      }
    },
    [activeStyle, showFeedback]
  );

  const handleFileImport = (file: File | undefined) => {
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      const rawImported = parseImportFile(file.name, content, activeSource);
      const imported = projectId
        ? rawImported.map((entry) => ({ ...entry, projectIds: [projectId] }))
        : rawImported;
      if (imported.length > 0) {
        setEntries((prev) => [...imported, ...prev]);
        showFeedback(
          `Imported ${imported.length} citation${imported.length > 1 ? "s" : ""} from "${file.name}" (${activeStyle.short}).`,
          "success"
        );
      } else {
        showFeedback(`Queued "${file.name}" for ${activeStyle.short} import.`, "success");
      }
    };
    reader.readAsText(file);
  };

  const visibleEntries = useMemo(
    () => sortEntries(filterEntries(entries, activeFilters), sortField, sortDir),
    [entries, activeFilters, sortField, sortDir]
  );

  useEffect(() => {
    setSelectedPaperIds((prev) => {
      if (prev.size === 0) {
        return prev;
      }
      const existing = new Set(entries.map((item) => item.id));
      const next = new Set<string>();
      for (const id of prev) {
        if (existing.has(id)) {
          next.add(id);
        }
      }
      return next.size === prev.size ? prev : next;
    });
  }, [entries]);

  const filteredPaperEntries = useMemo(
    () =>
      isPapers
        ? filterPaperEntries(visibleEntries, projects, paperSearch, metricFilter, fileScope)
        : [],
    [isPapers, visibleEntries, projects, paperSearch, metricFilter, fileScope]
  );

  const allVisibleSelected =
    filteredPaperEntries.length > 0 &&
    filteredPaperEntries.every((entry) => selectedPaperIds.has(entry.id));

  const handleToggleSelectAllPapers = useCallback(() => {
    if (allVisibleSelected) {
      setSelectedPaperIds((prev) => {
        const next = new Set(prev);
        for (const entry of filteredPaperEntries) {
          next.delete(entry.id);
        }
        return next;
      });
    } else {
      setSelectedPaperIds((prev) => {
        const next = new Set(prev);
        for (const entry of filteredPaperEntries) {
          next.add(entry.id);
        }
        return next;
      });
    }
  }, [allVisibleSelected, filteredPaperEntries]);

  const handleToggleSelectPaper = useCallback((id: string) => {
    setSelectedPaperIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }, []);

  const hasLocalPaperFilters =
    paperSearch.trim().length > 0 || metricFilter !== "all" || fileScope !== "all";

  const handleResetPaperFilters = useCallback(() => {
    setPaperSearch("");
    setMetricFilter("all");
    setFileScope("all");
  }, []);

  const handleCopyBib = async () => {
    const payload = formatBibliographyText(visibleEntries, activeStyle);
    try {
      await navigator.clipboard.writeText(payload);
    } catch {
      showFeedback("Could not copy bibliography.", "error");
      return;
    }
    showFeedback("Bibliography copied");
  };

  const handleExportBib = () => {
    const bib = buildBibtexForEntries(visibleEntries, activeStyle);
    const blob = new Blob([bib], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "sources.bib";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    showFeedback("Exported sources.bib.", "success");
  };

  const handleSortSelect = useCallback((field: SortField) => {
    let nextDir: SortDirection = "asc";
    if (sortField === field) {
      nextDir = sortDir === "asc" ? "desc" : "asc";
      setSortDir(nextDir);
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    const label = SORT_OPTIONS.find((opt) => opt.field === field)?.label ?? field;
    showFeedback(`Sorted by ${label} (${nextDir === "asc" ? "ascending" : "descending"}).`, "success");
  }, [sortField, sortDir, showFeedback]);

  const handleToggleFilter = useCallback((key: FilterKey) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  const styleItems = useMemo(
    () =>
      CITATION_STYLES.map((style) => {
        const selected = style.id === activeStyle.id;
        return (
          <button
            key={style.id}
            type="button"
            role="option"
            className={styles.citePopoverItem}
            aria-selected={selected}
            onClick={() => {
              setActiveStyle(style);
              setOpenPopover(null);
              styleBtnRef.current?.focus();
            }}
          >
            <span className={styles.citePopoverItemText}>
              {style.boldPrefix ? <strong>{style.boldPrefix}</strong> : null}
              {style.labelRest}
            </span>
            <span className={styles.checkSlot}>{selected ? <CheckIcon size={13} /> : null}</span>
          </button>
        );
      }),
    [activeStyle.id]
  );

  const sortItems = useMemo(
    () =>
      SORT_OPTIONS.map((option) => {
        const isActive = sortField === option.field;
        return (
          <button
            key={option.field}
            type="button"
            role="menuitem"
            className={`${styles.citePopoverItem} ${isActive ? styles.isSortActive : ""}`}
            data-sort-dir={isActive ? sortDir : undefined}
            onClick={() => handleSortSelect(option.field)}
          >
            <span>{option.label}</span>
            <span className={styles.sortArrows} aria-hidden="true">
              <svg
                width="13"
                height="13"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path className={styles.arrowUp} d="M5 6.5 8 3.5l3 3" />
                <path className={styles.arrowDown} d="M5 9.5 8 12.5l3-3" />
              </svg>
            </span>
          </button>
        );
      }),
    [sortField, sortDir, handleSortSelect]
  );

  const filterItems = useMemo(
    () =>
      FILTER_OPTIONS.map((option) => {
        const checked = activeFilters.has(option.key);
        return (
          <button
            key={option.key}
            type="button"
            role="menuitemcheckbox"
            className={styles.citePopoverItem}
            aria-checked={checked}
            onClick={() => handleToggleFilter(option.key)}
          >
            <span>{option.label}</span>
            <span className={styles.checkSlot}>{checked ? <CheckIcon size={13} /> : null}</span>
          </button>
        );
      }),
    [activeFilters, handleToggleFilter]
  );

  const shiftPx = 22 * placeholderDir;

  return (
    <section
      ref={workspaceRef}
      className={`${dwStyles.fileWorkspace} ${styles.sourcesWorkspace}`}
      aria-label={isPapers ? "Papers" : "sources.bib"}
    >
      {pendingUrl && (
        <Suspense fallback={<div role="status" className={`${quizStyles.toast} ${quizStyles.toastVisible}`}>Opening citation…</div>}>
          <CitationDialog url={pendingUrl} initialSource={isAuto ? "website" : activeSource}
            onCancel={() => setPendingUrl(null)} onSave={saveCitation} />
        </Suspense>
      )}
      {!isPapers ? (
        <header className={dwStyles.dwHeader}>
          <div className={dwStyles.dwHeaderLeft}>
            {onBack ? (
              <button
                type="button"
                className={dwStyles.dwBackBtn}
                aria-label="Back to document"
                {...tip("Back to document")}
                onClick={onBack}
              >
                <ChevronLeftIcon size={15} />
              </button>
            ) : null}
            <span className={dwStyles.dwTitle}>sources.bib</span>
          </div>
          <div className={dwStyles.dwHeaderActions}>
            <button
              type="button"
              className={`${dwStyles.dwBtn} ${dwStyles.dwBtnGhost}`}
              {...tip("Export bibliography as .bib")}
              onClick={handleExportBib}
            >
              <DownloadIcon size={13} />
              <span>Export</span>
            </button>
            <button
              type="button"
              className={`${dwStyles.dwBtn} ${dwStyles.dwBtnPrimary}`}
              {...tip("Copy formatted bibliography to clipboard")}
              onClick={() => void handleCopyBib()}
            >
              <CopyIcon size={13} />
              <span>Copy bibliography</span>
            </button>
          </div>
          {chatToggle ? <div className={dwStyles.dwChatToggleSlot}>{chatToggle}</div> : null}
        </header>
      ) : null}

      <div
        className={`${styles.citeShell} ${isPapers ? styles.citeShellFlush : ""}`}
        role="region"
        aria-label="Citation entry bar"
      >
        <div ref={stageWrapRef} className={styles.citeStageWrap}>
          <svg className={styles.autoClipDefs} aria-hidden="true">
            <defs>
              <clipPath id={autoClipId} clipPathUnits="userSpaceOnUse">
                <path ref={autoClipPathRef} />
              </clipPath>
            </defs>
          </svg>
          {mountAutoLayer ? (
            <AutoWaveGradient
              clipPathId={autoClipId}
              visible={autoVisualOn}
              onExited={() => setMountAutoLayer(false)}
            />
          ) : null}
          {mountAutoLayer ? (
            <svg
              ref={autoUnionSvgRef}
              className={`${styles.autoUnionSvg} ${autoVisualOn ? styles.autoUnionSvgVisible : ""}`}
              aria-hidden="true"
            >
              <path
                ref={autoUnionStrokeRef}
                fill="none"
                stroke="rgba(154, 174, 255, 0.42)"
                strokeWidth="1"
              />
            </svg>
          ) : null}
          <div className={`${styles.tabZone} ${isAuto ? styles.tabZoneAuto : ""}`}>
          <span className={styles.citeLabel}>Cite</span>

          <div ref={stageRef} className={styles.tabsStage}>
            <svg ref={svgRef} className={styles.tabsSvg} aria-hidden="true">
              <path ref={amberFillRef} fill="#e5880a" />
              <path
                ref={amberStrokeRef}
                fill="none"
                stroke="#c47200"
                strokeWidth="1"
                strokeLinecap="butt"
              />
              <g fill="#ffffff">
                <circle
                  ref={(el) => {
                    amberDotsRef.current[0] = el;
                  }}
                  cx="0"
                  cy="0"
                  r="2"
                />
                <circle
                  ref={(el) => {
                    amberDotsRef.current[1] = el;
                  }}
                  cx="0"
                  cy="0"
                  r="2"
                />
                <circle
                  ref={(el) => {
                    amberDotsRef.current[2] = el;
                  }}
                  cx="0"
                  cy="0"
                  r="2"
                />
              </g>

              <path ref={shelfFillRef} fill="#f4f4f6" />
              <path
                ref={shelfStrokeRef}
                fill="none"
                stroke="#cfcfd4"
                strokeWidth="1"
                strokeLinecap="butt"
              />

              <path ref={activeFillRef} fill="#ffffff" />
              <path
                ref={activeStrokeRef}
                fill="none"
                stroke="#cfcfd4"
                strokeWidth="1"
                strokeLinecap="butt"
              />
            </svg>

            <button
              ref={overflowBtnRef}
              type="button"
              className={styles.amberHit}
              aria-haspopup="dialog"
              aria-expanded={modalOpen}
              aria-controls="sourceTypesModal"
              aria-label="More source types"
              {...tip("More source types")}
              onMouseEnter={(event) => {
                tip("More source types").onMouseEnter(event);
                amberHoveredRef.current = true;
                syncGeometry();
                setAmberTone(true);
              }}
              onMouseLeave={() => {
                tooltip.hide();
                amberHoveredRef.current = false;
                syncGeometry();
                setAmberTone(modalOpenRef.current);
              }}
              onClick={(event) => {
                event.stopPropagation();
                tooltip.hide();
                if (modalOpen) {
                  closeModal(true);
                } else {
                  openModal();
                }
              }}
            />

            <div
              ref={buttonsWrapRef}
              className={styles.tabsButtons}
              role="tablist"
              aria-label="Source type"
            >
              {tabs.map((tab, index) => {
                const selected = index === activeIndex;
                const hideSep = activeIndex === index || activeIndex === index + 1;
                return (
                  <div key={tab.id} style={{ display: "contents" }}>
                    <button
                      ref={(el) => {
                        tabRefs.current[index] = el;
                      }}
                      id={tab.id}
                      type="button"
                      role="tab"
                      className={`${styles.tabBtn} ${tab.source === "auto" ? styles.tabBtnAuto : ""}`}
                      aria-selected={selected}
                      aria-controls="cite-panel"
                      tabIndex={selected ? 0 : -1}
                      data-label={tab.label}
                      onClick={() => selectTab(index)}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                    >
                      <span>{tab.label}</span>
                    </button>
                    {index < tabs.length - 1 && (
                      <span
                        className={`${styles.tabSep} ${hideSep ? styles.isHidden : ""}`}
                        aria-hidden="true"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <form
          ref={pillRef}
          id="cite-panel"
          className={`${styles.urlPill} ${isAuto ? styles.urlPillAuto : ""}`}
          role="tabpanel"
          aria-labelledby={activeTab.id}
          noValidate
          onSubmit={handleSubmit}
        >
          <div className={styles.inputSlot}>
            <div
              className={`${styles.placeholderViewport} ${inputValue.length > 0 ? styles.isEmptyHidden : ""}`}
              aria-hidden="true"
            >
              {placeholderPrev !== null && (
                <span
                  key={`prev-${placeholderKey}`}
                  className={styles.placeholderItem}
                  style={{
                    transform: placeholderEntered ? `translateX(${-shiftPx}px)` : "translateX(0)",
                    opacity: placeholderEntered ? 0 : 1
                  }}
                >
                  {placeholderPrev}
                </span>
              )}
              <span
                key={`curr-${placeholderKey}`}
                className={styles.placeholderItem}
                style={{
                  transform: placeholderEntered ? "translateX(0)" : `translateX(${shiftPx}px)`,
                  opacity: placeholderEntered ? 1 : 0
                }}
              >
                {activeConfig.placeholder}
              </span>
            </div>
            <label className="sr-only" htmlFor="cite-input">
              {activeConfig.placeholder}
            </label>
            <input
              ref={inputRef}
              id="cite-input"
              type="text"
              className={styles.urlInput}
              autoComplete="off"
              spellCheck={false}
              placeholder={activeConfig.placeholder}
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
            />
          </div>

          <input
            ref={fileImportRef}
            type="file"
            className="sr-only"
            accept=".bib,.ris,.txt,.csv"
            tabIndex={-1}
            onChange={(event) => {
              handleFileImport(event.target.files?.[0]);
              event.target.value = "";
            }}
          />

          <div className={styles.pillActions}>
            <button
              type="button"
              className={styles.btnUpload}
              aria-label="Import BibTeX, RIS, or CSV file"
              {...tip("Import file (.bib, .ris, .csv)")}
              onClick={() => fileImportRef.current?.click()}
            >
              <UploadIcon size={15} />
            </button>
            <button type="submit" className={styles.btnEntry}>
              Entry
            </button>
          </div>
        </form>
        </div>

        <div className={styles.footerRow}>
          <div className={styles.popoverAnchor}>
            <button
              ref={styleBtnRef}
              type="button"
              className={styles.stylePill}
              aria-haspopup="listbox"
              aria-expanded={openPopover === "style"}
              aria-controls="style-menu"
              onClick={(event) => {
                event.stopPropagation();
                togglePopover("style");
              }}
            >
              <span className={`${styles.styleText} ${styles.truncateSafe}`}>
                <span className={styles.styleShort}>{activeStyle.short}</span>
                {activeStyle.long ? (
                  <>
                    {" "}
                    <span className={styles.styleLong}>{activeStyle.long}</span>
                  </>
                ) : null}
              </span>
              <span className={styles.caretIcon} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                  <path d="M2.85 5.1c-.45-.45-.13-1.22.5-1.22h7.3c.63 0 .95.77.5 1.22L7.5 8.75a.7.7 0 0 1-1 0L2.85 5.1Z" />
                </svg>
              </span>
            </button>
          </div>

          <div className={styles.citeFooterControls}>
            <button
              ref={sortBtnRef}
              type="button"
              className={`${styles.filterBtn} ${sortField ? styles.hasActive : ""}`}
              aria-haspopup="menu"
              aria-expanded={openPopover === "sort"}
              aria-controls="sort-menu"
              onClick={(event) => {
                event.stopPropagation();
                togglePopover("sort");
              }}
            >
              <span>Sort</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5.5 13V3M5.5 3 3 5.5M5.5 3 8 5.5" />
                <path d="M10.5 3v10M10.5 13 8 10.5M10.5 13l2.5-2.5" />
              </svg>
            </button>

            <button
              ref={filterBtnRef}
              type="button"
              className={`${styles.filterBtn} ${activeFilters.size > 0 ? styles.hasActive : ""}`}
              aria-haspopup="menu"
              aria-expanded={openPopover === "filter"}
              aria-controls="filter-menu"
              onClick={(event) => {
                event.stopPropagation();
                togglePopover("filter");
              }}
            >
              <span>Filter</span>
              {activeFilters.size > 0 && (
                <span className={styles.filterBadge}>{activeFilters.size}</span>
              )}
              <svg
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M2.25 4.25h11.5" />
                <path d="M4.5 8h7" />
                <path d="M6.75 11.75h2.5" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {isPapers ? (
        <PapersMetricsBar
          allEntries={entries}
          projects={projects}
          metricFilter={metricFilter}
          onMetricFilterChange={setMetricFilter}
          searchQuery={paperSearch}
          onSearchQueryChange={setPaperSearch}
          fileScope={fileScope}
          onFileScopeChange={setFileScope}
          filteredCount={filteredPaperEntries.length}
          allVisibleSelected={allVisibleSelected}
          onToggleSelectAll={handleToggleSelectAllPapers}
        />
      ) : null}

      <div role="status" aria-live={feedback?.type === "error" ? "assertive" : "polite"}
        className={`${quizStyles.toast} ${feedback ? quizStyles.toastVisible : ""}`}>
        {feedback?.message}
      </div>
      <div className={`${styles.citeWorkspaceBody} ${isPapers ? styles.papersWorkspaceBody : ""}`}>
        {isPapers ? (
          <PapersManager
            allCount={entries.length}
            filteredEntries={filteredPaperEntries}
            citationStyle={activeStyle}
            projects={projects}
            selectedIds={selectedPaperIds}
            hasLocalFilters={hasLocalPaperFilters}
            onResetFilters={handleResetPaperFilters}
            onToggleSelectRow={handleToggleSelectPaper}
            onClearSelection={() => setSelectedPaperIds(new Set())}
            onToggleProject={handleToggleProject}
            onBulkAssignProject={handleBulkAssignProject}
            onBulkRemove={handleBulkRemove}
            onRemove={handleRemoveEntry}
            onCopyEntry={handleCopyEntry}
          />
        ) : (
          <EntryList entries={visibleEntries} citationStyle={activeStyle} onRemove={handleRemoveEntry} />
        )}
      </div>

      <SourceTypesModal
        open={modalOpen}
        activeSource={activeSource}
        onSelect={handleSelectExtraSource}
        onClose={handleCloseModal}
      />

      <div
        ref={styleMenuRef}
        id="style-menu"
        role="listbox"
        aria-label="Citation styles"
        className={`${styles.citePopover} ${styles.citePopoverStyles} ${openPopover === "style" ? styles.isOpen : ""}`}
        style={popoverCoords.style ? { top: popoverCoords.style.top, left: popoverCoords.style.left } : undefined}
      >
        <div className={styles.citePopoverHeading}>{`Popular (${CITATION_STYLES.length})`}</div>
        <div className={styles.citePopoverListScroll}>
          {styleItems}
        </div>
      </div>

      <div
        ref={sortMenuRef}
        id="sort-menu"
        role="menu"
        aria-label="Sort by"
        className={`${styles.citePopover} ${openPopover === "sort" ? styles.isOpen : ""}`}
        style={popoverCoords.sort ? { top: popoverCoords.sort.top, left: popoverCoords.sort.left } : undefined}
      >
        <div className={styles.citePopoverHeading}>Sort by</div>
        {sortItems}
      </div>

      <div
        ref={filterMenuRef}
        id="filter-menu"
        role="menu"
        aria-label="Lookup filters"
        className={`${styles.citePopover} ${openPopover === "filter" ? styles.isOpen : ""}`}
        style={popoverCoords.filter ? { top: popoverCoords.filter.top, left: popoverCoords.filter.left } : undefined}
      >
        <div className={styles.citePopoverHeading}>Lookup filters</div>
        {filterItems}
        <div className={styles.citePopoverSep} aria-hidden="true" />
        <button
          type="button"
          className={`${styles.citePopoverItem} ${styles.citePopoverReset}`}
          onClick={() => setActiveFilters(new Set())}
        >
          Reset filters
        </button>
      </div>
    </section>
  );
}
