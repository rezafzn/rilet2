(() => {
    const stage = document.querySelector(".canvas-stage");
    const workspace = document.getElementById("quizWorkspace");
    if (!stage || !workspace) return;

    const ICONS = {
        check: `
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="3.5 8.5 6.5 11.5 12.5 4.5"/>
            </svg>
        `,
        // Exact paths from dist/icon/ico-edit.svg
        edit: `
            <svg viewBox="0 0 131 131" fill="none" aria-hidden="true">
                <path d="M67.6667 31.7454L99 63.0787M5 94.412L91.1667 8.24536C92.1952 7.21648 93.4164 6.4003 94.7605 5.84345C96.1046 5.28661 97.5451 5 99 5C100.455 5 101.895 5.28661 103.239 5.84345C104.584 6.4003 105.805 7.21648 106.833 8.24536L122.5 23.912C123.529 24.9406 124.345 26.1618 124.902 27.5059C125.459 28.8499 125.745 30.2905 125.745 31.7454C125.745 33.2002 125.459 34.6408 124.902 35.9849C124.345 37.3289 123.529 38.5501 122.5 39.5787L36.3333 125.745H5V94.412Z" stroke="currentColor" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `,
        // Exact paths from dist/icon/ico-code.svg
        code: `
            <svg viewBox="0 0 154 140" fill="none" aria-hidden="true">
                <path d="M113 33.8899L149 70.001L113 106.112M41 106.112L5 70.001L41 33.8899M91.4 5.00104L62.6 135.001" stroke="currentColor" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `,
        // Exact paths from dist/icon/ico-tag.svg
        tag: `
            <svg viewBox="0 0 124 124" fill="none" aria-hidden="true">
                <path d="M123.955 55.8C123.676 48.793 122.018 41.9097 119.077 35.5436C115.876 28.5964 111.347 22.3426 105.745 17.1345C93.958 6.08504 78.4226 0 62.0001 0C49.7377 0 37.7506 3.63618 27.5547 10.4488C17.3589 17.2615 9.41214 26.9446 4.7195 38.2736C0.0268583 49.6026 -1.20095 62.0688 1.19135 74.0956C3.58364 86.1225 9.48859 97.1698 18.1595 105.841C29.7092 117.39 45.3502 123.916 61.6838 123.999C78.0174 124.082 93.724 117.717 105.391 106.286L99.6043 100.381C89.5794 110.249 76.0671 115.766 62.0001 115.733C32.3717 115.733 8.26687 91.6285 8.26687 62C8.26687 32.3715 32.3717 8.26667 62.0001 8.26667C91.1266 8.26667 115.733 30.9806 115.733 57.8667V67.1667C115.733 74.5738 109.244 80.6 101.267 80.6C93.2899 80.6 86.8001 74.5738 86.8001 67.1667V37.2H78.5334V44.1107C74.6974 40.5476 69.8691 38.2344 64.6886 37.4776C59.5081 36.7208 54.2199 37.5561 49.5249 39.8728C44.8299 42.1895 40.9496 45.8782 38.3985 50.4501C35.8474 55.022 34.7458 60.2612 35.2397 65.4733C35.7336 70.6855 37.7997 75.6245 41.1642 79.6358C44.5287 83.6471 49.0327 86.5414 54.0794 87.9349C59.126 89.3285 64.4769 89.1556 69.4231 87.4391C74.3692 85.7227 78.677 82.5437 81.7755 78.3236C85.7554 84.6352 93.0026 88.8667 101.267 88.8667C113.802 88.8667 124 79.1321 124 67.1667V55.8H123.955ZM60.9668 80.6C57.4924 80.6 54.0961 79.5697 51.2073 77.6395C48.3185 75.7092 46.0669 72.9657 44.7373 69.7558C43.4077 66.5459 43.0599 63.0138 43.7377 59.6062C44.4155 56.1986 46.0886 53.0686 48.5453 50.6118C51.002 48.1551 54.1321 46.482 57.5397 45.8042C60.9473 45.1264 64.4794 45.4743 67.6892 46.8038C70.8991 48.1334 73.6427 50.385 75.5729 53.2738C77.5032 56.1626 78.5334 59.559 78.5334 63.0333C78.5282 67.6907 76.6757 72.1558 73.3825 75.449C70.0892 78.7423 65.6241 80.5947 60.9668 80.6Z" fill="currentColor"/>
            </svg>
        `,
        // Exact paths from dist/icon/ico-delete.svg
        del: `
            <svg viewBox="0 0 107 137" fill="none" aria-hidden="true">
                <path d="M7.64286 121.778C7.64286 130.15 14.5214 137 22.9286 137H84.0714C92.4786 137 99.3571 130.15 99.3571 121.778V45.6667C99.3571 37.2944 92.4786 30.4444 84.0714 30.4444H22.9286C14.5214 30.4444 7.64286 37.2944 7.64286 45.6667V121.778ZM99.3571 7.61111H80.25L74.8236 2.20722C73.4479 0.837222 71.4607 0 69.4736 0H37.5264C35.5393 0 33.5521 0.837222 32.1764 2.20722L26.75 7.61111H7.64286C3.43929 7.61111 0 11.0361 0 15.2222C0 19.4083 3.43929 22.8333 7.64286 22.8333H99.3571C103.561 22.8333 107 19.4083 107 15.2222C107 11.0361 103.561 7.61111 99.3571 7.61111Z" fill="currentColor"/>
            </svg>
        `,
        // Exact paths from dist/icon/ico-add.svg
        add: `
            <svg viewBox="0 0 132 132" fill="none" aria-hidden="true">
                <path d="M92.4 0H39.6C17.7606 0 0 17.7606 0 39.6V125.4C0 127.15 0.695355 128.829 1.93309 130.067C3.17084 131.305 4.84957 132 6.6 132H92.4C114.239 132 132 114.239 132 92.4V39.6C132 17.7606 114.239 0 92.4 0ZM99 72.6H72.6V99H59.4V72.6H33V59.4H59.4V33H72.6V59.4H99V72.6Z" fill="currentColor"/>
            </svg>
        `,
        up: `
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M8.76 3.55a.92.92 0 0 0-1.52 0L2.08 10.7a.85.85 0 0 0 .69 1.35h10.46a.85.85 0 0 0 .69-1.35L8.76 3.55Z"/>
            </svg>
        `,
        down: `
            <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                <path d="M7.24 12.45a.92.92 0 0 0 1.52 0l5.16-7.15a.85.85 0 0 0-.69-1.35H2.77a.85.85 0 0 0-.69 1.35l5.16 7.15Z"/>
            </svg>
        `
    };

    const selectedIds = new Set();
    let newCardCounter = 1;
    let toastTimer = null;

    const toast = document.createElement("div");
    toast.className = "fb-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);

    function showToast(message) {
        toast.textContent = message;
        toast.classList.add("is-visible");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove("is-visible");
        }, 1800);
    }

    const bar = document.createElement("aside");
    bar.className = "floating-bar";
    bar.id = "cardFloatingBar";
    bar.setAttribute("aria-label", "Selected card actions");

    bar.innerHTML = `
        <div class="fb-tab">
            <svg class="fb-shoulder fb-shoulder--top" viewBox="0 0 44 48" aria-hidden="true">
                <path class="fb-shoulder-fill" d="M44 0 C44 20 0.5 22 0.5 48 L44 48 Z"/>
                <path class="fb-shoulder-stroke" d="M44 0 C44 20 0.5 22 0.5 48"/>
            </svg>

            <div class="fb-body">
                <button type="button" class="fb-btn fb-btn--select" id="fbSelectBtn" aria-label="Select card" aria-pressed="false" data-label="Select card">
                    <span class="fb-check-box" aria-hidden="true">${ICONS.check}</span>
                </button>
                <button type="button" class="fb-btn fb-btn--edit" id="fbEditBtn" aria-label="Edit markdown text" data-label="Edit markdown">
                    ${ICONS.edit}
                </button>
                <button type="button" class="fb-btn fb-btn--code" id="fbCodeBtn" aria-label="Edit HTML code" data-label="Edit HTML code">
                    ${ICONS.code}
                </button>
                <button type="button" class="fb-btn fb-btn--tag" id="fbTagBtn" aria-label="Tag card in AI chat" data-label="Tag in AI chat">
                    ${ICONS.tag}
                </button>
                <button type="button" class="fb-btn fb-btn--delete" id="fbDeleteBtn" aria-label="Delete card" data-label="Delete card">
                    ${ICONS.del}
                </button>
                <button type="button" class="fb-btn fb-btn--add" id="fbAddBtn" aria-label="Add card below" data-label="Add card below">
                    ${ICONS.add}
                </button>
            </div>

            <svg class="fb-shoulder fb-shoulder--bottom" viewBox="0 0 44 40" aria-hidden="true">
                <path class="fb-shoulder-fill" d="M0.5 0 C0.5 18 44 18 44 40 L44 0 Z"/>
                <path class="fb-shoulder-stroke" d="M0.5 0 C0.5 18 44 18 44 40"/>
            </svg>
        </div>

        <div class="fb-move-pill" role="group" aria-label="Move card">
            <button type="button" class="fb-btn fb-btn--up" id="fbMoveUpBtn" aria-label="Move card up" data-label="Move up">
                ${ICONS.up}
            </button>
            <button type="button" class="fb-btn fb-btn--down" id="fbMoveDownBtn" aria-label="Move card down" data-label="Move down">
                ${ICONS.down}
            </button>
        </div>
    `;

    stage.appendChild(bar);

    /* Continuous left-edge contour line behind the floating bar (tucks seamlessly into the shoulders) */
    const railLine = document.createElement("div");
    railLine.className = "fb-rail-line";
    railLine.setAttribute("aria-hidden", "true");
    stage.appendChild(railLine);

    /* Dedicated side-by-side scrollbar rail on the right edge */
    const scrollRail = document.createElement("div");
    scrollRail.className = "fb-scroll-rail";
    scrollRail.setAttribute("role", "scrollbar");
    scrollRail.setAttribute("aria-orientation", "vertical");
    scrollRail.setAttribute("aria-controls", "quizWorkspace");
    scrollRail.setAttribute("aria-label", "Workspace scroll bar");

    const scrollThumb = document.createElement("div");
    scrollThumb.className = "fb-scroll-thumb";
    scrollRail.appendChild(scrollThumb);
    stage.appendChild(scrollRail);

    function syncScrollbar() {
        const scrollHeight = workspace.scrollHeight;
        const clientHeight = workspace.clientHeight;
        const maxScroll = Math.max(0, scrollHeight - clientHeight);
        const railHeight = scrollRail.clientHeight;

        if (maxScroll <= 1 || railHeight <= 0) {
            scrollThumb.style.opacity = "0";
            return;
        }
        scrollThumb.style.opacity = "1";
        const ratio = clientHeight / scrollHeight;
        const thumbHeight = Math.max(36, Math.round(railHeight * ratio));
        const maxThumbTop = Math.max(0, railHeight - thumbHeight);
        const thumbTop = Math.round((workspace.scrollTop / maxScroll) * maxThumbTop);

        scrollThumb.style.height = `${thumbHeight}px`;
        scrollThumb.style.transform = `translate3d(0, ${thumbTop}px, 0)`;
    }

    let isDraggingThumb = false;
    let dragStartY = 0;
    let dragStartScroll = 0;

    scrollRail.addEventListener("pointerdown", (ev) => {
        const maxScroll = Math.max(0, workspace.scrollHeight - workspace.clientHeight);
        if (maxScroll <= 0) return;

        if (ev.target === scrollThumb) {
            isDraggingThumb = true;
            dragStartY = ev.clientY;
            dragStartScroll = workspace.scrollTop;
            scrollRail.classList.add("is-dragging");
            scrollRail.setPointerCapture(ev.pointerId);
            return;
        }

        // Click on empty rail track jumps cleanly to that position
        const rect = scrollRail.getBoundingClientRect();
        const thumbHeight = scrollThumb.offsetHeight || 36;
        const targetThumbTop = Math.max(0, Math.min(rect.height - thumbHeight, ev.clientY - rect.top - thumbHeight / 2));
        const maxThumbTop = Math.max(1, rect.height - thumbHeight);
        workspace.scrollTop = (targetThumbTop / maxThumbTop) * maxScroll;
    });

    scrollRail.addEventListener("pointermove", (ev) => {
        if (!isDraggingThumb) return;
        const maxScroll = Math.max(0, workspace.scrollHeight - workspace.clientHeight);
        const maxThumbTop = Math.max(1, scrollRail.clientHeight - (scrollThumb.offsetHeight || 36));
        const deltaY = ev.clientY - dragStartY;
        workspace.scrollTop = dragStartScroll + (deltaY / maxThumbTop) * maxScroll;
    });

    scrollRail.addEventListener("pointerup", (ev) => {
        if (!isDraggingThumb) return;
        isDraggingThumb = false;
        scrollRail.classList.remove("is-dragging");
        try {
            scrollRail.releasePointerCapture(ev.pointerId);
        } catch {
            // Ignore if not captured
        }
    });

    const selectBtn = bar.querySelector("#fbSelectBtn");
    const editBtn = bar.querySelector("#fbEditBtn");
    const codeBtn = bar.querySelector("#fbCodeBtn");
    const tagBtn = bar.querySelector("#fbTagBtn");
    const deleteBtn = bar.querySelector("#fbDeleteBtn");
    const addBtn = bar.querySelector("#fbAddBtn");
    const moveUpBtn = bar.querySelector("#fbMoveUpBtn");
    const moveDownBtn = bar.querySelector("#fbMoveDownBtn");

    function getCards() {
        return Array.from(workspace.querySelectorAll(".q-card"));
    }

    function getActiveCard() {
        return workspace.querySelector(".q-card.is-active") || null;
    }

    function setActive(card) {
        getCards().forEach((c) => c.classList.toggle("is-active", c === card));
        syncBar();
    }

    function deselectCard() {
        const active = getActiveCard();
        if (!active) return;
        active.classList.remove("is-active");
        if (typeof closeTypeMenu === "function") closeTypeMenu();
        syncBar(false);
    }

    function getCardTitle(card) {
        const heading = card.querySelector("h1, h2");
        if (!heading) return card.dataset.blockId || "Card";
        const text = heading.textContent.replace(/\*/g, "").trim();
        return text.length > 42 ? `${text.slice(0, 42).trim()}…` : text;
    }

    let rafId = null;
    let animTimer = null;
    let lastCardId = null;

    function syncBar(animate = false) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
            const card = getActiveCard();
            const cards = getCards();
            if (!card) {
                bar.classList.add("is-collapsed");
                bar.setAttribute("aria-hidden", "true");
                lastCardId = null;
                syncScrollbar();
                return;
            }
            const wasCollapsed = bar.classList.contains("is-collapsed");
            bar.classList.remove("is-collapsed", "is-hidden");
            bar.removeAttribute("aria-hidden");

            const id = card.dataset.blockId || "";
            const cardChanged = !wasCollapsed && lastCardId !== null && lastCardId !== id;
            lastCardId = id;

            selectBtn.setAttribute("aria-pressed", String(selectedIds.has(id)));
            editBtn.classList.toggle("is-active", Boolean(card.querySelector(".fb-inline-editor--md")));
            codeBtn.classList.toggle("is-active", Boolean(card.querySelector(".fb-inline-editor--code")));

            const idx = cards.indexOf(card);
            moveUpBtn.disabled = idx <= 0;
            moveDownBtn.disabled = idx < 0 || idx >= cards.length - 1;
            deleteBtn.disabled = cards.length <= 1;

            // Align top shoulder seamlessly with the top edge of the active card
            const stageRect = stage.getBoundingClientRect();
            const cardRect = card.getBoundingClientRect();
            const toolbar = stage.querySelector(".toolbar-wrap");
            const shell = stage.querySelector(".toolbar-shell");
            const drawer = stage.querySelector(".toolbar-drawer");
            const drawerOpen = Boolean(shell && shell.classList.contains("is-drawer-open") && drawer);
            const toolbarBottom = toolbar ? toolbar.offsetHeight : 48;
            const minTop = drawerOpen
                ? toolbarBottom + drawer.offsetHeight + 12
                : toolbarBottom + 4;
            const barHeight = bar.offsetHeight || 320;
            const maxTop = Math.max(minTop, stage.clientHeight - barHeight - 8);

            const rawTop = cardRect.top - stageRect.top - 24;
            const clampedTop = Math.max(minTop, Math.min(maxTop, rawTop));

            if (animate || cardChanged) {
                bar.classList.add("is-animating");
                clearTimeout(animTimer);
                animTimer = setTimeout(() => {
                    bar.classList.remove("is-animating");
                }, 260);
            }

            bar.style.transform = `translate3d(0, ${Math.round(clampedTop)}px, 0)`;
            syncScrollbar();
        });
    }

    function createBlankCard() {
        const id = `q-new-${newCardCounter++}`;
        const card = document.createElement("article");
        card.className = "q-card";
        card.dataset.blockId = id;
        card.innerHTML = `
            <div class="q-card-grip">
                <svg viewBox="0 0 18 10" fill="currentColor" aria-hidden="true">
                    <circle cx="3" cy="2.5" r="1.2"/>
                    <circle cx="9" cy="2.5" r="1.2"/>
                    <circle cx="15" cy="2.5" r="1.2"/>
                    <circle cx="3" cy="7.5" r="1.2"/>
                    <circle cx="9" cy="7.5" r="1.2"/>
                    <circle cx="15" cy="7.5" r="1.2"/>
                </svg>
            </div>
            <div class="q-card-inner">
                <div class="q-meta">
                    <div class="q-meta-left">
                        <span class="q-index">New</span>
                        <span class="q-type-pill">Draft block</span>
                    </div>
                </div>
                <h2 class="q-prompt">Untitled question block</h2>
                <p class="q-prompt-desc">Use the floating bar on the right to edit markdown text, add an HTML artifact, or move this block.</p>
            </div>
        `;
        card.addEventListener("pointerdown", () => setActive(card));
        return card;
    }

    function ensureSelectBadge(card) {
        let badge = card.querySelector(".q-select-badge");
        if (!badge) {
            badge = document.createElement("span");
            badge.className = "q-select-badge";
            badge.setAttribute("aria-hidden", "true");
            badge.innerHTML = `
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3.5 8.5 6.5 11.5 12.5 4.5" pathLength="100"/>
                </svg>
            `;
            card.appendChild(badge);
        }
        return badge;
    }

    selectBtn.addEventListener("click", () => {
        const card = getActiveCard();
        if (!card) return;
        const id = card.dataset.blockId || "";
        if (selectedIds.has(id)) {
            selectedIds.delete(id);
            card.classList.remove("is-selected");
            showToast("Card deselected");
        } else {
            selectedIds.add(id);
            ensureSelectBadge(card);
            card.classList.add("is-selected");
            showToast(`Card selected (${selectedIds.size})`);
        }
        syncBar();
    });

    function escapeHtml(str) {
        return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function formatInlineCode(str) {
        return escapeHtml(str).replace(/`([^`]+)`/g, "<code>$1</code>");
    }

    function closeCardEditors(card) {
        card.querySelectorAll(".fb-inline-editor").forEach((el) => el.remove());
        card.querySelectorAll("[data-fb-hidden='true']").forEach((el) => {
            el.hidden = false;
            delete el.dataset.fbHidden;
        });
    }

    function openMarkdownEditor(card) {
        const alreadyOpen = card.querySelector(".fb-inline-editor--md");
        if (alreadyOpen) {
            closeCardEditors(card);
            syncBar(false);
            return;
        }
        closeCardEditors(card);

        const inner = card.querySelector(".q-card-inner");
        if (!inner) return;
        const headingEl = card.querySelector(".q-hero-title, .q-section-title, .q-prompt");
        const descEl = card.querySelector(".q-hero-subtitle, .q-section-desc, .q-prompt-desc");

        const currentTitle = headingEl
            ? headingEl.textContent.replace(/\*/g, "").trim()
            : "";
        const currentDesc = descEl ? descEl.textContent.trim() : "";
        const mdSource = currentDesc ? `# ${currentTitle}\n\n${currentDesc}` : `# ${currentTitle}`;

        const editor = document.createElement("div");
        editor.className = "fb-inline-editor fb-inline-editor--md";
        editor.innerHTML = `
            <div class="fb-editor-bar">
                <span class="fb-editor-title">Edit Markdown</span>
                <span class="fb-editor-hint">Ctrl+Enter to save · Esc to cancel</span>
            </div>
            <div class="fb-editor-body">
                <textarea class="fb-editor-textarea" aria-label="Card markdown text"></textarea>
            </div>
            <div class="fb-editor-footer">
                <button type="button" class="fb-editor-btn fb-editor-btn--cancel">Cancel</button>
                <button type="button" class="fb-editor-btn fb-editor-btn--save">Save markdown</button>
            </div>
        `;

        const textarea = editor.querySelector("textarea");
        textarea.value = mdSource;

        if (headingEl) {
            headingEl.hidden = true;
            headingEl.dataset.fbHidden = "true";
        }
        if (descEl) {
            descEl.hidden = true;
            descEl.dataset.fbHidden = "true";
        }

        const anchor = inner.querySelector(".q-meta");
        if (anchor) {
            anchor.after(editor);
        } else {
            inner.prepend(editor);
        }

        function save() {
            const lines = textarea.value.split(/\r?\n/);
            const firstNonEmpty = lines.findIndex((l) => l.trim().length > 0);
            const rawTitle = firstNonEmpty >= 0 ? lines[firstNonEmpty].replace(/^#{1,6}\s*/, "").trim() : "Untitled block";
            const rawBody = firstNonEmpty >= 0 ? lines.slice(firstNonEmpty + 1).join(" ").trim() : "";

            if (headingEl) {
                const req = headingEl.querySelector(".q-required");
                headingEl.innerHTML = formatInlineCode(rawTitle) + (req ? req.outerHTML : "");
            }
            if (descEl) {
                descEl.innerHTML = formatInlineCode(rawBody);
            }
            closeCardEditors(card);
            syncBar(false);
            showToast("Markdown saved");
        }

        editor.querySelector(".fb-editor-btn--cancel").addEventListener("click", () => {
            closeCardEditors(card);
            syncBar(false);
        });
        editor.querySelector(".fb-editor-btn--save").addEventListener("click", save);
        textarea.addEventListener("keydown", (ev) => {
            if (ev.key === "Escape") {
                closeCardEditors(card);
                syncBar(false);
            } else if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
                ev.preventDefault();
                save();
            }
        });

        textarea.focus();
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
        syncBar(false);
    }

    function openCodeEditor(card) {
        const alreadyOpen = card.querySelector(".fb-inline-editor--code");
        if (alreadyOpen) {
            closeCardEditors(card);
            syncBar(false);
            return;
        }
        closeCardEditors(card);

        const inner = card.querySelector(".q-card-inner");
        if (!inner) return;
        const existingArtifact = card.querySelector(".q-artifact");
        const existingBody = existingArtifact ? existingArtifact.querySelector(".q-artifact-body") : null;

        const starterHtml = [
            `<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;">`,
            `  <div>`,
            `    <strong style="font-size:13px;color:var(--text-primary);">Interactive snippet</strong>`,
            `    <p style="font-size:12px;color:var(--text-muted);margin-top:2px;">Edit HTML directly and click Apply to preview.</p>`,
            `  </div>`,
            `  <span style="padding:4px 10px;border-radius:999px;background:var(--primary-soft);color:var(--primary);font-size:12px;font-weight:600;">Live</span>`,
            `</div>`
        ].join("\n");

        const currentHtml = existingBody ? existingBody.innerHTML.trim() : starterHtml;

        const editor = document.createElement("div");
        editor.className = "fb-inline-editor fb-inline-editor--code";
        editor.innerHTML = `
            <div class="fb-editor-bar">
                <span class="fb-editor-title">HTML Snippet</span>
                <span class="fb-editor-hint">Ctrl+Enter to apply · Esc to cancel</span>
            </div>
            <div class="fb-editor-body">
                <textarea class="fb-editor-textarea fb-editor-textarea--code" spellcheck="false" aria-label="Card HTML snippet"></textarea>
            </div>
            <div class="fb-editor-footer">
                <button type="button" class="fb-editor-btn fb-editor-btn--cancel">Cancel</button>
                <button type="button" class="fb-editor-btn fb-editor-btn--save">Apply HTML</button>
            </div>
        `;

        const textarea = editor.querySelector("textarea");
        textarea.value = currentHtml;

        if (existingArtifact) {
            existingArtifact.after(editor);
        } else {
            const footer = inner.querySelector(".q-footer");
            if (footer) {
                footer.before(editor);
            } else {
                inner.appendChild(editor);
            }
        }

        function applyHtml() {
            const html = textarea.value;
            if (existingBody) {
                existingBody.innerHTML = html;
            } else {
                const artifact = document.createElement("div");
                artifact.className = "q-artifact";
                artifact.innerHTML = `
                    <div class="q-artifact-bar">
                        <span class="q-artifact-title"><span class="q-artifact-dot"></span>Custom HTML Artifact</span>
                        <span class="q-artifact-readout">HTML</span>
                    </div>
                    <div class="q-artifact-body">${html}</div>
                `;
                editor.before(artifact);
            }
            closeCardEditors(card);
            syncBar(false);
            showToast("HTML snippet updated");
        }

        editor.querySelector(".fb-editor-btn--cancel").addEventListener("click", () => {
            closeCardEditors(card);
            syncBar(false);
        });
        editor.querySelector(".fb-editor-btn--save").addEventListener("click", applyHtml);
        textarea.addEventListener("keydown", (ev) => {
            if (ev.key === "Escape") {
                closeCardEditors(card);
                syncBar(false);
            } else if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
                ev.preventDefault();
                applyHtml();
            }
        });

        textarea.focus();
        syncBar(false);
    }

    function addChatTagChip(card) {
        const attachments = document.getElementById("chatAttachments");
        const chatShell = document.getElementById("chatShell");
        const reopenBtn = document.getElementById("chatReopenBtn");
        const chatInput = document.getElementById("chatInput");

        if (chatShell && chatShell.classList.contains("is-collapsed") && reopenBtn) {
            reopenBtn.click();
        }
        if (!attachments) return;

        const blockId = card.dataset.blockId || "";
        const existing = attachments.querySelector(`.fb-tag-chip[data-card-id="${CSS.escape(blockId)}"]`);
        if (existing) {
            if (chatInput) chatInput.focus();
            showToast("Card already tagged");
            return;
        }

        const idxEl = card.querySelector(".q-index");
        const idxPrefix = idxEl && /^\d+$/.test(idxEl.textContent.trim()) ? `${idxEl.textContent.trim()} · ` : "";
        const label = `${idxPrefix}${getCardTitle(card)}`;

        const chip = document.createElement("span");
        chip.className = "fb-tag-chip";
        chip.dataset.cardId = blockId;
        chip.innerHTML = `
            <svg class="fb-tag-chip-icon" viewBox="0 0 124 124" fill="currentColor" aria-hidden="true">
                <path d="M123.955 55.8C123.676 48.793 122.018 41.9097 119.077 35.5436C115.876 28.5964 111.347 22.3426 105.745 17.1345C93.958 6.08504 78.4226 0 62.0001 0C49.7377 0 37.7506 3.63618 27.5547 10.4488C17.3589 17.2615 9.41214 26.9446 4.7195 38.2736C0.0268583 49.6026 -1.20095 62.0688 1.19135 74.0956C3.58364 86.1225 9.48859 97.1698 18.1595 105.841C29.7092 117.39 45.3502 123.916 61.6838 123.999C78.0174 124.082 93.724 117.717 105.391 106.286L99.6043 100.381C89.5794 110.249 76.0671 115.766 62.0001 115.733C32.3717 115.733 8.26687 91.6285 8.26687 62C8.26687 32.3715 32.3717 8.26667 62.0001 8.26667C91.1266 8.26667 115.733 30.9806 115.733 57.8667V67.1667C115.733 74.5738 109.244 80.6 101.267 80.6C93.2899 80.6 86.8001 74.5738 86.8001 67.1667V37.2H78.5334V44.1107C74.6974 40.5476 69.8691 38.2344 64.6886 37.4776C59.5081 36.7208 54.2199 37.5561 49.5249 39.8728C44.8299 42.1895 40.9496 45.8782 38.3985 50.4501C35.8474 55.022 34.7458 60.2612 35.2397 65.4733C35.7336 70.6855 37.7997 75.6245 41.1642 79.6358C44.5287 83.6471 49.0327 86.5414 54.0794 87.9349C59.126 89.3285 64.4769 89.1556 69.4231 87.4391C74.3692 85.7227 78.677 82.5437 81.7755 78.3236C85.7554 84.6352 93.0026 88.8667 101.267 88.8667C113.802 88.8667 124 79.1321 124 67.1667V55.8H123.955ZM60.9668 80.6C57.4924 80.6 54.0961 79.5697 51.2073 77.6395C48.3185 75.7092 46.0669 72.9657 44.7373 69.7558C43.4077 66.5459 43.0599 63.0138 43.7377 59.6062C44.4155 56.1986 46.0886 53.0686 48.5453 50.6118C51.002 48.1551 54.1321 46.482 57.5397 45.8042C60.9473 45.1264 64.4794 45.4743 67.6892 46.8038C70.8991 48.1334 73.6427 50.385 75.5729 53.2738C77.5032 56.1626 78.5334 59.559 78.5334 63.0333C78.5282 67.6907 76.6757 72.1558 73.3825 75.449C70.0892 78.7423 65.6241 80.5947 60.9668 80.6Z"/>
            </svg>
            <span class="fb-tag-chip-label" title="${escapeHtml(label)}">${escapeHtml(label)}</span>
            <button type="button" class="fb-tag-chip-remove" aria-label="Remove tagged card">
                <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <path d="M2.5 2.5 9.5 9.5M9.5 2.5l-7 7"/>
                </svg>
            </button>
        `;

        chip.querySelector(".fb-tag-chip-remove").addEventListener("click", () => {
            chip.remove();
            if (attachments.children.length === 0) {
                attachments.classList.remove("has-items");
            }
        });

        attachments.appendChild(chip);
        attachments.classList.add("has-items");
        if (chatInput) chatInput.focus();
        showToast("Tagged card in AI chat");
    }

    editBtn.addEventListener("click", () => {
        const card = getActiveCard();
        if (!card) return;
        openMarkdownEditor(card);
    });

    codeBtn.addEventListener("click", () => {
        const card = getActiveCard();
        if (!card) return;
        openCodeEditor(card);
    });

    tagBtn.addEventListener("click", () => {
        const card = getActiveCard();
        if (!card) return;
        addChatTagChip(card);
    });

    deleteBtn.addEventListener("click", () => {
        const card = getActiveCard();
        const cards = getCards();
        if (!card || cards.length <= 1) return;
        const idx = cards.indexOf(card);
        const nextActive = cards[idx + 1] || cards[idx - 1];
        selectedIds.delete(card.dataset.blockId || "");
        card.remove();
        if (nextActive) setActive(nextActive);
        showToast("Card deleted");
    });

    addBtn.addEventListener("click", () => {
        const card = getActiveCard();
        const newCard = createBlankCard();
        if (card && card.parentNode) {
            card.after(newCard);
        } else {
            const container = workspace.querySelector(".quiz-container") || workspace;
            container.appendChild(newCard);
        }
        setActive(newCard);
        newCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
        showToast("Added new card below");
    });

    moveUpBtn.addEventListener("click", () => {
        const card = getActiveCard();
        if (!card) return;
        const prev = card.previousElementSibling;
        if (prev && prev.classList.contains("q-card")) {
            prev.before(card);
            card.scrollIntoView({ behavior: "smooth", block: "nearest" });
            syncBar(true);
        }
    });

    moveDownBtn.addEventListener("click", () => {
        const card = getActiveCard();
        if (!card) return;
        const next = card.nextElementSibling;
        if (next && next.classList.contains("q-card")) {
            next.after(card);
            card.scrollIntoView({ behavior: "smooth", block: "nearest" });
            syncBar(true);
        }
    });

    // Keep synced on card clicks, deselect on empty workspace click, scrolling, and panel resizes
    workspace.addEventListener("pointerdown", (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest(".q-card")) {
            setTimeout(() => syncBar(true), 0);
            return;
        }
        deselectCard();
    }, true);
    workspace.addEventListener("scroll", () => syncBar(false), { passive: true });
    window.addEventListener("resize", () => syncBar(false), { passive: true });
    window.addEventListener("rilet:toolbar-drawer-toggle", () => syncBar(true));

    const observer = new MutationObserver(() => syncBar(false));
    observer.observe(workspace, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });

    if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => syncBar(false));
        ro.observe(stage);
    }

    syncBar(false);

    /* ---------- Card Type Dropdown Switcher ---------- */
    const CARD_TYPES = [
        { id: "markdown", label: "Markdown", pillClass: "q-type-pill--markdown", dot: "#a1a1aa" },
        { id: "multiple-choice", label: "Multiple Choice", pillClass: "", dot: "#71717a" },
        { id: "checkboxes", label: "Checkboxes", pillClass: "", dot: "#71717a" },
        { id: "artifact-quiz", label: "Artifact + Quiz", pillClass: "q-type-pill--artifact", dot: "#2633fe" },
        { id: "interactive-tool", label: "Interactive Tool", pillClass: "q-type-pill--interactive", dot: "#7c3aed" }
    ];

    const CARET_SVG = `
        <svg class="q-type-caret" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d="M2.5 4.25h7L6 8.25Z"/>
        </svg>
    `;

    const MENU_CHECK_SVG = `
        <svg class="q-type-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="3.5 8.5 6.5 11.5 12.5 4.5"/>
        </svg>
    `;

    function detectCardType(pill) {
        const text = pill.textContent.trim().toLowerCase();
        if (text.includes("markdown")) return "markdown";
        if (text.includes("multiple")) return "multiple-choice";
        if (text.includes("checkbox")) return "checkboxes";
        if (text.includes("artifact")) return "artifact-quiz";
        if (text.includes("interactive")) return "interactive-tool";
        return "multiple-choice";
    }

    const typeMenu = document.createElement("div");
    typeMenu.className = "q-type-menu";
    typeMenu.setAttribute("role", "menu");
    typeMenu.setAttribute("aria-label", "Select card type");
    document.body.appendChild(typeMenu);

    let openPill = null;

    function closeTypeMenu() {
        if (openPill) {
            openPill.setAttribute("aria-expanded", "false");
            openPill = null;
        }
        typeMenu.classList.remove("is-open");
    }

    function applyCardType(card, pill, typeId) {
        const spec = CARD_TYPES.find((t) => t.id === typeId);
        if (!spec || !card || !pill) return;

        // Update pill appearance & label
        pill.className = `q-type-pill ${spec.pillClass}`.trim();
        pill.dataset.cardType = spec.id;
        pill.innerHTML = `${spec.label}${CARET_SVG}`;

        // Toggle subtle markdown surface treatment (leave hero card untouched)
        if (!card.classList.contains("q-card--hero")) {
            card.classList.toggle("q-card--markdown", typeId === "markdown");
        }

        const inner = card.querySelector(".q-card-inner");
        if (!inner) return;

        const existingOptions = inner.querySelector(".q-options");
        const existingArtifact = inner.querySelector(".q-artifact");

        // Convert radio ↔ checkbox controls seamlessly when options exist
        if (existingOptions && (typeId === "multiple-choice" || typeId === "checkboxes")) {
            const isCheck = typeId === "checkboxes";
            existingOptions.setAttribute("role", isCheck ? "group" : "radiogroup");
            existingOptions.querySelectorAll(".q-option").forEach((opt) => {
                opt.setAttribute("role", isCheck ? "checkbox" : "radio");
                const ctrl = opt.querySelector(".q-control");
                if (ctrl) {
                    ctrl.className = `q-control ${isCheck ? "q-control--check" : "q-control--radio"}`;
                    ctrl.innerHTML = isCheck ? ICONS.check : "";
                }
            });
        }

        // Add starter options when switching a draft/markdown card into a choice block
        if (!existingOptions && (typeId === "multiple-choice" || typeId === "checkboxes" || typeId === "artifact-quiz")) {
            const isCheck = typeId === "checkboxes";
            const opts = document.createElement("div");
            opts.className = "q-options";
            opts.setAttribute("role", isCheck ? "group" : "radiogroup");
            ["Option 1", "Option 2", "Option 3"].forEach((label, idx) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "q-option";
                btn.setAttribute("role", isCheck ? "checkbox" : "radio");
                btn.setAttribute("aria-checked", "false");
                btn.innerHTML = `
                    <span class="q-control ${isCheck ? "q-control--check" : "q-control--radio"}" aria-hidden="true">${isCheck ? ICONS.check : ""}</span>
                    <span class="q-option-label">${label}</span>
                    ${!isCheck ? `<span class="q-option-key">${String.fromCharCode(65 + idx)}</span>` : ""}
                `;
                btn.addEventListener("click", () => {
                    if (isCheck) {
                        btn.classList.toggle("is-selected");
                        btn.setAttribute("aria-checked", String(btn.classList.contains("is-selected")));
                    } else {
                        opts.querySelectorAll(".q-option").forEach((o) => {
                            o.classList.toggle("is-selected", o === btn);
                            o.setAttribute("aria-checked", String(o === btn));
                        });
                    }
                });
                opts.appendChild(btn);
            });
            const footer = inner.querySelector(".q-footer");
            if (footer) footer.before(opts);
            else inner.appendChild(opts);
        }

        // Add starter artifact container if switching to Artifact + Quiz or Interactive Tool
        if (!existingArtifact && (typeId === "artifact-quiz" || typeId === "interactive-tool")) {
            const artifact = document.createElement("div");
            artifact.className = "q-artifact";
            artifact.innerHTML = `
                <div class="q-artifact-bar">
                    <span class="q-artifact-title"><span class="q-artifact-dot"></span>${typeId === "interactive-tool" ? "Interactive Answer Tool" : "HTML Artifact"}</span>
                    <span class="q-artifact-readout">HTML</span>
                </div>
                <div class="q-artifact-body">
                    <p class="frac-hint">Click the code icon on the floating bar to customize this HTML artifact.</p>
                </div>
            `;
            const opts = inner.querySelector(".q-options");
            const footer = inner.querySelector(".q-footer");
            if (opts) opts.before(artifact);
            else if (footer) footer.before(artifact);
            else inner.appendChild(artifact);
        }

        // Hide options/artifacts only visually when switched to plain Markdown
        if (typeId === "markdown") {
            if (existingOptions) existingOptions.hidden = true;
            if (existingArtifact) existingArtifact.hidden = true;
        } else {
            if (existingOptions) existingOptions.hidden = false;
            if (existingArtifact) existingArtifact.hidden = false;
        }

        showToast(`Card type: ${spec.label}`);
        syncBar(false);
    }

    function openTypeMenu(pill) {
        const card = pill.closest(".q-card");
        if (!card) return;
        if (openPill === pill) {
            closeTypeMenu();
            return;
        }
        closeTypeMenu();
        setActive(card);

        const currentType = pill.dataset.cardType || detectCardType(pill);
        typeMenu.replaceChildren();

        CARD_TYPES.forEach((t) => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = `q-type-option${t.id === currentType ? " is-selected" : ""}`;
            item.setAttribute("role", "menuitemradio");
            item.setAttribute("aria-checked", String(t.id === currentType));
            item.innerHTML = `
                <span class="q-type-option-left">
                    <span class="q-type-dot" style="background:${t.dot}" aria-hidden="true"></span>
                    <span>${t.label}</span>
                </span>
                ${MENU_CHECK_SVG}
            `;
            item.addEventListener("click", (ev) => {
                ev.stopPropagation();
                applyCardType(card, pill, t.id);
                closeTypeMenu();
            });
            typeMenu.appendChild(item);
        });

        const rect = pill.getBoundingClientRect();
        typeMenu.classList.add("is-open");
        const menuWidth = typeMenu.offsetWidth || 176;
        const menuHeight = typeMenu.offsetHeight || 168;
        const left = Math.min(rect.left, window.innerWidth - menuWidth - 8);
        const top = rect.bottom + 6 + menuHeight > window.innerHeight
            ? Math.max(8, rect.top - menuHeight - 6)
            : rect.bottom + 6;
        typeMenu.style.left = `${Math.round(left)}px`;
        typeMenu.style.top = `${Math.round(top)}px`;

        pill.setAttribute("aria-expanded", "true");
        openPill = pill;
    }

    function upgradeTypePills() {
        workspace.querySelectorAll(".q-type-pill").forEach((pill) => {
            if (pill.dataset.dropdownReady === "true") return;
            pill.dataset.dropdownReady = "true";
            pill.dataset.cardType = detectCardType(pill);
            pill.setAttribute("role", "button");
            pill.setAttribute("tabindex", "0");
            pill.setAttribute("aria-haspopup", "menu");
            pill.setAttribute("aria-expanded", "false");
            pill.title = "Change card type";
            if (!pill.querySelector(".q-type-caret")) {
                pill.insertAdjacentHTML("beforeend", CARET_SVG);
            }
            pill.addEventListener("click", (ev) => {
                ev.stopPropagation();
                openTypeMenu(pill);
            });
            pill.addEventListener("keydown", (ev) => {
                if (ev.key === "Enter" || ev.key === " ") {
                    ev.preventDefault();
                    ev.stopPropagation();
                    openTypeMenu(pill);
                }
            });
        });
    }

    document.addEventListener("click", (ev) => {
        if (!openPill) return;
        if (!typeMenu.contains(ev.target) && !openPill.contains(ev.target)) {
            closeTypeMenu();
        }
    });
    document.addEventListener("keydown", (ev) => {
        if (ev.key === "Escape" && openPill) closeTypeMenu();
    });
    workspace.addEventListener("scroll", closeTypeMenu, { passive: true });
    window.addEventListener("resize", closeTypeMenu, { passive: true });

    const pillObserver = new MutationObserver(upgradeTypePills);
    pillObserver.observe(workspace, { childList: true, subtree: true });
    upgradeTypePills();
})();
