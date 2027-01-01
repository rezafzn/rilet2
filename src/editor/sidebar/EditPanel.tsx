import { EditIcon } from "../icons/Icons";
import styles from "./Sidebar.module.css";

interface EditPanelProps {
  active: boolean;
}

export function EditPanel({ active }: EditPanelProps) {
  return (
    <section
      className={styles.panel}
      id="panel-edit-view"
      role="tabpanel"
      aria-labelledby="tab-edit"
      hidden={!active}
    >
      <header className={styles.cardHeader}>
        <div className={styles.panelTitle}>
          <span>Edit</span>
        </div>
      </header>
      <div className={styles.emptyState}>
        <div className={styles.emptyStateInner}>
          <div className={styles.emptyIcon} aria-hidden="true">
            <EditIcon size={18} />
          </div>
          <p className={styles.emptyTitle}>Edit tools coming soon</p>
          <p className={styles.emptyDesc}>This panel is intentionally left empty for now.</p>
        </div>
      </div>
    </section>
  );
}
