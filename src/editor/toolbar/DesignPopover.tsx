import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from "react";
import {
  CheckIcon,
  ChevronRightIcon,
  CopyIcon,
  FileIcon,
  InfoIcon,
  SlidersIcon,
  TrashIcon,
  UploadIcon
} from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import {
  buildArtifactVars,
  buildDesignMarkdown,
  formatBytes,
  makeId,
  type ArtifactBorder,
  type ArtifactDensity,
  type ArtifactFontMode,
  type ArtifactRadius,
  type ArtifactState,
  type ArtifactSurface,
  type ColorState,
  type ExternalSpec,
  type StyleLevel,
  type StyleMap
} from "./data";
import styles from "./Toolbar.module.css";

interface DesignPopoverProps {
  open: boolean;
  popoverRef: RefObject<HTMLDivElement | null>;
  position: { left: number; top: number };
  maxBodyHeight?: number | undefined;
  artifact: ArtifactState;
  color: ColorState;
  textStyles: StyleMap;
  levels: StyleLevel[];
  onChange: (next: ArtifactState) => void;
  onReset: () => void;
  onOpenWorkspace?: (() => void) | undefined;
}

export function DesignPopover({
  open,
  popoverRef,
  position,
  maxBodyHeight,
  artifact,
  color,
  textStyles,
  levels,
  onChange,
  onReset,
  onOpenWorkspace
}: DesignPopoverProps) {
  const tooltip = useTooltip();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const [tab, setTab] = useState<"tokens" | "code">("tokens");
  const [dragover, setDragover] = useState(false);
  const [showPaste, setShowPaste] = useState(false);
  const [pasteName, setPasteName] = useState("");
  const [pasteContent, setPasteContent] = useState("");
  const [copied, setCopied] = useState(false);

  const previewVars = useMemo(
    () => buildArtifactVars(artifact, color, textStyles.body?.font ?? "Inter") as CSSProperties,
    [artifact, color, textStyles.body?.font]
  );

  const markdown = useMemo(
    () => buildDesignMarkdown(artifact, color, textStyles, levels),
    [artifact, color, textStyles, levels]
  );

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const addExternalSpec = (name: string, content: string) => {
    const spec: ExternalSpec = {
      id: makeId("ext"),
      name: name.trim() || "design.md",
      content,
      sizeBytes: new Blob([content]).size
    };
    onChange({
      ...artifact,
      source: "external",
      externals: [spec, ...artifact.externals],
      activeExternalId: spec.id
    });
  };

  const handleFile = (file: File | undefined) => {
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      addExternalSpec(file.name, content);
    };
    reader.readAsText(file);
  };

  const handleCopyMd = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
    } catch {
      void 0;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1400);
  };

  const activeExternal = artifact.externals.find((item) => item.id === artifact.activeExternalId);
  const badgeText =
    artifact.source === "external" ? activeExternal?.name ?? "No file" : "";
  const showBadge = artifact.source === "external";

  return (
    <div
      ref={popoverRef}
      className={`${styles.popover} ${styles.panelPopover} ${open ? styles.isOpen : ""}`}
      style={{ left: `${position.left}px`, top: `${position.top}px` }}
      role="dialog"
      aria-label="Artifact DESIGN.md tokens"
    >
      <div className={styles.panelHeader}>
        <div className={styles.panelTitleWrap}>
          <span className={styles.panelTitle}>DESIGN.md</span>
          <button
            type="button"
            className={styles.infoDot}
            aria-label="About DESIGN.md"
            onMouseEnter={(event) =>
              tooltip.show({ text: "Tokens for HTML artifacts", anchor: event.currentTarget, preferred: "top" })
            }
            onMouseLeave={tooltip.hide}
          >
            <InfoIcon size={12} />
          </button>
        </div>
        <div className={styles.segmented} role="tablist" aria-label="DESIGN.md view">
          <button
            type="button"
            className={styles.segBtn}
            role="tab"
            aria-selected={tab === "tokens"}
            onClick={() => setTab("tokens")}
          >
            Tokens
          </button>
          <button
            type="button"
            className={styles.segBtn}
            role="tab"
            aria-selected={tab === "code"}
            onClick={() => setTab("code")}
          >
            Markdown
          </button>
        </div>
      </div>

      {tab === "tokens" ? (
        <div
          className={styles.panelBody}
          style={maxBodyHeight ? { maxHeight: `${maxBodyHeight}px` } : undefined}
        >
          <div className={styles.artifactPreviewFrame}>
            <div className={styles.artifactPreviewCaption}>
              <span>Preview</span>
              {showBadge && <span className={styles.artPreviewBadge}>{badgeText}</span>}
            </div>
            <div className={styles.artifactPreview} style={previewVars} aria-hidden="true">
              <div className={styles.artPreviewInner}>
                <div className={styles.artPreviewTop}>
                  <div>
                    <div className={styles.artPreviewLabel}>Vertex Form</div>
                    <div className={styles.artPreviewSub}>y = (x − 2)² + 3</div>
                  </div>
                  <span className={styles.artPreviewBtn}>Check</span>
                </div>
                <div className={styles.artPreviewOpts}>
                  <span className={`${styles.artPreviewOpt} ${styles.artPreviewOptSelected}`}>
                    (2, 3)
                  </span>
                  <span className={styles.artPreviewOpt}>(−2, 3)</span>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.controlRow}>
            <span className={styles.controlLabel}>Source</span>
            <div className={styles.segmented} role="group" aria-label="DESIGN.md source">
              <button
                type="button"
                className={styles.segBtn}
                aria-pressed={artifact.source === "builtin"}
                onClick={() => onChange({ ...artifact, source: "builtin" })}
              >
                Built-in
              </button>
              <button
                type="button"
                className={styles.segBtn}
                aria-pressed={artifact.source === "external"}
                onClick={() => onChange({ ...artifact, source: "external" })}
              >
                External
              </button>
            </div>
          </div>

          <div className={styles.popoverDivider} role="separator" />

          {artifact.source === "builtin" ? (
            <div className={styles.controlStack}>
              <div className={styles.controlRow}>
                <span className={styles.controlLabel}>Sync form colors</span>
                <button
                  type="button"
                  className={styles.switchBtn}
                  role="switch"
                  aria-checked={artifact.syncColors}
                  aria-label="Sync artifact colors with form theme"
                  onClick={() => onChange({ ...artifact, syncColors: !artifact.syncColors })}
                />
              </div>

              <div className={styles.controlRow}>
                <span className={styles.controlLabel}>Surface</span>
                <div className={styles.segmented} role="group" aria-label="Artifact surface">
                  {(["light", "subtle", "dark"] as ArtifactSurface[]).map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={styles.segBtn}
                      aria-pressed={artifact.surface === val}
                      onClick={() => onChange({ ...artifact, surface: val })}
                    >
                      {val.charAt(0).toUpperCase() + val.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.controlRow}>
                <span className={styles.controlLabel}>Font</span>
                <div className={styles.segmented} role="group" aria-label="Artifact font">
                  {(["form", "sans", "serif", "mono"] as ArtifactFontMode[]).map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={styles.segBtn}
                      aria-pressed={artifact.fontMode === val}
                      onClick={() => onChange({ ...artifact, fontMode: val })}
                    >
                      {val.charAt(0).toUpperCase() + val.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.controlRow}>
                <span className={styles.controlLabel}>Radius</span>
                <div className={styles.segmented} role="group" aria-label="Artifact border radius">
                  {(["0", "4", "8", "12"] as ArtifactRadius[]).map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={styles.segBtn}
                      aria-pressed={artifact.radius === val}
                      onClick={() => onChange({ ...artifact, radius: val })}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.controlRow}>
                <span className={styles.controlLabel}>Border</span>
                <div className={styles.segmented} role="group" aria-label="Artifact border style">
                  {(["hairline", "strong", "none"] as ArtifactBorder[]).map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={styles.segBtn}
                      aria-pressed={artifact.border === val}
                      onClick={() => onChange({ ...artifact, border: val })}
                    >
                      {val.charAt(0).toUpperCase() + val.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div className={styles.controlRow}>
                <span className={styles.controlLabel}>Density</span>
                <div className={styles.segmented} role="group" aria-label="Artifact density">
                  {(["compact", "default", "roomy"] as ArtifactDensity[]).map((val) => (
                    <button
                      key={val}
                      type="button"
                      className={styles.segBtn}
                      aria-pressed={artifact.density === val}
                      onClick={() => onChange({ ...artifact, density: val })}
                    >
                      {val.charAt(0).toUpperCase() + val.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className={styles.controlStack}>
              <input
                ref={fileInputRef}
                type="file"
                accept=".md,.markdown,.txt"
                hidden
                onChange={(event) => {
                  handleFile(event.target.files?.[0]);
                  event.target.value = "";
                }}
              />
              <button
                type="button"
                className={`${styles.externalDropzone} ${dragover ? styles.isDragover : ""}`}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(event) => {
                  event.preventDefault();
                  setDragover(true);
                }}
                onDragLeave={() => setDragover(false)}
                onDrop={(event) => {
                  event.preventDefault();
                  setDragover(false);
                  handleFile(event.dataTransfer.files[0]);
                }}
              >
                <span className={styles.dropzoneIcon} aria-hidden="true">
                  <UploadIcon size={14} />
                </span>
                <span className={styles.dropzoneTitle}>Choose external DESIGN.md</span>
                <span className={styles.dropzoneSub}>Click to browse or drop a .md file</span>
              </button>

              <button
                type="button"
                className={styles.inlineLinkBtn}
                onClick={() => setShowPaste((prev) => !prev)}
              >
                Or paste Markdown
              </button>

              {showPaste && (
                <div className={styles.pasteBox}>
                  <input
                    type="text"
                    className={styles.fieldInput}
                    value={pasteName}
                    onChange={(event) => setPasteName(event.target.value)}
                    placeholder="Spec name (e.g. brand-design.md)"
                    aria-label="External spec name"
                  />
                  <textarea
                    className={styles.pasteTextarea}
                    value={pasteContent}
                    onChange={(event) => setPasteContent(event.target.value)}
                    placeholder="Paste DESIGN.md or CSS :root tokens..."
                    aria-label="External Markdown content"
                  />
                  <div className={styles.pasteActions}>
                    <button
                      type="button"
                      className={`${styles.btnGhost} ${styles.btnSm}`}
                      onClick={() => {
                        setShowPaste(false);
                        setPasteName("");
                        setPasteContent("");
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className={`${styles.btnPrimary} ${styles.btnSm}`}
                      onClick={() => {
                        if (!pasteContent.trim()) {
                          return;
                        }
                        addExternalSpec(pasteName || "pasted-design.md", pasteContent);
                        setShowPaste(false);
                        setPasteName("");
                        setPasteContent("");
                      }}
                    >
                      Add spec
                    </button>
                  </div>
                </div>
              )}

              <div className={styles.sectionBlock}>
                <span className={styles.sectionLabel}>Loaded specs</span>
                {artifact.externals.length > 0 ? (
                  <div className={styles.externalList}>
                    {artifact.externals.map((spec) => (
                      <div
                        key={spec.id}
                        className={styles.externalItem}
                        data-active={String(spec.id === artifact.activeExternalId)}
                      >
                        <button
                          type="button"
                          className={styles.externalSelect}
                          onClick={() => onChange({ ...artifact, activeExternalId: spec.id })}
                        >
                          <FileIcon className={styles.externalFileIcon} size={14} />
                          <span className={styles.externalFileMeta}>
                            <span className={styles.externalFileName}>{spec.name}</span>
                            <span className={styles.externalFileInfo}>
                              {formatBytes(spec.sizeBytes)}
                            </span>
                          </span>
                        </button>
                        <button
                          type="button"
                          className={styles.miniIconBtn}
                          aria-label={`Remove ${spec.name}`}
                          onClick={() => {
                            const nextExternals = artifact.externals.filter(
                              (item) => item.id !== spec.id
                            );
                            const nextActive =
                              artifact.activeExternalId === spec.id
                                ? nextExternals[0]?.id ?? null
                                : artifact.activeExternalId;
                            onChange({
                              ...artifact,
                              externals: nextExternals,
                              activeExternalId: nextActive
                            });
                          }}
                        >
                          <TrashIcon size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.emptyNote}>
                    No external specs yet. Imported files are saved locally in your browser.
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          className={styles.panelBody}
          style={maxBodyHeight ? { maxHeight: `${maxBodyHeight}px` } : undefined}
        >
          <pre className={styles.mdCodeBox}>
            <code>{markdown}</code>
          </pre>
        </div>
      )}

      {onOpenWorkspace && (
        <button
          type="button"
          className={styles.panelMoreLink}
          onClick={onOpenWorkspace}
        >
          <span className={styles.panelMoreLinkLeft}>
            <SlidersIcon size={13} />
            <span>More settings</span>
          </span>
          <ChevronRightIcon size={13} />
        </button>
      )}

      <div className={styles.panelFooter}>
        <button type="button" className={styles.btnGhost} onClick={onReset}>
          Reset
        </button>
        <button
          type="button"
          className={`${styles.btnPrimary} ${copied ? styles.isCopiedBtn : ""}`}
          onClick={handleCopyMd}
        >
          {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
          <span>{copied ? "Copied" : "Copy DESIGN.md"}</span>
        </button>
      </div>
    </div>
  );
}
