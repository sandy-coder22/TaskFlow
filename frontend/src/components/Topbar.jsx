import { Search, Bell, HelpCircle } from "lucide-react";

export default function Topbar({ search, onSearch, onHelp }) {
  return (
    <header className="topbar">
      <div className="breadcrumb"><span>Workspace</span><span className="crumb-slash">/</span><strong>My tasks</strong></div>
      <div className="topbar-actions">
        <label className="search-box">
          <Search size={16} />
          <input value={search} onChange={(event) => onSearch(event.target.value)} placeholder="Search tasks..." />
          <kbd>⌘ K</kbd>
        </label>
        <button className="icon-button" aria-label="Help" onClick={onHelp}><HelpCircle size={18} /></button>
        <button className="icon-button notification-button" aria-label="Notifications"><Bell size={18} /><i /></button>
      </div>
    </header>
  );
}
