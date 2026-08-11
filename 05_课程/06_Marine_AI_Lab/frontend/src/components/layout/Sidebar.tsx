import { BarChart3, Beaker, ChevronRight, FlaskConical, FolderSearch, Home, Microscope, ScanSearch, Waves } from "lucide-react";
import { NavLink } from "react-router-dom";

const navigation = [
  { to: "/", label: "Dashboard", icon: Home, end: true },
  { to: "/dataset", label: "Dataset", icon: FolderSearch },
  { to: "/augment", label: "Augment", icon: Waves },
  { to: "/train", label: "Train", icon: FlaskConical },
  { to: "/compare", label: "Compare", icon: BarChart3 },
  { to: "/test", label: "Test", icon: ScanSearch },
  { to: "/errors", label: "Error Analysis", icon: Microscope },
];

export function Sidebar() {
  return (
    <aside className="sidebar">
      <NavLink to="/" className="brand" aria-label="Marine AI Lab dashboard">
        <span className="brand__mark"><Beaker size={21} /></span>
        <span><strong>MARINE</strong><small>AI LAB</small></span>
      </NavLink>
      <nav aria-label="Main navigation">
        {navigation.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
            <ChevronRight size={15} aria-hidden="true" />
          </NavLink>
        ))}
      </nav>
      <div className="sidebar__footer">
        <span className="live-dot" />
        <span>Local learning lab</span>
      </div>
    </aside>
  );
}
