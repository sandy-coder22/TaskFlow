import { useEffect, useState } from "react";
import { X, CalendarDays, Flag } from "lucide-react";

const blank = { title: "", description: "", dueDate: "", priority: 3, project: "Inbox" };

export default function AddTaskModal({ open, onClose, onSave, projects, initialTask }) {
  const [form, setForm] = useState(blank);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (open) {
      setForm(initialTask ? { ...initialTask } : blank);
      setError("");
    }
  }, [open, initialTask]);

  if (!open) return null;

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  async function submit(event) {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Please enter a task name.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await onSave({ ...form, priority: Number(form.priority) });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="task-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-header">
          <div><p className="eyebrow">{initialTask ? "MAKE AN UPDATE" : "A FRESH START"}</p><h2 id="modal-title">{initialTask ? "Edit task" : "Add a task"}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button>
        </div>
        <form onSubmit={submit}>
          <label className="field-label">Task name<input autoFocus value={form.title} onChange={(e) => update("title", e.target.value)} placeholder="e.g. Finish the project report" maxLength={120} /></label>
          <label className="field-label">Description <span className="optional">Optional</span><textarea value={form.description} onChange={(e) => update("description", e.target.value)} placeholder="Add a little more detail..." rows={3} /></label>
          <div className="form-grid">
            <label className="field-label"><span><CalendarDays size={14} /> Due date</span><input type="date" value={form.dueDate || ""} onChange={(e) => update("dueDate", e.target.value)} /></label>
            <label className="field-label"><span><Flag size={14} /> Priority</span><select value={form.priority} onChange={(e) => update("priority", e.target.value)}><option value="1">Urgent</option><option value="2">High</option><option value="3">Medium</option><option value="4">Low</option></select></label>
          </div>
          <label className="field-label">Project<select value={form.project || "Inbox"} onChange={(e) => update("project", e.target.value)}>{[...new Set(["Inbox", ...projects])].map((p) => <option key={p} value={p}>{p}</option>)}</select></label>
          {error && <p className="form-error">{error}</p>}
          <div className="modal-footer"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? "Saving..." : initialTask ? "Save changes" : "Create task"}</button></div>
        </form>
      </section>
    </div>
  );
}
