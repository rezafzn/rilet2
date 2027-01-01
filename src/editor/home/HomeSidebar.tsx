import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BellIcon, ChevronDownIcon, CloseIcon, SearchIcon } from "../icons/Icons";
import { useTooltip } from "../theme/Tooltip";
import { HOME_NAV_ITEMS, type HomeNavId, type HomeNavItem } from "./data";
import styles from "./Home.module.css";

interface HomeSidebarProps {
  activeNav: HomeNavId;
  onSelectNav: (nav: HomeNavId) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function HomeSidebar({
  activeNav,
  onSelectNav,
  searchQuery,
  onSearchChange
}: HomeSidebarProps) {
  const tooltip = useTooltip();
  const [profileOpen, setProfileOpen] = useState(false);
  const [scrollElevated, setScrollElevated] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const item of HOME_NAV_ITEMS) {
      if (item.children && item.children.length > 0) {
        initial[item.id] = true;
      }
    }
    return initial;
  });

  const profileTriggerRef = useRef<HTMLButtonElement | null>(null);
  const profileMenuRef = useRef<HTMLUListElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!profileOpen) {
      return;
    }
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (
        !profileMenuRef.current?.contains(target) &&
        !profileTriggerRef.current?.contains(target)
      ) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
        profileTriggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [profileOpen]);

  const query = searchQuery.trim().toLowerCase();
  const visibleItems: HomeNavItem[] = [];
  for (const item of HOME_NAV_ITEMS) {
    if (!query) {
      visibleItems.push(item);
      continue;
    }
    const parentMatches = item.label.toLowerCase().includes(query);
    if (item.children && item.children.length > 0) {
      const matchingChildren = item.children.filter((child) =>
        child.label.toLowerCase().includes(query)
      );
      if (parentMatches) {
        visibleItems.push(item);
      } else if (matchingChildren.length > 0) {
        visibleItems.push({ ...item, children: matchingChildren });
      }
    } else if (parentMatches) {
      visibleItems.push(item);
    }
  }

  const toggleGroup = (id: string) => {
    setExpandedGroups((prev) => ({ ...prev, [id]: prev[id] === false }));
  };

  const handleNavKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      tooltip.hide();
      return;
    }
    const activeButtons = navRef.current
      ? Array.from(navRef.current.querySelectorAll<HTMLButtonElement>("button:not([tabindex='-1'])")).filter(
          (el) => el.offsetParent !== null
        )
      : [];
    const currentIndex = activeButtons.indexOf(document.activeElement as HTMLButtonElement);
    if (currentIndex === -1) {
      return;
    }
    let next: HTMLButtonElement | null = null;
    if (event.key === "ArrowDown") {
      next = activeButtons[Math.min(currentIndex + 1, activeButtons.length - 1)] ?? null;
    } else if (event.key === "ArrowUp") {
      next = activeButtons[Math.max(currentIndex - 1, 0)] ?? null;
    } else if (event.key === "Home") {
      next = activeButtons[0] ?? null;
    } else if (event.key === "End") {
      next = activeButtons[activeButtons.length - 1] ?? null;
    }
    if (next) {
      event.preventDefault();
      next.focus();
      next.scrollIntoView({ block: "nearest" });
    }
  };

  return (
    <aside className={styles.sidebar} aria-label="Home sidebar">
      <header className={styles.sidebarHeader}>
        <button
          ref={profileTriggerRef}
          type="button"
          className={styles.profileTrigger}
          aria-haspopup="menu"
          aria-expanded={profileOpen}
          aria-controls="home-profile-menu"
          onClick={() => setProfileOpen((prev) => !prev)}
        >
          <span className={styles.profileAvatar} aria-hidden="true">
            RF
          </span>
          <span className={styles.profileName}>Reza Fauzan</span>
          <ChevronDownIcon className={styles.profileChevron} size={14} />
        </button>

        <button
          type="button"
          className={styles.iconBtn}
          aria-label="Notifications"
          onMouseEnter={(event) =>
            tooltip.show({ text: "Notifications", anchor: event.currentTarget, preferred: "bottom" })
          }
          onMouseLeave={tooltip.hide}
        >
          <BellIcon size={16} />
          <span className={styles.notifDot} aria-hidden="true" />
        </button>

        {profileOpen ? (
          <ul
            ref={profileMenuRef}
            className={styles.profileMenu}
            id="home-profile-menu"
            role="menu"
            aria-label="Account menu"
          >
            <li role="none">
              <button
                type="button"
                className={styles.profileMenuItem}
                role="menuitem"
                onClick={() => setProfileOpen(false)}
              >
                Profile
              </button>
            </li>
            <li role="none">
              <button
                type="button"
                className={styles.profileMenuItem}
                role="menuitem"
                onClick={() => setProfileOpen(false)}
              >
                Settings
              </button>
            </li>
            <li role="none">
              <button
                type="button"
                className={styles.profileMenuItem}
                role="menuitem"
                onClick={() => setProfileOpen(false)}
              >
                Sign out
              </button>
            </li>
          </ul>
        ) : null}
      </header>

      <div className={`${styles.searchBar} ${scrollElevated ? styles.isElevated : ""}`}>
        <label className={styles.searchBox} aria-label="Search">
          <SearchIcon className={styles.searchIcon} size={14} />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            placeholder="Search"
            autoComplete="off"
            onChange={(event) => onSearchChange(event.target.value)}
          />
          {searchQuery.length > 0 ? (
            <button
              type="button"
              className={styles.searchClear}
              aria-label="Clear search"
              onClick={() => {
                onSearchChange("");
                searchInputRef.current?.focus();
              }}
            >
              <CloseIcon size={12} />
            </button>
          ) : null}
        </label>
      </div>

      <div
        className={styles.sidebarScroll}
        onScroll={(event) => {
          setScrollElevated(event.currentTarget.scrollTop > 2);
          tooltip.hide();
        }}
      >
        <nav ref={navRef} aria-label="Main navigation" onKeyDown={handleNavKeyDown}>
          <ul className={styles.navList}>
            {visibleItems.map((item) => {
              const hasChildren = Boolean(item.children && item.children.length > 0);
              const isOpen = query ? true : expandedGroups[item.id] !== false;
              const hasActiveChild = Boolean(
                item.children?.some((child) => child.id === activeNav)
              );

              return (
                <Fragment key={item.id}>
                  {item.dividerBefore && !query ? (
                    <li className={styles.navDivider} role="separator" aria-hidden="true" />
                  ) : null}
                  {hasChildren && item.children ? (
                    <li className={styles.navGroup}>
                      <button
                        type="button"
                        className={`${styles.navRow} ${hasActiveChild ? styles.navRowGroupActive : ""}`}
                        aria-expanded={isOpen}
                        aria-controls={`home-nav-group-${item.id}`}
                        onClick={() => {
                          tooltip.hide();
                          toggleGroup(item.id);
                        }}
                        onMouseEnter={(event) =>
                          tooltip.show({
                            text: item.label,
                            anchor: event.currentTarget,
                            preferred: "right",
                            truncateOnly: true
                          })
                        }
                        onMouseLeave={tooltip.hide}
                      >
                        <img
                          className={`${styles.navIcon} ${styles.navIconFull}`}
                          src={item.iconSrc}
                          alt=""
                          aria-hidden="true"
                        />
                        <span className={styles.navLabel}>{item.label}</span>
                        <ChevronDownIcon className={styles.navChevron} size={14} />
                      </button>

                      <div
                        className={styles.navTreePanel}
                        id={`home-nav-group-${item.id}`}
                        data-expanded={String(isOpen)}
                        inert={!isOpen}
                      >
                        <div className={styles.navTreePanelInner}>
                          <ul className={styles.navTreeChildren}>
                            {item.children.map((child) => {
                              if (child.id === "citation-manager") {
                                return null;
                              }
                              const childId = child.id;
                              return (
                                <li key={childId} className={styles.navTreeItem}>
                                  <button
                                    type="button"
                                    className={styles.navSubRow}
                                    aria-current={activeNav === childId ? "page" : undefined}
                                    onClick={() => {
                                      tooltip.hide();
                                      onSelectNav(childId);
                                    }}
                                    onMouseEnter={(event) =>
                                      tooltip.show({
                                        text: child.label,
                                        anchor: event.currentTarget,
                                        preferred: "right",
                                        truncateOnly: true
                                      })
                                    }
                                    onMouseLeave={tooltip.hide}
                                  >
                                    <span className={styles.navSubSlot} aria-hidden="true">
                                      <img
                                        className={styles.navSubIcon}
                                        src={child.iconSrc}
                                        alt=""
                                      />
                                    </span>
                                    <span className={styles.navLabel}>{child.label}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      </div>
                    </li>
                  ) : item.id !== "citation-manager" ? (
                    <li>
                      <button
                        type="button"
                        className={styles.navRow}
                        aria-current={activeNav === item.id ? "page" : undefined}
                        onClick={() => {
                          tooltip.hide();
                          if (item.id !== "citation-manager") {
                            onSelectNav(item.id);
                          }
                        }}
                        onMouseEnter={(event) =>
                          tooltip.show({
                            text: item.label,
                            anchor: event.currentTarget,
                            preferred: "right",
                            truncateOnly: true
                          })
                        }
                        onMouseLeave={tooltip.hide}
                      >
                        <img
                          className={styles.navIcon}
                          src={item.iconSrc}
                          alt=""
                          aria-hidden="true"
                        />
                        <span className={styles.navLabel}>{item.label}</span>
                      </button>
                    </li>
                  ) : null}
                </Fragment>
              );
            })}
          </ul>
        </nav>
      </div>
    </aside>
  );
}
