import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode
} from "react";
import {
  CheckIcon,
  ChevronLeftIcon,
  CopyIcon,
  DownloadIcon,
  FileTextIcon,
  TrashIcon,
  UploadIcon
} from "../icons/Icons";
import {
  buildArtifactVars,
  buildDesignMarkdown,
  FONTS,
  getStyleForLevel,
  makeId,
  normalizeHex,
  parseExternalTokens,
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
} from "../toolbar/data";
import styles from "./DesignWorkspace.module.css";

type EditorMode = "visual" | "markdown";

interface DesignWorkspaceProps {
  artifact: ArtifactState;
  color: ColorState;
  textStyles: StyleMap;
  levels: StyleLevel[];
  onChangeArtifact: (next: ArtifactState) => void;
  onChangeColor: (next: ColorState) => void;
  onResetArtifact: () => void;
  onBack: () => void;
  chatToggle?: ReactNode | undefined;
}

function isHexColor(value: string): boolean {
  return /^#[0-9a-f]{3,8}$/i.test(value);
}

export function DesignWorkspace({
  artifact,
  color,
  textStyles,
  levels,
  onChangeArtifact,
  onChangeColor,
  onResetArtifact,
  onBack,
  chatToggle
}: DesignWorkspaceProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const [mode, setMode] = useState<EditorMode>("visual");
  const [scrolled, setScrolled] = useState(false);
  const [dragover, setDragover] = useState(false);
  const [copied, setCopied] = useState(false);
  const [draftDirty, setDraftDirty] = useState(false);
  const [mdName, setMdName] = useState("DESIGN.md");
  const [mdText, setMdText] = useState(() =>
    buildDesignMarkdown(artifact, color, textStyles, levels)
  );
  const [accentInput, setAccentInput] = useState(color.primary);
  const [bgInput, setBgInput] = useState(color.bg);

  const bodyFont = getStyleForLevel(textStyles, levels, "body").font;
  const vars = useMemo(
    () => buildArtifactVars(artifact, color, bodyFont),
    [artifact, color, bodyFont]
  );
  const generatedMarkdown = useMemo(
    () => buildDesignMarkdown(artifact, color, textStyles, levels),
    [artifact, color, textStyles, levels]
  );

  useEffect(() => {
    setAccentInput(vars["--art-accent"] ?? color.primary);
    setBgInput(vars["--art-bg"] ?? color.bg);
  }, [vars, color.primary, color.bg]);

  useEffect(() => {
    if (!draftDirty) {
      setMdText(generatedMarkdown);
      const activeExt = artifact.externals.find((item) => item.id === artifact.activeExternalId);
      setMdName(artifact.source === "external" && activeExt ? activeExt.name : "DESIGN.md");
    }
  }, [generatedMarkdown, draftDirty, artifact.source, artifact.externals, artifact.activeExternalId]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const parsedDraft = useMemo(() => parseExternalTokens(mdText), [mdText]);
  const lineCount = useMemo(() => Math.max(1, mdText.split("\n").length), [mdText]);
  const gutterLines = useMemo(() => {
    const nums: number[] = [];
    for (let i = 1; i <= lineCount; i += 1) {
      nums.push(i);
    }
    return nums.join("\n");
  }, [lineCount]);

  const metricFontName =
    artifact.fontMode === "form"
      ? bodyFont
      : artifact.fontMode === "serif"
        ? "Lora"
        : artifact.fontMode === "mono"
          ? "JetBrains Mono"
          : "Inter";

  const addSpecFromContent = (name: string, content: string) => {
    const parsed = parseExternalTokens(content);
    const lines = Math.max(1, content.split("\n").length);
    const spec: ExternalSpec = {
      id: makeId("ext"),
      name: name.trim() || "DESIGN.md",
      content,
      sizeBytes: new Blob([content]).size,
      lines,
      tokenCount: parsed.count,
      extracted: parsed.extracted
    };
    setDraftDirty(false);
    onChangeArtifact({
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
      addSpecFromContent(file.name, content);
    };
    reader.readAsText(file);
  };

  const handleCopy = async () => {
    const text = mode === "markdown" ? mdText : generatedMarkdown;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      void 0;
    }
    setCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1400);
  };

  const handleDownload = () => {
    const blob = new Blob([mdText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = mdName.trim() || "DESIGN.md";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  };

  const handleTextareaKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Tab") {
      return;
    }
    event.preventDefault();
    const target = event.currentTarget;
    const start = target.selectionStart;
    const end = target.selectionEnd;
    const next = `${mdText.slice(0, start)}  ${mdText.slice(end)}`;
    setDraftDirty(true);
    setMdText(next);
    window.requestAnimationFrame(() => {
      target.selectionStart = start + 2;
      target.selectionEnd = start + 2;
    });
  };

  const isExternal = artifact.source === "external";
  const tokenEntries = Object.entries(parsedDraft.extracted);
  const computedVars = [
    ["--art-bg", vars["--art-bg"] ?? "#FFFFFF"],
    ["--art-surface", vars["--art-surface"] ?? "#FAFAFA"],
    ["--art-text", vars["--art-text"] ?? "#18181B"],
    ["--art-muted", vars["--art-muted"] ?? "#71717A"],
    ["--art-border", vars["--art-border"] ?? "#E4E4E7"],
    ["--art-border-width", vars["--art-border-width"] ?? "1px"],
    ["--art-accent", vars["--art-accent"] ?? "#18181B"],
    ["--art-accent-fg", vars["--art-accent-fg"] ?? "#FAFAFA"],
    ["--art-accent-soft", vars["--art-accent-soft"] ?? "#F4F4F5"],
    ["--art-radius", vars["--art-radius"] ?? "8px"],
    ["--art-pad", vars["--art-pad"] ?? "12px"],
    ["--art-font", vars["--art-font"] ?? "Inter"]
  ] as const;

  return (
    <section className={styles.fileWorkspace} aria-label="DESIGN.md workspace">
      <header className={`${styles.dwHeader} ${scrolled ? styles.isElevated : ""}`}>
        <div className={styles.dwHeaderLeft}>
          <button
            type="button"
            className={styles.dwBackBtn}
            aria-label="Back to document"
            title="Back to document"
            onClick={onBack}
          >
            <ChevronLeftIcon size={15} />
          </button>
          <div className={styles.dwTitleGroup}>
            <span className={styles.dwTitle}>DESIGN.md</span>
          </div>
        </div>

        <div
          className={`${styles.segmented} ${styles.dwModeTabs}`}
          role="tablist"
          aria-label="DESIGN.md editor mode"
        >
          {(["visual", "markdown"] as EditorMode[]).map((item) => (
            <button
              key={item}
              type="button"
              className={styles.segBtn}
              role="tab"
              aria-selected={mode === item}
              onClick={() => setMode(item)}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>

        <div className={styles.dwHeaderActions}>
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
            className={`${styles.dwBtn} ${styles.dwBtnGhost}`}
            onClick={() => fileInputRef.current?.click()}
          >
            Import
          </button>
          <button
            type="button"
            className={`${styles.dwBtn} ${styles.dwBtnGhost} ${styles.dwBtnIcon}`}
            aria-label="Download DESIGN.md"
            title="Download DESIGN.md"
            onClick={handleDownload}
          >
            <DownloadIcon size={14} />
          </button>
          <button
            type="button"
            className={`${styles.dwBtn} ${styles.dwBtnGhost}`}
            onClick={() => {
              setDraftDirty(false);
              onResetArtifact();
            }}
          >
            Reset
          </button>
          <button
            type="button"
            className={`${styles.dwBtn} ${styles.dwBtnPrimary} ${copied ? styles.isCopied : ""}`}
            onClick={handleCopy}
          >
            {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            <span>{copied ? "Copied" : "Copy"}</span>
          </button>
        </div>
        {chatToggle ? <div className={styles.dwChatToggleSlot}>{chatToggle}</div> : null}
      </header>

      <div
        className={styles.dwBody}
        data-mode={mode}
        onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 2)}
      >
        <div className={styles.dwGrid}>
          <div className={styles.dwMainCol}>
            <div className={`${styles.dwStack} ${styles.dwPaneVisual}`}>
              <section className={styles.dwCard} aria-label="Token source">
                <div className={styles.dwCardHeader}>
                  <div className={styles.dwCardHeading}>
                    <h2 className={styles.dwCardTitle}>Source</h2>
                  </div>
                  <div
                    className={`${styles.segmented} ${styles.dwSeg}`}
                    role="group"
                    aria-label="DESIGN.md source"
                  >
                    <button
                      type="button"
                      className={styles.segBtn}
                      aria-pressed={!isExternal}
                      onClick={() => {
                        setDraftDirty(false);
                        onChangeArtifact({ ...artifact, source: "builtin" });
                      }}
                    >
                      Built-in
                    </button>
                    <button
                      type="button"
                      className={styles.segBtn}
                      aria-pressed={isExternal}
                      onClick={() => {
                        setDraftDirty(false);
                        onChangeArtifact({ ...artifact, source: "external" });
                      }}
                    >
                      External
                    </button>
                  </div>
                </div>
                {isExternal && (
                  <div className={`${styles.dwCardBody} ${styles.dwCardBodyTight}`}>
                    <button
                      type="button"
                      className={`${styles.dwDropzone} ${dragover ? styles.isDragover : ""}`}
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
                      <span className={styles.dwDropzoneIcon} aria-hidden="true">
                        <UploadIcon size={15} />
                      </span>
                      <span className={styles.dwDropzoneCopy}>
                        <span className={styles.dwDropzoneTitle}>
                          Drop a DESIGN.md file or click to browse
                        </span>
                        <span className={styles.dwDropzoneSub}>
                          Accepts .md, .markdown, or .txt with CSS :root tokens
                        </span>
                      </span>
                    </button>

                    {artifact.externals.length > 0 && (
                      <div className={styles.dwSpecList}>
                        {artifact.externals.map((item) => {
                          const active = item.id === artifact.activeExternalId;
                          const lines = item.lines ?? Math.max(1, item.content.split("\n").length);
                          const count =
                            item.tokenCount ?? parseExternalTokens(item.content).count;
                          return (
                            <div
                              key={item.id}
                              className={styles.dwSpecItem}
                              data-active={String(active)}
                            >
                              <button
                                type="button"
                                className={styles.dwSpecSelect}
                                onClick={() => {
                                  setDraftDirty(false);
                                  onChangeArtifact({
                                    ...artifact,
                                    source: "external",
                                    activeExternalId: item.id
                                  });
                                }}
                              >
                                <FileTextIcon size={14} />
                                <span className={styles.dwSpecMeta}>
                                  <span className={styles.dwSpecName}>{item.name}</span>
                                  <span className={styles.dwSpecInfo}>
                                    {`${count > 0 ? `${count} tokens` : "Raw spec"} · ${lines} lines`}
                                  </span>
                                </span>
                                {active && <CheckIcon className={styles.dwCheckIcon} size={13} />}
                              </button>
                              <button
                                type="button"
                                className={styles.miniIconBtn}
                                aria-label={`Remove ${item.name}`}
                                onClick={() => {
                                  const nextExternals = artifact.externals.filter(
                                    (entry) => entry.id !== item.id
                                  );
                                  const nextActive =
                                    artifact.activeExternalId === item.id
                                      ? nextExternals[0]?.id ?? null
                                      : artifact.activeExternalId;
                                  setDraftDirty(false);
                                  onChangeArtifact({
                                    ...artifact,
                                    source: nextActive ? artifact.source : "builtin",
                                    externals: nextExternals,
                                    activeExternalId: nextActive
                                  });
                                }}
                              >
                                <TrashIcon size={12} />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </section>

              <section className={styles.dwCard} aria-label="Surface and color tokens">
                <div className={styles.dwCardHeader}>
                  <div className={styles.dwCardHeading}>
                    <h2 className={styles.dwCardTitle}>Surface &amp; Color</h2>
                  </div>
                </div>
                <div className={styles.dwCardBody}>
                  <div className={styles.dwRow}>
                    <div className={styles.dwRowLabel}>
                      <span className={styles.dwRowTitle}>Sync form colors</span>
                      <span className={styles.dwRowDesc}>
                        Mirror accent and subtle canvas from the toolbar theme.
                      </span>
                    </div>
                    <button
                      type="button"
                      className={styles.switchBtn}
                      role="switch"
                      aria-checked={artifact.syncColors}
                      aria-label="Sync artifact colors with form theme"
                      onClick={() =>
                        onChangeArtifact({ ...artifact, syncColors: !artifact.syncColors })
                      }
                    />
                  </div>
                  <hr className={styles.dwDivider} />
                  <div className={styles.dwRow}>
                    <div className={styles.dwRowLabel}>
                      <span className={styles.dwRowTitle}>Surface polarity</span>
                      <span className={styles.dwRowDesc}>
                        Background mode for embedded interactive cards.
                      </span>
                    </div>
                    <div
                      className={`${styles.segmented} ${styles.dwSeg}`}
                      role="group"
                      aria-label="Artifact surface"
                    >
                      {(["light", "subtle", "dark"] as ArtifactSurface[]).map((val) => (
                        <button
                          key={val}
                          type="button"
                          className={styles.segBtn}
                          aria-pressed={artifact.surface === val}
                          onClick={() => onChangeArtifact({ ...artifact, surface: val })}
                        >
                          {val.charAt(0).toUpperCase() + val.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className={styles.dwColorGrid}>
                    <div className={styles.dwSwatchField}>
                      <span
                        className={styles.dwSwatchTrigger}
                        style={{ backgroundColor: vars["--art-accent"] }}
                      >
                        <input
                          type="color"
                          aria-label="Accent color"
                          value={normalizeHex(vars["--art-accent"] ?? "") ?? color.primary}
                          onChange={(event) => {
                            const hex = event.target.value.toUpperCase();
                            setAccentInput(hex);
                            onChangeColor({
                              ...color,
                              sourceType: "unsaved",
                              paletteId: null,
                              primary: hex
                            });
                            if (!artifact.syncColors) {
                              onChangeArtifact({ ...artifact, syncColors: true });
                            }
                          }}
                        />
                      </span>
                      <span className={styles.dwSwatchMeta}>
                        <span className={styles.dwSwatchName}>Accent</span>
                        <input
                          type="text"
                          className={styles.dwSwatchHex}
                          value={accentInput}
                          spellCheck={false}
                          maxLength={7}
                          aria-label="Accent hex"
                          onChange={(event) => {
                            const next = event.target.value;
                            setAccentInput(next);
                            const hex = normalizeHex(next);
                            if (hex) {
                              onChangeColor({
                                ...color,
                                sourceType: "unsaved",
                                paletteId: null,
                                primary: hex
                              });
                            }
                          }}
                        />
                      </span>
                    </div>

                    <div className={styles.dwSwatchField}>
                      <span
                        className={styles.dwSwatchTrigger}
                        style={{ backgroundColor: vars["--art-bg"] }}
                      >
                        <input
                          type="color"
                          aria-label="Background color"
                          value={normalizeHex(vars["--art-bg"] ?? "") ?? color.bg}
                          onChange={(event) => {
                            const hex = event.target.value.toUpperCase();
                            setBgInput(hex);
                            onChangeColor({
                              ...color,
                              sourceType: "unsaved",
                              paletteId: null,
                              bg: hex
                            });
                          }}
                        />
                      </span>
                      <span className={styles.dwSwatchMeta}>
                        <span className={styles.dwSwatchName}>Background</span>
                        <input
                          type="text"
                          className={styles.dwSwatchHex}
                          value={bgInput}
                          spellCheck={false}
                          maxLength={7}
                          aria-label="Background hex"
                          onChange={(event) => {
                            const next = event.target.value;
                            setBgInput(next);
                            const hex = normalizeHex(next);
                            if (hex) {
                              onChangeColor({
                                ...color,
                                sourceType: "unsaved",
                                paletteId: null,
                                bg: hex
                              });
                            }
                          }}
                        />
                      </span>
                    </div>

                    <div className={`${styles.dwSwatchField} ${styles.isReadonly}`}>
                      <span
                        className={`${styles.dwSwatchTrigger} ${styles.dwSwatchTriggerStatic}`}
                        style={{ backgroundColor: vars["--art-surface"] }}
                      />
                      <span className={styles.dwSwatchMeta}>
                        <span className={styles.dwSwatchName}>Surface</span>
                        <span className={styles.dwSwatchHex}>{vars["--art-surface"]}</span>
                      </span>
                    </div>

                    <div className={`${styles.dwSwatchField} ${styles.isReadonly}`}>
                      <span
                        className={`${styles.dwSwatchTrigger} ${styles.dwSwatchTriggerStatic}`}
                        style={{
                          backgroundColor:
                            vars["--art-border"] === "transparent"
                              ? "#FFFFFF"
                              : vars["--art-border"]
                        }}
                      />
                      <span className={styles.dwSwatchMeta}>
                        <span className={styles.dwSwatchName}>Border</span>
                        <span className={styles.dwSwatchHex}>{vars["--art-border"]}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </section>

              <section className={styles.dwCard} aria-label="Geometry and spacing">
                <div className={styles.dwCardHeader}>
                  <div className={styles.dwCardHeading}>
                    <h2 className={styles.dwCardTitle}>Geometry &amp; Density</h2>
                  </div>
                </div>
                <div className={styles.dwCardBody}>
                  <div className={styles.dwRow}>
                    <div className={styles.dwRowLabel}>
                      <span className={styles.dwRowTitle}>Corner radius</span>
                      <span className={styles.dwRowDesc}>Outer card radius in pixels.</span>
                    </div>
                    <div className={styles.dwRadiusControls}>
                      <div className={styles.dwRangeWrap}>
                        <input
                          type="range"
                          className={styles.dwRange}
                          min={0}
                          max={20}
                          step={2}
                          value={Math.min(20, Math.max(0, Number(artifact.radius) || 0))}
                          aria-label="Border radius slider"
                          onChange={(event) =>
                            onChangeArtifact({
                              ...artifact,
                              radius: event.target.value as ArtifactRadius
                            })
                          }
                        />
                        <span className={styles.dwRangeVal}>{`${artifact.radius}px`}</span>
                      </div>
                      <div
                        className={`${styles.segmented} ${styles.dwSeg}`}
                        role="group"
                        aria-label="Radius presets"
                      >
                        {(["0", "4", "8", "12"] as ArtifactRadius[]).map((val) => (
                          <button
                            key={val}
                            type="button"
                            className={styles.segBtn}
                            aria-pressed={artifact.radius === val}
                            onClick={() => onChangeArtifact({ ...artifact, radius: val })}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <hr className={styles.dwDivider} />
                  <div className={styles.dwRow}>
                    <div className={styles.dwRowLabel}>
                      <span className={styles.dwRowTitle}>Border style</span>
                    </div>
                    <div
                      className={`${styles.segmented} ${styles.dwSeg}`}
                      role="group"
                      aria-label="Artifact border style"
                    >
                      {(["hairline", "strong", "none"] as ArtifactBorder[]).map((val) => (
                        <button
                          key={val}
                          type="button"
                          className={styles.segBtn}
                          aria-pressed={artifact.border === val}
                          onClick={() => onChangeArtifact({ ...artifact, border: val })}
                        >
                          {val.charAt(0).toUpperCase() + val.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                  <hr className={styles.dwDivider} />
                  <div className={styles.dwRow}>
                    <div className={styles.dwRowLabel}>
                      <span className={styles.dwRowTitle}>Density</span>
                    </div>
                    <div
                      className={`${styles.segmented} ${styles.dwSeg}`}
                      role="group"
                      aria-label="Artifact density"
                    >
                      {(["compact", "default", "roomy"] as ArtifactDensity[]).map((val) => (
                        <button
                          key={val}
                          type="button"
                          className={styles.segBtn}
                          aria-pressed={artifact.density === val}
                          onClick={() => onChangeArtifact({ ...artifact, density: val })}
                        >
                          {val.charAt(0).toUpperCase() + val.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </section>

              <section className={styles.dwCard} aria-label="Typography scale">
                <div className={styles.dwCardHeader}>
                  <div className={styles.dwCardHeading}>
                    <h2 className={styles.dwCardTitle}>Typography</h2>
                  </div>
                  <div
                    className={`${styles.segmented} ${styles.dwSeg}`}
                    role="group"
                    aria-label="Artifact font"
                  >
                    {(["form", "sans", "serif", "mono"] as ArtifactFontMode[]).map((val) => (
                      <button
                        key={val}
                        type="button"
                        className={styles.segBtn}
                        aria-pressed={artifact.fontMode === val}
                        onClick={() => onChangeArtifact({ ...artifact, fontMode: val })}
                      >
                        {val.charAt(0).toUpperCase() + val.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div className={styles.dwTypeList}>
                  {levels.map((level) => {
                    const style = getStyleForLevel(textStyles, levels, level.id);
                    return (
                      <div key={level.id} className={styles.dwTypeRow}>
                        <span
                          className={styles.dwTypeSample}
                          style={{
                            fontFamily: FONTS[style.font]?.stack ?? FONTS.Inter.stack,
                            fontSize: `${Math.min(20, style.size)}px`,
                            fontWeight: style.weight
                          }}
                        >
                          {level.label}
                        </span>
                        <span className={styles.dwTypeMeta}>
                          {`${style.font} · ${style.size}px · ${style.weight}`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className={styles.dwCard} aria-label="Computed CSS variables">
                <div className={styles.dwCardHeader}>
                  <div className={styles.dwCardHeading}>
                    <h2 className={styles.dwCardTitle}>Computed CSS Tokens</h2>
                    <p className={styles.dwCardSub}>Exported inside the generated :root block.</p>
                  </div>
                </div>
                <div className={styles.dwVarList}>
                  {computedVars.map(([key, val]) => (
                    <div key={key} className={styles.dwVarRow}>
                      <span className={styles.dwVarKey}>{key}</span>
                      <span className={styles.dwVarValWrap}>
                        {isHexColor(val) && (
                          <span className={styles.dwVarChip} style={{ backgroundColor: val }} />
                        )}
                        <span className={styles.dwVarVal}>{val}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            <div className={`${styles.dwStack} ${styles.dwPaneMarkdown}`}>
              <section className={styles.dwCard} aria-label="Markdown editor">
                <div className={styles.dwEditorToolbar}>
                  <div className={styles.dwEditorMeta}>
                    <input
                      type="text"
                      className={styles.dwEditorNameInput}
                      value={mdName}
                      spellCheck={false}
                      aria-label="Specification filename"
                      onChange={(event) => {
                        setDraftDirty(true);
                        setMdName(event.target.value);
                      }}
                    />
                    <span className={styles.dwEditorStats}>
                      {`${lineCount} ${lineCount === 1 ? "line" : "lines"} · ${parsedDraft.count} ${parsedDraft.count === 1 ? "token" : "tokens"}`}
                    </span>
                  </div>
                  <div className={styles.dwEditorActions}>
                    <button
                      type="button"
                      className={`${styles.dwBtn} ${styles.dwBtnGhost}`}
                      onClick={() => {
                        setDraftDirty(true);
                        setMdText(buildDesignMarkdown({ ...artifact, source: "builtin" }, color, textStyles, levels));
                      }}
                    >
                      Load built-in
                    </button>
                    <button
                      type="button"
                      className={`${styles.dwBtn} ${styles.dwBtnPrimary}`}
                      onClick={() => addSpecFromContent(mdName, mdText)}
                    >
                      Apply spec
                    </button>
                  </div>
                </div>
                <div className={styles.dwMdShell}>
                  <div ref={gutterRef} className={styles.dwMdGutter} aria-hidden="true">
                    {gutterLines}
                  </div>
                  <textarea
                    className={styles.dwMdTextarea}
                    value={mdText}
                    spellCheck={false}
                    aria-label="DESIGN.md Markdown content"
                    onChange={(event) => {
                      setDraftDirty(true);
                      setMdText(event.target.value);
                    }}
                    onScroll={(event) => {
                      if (gutterRef.current) {
                        gutterRef.current.scrollTop = event.currentTarget.scrollTop;
                      }
                    }}
                    onKeyDown={handleTextareaKeyDown}
                  />
                </div>
                <div className={styles.dwTokenBar}>
                  <span className={styles.dwTokenBarLabel}>Detected tokens:</span>
                  {tokenEntries.length === 0 ? (
                    <span className={styles.dwEditorStats}>
                      None yet — add CSS custom properties inside :root &#123; ... &#125;
                    </span>
                  ) : (
                    tokenEntries.map(([key, value]) => (
                      <span key={key} className={styles.dwTokenPill}>
                        {isHexColor(value) && (
                          <span
                            className={styles.dwTokenPillDot}
                            style={{ backgroundColor: value }}
                          />
                        )}
                        <span>{`${key}: ${value}`}</span>
                      </span>
                    ))
                  )}
                </div>
              </section>
            </div>
          </div>

          <aside className={styles.dwPanePreview} aria-label="Live artifact preview">
            <div className={styles.dwPreviewSplitRow}>
              <section className={styles.dwCard}>
                <div className={styles.dwCardHeader}>
                  <div className={styles.dwCardHeading}>
                    <h2 className={styles.dwCardTitle}>Live Preview</h2>
                  </div>
                </div>
                <div className={styles.dwCardBody}>
                  <div className={styles.dwPreviewStage} style={vars as CSSProperties}>
                    <div className={styles.dwPvHead}>
                      <span className={styles.dwPvEyebrow}>INTERACTIVE ARTIFACT</span>
                    </div>
                    <div className={styles.dwPvCard}>
                      <div className={styles.dwPvTitle}>Vertex Form Explorer</div>
                      <div className={styles.dwPvDesc}>
                        Identify the parabola vertex for y = (x − 2)² + 3.
                      </div>
                      <div className={styles.dwPvOptions}>
                        <div className={`${styles.dwPvOpt} ${styles.dwPvOptSelected}`}>(2, 3)</div>
                        <div className={styles.dwPvOpt}>(−2, 3)</div>
                      </div>
                    </div>
                    <div className={styles.dwPvActions}>
                      <button type="button" className={styles.dwPvBtnSec} tabIndex={-1}>
                        Hint
                      </button>
                      <button type="button" className={styles.dwPvBtnPri} tabIndex={-1}>
                        Check answer
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              <section className={styles.dwCard}>
                <div className={styles.dwCardHeader}>
                  <div className={styles.dwCardHeading}>
                    <h2 className={styles.dwCardTitle}>Token Snapshot</h2>
                  </div>
                </div>
                <div className={`${styles.dwCardBody} ${styles.dwCardBodyTight}`}>
                  <div className={styles.dwMetricGrid}>
                    <div className={styles.dwMetricTile}>
                      <span className={styles.dwMetricLabel}>Radius</span>
                      <span className={styles.dwMetricValue}>{vars["--art-radius"]}</span>
                    </div>
                    <div className={styles.dwMetricTile}>
                      <span className={styles.dwMetricLabel}>Padding</span>
                      <span className={styles.dwMetricValue}>{vars["--art-pad"]}</span>
                    </div>
                    <div className={styles.dwMetricTile}>
                      <span className={styles.dwMetricLabel}>Border</span>
                      <span className={styles.dwMetricValue}>{vars["--art-border-width"]}</span>
                    </div>
                    <div className={styles.dwMetricTile}>
                      <span className={styles.dwMetricLabel}>Font</span>
                      <span className={styles.dwMetricValue}>{metricFontName}</span>
                    </div>
                  </div>
                  <div className={styles.dwPaletteStrip} aria-label="Active color strip">
                    <span style={{ backgroundColor: vars["--art-accent"] }} />
                    <span style={{ backgroundColor: vars["--art-bg"] }} />
                    <span style={{ backgroundColor: vars["--art-surface"] }} />
                    <span style={{ backgroundColor: vars["--art-border"] }} />
                    <span style={{ backgroundColor: vars["--art-text"] }} />
                  </div>
                </div>
              </section>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
