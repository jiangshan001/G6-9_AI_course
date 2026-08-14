import { BarChart3, Beaker, ChevronRight, FlaskConical, FolderPlus, FolderSearch, Home, Microscope, ScanSearch, Waves, type LucideIcon } from "lucide-react";
import { NavLink } from "react-router-dom";

import { useI18n } from "../../i18n/I18nProvider";

type NavigationItem = {
  to: string;
  labelKey: "nav.workspace" | "nav.dataset" | "nav.contribute" | "nav.augment" | "nav.train" | "nav.compare" | "nav.test" | "nav.analyze";
  icon: LucideIcon;
  end: boolean;
  stage: string | null;
};

const navigation: NavigationItem[] = [
  { to: "/", labelKey: "nav.workspace", icon: Home, end: true, stage: null },
  { to: "/dataset", labelKey: "nav.dataset", icon: FolderSearch, end: false, stage: "01" },
  { to: "/contribute", labelKey: "nav.contribute", icon: FolderPlus, end: false, stage: "02" },
  { to: "/augment", labelKey: "nav.augment", icon: Waves, end: false, stage: "03" },
  { to: "/train", labelKey: "nav.train", icon: FlaskConical, end: false, stage: "04" },
  { to: "/compare", labelKey: "nav.compare", icon: BarChart3, end: false, stage: "05" },
  { to: "/test", labelKey: "nav.test", icon: ScanSearch, end: false, stage: "06" },
  { to: "/errors", labelKey: "nav.analyze", icon: Microscope, end: false, stage: "07" },
];

export function Sidebar() {
  const { t } = useI18n();

  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand" aria-label={t("app.ariaLabel")}>
        <span className="brand__mark"><Beaker size={20} /></span>
        <span>
          <strong>{t("app.name")}</strong>
          <small>{t("app.subname")}</small>
        </span>
      </NavLink>
      <nav aria-label={t("app.mainNavigation")}>
        {navigation.map(({ to, labelKey, icon: Icon, end, stage }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""} ${stage ? "" : "nav-link--workspace"}`}>
            {stage ? <span className="nav-link__stage">{stage}</span> : null}
            <Icon size={18} aria-hidden="true" />
            <span>{t(labelKey)}</span>
            <ChevronRight size={15} aria-hidden="true" />
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__footer">
        <span className="live-dot" />
        <span>{t("app.localMode")}</span>
      </div>
    </aside>
  );
}
