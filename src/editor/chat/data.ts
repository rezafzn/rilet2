export interface ChatThreadItem {
  id: string;
  title: string;
  time: string;
}

export interface ChatMessageItem {
  id: string;
  role: "user" | "assistant";
  time: string;
  text: string;
  quote?: {
    label: string;
    text: string;
  };
  codeSnippet?: {
    lang: string;
    code: string;
  };
}

export const CHAT_THREADS: ChatThreadItem[] = [
  { id: "thread-elbow", title: "Tree elbow polish", time: "2m" },
  { id: "thread-quiz", title: "Projectile quiz draft", time: "1h" },
  { id: "thread-outline", title: "Outline spacing audit", time: "Yesterday" },
  { id: "thread-contrast", title: "Student view contrast", time: "Dec 26" }
];

export const CHAT_MODELS = ["Rilet Fast", "Rilet Pro", "Rilet Reason"] as const;
export const CHAT_EFFORTS = ["Low", "Medium", "High"] as const;

export const INITIAL_CODE_SNIPPET = `.tree-item::before {
    left: -16px;
    width: 12px;
    height: 20px;
    border-left: 2px solid var(--border-line);
    border-bottom: 2px solid var(--border-line);
    border-bottom-left-radius: var(--radius-row);
}

.tree-item:not(:last-child)::after {
    top: 12px;
    left: -16px;
    width: 2px;
}`;
