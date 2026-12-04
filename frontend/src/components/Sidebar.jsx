import { CheckCircle2, CalendarDays, CalendarRange, Inbox, Folder, Plus, PanelLeftClose, PanelLeftOpen } from "lucide-react";

const navItems = [
  { id: "inbox", label: "Inbox", icon: Inbox },
  { id: "today", label: "Today", icon: CalendarDays },
  { id: "upcoming", label: "Upcoming", icon: CalendarRange },
  { id: "completed", label: "Completed", icon: CheckCircle2 }
];

export default function Sidebar({ activeView, onNavigate, projects, counts, onAddProject, collapsed, onToggle }) {
  return (
    <aside className={`sidebar ${collapsed ? "sidebar-collapsed" : ""}`}>
      <div className="brand-row">
        <div className="brand-mark">t</div>
        {!collapsed && <span className="brand-name">taskflow</span>}
        <button className="icon-button sidebar-toggle" onClick={onToggle} aria-label="Toggle sidebar">
          {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        </button>
      </div>

      <button className="add-task-sidebar" onClick={() => onNavigate("new")}>
        <Plus size={17} />
        {!collapsed && <span>Add task</span>}
        {!collapsed && <kbd>N</kbd>}
      </button>

      <div className="nav-section">
        {!collapsed && <p className="nav-label">MENU</p>}
        {navItems.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`nav-item ${activeView === id ? "active" : ""}`} onClick={() => onNavigate(id)} title={collapsed ? label : undefined}>
            <Icon size={18} />
            {!collapsed && <span>{label}</span>}
            {!collapsed && <small>{counts[id] ?? ""}</small>}
          </button>
        ))}
      </div>

      <div className="nav-section projects-section">
        <div className="projects-heading">
          {!collapsed && <p className="nav-label">YOUR PROJECTS</p>}
          <button className="tiny-icon-button" onClick={onAddProject} title="Add project"><Plus size={15} /></button>
        </div>
        {projects.map((project, index) => (
          <button key={project} className={`nav-item project-nav ${activeView === `project:${project}` ? "active" : ""}`} onClick={() => onNavigate(`project:${project}`)} title={collapsed ? project : undefined}>
            <span className={`project-dot dot-${index % 5}`} />
            {!collapsed && <span>{project}</span>}
          </button>
        ))}
        {!collapsed && projects.length === 0 && <p className="muted small-note">Projects will appear here.</p>}
      </div>

      <div className="sidebar-bottom">
        <div className="avatar">S</div>
        {!collapsed && <div className="profile-copy"><strong>Student workspace</strong><span>Personal plan</span></div>}
      </div>
    </aside>
  );
}
