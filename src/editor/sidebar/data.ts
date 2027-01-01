export type OutlineIconKind = "layers" | "terminal" | "sparkles";

export interface OutlineNode {
  id: string;
  label: string;
  href?: string;
  icon?: OutlineIconKind;
  children?: OutlineNode[];
}

export interface CommitDetail {
  sha: string;
  branch: string;
  title: string;
  desc: string;
  author: string;
  initials: string;
  date: string;
  files: string;
  add: number;
  del: number;
}

export type BranchTone = "default" | "open" | "merged";

export interface HistoryBranchNode {
  kind: "branch";
  id: string;
  name: string;
  tag: string;
  tagTone?: "default" | "head" | "merged";
  tone: BranchTone;
  showActiveDot?: boolean;
  defaultExpanded: boolean;
  children: HistoryTreeNode[];
}

export interface HistoryCommitNode {
  kind: "commit";
  sha: string;
  headline: string;
  time: string;
  datetime: string;
  author: string;
  add: number;
  del: number;
  isHead?: boolean;
  isMergeCommit?: boolean;
}

export type HistoryTreeNode = HistoryBranchNode | HistoryCommitNode;

export const OUTLINE_TREE: OutlineNode[] = [
  {
    id: "intro",
    label: "Introduction",
    children: [
      {
        id: "lorem",
        label: "The meaning of Lorem Ipsum",
        children: [
          {
            id: "components",
            label: "Components",
            href: "#components",
            icon: "layers"
          },
          {
            id: "installation-nested",
            label: "Installation",
            href: "#installation-nested",
            icon: "terminal"
          }
        ]
      },
      {
        id: "ai-elements",
        label: "AI Elements",
        href: "#ai-elements",
        icon: "sparkles"
      },
      {
        id: "installation",
        label: "Installation",
        href: "#installation",
        icon: "terminal"
      }
    ]
  }
];

export const COMMITS: Record<string, CommitDetail> = {
  a83f9c2: {
    sha: "a83f9c2",
    branch: "feat/tree-redesign",
    title: "Align curved L-elbow tangent with collapsed parent triangle",
    desc: "Anchored each curved elbow to a 21px drop with an 8px radius so vertical stems terminate cleanly without double-pixel overlap.",
    author: "Raka",
    initials: "RK",
    date: "Dec 30 · 00:18",
    files: "2 files",
    add: 18,
    del: 6
  },
  "7f2d10b": {
    sha: "7f2d10b",
    branch: "feat/tree-redesign",
    title: "Restore solid disclosure triangle and focus-safe inert panels",
    desc: "Swapped stroke chevrons for the filled geometric triangle and wired inert on collapsed panels so keyboard focus never enters hidden rows.",
    author: "Raka",
    initials: "RK",
    date: "Dec 30 · 00:02",
    files: "2 files",
    add: 42,
    del: 11
  },
  c41e88a: {
    sha: "c41e88a",
    branch: "exp/tooltip-edge",
    title: "Add range-based check for sub-pixel ellipsis detection",
    desc: "Combines Range.getBoundingClientRect() with scrollWidth so labels right on fractional pixel boundaries still trigger the hover preview.",
    author: "Maya",
    initials: "MY",
    date: "Dec 29 · 23:15",
    files: "1 file",
    add: 29,
    del: 3
  },
  "91d04f5": {
    sha: "91d04f5",
    branch: "exp/tooltip-edge",
    title: "Flip floating preview above row on narrow viewports",
    desc: "Prevents right-edge clipping by measuring remaining viewport width and repositioning the tooltip arrow smoothly above the active row.",
    author: "Maya",
    initials: "MY",
    date: "Dec 29 · 21:20",
    files: "1 file",
    add: 16,
    del: 4
  },
  e0b731d: {
    sha: "e0b731d",
    branch: "chore/static-lines",
    title: "Keep guide stems and elbows static on row hover",
    desc: "Removed the :has() branch highlight rule so connector lines stay quiet while hovering interactive items.",
    author: "Raka",
    initials: "RK",
    date: "Dec 29 · 14:20",
    files: "1 file",
    add: 2,
    del: 14
  },
  "5b9c214": {
    sha: "5b9c214",
    branch: "chore/static-lines",
    title: "Deduplicate spacing tokens to 4px base scale",
    desc: "Consolidated ad-hoc padding rules into reusable --space-* variables across rows, card padding, and footer metadata.",
    author: "Dani",
    initials: "DN",
    date: "Dec 28 · 10:18",
    files: "2 files",
    add: 11,
    del: 19
  },
  "3c8a109": {
    sha: "3c8a109",
    branch: "main",
    title: "Merge baseline sidebar tree refactor and tokens",
    desc: "Squashed initial redesign replacing legacy bold dropdown styling with semantic surfaces, hairline borders, and keyboard navigation.",
    author: "Dani",
    initials: "DN",
    date: "Dec 26 · 16:45",
    files: "4 files",
    add: 148,
    del: 62
  },
  "4a1f6c8": {
    sha: "4a1f6c8",
    branch: "hotfix/safari-clip",
    title: "Guard grid-row collapse clipping on older Safari builds",
    desc: "Applied min-height: 0 and explicit visibility transitions on nested panels so animating rows collapse flush with zero stray stem pixels.",
    author: "Maya",
    initials: "MY",
    date: "Dec 25 · 19:08",
    files: "1 file",
    add: 9,
    del: 2
  },
  d92e5b1: {
    sha: "d92e5b1",
    branch: "main",
    title: "Add keyboard arrow navigation across visible rows",
    desc: "Bound ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Home, and End to skip collapsed panels and jump straight to parent toggles.",
    author: "Dani",
    initials: "DN",
    date: "Dec 23 · 11:32",
    files: "1 file",
    add: 64,
    del: 5
  },
  b60a4e3: {
    sha: "b60a4e3",
    branch: "main",
    title: "Switch numeric counters and timestamps to tabular numerals",
    desc: "Locked diffstat values, timestamps, and collapsed child-count badges onto tabular-nums so right-hand metadata aligns vertically.",
    author: "Raka",
    initials: "RK",
    date: "Dec 21 · 15:40",
    files: "2 files",
    add: 12,
    del: 7
  },
  "82c7d10": {
    sha: "82c7d10",
    branch: "main",
    title: "Initialize neutral zinc palette and base tree layout",
    desc: "Set up initial design tokens, typography stack, and core disclosure list markup for the version-control history component.",
    author: "Dani",
    initials: "DN",
    date: "Dec 18 · 09:12",
    files: "3 files",
    add: 184,
    del: 0
  }
};

export const HISTORY_TREE: HistoryBranchNode = {
  kind: "branch",
  id: "main",
  name: "main",
  tag: "default",
  tone: "default",
  defaultExpanded: true,
  children: [
    {
      kind: "branch",
      id: "feat",
      name: "feat/tree-redesign",
      tag: "HEAD",
      tagTone: "head",
      tone: "open",
      showActiveDot: true,
      defaultExpanded: true,
      children: [
        {
          kind: "commit",
          sha: "a83f9c2",
          headline: "Align curved L-elbow tangent with collapsed parent triangle",
          time: "2m",
          datetime: "2026-12-30T00:18:00+07:00",
          author: "Raka",
          add: 18,
          del: 6,
          isHead: true
        },
        {
          kind: "commit",
          sha: "7f2d10b",
          headline: "Restore solid disclosure triangle and focus-safe inert panels",
          time: "18m",
          datetime: "2026-12-30T00:02:00+07:00",
          author: "Raka",
          add: 42,
          del: 11
        },
        {
          kind: "branch",
          id: "exp",
          name: "exp/tooltip-edge",
          tag: "draft",
          tone: "open",
          defaultExpanded: true,
          children: [
            {
              kind: "commit",
              sha: "c41e88a",
              headline: "Add range-based check for sub-pixel ellipsis detection",
              time: "1h",
              datetime: "2026-12-29T23:15:00+07:00",
              author: "Maya",
              add: 29,
              del: 3
            },
            {
              kind: "commit",
              sha: "91d04f5",
              headline: "Flip floating preview above row on narrow viewports",
              time: "3h",
              datetime: "2026-12-29T21:20:00+07:00",
              author: "Maya",
              add: 16,
              del: 4
            }
          ]
        }
      ]
    },
    {
      kind: "branch",
      id: "chore",
      name: "chore/static-lines",
      tag: "merged",
      tagTone: "merged",
      tone: "merged",
      defaultExpanded: true,
      children: [
        {
          kind: "commit",
          sha: "e0b731d",
          headline: "Keep guide stems and elbows static on row hover",
          time: "10h",
          datetime: "2026-12-29T14:20:00+07:00",
          author: "Raka",
          add: 2,
          del: 14
        },
        {
          kind: "commit",
          sha: "5b9c214",
          headline: "Deduplicate spacing tokens to 4px base scale",
          time: "2d",
          datetime: "2026-12-28T10:18:00+07:00",
          author: "Dani",
          add: 11,
          del: 19
        }
      ]
    },
    {
      kind: "commit",
      sha: "3c8a109",
      headline: "Merge baseline sidebar tree refactor and tokens",
      time: "4d",
      datetime: "2026-12-26T16:45:00+07:00",
      author: "Dani",
      add: 148,
      del: 62,
      isMergeCommit: true
    },
    {
      kind: "branch",
      id: "hotfix",
      name: "hotfix/safari-clip",
      tag: "patch",
      tone: "open",
      defaultExpanded: false,
      children: [
        {
          kind: "commit",
          sha: "4a1f6c8",
          headline: "Guard grid-row collapse clipping on older Safari builds",
          time: "5d",
          datetime: "2026-12-25T19:08:00+07:00",
          author: "Maya",
          add: 9,
          del: 2
        }
      ]
    },
    {
      kind: "commit",
      sha: "d92e5b1",
      headline: "Add keyboard arrow navigation across visible rows",
      time: "7d",
      datetime: "2026-12-23T11:32:00+07:00",
      author: "Dani",
      add: 64,
      del: 5
    },
    {
      kind: "commit",
      sha: "b60a4e3",
      headline: "Switch numeric counters and timestamps to tabular numerals",
      time: "9d",
      datetime: "2026-12-21T15:40:00+07:00",
      author: "Raka",
      add: 12,
      del: 7
    },
    {
      kind: "commit",
      sha: "82c7d10",
      headline: "Initialize neutral zinc palette and base tree layout",
      time: "12d",
      datetime: "2026-12-18T09:12:00+07:00",
      author: "Dani",
      add: 184,
      del: 0
    }
  ]
};
