import { CalendarDays, MoreHorizontal, Pencil, Trash2, Check } from "lucide-react";

const priorityNames = { 1: "Urgent", 2: "High", 3: "Medium", 4: "Low" };

function formatDate(value) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  return date.toLocaleDateString("en", { month: "short", day: "numeric" });
}

export default function TaskItem({ task, onToggle, onEdit, onDelete }) {
  return (
    <article className={`task-row ${task.completed ? "task-completed" : ""}`}>
      <button className={`task-check ${task.completed ? "checked" : ""}`} onClick={() => onToggle(task.id)} aria-label={task.completed ? "Mark active" : "Mark complete"}>
        {task.completed && <Check size={13} strokeWidth={3} />}
      </button>
      <div className="task-main">
        <button className="task-title-button" onClick={() => onEdit(task)}>{task.title}</button>
        {task.description && <p className="task-description">{task.description}</p>}
        <div className="task-meta">
          {task.dueDate && <span className="task-date"><CalendarDays size={12} />{formatDate(task.dueDate)}</span>}
          <span className={`priority-pill priority-${task.priority}`}>{priorityNames[task.priority]}</span>
          <span className="task-project">{task.project}</span>
        </div>
      </div>
      <div className="task-actions">
        <button className="tiny-icon-button" onClick={() => onEdit(task)} aria-label="Edit task"><Pencil size={15} /></button>
        <button className="tiny-icon-button delete-action" onClick={() => onDelete(task.id)} aria-label="Delete task"><Trash2 size={15} /></button>
      </div>
    </article>
  );
}
