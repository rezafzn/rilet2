const sidebar = document.getElementById("sidebar");
const projectHomeWrap = document.getElementById("projectHomeWrap");
const projectHomeBtn = document.getElementById("projectHomeBtn");
const projectTabsStrip = document.getElementById("projectTabsStrip");
const projectTabAddBtn = document.getElementById("projectTabAddBtn");
const homeSearchBar = document.getElementById("homeSearchBar");
const homeSearch = document.getElementById("homeSearch");
const homeSearchClear = document.getElementById("homeSearchClear");
const profileTrigger = document.getElementById("profileTrigger");
const profileMenu = document.getElementById("profileMenu");
const sidebarScroll = document.getElementById("sidebarScroll");
const sidebarFooter = document.getElementById("sidebarFooter");
const sidebarNav = document.getElementById("sidebarNav");
const recentsView = document.getElementById("recentsView");
const placeholderView = document.getElementById("placeholderView");
const workspaceTitle = document.getElementById("workspaceTitle");
const aiChatForm = document.getElementById("aiChatForm");
const aiChatInput = document.getElementById("aiChatInput");
const aiChatSendBtn = document.getElementById("aiChatSendBtn");
const featurePills = Array.from(document.querySelectorAll(".feature-pill"));
const tooltip = document.getElementById("navTooltip");

const rows = Array.from(sidebarNav.querySelectorAll(".nav-row"));
let showTimer = null;
let activeTooltipRow = null;
let untitledCount = 1;

function showWorkspaceView(name, isRecents) {
    recentsView.hidden = !isRecents;
    placeholderView.hidden = isRecents;
    if (workspaceTitle) workspaceTitle.textContent = name;
}

/* ---------- Top Project Tabs Bar ---------- */
function getProjectTabs() {
    return Array.from(projectTabsStrip.querySelectorAll(".project-tab"));
}

function selectHomeTab() {
    projectHomeWrap.classList.add("is-active");
    projectHomeBtn.setAttribute("aria-current", "page");
    getProjectTabs().forEach((tab) => tab.setAttribute("aria-selected", "false"));
    const activeNav = rows.find((row) => row.getAttribute("aria-current") === "page");
    const label = activeNav ? activeNav.querySelector(".nav-label") : null;
    const name = label ? label.textContent.trim() : "Recents";
    showWorkspaceView(name, name === "Recents");
}

function selectProjectTab(tab) {
    projectHomeWrap.classList.remove("is-active");
    projectHomeBtn.removeAttribute("aria-current");
    getProjectTabs().forEach((el) => el.setAttribute("aria-selected", el === tab ? "true" : "false"));
    const label = tab.querySelector(".project-tab-label");
    showWorkspaceView(label ? label.textContent.trim() : "Project", false);
}

function bindProjectTab(tab) {
    const closeBtn = tab.querySelector(".project-tab-close");

    tab.addEventListener("click", (e) => {
        if (closeBtn && closeBtn.contains(e.target)) return;
        selectProjectTab(tab);
    });

    tab.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            selectProjectTab(tab);
        }
    });

    if (closeBtn) {
        closeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            const wasSelected = tab.getAttribute("aria-selected") === "true";
            tab.remove();
            if (wasSelected) {
                const remaining = getProjectTabs();
                if (remaining.length > 0) selectProjectTab(remaining[remaining.length - 1]);
                else selectHomeTab();
            }
        });
    }
}

projectHomeBtn.addEventListener("click", selectHomeTab);

getProjectTabs().forEach(bindProjectTab);

projectTabAddBtn.addEventListener("click", () => {
    const title = `Untitled Project ${untitledCount++}`;
    const tab = document.createElement("div");
    tab.className = "project-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("tabindex", "0");
    tab.setAttribute("aria-selected", "false");
    tab.title = title;

    const label = document.createElement("span");
    label.className = "project-tab-label";
    label.textContent = title;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "project-tab-close";
    closeBtn.setAttribute("aria-label", `Close ${title}`);
    closeBtn.title = "Close project";
    closeBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 5 5 19" /><path d="m5 5 14 14" /></svg>`;

    tab.append(label, closeBtn);
    projectTabsStrip.insertBefore(tab, projectTabAddBtn);
    bindProjectTab(tab);
    selectProjectTab(tab);
    tab.scrollIntoView({ behavior: "smooth", inline: "nearest" });
});

/* ---------- Scroll Edge Elevation ---------- */
function syncScrollShadows() {
    const { scrollTop, scrollHeight, clientHeight } = sidebarScroll;
    homeSearchBar.classList.toggle("is-elevated", scrollTop > 2);
    if (sidebarFooter) {
        sidebarFooter.classList.toggle("is-elevated", scrollHeight - scrollTop - clientHeight > 2);
    }
}

sidebarScroll.addEventListener("scroll", () => {
    syncScrollShadows();
    hideTooltip();
}, { passive: true });

window.addEventListener("resize", () => {
    syncScrollShadows();
    hideTooltip();
});

/* ---------- Profile Dropdown ---------- */
function setProfileMenuOpen(open) {
    profileMenu.classList.toggle("is-open", open);
    profileTrigger.setAttribute("aria-expanded", String(open));
}

profileTrigger.addEventListener("click", (e) => {
    e.stopPropagation();
    setProfileMenuOpen(!profileMenu.classList.contains("is-open"));
});

profileMenu.addEventListener("click", (e) => {
    if (e.target.closest(".profile-menu-item")) {
        setProfileMenuOpen(false);
    }
});

document.addEventListener("click", (e) => {
    if (!profileMenu.contains(e.target) && !profileTrigger.contains(e.target)) {
        setProfileMenuOpen(false);
    }
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && profileMenu.classList.contains("is-open")) {
        setProfileMenuOpen(false);
        profileTrigger.focus();
    }
});

/* ---------- Search Filtering ---------- */
function applySearchFilter() {
    const query = homeSearch.value.trim().toLowerCase();
    homeSearchClear.classList.toggle("is-visible", homeSearch.value.length > 0);
    rows.forEach((row) => {
        const label = row.querySelector(".nav-label");
        const matches = !query || (label && label.textContent.toLowerCase().includes(query));
        const item = row.closest("li");
        if (item) item.style.display = matches ? "" : "none";
    });
    const divider = sidebarNav.querySelector(".nav-divider");
    if (divider) divider.style.display = query ? "none" : "";
}

homeSearch.addEventListener("input", applySearchFilter);
homeSearchClear.addEventListener("click", () => {
    homeSearch.value = "";
    applySearchFilter();
    homeSearch.focus();
});

/* ---------- Floating Tooltip (Collapsed Rail & Ellipsis Labels) ---------- */
function isTruncated(label) {
    if (label.scrollWidth > label.clientWidth + 1) return true;
    const range = document.createRange();
    range.selectNodeContents(label);
    return range.getBoundingClientRect().width > label.getBoundingClientRect().width + 0.5;
}

function hideTooltip() {
    clearTimeout(showTimer);
    showTimer = null;
    if (activeTooltipRow) {
        activeTooltipRow.removeAttribute("aria-describedby");
        activeTooltipRow = null;
    }
    tooltip.classList.remove("is-visible");
    tooltip.setAttribute("aria-hidden", "true");
}

function showTooltip(row) {
    const label = row.querySelector(".nav-label");
    const collapsed = sidebar.classList.contains("is-collapsed");
    if (!label || (!collapsed && !isTruncated(label))) {
        hideTooltip();
        return;
    }

    if (activeTooltipRow && activeTooltipRow !== row) {
        activeTooltipRow.removeAttribute("aria-describedby");
    }

    tooltip.textContent = label.textContent.trim();
    tooltip.style.left = "0px";
    tooltip.style.top = "0px";

    const rowRect = row.getBoundingClientRect();
    const tipRect = tooltip.getBoundingClientRect();
    const left = rowRect.right + 10;
    const idealTop = rowRect.top + (rowRect.height - tipRect.height) / 2;
    const top = Math.max(12, Math.min(idealTop, window.innerHeight - tipRect.height - 12));

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
    tooltip.setAttribute("aria-hidden", "false");
    row.setAttribute("aria-describedby", tooltip.id);
    activeTooltipRow = row;
    tooltip.classList.add("is-visible");
}

function scheduleTooltip(row, delay = 140) {
    clearTimeout(showTimer);
    if (delay === 0) {
        showTooltip(row);
        return;
    }
    showTimer = setTimeout(() => showTooltip(row), delay);
}

/* ---------- Active Item Selection & Hover Events ---------- */
rows.forEach((row) => {
    row.addEventListener("click", (e) => {
        e.preventDefault();
        rows.forEach((el) => el.removeAttribute("aria-current"));
        row.setAttribute("aria-current", "page");
        selectHomeTab();
    });

    row.addEventListener("mouseenter", () => scheduleTooltip(row, sidebar.classList.contains("is-collapsed") ? 60 : 140));
    row.addEventListener("mouseleave", hideTooltip);
    row.addEventListener("focusin", () => {
        if (row.matches(":focus-visible")) scheduleTooltip(row, 0);
    });
    row.addEventListener("focusout", hideTooltip);
});

/* ---------- Keyboard Navigation (ArrowUp / ArrowDown / Home / End / Escape) ---------- */
sidebarNav.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        hideTooltip();
        return;
    }

    const idx = rows.indexOf(document.activeElement);
    if (idx === -1) return;

    let next = null;
    if (e.key === "ArrowDown") next = rows[Math.min(idx + 1, rows.length - 1)];
    else if (e.key === "ArrowUp") next = rows[Math.max(idx - 1, 0)];
    else if (e.key === "Home") next = rows[0];
    else if (e.key === "End") next = rows[rows.length - 1];

    if (next) {
        e.preventDefault();
        next.focus();
        next.scrollIntoView({ block: "nearest" });
    }
});

/* ---------- AI Chat Bar & Animated Typing Placeholder ---------- */
const promptExamples = [
    "Build me a quiz for modern physics about Schrodinger...",
    "Summarize my organic chemistry notes into study cards...",
    "Create a presentation deck on linear transformations...",
    "Review my essay draft and tighten the conclusion...",
    "Generate practice problems for multivariable calculus..."
];

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let promptIndex = 0;
let charIndex = 0;
let isDeleting = false;
let typingTimer = null;

function syncSendButton() {
    const hasText = aiChatInput.value.trim().length > 0;
    aiChatSendBtn.disabled = !hasText;
}

function stopTypingPlaceholder() {
    clearTimeout(typingTimer);
    typingTimer = null;
}

function tickTypingPlaceholder() {
    if (prefersReducedMotion || document.activeElement === aiChatInput || aiChatInput.value.length > 0) {
        return;
    }

    const current = promptExamples[promptIndex];
    if (!isDeleting) {
        charIndex += 1;
        aiChatInput.placeholder = current.slice(0, charIndex);
        if (charIndex >= current.length) {
            isDeleting = true;
            typingTimer = setTimeout(tickTypingPlaceholder, 1600);
            return;
        }
        typingTimer = setTimeout(tickTypingPlaceholder, 42);
    } else {
        charIndex -= 1;
        aiChatInput.placeholder = current.slice(0, charIndex);
        if (charIndex <= 0) {
            isDeleting = false;
            promptIndex = (promptIndex + 1) % promptExamples.length;
            typingTimer = setTimeout(tickTypingPlaceholder, 320);
            return;
        }
        typingTimer = setTimeout(tickTypingPlaceholder, 22);
    }
}

function startTypingPlaceholder() {
    stopTypingPlaceholder();
    if (prefersReducedMotion) {
        aiChatInput.placeholder = promptExamples[0];
        return;
    }
    typingTimer = setTimeout(tickTypingPlaceholder, 450);
}

aiChatInput.addEventListener("input", syncSendButton);
aiChatInput.addEventListener("focus", stopTypingPlaceholder);
aiChatInput.addEventListener("blur", () => {
    if (aiChatInput.value.length === 0) {
        startTypingPlaceholder();
    }
});

aiChatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (aiChatSendBtn.disabled) return;
    aiChatInput.value = "";
    syncSendButton();
    aiChatInput.focus();
});

featurePills.forEach((pill) => {
    pill.addEventListener("click", () => {
        const prompt = pill.dataset.prompt || "";
        aiChatInput.value = prompt;
        syncSendButton();
        aiChatInput.focus();
        aiChatInput.setSelectionRange(prompt.length, prompt.length);
    });
});

syncSendButton();
startTypingPlaceholder();

requestAnimationFrame(syncScrollShadows);
