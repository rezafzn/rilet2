export type BlockKind = "header" | "question" | "content" | "custom";

export interface Block {
  id: string;
  kind: BlockKind;
}

export * from "./quiz";
