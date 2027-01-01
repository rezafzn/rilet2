(() => {
    const root = document.getElementById("quizWorkspace");
    if (!root) return;

    const GRIP_SVG = `
        <svg viewBox="0 0 18 10" fill="currentColor" aria-hidden="true">
            <circle cx="3" cy="2.5" r="1.2"/>
            <circle cx="9" cy="2.5" r="1.2"/>
            <circle cx="15" cy="2.5" r="1.2"/>
            <circle cx="3" cy="7.5" r="1.2"/>
            <circle cx="9" cy="7.5" r="1.2"/>
            <circle cx="15" cy="7.5" r="1.2"/>
        </svg>
    `;

    const CHECK_ICON = `
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="3.5 8.5 6.5 11.5 12.5 4.5"/>
        </svg>
    `;

    const OK_ICON = `
        <svg class="q-feedback-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/>
            <path d="m9 12 2 2 4-4"/>
        </svg>
    `;

    const ERR_ICON = `
        <svg class="q-feedback-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"/>
            <path d="m15 9-6 6"/>
            <path d="m9 9 6 6"/>
        </svg>
    `;

    const state = {
        activeId: "q-intro",
        checked: {},
        results: {},
        mc: null,
        unit: {
            angle: 60,
            choice: null
        },
        coord: {
            x: 0,
            y: 0,
            touched: false
        },
        frac: {
            tiles: Array(16).fill(false)
        },
        multi: new Set()
    };

    function createEl(tag, className, html) {
        const el = document.createElement(tag);
        if (className) el.className = className;
        if (html !== undefined) el.innerHTML = html;
        return el;
    }

    function setActiveCard(id) {
        state.activeId = id;
        root.querySelectorAll(".q-card").forEach((card) => {
            card.classList.toggle("is-active", card.dataset.blockId === id);
        });
    }

    function makeCardShell(id, extraClass = "") {
        const card = createEl("article", `q-card ${extraClass}`.trim());
        card.dataset.blockId = id;
        if (state.activeId === id) card.classList.add("is-active");
        card.addEventListener("pointerdown", () => setActiveCard(id));
        return card;
    }

    function makeHeaderMeta({ index, label, pillClass = "", points = null, statusId = null }) {
        const meta = createEl("div", "q-meta");
        const left = createEl("div", "q-meta-left");
        left.appendChild(createEl("span", "q-index", index));
        left.appendChild(createEl("span", `q-type-pill ${pillClass}`.trim(), label));
        meta.appendChild(left);

        const right = createEl("div", "q-meta-right");
        if (statusId) {
            const badge = createEl("span", "q-status-badge q-status-badge--pts", points ? `${points} pt` : "");
            badge.id = statusId;
            right.appendChild(badge);
        } else if (points) {
            right.appendChild(createEl("span", "q-status-badge q-status-badge--pts", `${points} pt`));
        }
        meta.appendChild(right);
        return meta;
    }

    function setFeedback(id, isCorrect, message) {
        state.checked[id] = true;
        state.results[id] = isCorrect;

        const box = document.getElementById(`${id}-feedback`);
        if (box) {
            box.className = `q-feedback is-visible ${isCorrect ? "is-ok" : "is-err"}`;
            box.innerHTML = `${isCorrect ? OK_ICON : ERR_ICON}<div>${message}</div>`;
        }

        const badge = document.getElementById(`${id}-status`);
        if (badge) {
            badge.className = `q-status-badge ${isCorrect ? "q-status-badge--ok" : "q-status-badge--err"}`;
            badge.textContent = isCorrect ? "Correct" : "Try again";
        }
    }

    function clearFeedback(id, pointsLabel = "1 pt") {
        delete state.checked[id];
        delete state.results[id];

        const box = document.getElementById(`${id}-feedback`);
        if (box) {
            box.className = "q-feedback";
            box.innerHTML = "";
        }

        const badge = document.getElementById(`${id}-status`);
        if (badge) {
            badge.className = "q-status-badge q-status-badge--pts";
            badge.textContent = pointsLabel;
        }
    }

    /* ---------- Block 1: Hero Markdown Cell ---------- */
    function buildIntroCard() {
        const card = makeCardShell("q-intro", "q-card--hero");
        const inner = createEl("div", "q-card-inner");

        inner.appendChild(makeHeaderMeta({
            index: "01",
            label: "Markdown",
            pillClass: "q-type-pill--markdown"
        }));

        const title = createEl("h1", "q-hero-title", "Functions, Graphs & Interactive Proof");
        const subtitle = createEl(
            "p",
            "q-hero-subtitle",
            "Work through a mix of notebook markdown notes, Google Forms–style checks, and hands-on artifacts. In the final section, the visual canvas itself becomes your answer tool—plot points like <code>(2, 3)</code> or shade exact fractional areas directly."
        );

        const tags = createEl("div", "q-md-tags");
        ["5 graded blocks", "2 markdown cells", "2 Brilliant-style tools"].forEach((text) => {
            tags.appendChild(createEl("span", "q-md-chip", text));
        });

        inner.append(title, subtitle, tags);
        card.appendChild(inner);
        return card;
    }

    /* ---------- Block 2: Standard Multiple Choice ---------- */
    function buildMultipleChoiceCard() {
        const id = "q-mc";
        const options = [
            { value: "a", key: "A", label: "The graph shifts 4 units to the right." },
            { value: "b", key: "B", label: "The graph shifts 4 units upward along the y-axis." },
            { value: "c", key: "C", label: "The slope becomes 4 times steeper." },
            { value: "d", key: "D", label: "The graph reflects across the x-axis." }
        ];
        const answer = "b";

        const card = makeCardShell(id);
        card.appendChild(createEl("div", "q-card-grip", GRIP_SVG));
        const inner = createEl("div", "q-card-inner");

        inner.appendChild(makeHeaderMeta({
            index: "02",
            label: "Multiple Choice",
            points: 1,
            statusId: `${id}-status`
        }));

        inner.appendChild(createEl(
            "h2",
            "q-prompt",
            'If we transform <code>f(x) = 2x</code> into <code>g(x) = 2x + 4</code>, how does the line change?<span class="q-required" aria-hidden="true">*</span>'
        ));
        inner.appendChild(createEl(
            "p",
            "q-prompt-desc",
            "Choose the single best description of the vertical intercept change."
        ));

        const list = createEl("div", "q-options");
        list.setAttribute("role", "radiogroup");
        list.setAttribute("aria-label", "Multiple choice options");

        const checkBtn = createEl("button", "q-btn q-btn--primary", "Check answer");
        checkBtn.type = "button";
        checkBtn.disabled = true;

        function syncStyles() {
            list.querySelectorAll(".q-option").forEach((btn) => {
                const val = btn.dataset.value;
                const selected = state.mc === val;
                btn.classList.toggle("is-selected", selected && !state.checked[id]);
                btn.classList.toggle("is-correct", Boolean(state.checked[id]) && val === answer && selected);
                btn.classList.toggle("is-wrong", Boolean(state.checked[id]) && val !== answer && selected);
                btn.setAttribute("aria-checked", String(selected));
            });
            checkBtn.disabled = !state.mc;
        }

        options.forEach((opt) => {
            const btn = createEl("button", "q-option");
            btn.type = "button";
            btn.dataset.value = opt.value;
            btn.setAttribute("role", "radio");
            btn.setAttribute("aria-checked", "false");
            btn.innerHTML = `
                <span class="q-control q-control--radio" aria-hidden="true"></span>
                <span class="q-option-label">${opt.label}</span>
                <span class="q-option-key">${opt.key}</span>
            `;
            btn.addEventListener("click", () => {
                state.mc = opt.value;
                if (state.checked[id]) clearFeedback(id);
                syncStyles();
            });
            list.appendChild(btn);
        });

        checkBtn.addEventListener("click", () => {
            if (!state.mc) return;
            if (state.mc === answer) {
                setFeedback(id, true, "<strong>Correct.</strong> Adding <code>+4</code> outside the function increases every y-value by 4 while leaving the slope <code>2</code> unchanged.");
            } else {
                setFeedback(id, false, "<strong>Not quite.</strong> Compare <code>g(0) = 4</code> with <code>f(0) = 0</code>—the whole line moves vertically by 4 units without changing steepness.");
            }
            syncStyles();
        });

        const clearBtn = createEl("button", "q-btn q-btn--secondary", "Clear");
        clearBtn.type = "button";
        clearBtn.addEventListener("click", () => {
            state.mc = null;
            clearFeedback(id);
            syncStyles();
        });

        const footer = createEl("div", "q-footer");
        const actions = createEl("div", "q-footer-actions");
        actions.append(checkBtn, clearBtn);
        footer.appendChild(createEl("span", "q-index", "Required · Auto-graded"));
        footer.appendChild(actions);

        const feedback = createEl("div", "q-feedback");
        feedback.id = `${id}-feedback`;

        inner.append(list, feedback, footer);
        card.appendChild(inner);
        return card;
    }

    /* ---------- Block 3: Artifact + Quiz (Unit Circle Explorer) ---------- */
    function buildUnitCircleCard() {
        const id = "q-unit";
        const answer = "c";
        const options = [
            { value: "a", key: "A", label: "sin(θ) = 0 and cos(θ) = 1" },
            { value: "b", key: "B", label: "sin(θ) = 0.50 and cos(θ) = 0.87" },
            { value: "c", key: "C", label: "sin(θ) = 1.00 and cos(θ) = 0.00" },
            { value: "d", key: "D", label: "sin(θ) = -1.00 and cos(θ) = 0.00" }
        ];

        const card = makeCardShell(id);
        card.appendChild(createEl("div", "q-card-grip", GRIP_SVG));
        const inner = createEl("div", "q-card-inner");

        inner.appendChild(makeHeaderMeta({
            index: "03",
            label: "Artifact + Quiz",
            pillClass: "q-type-pill--artifact",
            points: 1,
            statusId: `${id}-status`
        }));

        inner.appendChild(createEl(
            "h2",
            "q-prompt",
            'Explore the unit circle, then identify the values at <code>θ = 90°</code>.<span class="q-required" aria-hidden="true">*</span>'
        ));
        inner.appendChild(createEl(
            "p",
            "q-prompt-desc",
            "Drag the slider or tap a preset angle to inspect how the vertical projection maps to sine and the horizontal projection maps to cosine."
        ));

        // Interactive HTML/SVG Artifact
        const artifact = createEl("div", "q-artifact");
        const bar = createEl("div", "q-artifact-bar");
        bar.innerHTML = `
            <span class="q-artifact-title"><span class="q-artifact-dot"></span>Unit Circle Explorer</span>
            <span class="q-artifact-readout" id="unitReadout">θ = 60° (π/3 rad)</span>
        `;

        const body = createEl("div", "q-artifact-body");
        const stage = createEl("div", "unit-stage");

        const svgWrap = createEl("div", "unit-svg-wrap");
        svgWrap.innerHTML = `
            <svg class="unit-svg" viewBox="0 0 200 200" aria-label="Interactive unit circle">
                <line x1="16" y1="100" x2="184" y2="100" stroke="var(--border-line)" stroke-width="1.2"/>
                <line x1="100" y1="16" x2="100" y2="184" stroke="var(--border-line)" stroke-width="1.2"/>
                <circle cx="100" cy="100" r="68" fill="none" stroke="var(--border-surface)" stroke-width="1.5"/>
                <line id="unitCosLine" x1="100" y1="100" x2="134" y2="100" stroke="var(--line-merged)" stroke-width="2.5" stroke-linecap="round"/>
                <line id="unitSinLine" x1="134" y1="100" x2="134" y2="41" stroke="var(--line-open)" stroke-width="2.5" stroke-linecap="round"/>
                <line id="unitRadius" x1="100" y1="100" x2="134" y2="41" stroke="var(--primary)" stroke-width="2" stroke-linecap="round"/>
                <circle id="unitDot" cx="134" cy="41" r="6" fill="var(--primary)" stroke="var(--bg-surface)" stroke-width="2"/>
                <text x="174" y="95" font-size="9" font-family="var(--font-sans)" fill="var(--text-muted)">1</text>
                <text x="104" y="27" font-size="9" font-family="var(--font-sans)" fill="var(--text-muted)">1</text>
            </svg>
        `;

        const controls = createEl("div", "unit-controls");
        const sliderRow = createEl("div", "unit-slider-row");
        sliderRow.innerHTML = `<label for="unitAngleSlider">Angle θ</label>`;
        const slider = document.createElement("input");
        slider.type = "range";
        slider.min = "0";
        slider.max = "360";
        slider.step = "5";
        slider.value = String(state.unit.angle);
        slider.id = "unitAngleSlider";
        slider.className = "q-range";
        sliderRow.appendChild(slider);

        const metrics = createEl("div", "unit-metrics");
        metrics.innerHTML = `
            <div class="unit-metric">
                <span class="unit-metric-label">sin(θ)</span>
                <span class="unit-metric-val" id="unitSinVal" style="color: var(--line-open)">0.87</span>
            </div>
            <div class="unit-metric">
                <span class="unit-metric-label">cos(θ)</span>
                <span class="unit-metric-val" id="unitCosVal" style="color: var(--line-merged)">0.50</span>
            </div>
            <div class="unit-metric">
                <span class="unit-metric-label">Radians</span>
                <span class="unit-metric-val" id="unitRadVal">1.05</span>
            </div>
        `;

        const presets = createEl("div", "unit-presets");
        [0, 30, 60, 90, 180, 270].forEach((deg) => {
            const pBtn = createEl("button", "q-chip-btn", `${deg}°`);
            pBtn.type = "button";
            pBtn.addEventListener("click", () => {
                state.unit.angle = deg;
                slider.value = String(deg);
                renderCircle();
            });
            presets.appendChild(pBtn);
        });

        controls.append(sliderRow, metrics, presets);
        stage.append(svgWrap, controls);
        body.appendChild(stage);
        artifact.append(bar, body);

        function renderCircle() {
            const deg = state.unit.angle;
            const rad = (deg * Math.PI) / 180;
            const cx = 100 + Math.cos(rad) * 68;
            const cy = 100 - Math.sin(rad) * 68;
            const sinVal = Math.abs(Math.sin(rad)) < 0.0001 ? 0 : Math.sin(rad);
            const cosVal = Math.abs(Math.cos(rad)) < 0.0001 ? 0 : Math.cos(rad);

            const cosLine = svgWrap.querySelector("#unitCosLine");
            const sinLine = svgWrap.querySelector("#unitSinLine");
            const radius = svgWrap.querySelector("#unitRadius");
            const dot = svgWrap.querySelector("#unitDot");

            cosLine.setAttribute("x2", cx.toFixed(1));
            sinLine.setAttribute("x1", cx.toFixed(1));
            sinLine.setAttribute("x2", cx.toFixed(1));
            sinLine.setAttribute("y2", cy.toFixed(1));
            radius.setAttribute("x2", cx.toFixed(1));
            radius.setAttribute("y2", cy.toFixed(1));
            dot.setAttribute("cx", cx.toFixed(1));
            dot.setAttribute("cy", cy.toFixed(1));

            bar.querySelector("#unitReadout").textContent = `θ = ${deg}° (${rad.toFixed(2)} rad)`;
            metrics.querySelector("#unitSinVal").textContent = sinVal.toFixed(2);
            metrics.querySelector("#unitCosVal").textContent = cosVal.toFixed(2);
            metrics.querySelector("#unitRadVal").textContent = rad.toFixed(2);
        }

        slider.addEventListener("input", () => {
            state.unit.angle = Number(slider.value);
            renderCircle();
        });

        // Quiz Options below the artifact
        const list = createEl("div", "q-options");
        list.setAttribute("role", "radiogroup");
        const checkBtn = createEl("button", "q-btn q-btn--primary", "Check answer");
        checkBtn.type = "button";
        checkBtn.disabled = true;

        function syncStyles() {
            list.querySelectorAll(".q-option").forEach((btn) => {
                const val = btn.dataset.value;
                const selected = state.unit.choice === val;
                btn.classList.toggle("is-selected", selected && !state.checked[id]);
                btn.classList.toggle("is-correct", Boolean(state.checked[id]) && val === answer && selected);
                btn.classList.toggle("is-wrong", Boolean(state.checked[id]) && val !== answer && selected);
                btn.setAttribute("aria-checked", String(selected));
            });
            checkBtn.disabled = !state.unit.choice;
        }

        options.forEach((opt) => {
            const btn = createEl("button", "q-option");
            btn.type = "button";
            btn.dataset.value = opt.value;
            btn.setAttribute("role", "radio");
            btn.setAttribute("aria-checked", "false");
            btn.innerHTML = `
                <span class="q-control q-control--radio" aria-hidden="true"></span>
                <span class="q-option-label">${opt.label}</span>
                <span class="q-option-key">${opt.key}</span>
            `;
            btn.addEventListener("click", () => {
                state.unit.choice = opt.value;
                if (state.checked[id]) clearFeedback(id);
                syncStyles();
            });
            list.appendChild(btn);
        });

        checkBtn.addEventListener("click", () => {
            if (!state.unit.choice) return;
            if (state.unit.choice === answer) {
                setFeedback(id, true, "<strong>Correct.</strong> At <code>90°</code>, the point sits at the top of the unit circle <code>(0, 1)</code>, so cosine is <code>0.00</code> and sine is <code>1.00</code>.");
            } else {
                setFeedback(id, false, "<strong>Try inspecting the 90° preset.</strong> Notice the vertical green line reaches full height (<code>1.00</code>) while the horizontal purple segment collapses to <code>0.00</code>.");
            }
            syncStyles();
        });

        const footer = createEl("div", "q-footer");
        const actions = createEl("div", "q-footer-actions");
        actions.appendChild(checkBtn);
        footer.appendChild(createEl("span", "q-index", "Use the artifact above to verify"));
        footer.appendChild(actions);

        const feedback = createEl("div", "q-feedback");
        feedback.id = `${id}-feedback`;

        inner.append(artifact, list, feedback, footer);
        card.appendChild(inner);
        renderCircle();
        return card;
    }

    /* ---------- Block 4: Section Markdown Divider ---------- */
    function buildSectionMarkdownCard() {
        const card = makeCardShell("q-section-2", "q-card--markdown");
        const inner = createEl("div", "q-card-inner");

        inner.appendChild(makeHeaderMeta({
            index: "04",
            label: "Markdown",
            pillClass: "q-type-pill--markdown"
        }));

        inner.appendChild(createEl("h2", "q-section-title", "Part 2 — Solve by Interacting"));
        inner.appendChild(createEl(
            "p",
            "q-section-desc",
            "These next two blocks use the HTML artifact itself as the answer input, similar to Brilliant. Manipulate the grid directly, then check your work."
        ));

        card.appendChild(inner);
        return card;
    }

    /* ---------- Block 5: Brilliant-style Coordinate Plotter ---------- */
    function buildCoordPlotCard() {
        const id = "q-coord";
        const target = { x: 2, y: 3 };
        const SIZE = 240;
        const PAD = 24;
        const MIN = 0;
        const MAX = 6;
        const STEP = (SIZE - PAD * 2) / (MAX - MIN);

        const toPxX = (x) => PAD + (x - MIN) * STEP;
        const toPxY = (y) => SIZE - PAD - (y - MIN) * STEP;

        const card = makeCardShell(id);
        card.appendChild(createEl("div", "q-card-grip", GRIP_SVG));
        const inner = createEl("div", "q-card-inner");

        inner.appendChild(makeHeaderMeta({
            index: "05",
            label: "Interactive Tool",
            pillClass: "q-type-pill--interactive",
            points: 1,
            statusId: `${id}-status`
        }));

        inner.appendChild(createEl(
            "h2",
            "q-prompt",
            'Plot the intersection of both linear equations on the grid.<span class="q-required" aria-hidden="true">*</span>'
        ));
        inner.appendChild(createEl(
            "p",
            "q-prompt-desc",
            "Click or drag the blue handle until it rests on the exact point that satisfies both equations simultaneously."
        ));

        const artifact = createEl("div", "q-artifact");
        const bar = createEl("div", "q-artifact-bar");
        bar.innerHTML = `
            <span class="q-artifact-title"><span class="q-artifact-dot"></span>Coordinate Plane Answer Tool</span>
            <span class="q-artifact-readout" id="coordTopReadout">(0, 0)</span>
        `;

        const body = createEl("div", "q-artifact-body");
        const layout = createEl("div", "coord-layout");
        const svgWrap = createEl("div", "coord-svg-wrap");

        let gridLines = "";
        for (let i = MIN; i <= MAX; i++) {
            const x = toPxX(i);
            const y = toPxY(i);
            const isAxis = i === 0;
            gridLines += `<line x1="${x}" y1="${PAD}" x2="${x}" y2="${SIZE - PAD}" stroke="${isAxis ? "var(--text-muted)" : "var(--border-divider)"}" stroke-width="${isAxis ? 1.5 : 1}"/>`;
            gridLines += `<line x1="${PAD}" y1="${y}" x2="${SIZE - PAD}" y2="${y}" stroke="${isAxis ? "var(--text-muted)" : "var(--border-divider)"}" stroke-width="${isAxis ? 1.5 : 1}"/>`;
            gridLines += `<text x="${x}" y="${SIZE - PAD + 14}" text-anchor="middle" font-size="9" font-family="var(--font-sans)" fill="var(--text-muted)">${i}</text>`;
            if (i > 0) {
                gridLines += `<text x="${PAD - 10}" y="${y + 3}" text-anchor="end" font-size="9" font-family="var(--font-sans)" fill="var(--text-muted)">${i}</text>`;
            }
        }

        // Line 1: y = x + 1 -> (0,1) to (5,6)
        // Line 2: y = -x + 5 -> (0,5) to (5,0)
        svgWrap.innerHTML = `
            <svg class="coord-svg" id="coordSvg" viewBox="0 0 ${SIZE} ${SIZE}" aria-label="Interactive coordinate plane">
                ${gridLines}
                <line x1="${toPxX(0)}" y1="${toPxY(1)}" x2="${toPxX(5)}" y2="${toPxY(6)}" stroke="var(--line-open)" stroke-width="2" stroke-linecap="round"/>
                <line x1="${toPxX(0)}" y1="${toPxY(5)}" x2="${toPxX(5)}" y2="${toPxY(0)}" stroke="var(--line-merged)" stroke-width="2" stroke-linecap="round"/>
                <circle id="coordGuide" cx="${toPxX(0)}" cy="${toPxY(0)}" r="12" fill="var(--primary-soft)" opacity="0.9"/>
                <circle class="coord-point" id="coordPoint" cx="${toPxX(0)}" cy="${toPxY(0)}" r="6.5" fill="var(--primary)" stroke="var(--bg-surface)" stroke-width="2"/>
            </svg>
        `;

        const svg = svgWrap.querySelector("#coordSvg");
        const pointEl = svgWrap.querySelector("#coordPoint");
        const guideEl = svgWrap.querySelector("#coordGuide");

        const side = createEl("div", "coord-side");
        side.innerHTML = `
            <div class="coord-eq-list">
                <div class="coord-eq"><span class="coord-eq-swatch" style="background: var(--line-open)"></span>y = x + 1</div>
                <div class="coord-eq"><span class="coord-eq-swatch" style="background: var(--line-merged)"></span>y = −x + 5</div>
            </div>
            <div class="coord-readout-box">
                <span class="coord-readout-label">Plotted point</span>
                <span class="coord-readout-val" id="coordSideReadout">(0, 0)</span>
            </div>
            <p class="frac-hint">Tip: You can click anywhere inside the grid or drag the dot directly to snap to integer coordinates.</p>
        `;

        const checkBtn = createEl("button", "q-btn q-btn--primary", "Check answer");
        checkBtn.type = "button";

        function renderPoint() {
            const px = toPxX(state.coord.x);
            const py = toPxY(state.coord.y);
            pointEl.setAttribute("cx", px);
            pointEl.setAttribute("cy", py);
            guideEl.setAttribute("cx", px);
            guideEl.setAttribute("cy", py);

            const label = `(${state.coord.x}, ${state.coord.y})`;
            bar.querySelector("#coordTopReadout").textContent = label;
            side.querySelector("#coordSideReadout").textContent = label;

            if (state.checked[id]) {
                const ok = state.results[id] === true;
                pointEl.setAttribute("fill", ok ? "var(--line-open)" : "var(--accent-del-bar)");
                guideEl.setAttribute("fill", ok ? "var(--accent-ok-bg)" : "var(--accent-danger-bg)");
            } else {
                pointEl.setAttribute("fill", "var(--primary)");
                guideEl.setAttribute("fill", "var(--primary-soft)");
            }
        }

        function updateFromPointer(ev) {
            const rect = svg.getBoundingClientRect();
            const svgX = ((ev.clientX - rect.left) / rect.width) * SIZE;
            const svgY = ((ev.clientY - rect.top) / rect.height) * SIZE;
            const gx = Math.max(MIN, Math.min(MAX, Math.round((svgX - PAD) / STEP + MIN)));
            const gy = Math.max(MIN, Math.min(MAX, Math.round((SIZE - PAD - svgY) / STEP + MIN)));
            if (gx !== state.coord.x || gy !== state.coord.y || !state.coord.touched) {
                state.coord.x = gx;
                state.coord.y = gy;
                state.coord.touched = true;
                if (state.checked[id]) clearFeedback(id);
                renderPoint();
            }
        }

        let dragging = false;
        svg.addEventListener("pointerdown", (ev) => {
            dragging = true;
            svg.setPointerCapture(ev.pointerId);
            updateFromPointer(ev);
        });
        svg.addEventListener("pointermove", (ev) => {
            if (!dragging) return;
            updateFromPointer(ev);
        });
        svg.addEventListener("pointerup", (ev) => {
            dragging = false;
            try {
                svg.releasePointerCapture(ev.pointerId);
            } catch {
                // Ignore if not captured
            }
        });

        checkBtn.addEventListener("click", () => {
            const isOk = state.coord.x === target.x && state.coord.y === target.y;
            if (isOk) {
                setFeedback(id, true, "<strong>Exact match.</strong> At <code>(2, 3)</code>, both equations hold: <code>3 = 2 + 1</code> and <code>3 = −2 + 5</code>.");
            } else {
                setFeedback(id, false, `<strong>Not quite at (${state.coord.x}, ${state.coord.y}).</strong> Set the equations equal: <code>x + 1 = −x + 5</code> → <code>2x = 4</code> → find the matching point where the two lines cross.`);
            }
            renderPoint();
        });

        const resetBtn = createEl("button", "q-btn q-btn--secondary", "Reset point");
        resetBtn.type = "button";
        resetBtn.addEventListener("click", () => {
            state.coord.x = 0;
            state.coord.y = 0;
            state.coord.touched = false;
            clearFeedback(id);
            renderPoint();
        });

        layout.append(svgWrap, side);
        body.appendChild(layout);
        artifact.append(bar, body);

        const footer = createEl("div", "q-footer");
        const actions = createEl("div", "q-footer-actions");
        actions.append(checkBtn, resetBtn);
        footer.appendChild(createEl("span", "q-index", "Artifact IS the answer input"));
        footer.appendChild(actions);

        const feedback = createEl("div", "q-feedback");
        feedback.id = `${id}-feedback`;

        inner.append(artifact, feedback, footer);
        card.appendChild(inner);
        renderPoint();
        return card;
    }

    /* ---------- Block 6: Brilliant-style Fraction Area Grid ---------- */
    function buildFractionGridCard() {
        const id = "q-frac";
        const targetCount = 12; // 3/4 of 16

        const card = makeCardShell(id);
        card.appendChild(createEl("div", "q-card-grip", GRIP_SVG));
        const inner = createEl("div", "q-card-inner");

        inner.appendChild(makeHeaderMeta({
            index: "06",
            label: "Interactive Tool",
            pillClass: "q-type-pill--interactive",
            points: 1,
            statusId: `${id}-status`
        }));

        inner.appendChild(createEl(
            "h2",
            "q-prompt",
            'Shade exactly <code>3/4</code> of the 4×4 area grid below.<span class="q-required" aria-hidden="true">*</span>'
        ));
        inner.appendChild(createEl(
            "p",
            "q-prompt-desc",
            "Tap tiles to toggle them on or off. Any arrangement works as long as the shaded proportion equals 3/4."
        ));

        const artifact = createEl("div", "q-artifact");
        const bar = createEl("div", "q-artifact-bar");
        bar.innerHTML = `
            <span class="q-artifact-title"><span class="q-artifact-dot"></span>Equivalent Fraction Grid</span>
            <span class="q-artifact-readout" id="fracTopReadout">0 / 16 shaded</span>
        `;

        const body = createEl("div", "q-artifact-body");
        const layout = createEl("div", "frac-layout");
        const grid = createEl("div", "frac-grid");
        grid.setAttribute("role", "group");
        grid.setAttribute("aria-label", "4 by 4 fraction grid");

        const side = createEl("div", "frac-side");
        side.innerHTML = `
            <div class="frac-readout">
                <span class="frac-big" id="fracBig">0/16</span>
                <span class="frac-sub" id="fracPct">= 0%</span>
            </div>
            <p class="frac-hint">Think about scaling the denominator: <code>3/4 = ?/16</code>. Click tiles to build your answer visually.</p>
        `;

        const tileBtns = [];
        function renderGrid() {
            const count = state.frac.tiles.filter(Boolean).length;
            const pct = Math.round((count / 16) * 100);
            bar.querySelector("#fracTopReadout").textContent = `${count} / 16 shaded`;
            side.querySelector("#fracBig").textContent = `${count}/16`;
            side.querySelector("#fracPct").textContent = `= ${pct}%`;

            tileBtns.forEach((btn, idx) => {
                const on = state.frac.tiles[idx];
                btn.classList.toggle("is-shaded", on && !state.checked[id]);
                btn.classList.toggle("is-correct-state", Boolean(state.checked[id]) && state.results[id] === true && on);
                btn.classList.toggle("is-wrong-state", Boolean(state.checked[id]) && state.results[id] === false && on);
                btn.setAttribute("aria-pressed", String(on));
            });
        }

        for (let i = 0; i < 16; i++) {
            const tile = createEl("button", "frac-tile");
            tile.type = "button";
            tile.setAttribute("aria-label", `Grid tile ${i + 1}`);
            tile.setAttribute("aria-pressed", "false");
            tile.addEventListener("click", () => {
                state.frac.tiles[i] = !state.frac.tiles[i];
                if (state.checked[id]) clearFeedback(id);
                renderGrid();
            });
            tileBtns.push(tile);
            grid.appendChild(tile);
        }

        const checkBtn = createEl("button", "q-btn q-btn--primary", "Check answer");
        checkBtn.type = "button";
        checkBtn.addEventListener("click", () => {
            const count = state.frac.tiles.filter(Boolean).length;
            if (count === targetCount) {
                setFeedback(id, true, "<strong>Correct.</strong> <code>12/16</code> simplifies by dividing numerator and denominator by 4 to get <code>3/4</code> (75%).");
            } else {
                const diff = count < targetCount ? `add ${targetCount - count} more` : `unshade ${count - targetCount}`;
                setFeedback(id, false, `<strong>Currently ${count}/16 shaded.</strong> Multiply both parts of <code>3/4</code> by 4 to match a 16-tile grid—try to ${diff}.`);
            }
            renderGrid();
        });

        const clearBtn = createEl("button", "q-btn q-btn--secondary", "Clear grid");
        clearBtn.type = "button";
        clearBtn.addEventListener("click", () => {
            state.frac.tiles.fill(false);
            clearFeedback(id);
            renderGrid();
        });

        layout.append(grid, side);
        body.appendChild(layout);
        artifact.append(bar, body);

        const footer = createEl("div", "q-footer");
        const actions = createEl("div", "q-footer-actions");
        actions.append(checkBtn, clearBtn);
        footer.appendChild(createEl("span", "q-index", "Artifact IS the answer input"));
        footer.appendChild(actions);

        const feedback = createEl("div", "q-feedback");
        feedback.id = `${id}-feedback`;

        inner.append(artifact, feedback, footer);
        card.appendChild(inner);
        return card;
    }

    /* ---------- Block 7: Checkboxes (Multi-select) ---------- */
    function buildCheckboxCard() {
        const id = "q-multi";
        const correct = new Set(["a", "c", "d"]);
        const options = [
            { value: "a", label: "Markdown-only cells can hold titles, subtitles, and equations." },
            { value: "b", label: "Only multiple-choice questions are supported inside a form." },
            { value: "c", label: "An embedded HTML artifact can serve as context for a question below." },
            { value: "d", label: "Interactive artifacts can also act directly as the answer input." }
        ];

        const card = makeCardShell(id);
        card.appendChild(createEl("div", "q-card-grip", GRIP_SVG));
        const inner = createEl("div", "q-card-inner");

        inner.appendChild(makeHeaderMeta({
            index: "07",
            label: "Checkboxes",
            points: 1,
            statusId: `${id}-status`
        }));

        inner.appendChild(createEl(
            "h2",
            "q-prompt",
            'Which statements are true about these quiz blocks? <span class="q-required" aria-hidden="true">*</span>'
        ));
        inner.appendChild(createEl(
            "p",
            "q-prompt-desc",
            "Select all that apply."
        ));

        const list = createEl("div", "q-options");
        const checkBtn = createEl("button", "q-btn q-btn--primary", "Check answer");
        checkBtn.type = "button";
        checkBtn.disabled = true;

        function syncStyles() {
            list.querySelectorAll(".q-option").forEach((btn) => {
                const val = btn.dataset.value;
                const selected = state.multi.has(val);
                const isRight = correct.has(val);
                btn.classList.toggle("is-selected", selected && !state.checked[id]);
                btn.classList.toggle("is-correct", Boolean(state.checked[id]) && selected && isRight);
                btn.classList.toggle("is-wrong", Boolean(state.checked[id]) && selected && !isRight);
                btn.setAttribute("aria-checked", String(selected));
            });
            checkBtn.disabled = state.multi.size === 0;
        }

        options.forEach((opt) => {
            const btn = createEl("button", "q-option");
            btn.type = "button";
            btn.dataset.value = opt.value;
            btn.setAttribute("role", "checkbox");
            btn.setAttribute("aria-checked", "false");
            btn.innerHTML = `
                <span class="q-control q-control--check" aria-hidden="true">${CHECK_ICON}</span>
                <span class="q-option-label">${opt.label}</span>
            `;
            btn.addEventListener("click", () => {
                if (state.multi.has(opt.value)) {
                    state.multi.delete(opt.value);
                } else {
                    state.multi.add(opt.value);
                }
                if (state.checked[id]) clearFeedback(id);
                syncStyles();
            });
            list.appendChild(btn);
        });

        checkBtn.addEventListener("click", () => {
            const exact = state.multi.size === correct.size && [...correct].every((v) => state.multi.has(v));
            if (exact) {
                setFeedback(id, true, "<strong>All three selected.</strong> You now have markdown cells, Google Forms inputs, context artifacts, and Brilliant-style answer tools in one workspace.");
            } else {
                setFeedback(id, false, "<strong>Almost there.</strong> Re-check each option: there are 3 true statements describing the blocks above.");
            }
            syncStyles();
        });

        const clearBtn = createEl("button", "q-btn q-btn--secondary", "Clear");
        clearBtn.type = "button";
        clearBtn.addEventListener("click", () => {
            state.multi.clear();
            clearFeedback(id);
            syncStyles();
        });

        const footer = createEl("div", "q-footer");
        const actions = createEl("div", "q-footer-actions");
        actions.append(checkBtn, clearBtn);
        footer.appendChild(createEl("span", "q-index", "Multi-select · 3 correct"));
        footer.appendChild(actions);

        const feedback = createEl("div", "q-feedback");
        feedback.id = `${id}-feedback`;

        inner.append(list, feedback, footer);
        card.appendChild(inner);
        return card;
    }

    function renderWorkspace() {
        root.replaceChildren();
        const container = createEl("div", "quiz-container");

        const bottomBar = createEl("div", "quiz-bottom-bar");
        bottomBar.innerHTML = `
            <span>7 blocks · Modular prototype in <code>exp/sidebar/</code></span>
            <button type="button" class="quiz-ghost-btn" id="quizBackToTopBtn">Back to top</button>
        `;

        container.append(
            buildIntroCard(),
            buildMultipleChoiceCard(),
            buildUnitCircleCard(),
            buildSectionMarkdownCard(),
            buildCoordPlotCard(),
            buildFractionGridCard(),
            buildCheckboxCard(),
            bottomBar
        );

        root.appendChild(container);

        bottomBar.querySelector("#quizBackToTopBtn").addEventListener("click", () => {
            root.scrollTo({ top: 0, behavior: "smooth" });
        });
    }

    renderWorkspace();
})();
