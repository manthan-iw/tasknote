import React from "react";
import { Clock, AlertOctagon, Sparkles, FileText, Zap, GitPullRequest, Folder, Trash2 } from "lucide-react";
import { updateTaskStatus, deleteTask } from "../../firebase/taskService";
import toast from "react-hot-toast";

export default function TaskCard({ task, onEdit, onOpenTimer, isDragging }) {
  const getTypeBadge = (type) => {
    switch (type) {
      case "bug":
        return <span className="task-type-badge bug"><AlertOctagon size={11} /> Bug</span>;
      case "feature":
        return <span className="task-type-badge feature"><Sparkles size={11} /> Feature</span>;
      case "improvement":
        return <span className="task-type-badge improvement"><Zap size={11} /> Improvement</span>;
      default:
        return <span className="task-type-badge task"><FileText size={11} /> Task</span>;
    }
  };

  const getPriorityBadge = (priority) => {
    const p = (priority || "medium").toLowerCase();
    switch (p) {
      case "urgent": return <span className="task-priority-badge priority-urgent">🔴 Urgent</span>;
      case "high": return <span className="task-priority-badge priority-high">🟡 High</span>;
      case "medium": return <span className="task-priority-badge priority-medium">🔵 Medium</span>;
      default: return <span className="task-priority-badge priority-low">🟢 Low</span>;
    }
  };

  const handleStatusChange = async (e) => {
    e.stopPropagation();
    const newStatus = e.target.value;
    try {
      await updateTaskStatus(task.id, newStatus);
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update status");
    }
  };

  const handleDelete = async (e) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete "${task.title}"?`)) return;
    try {
      await deleteTask(task.id);
      toast.success("Issue deleted 🗑️");
    } catch {
      toast.error("Failed to delete issue");
    }
  };

  const handleDragStart = (e) => {
    e.dataTransfer.setData("text/plain", task.id);
    e.dataTransfer.effectAllowed = "move";
  };

  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div
      className={`task-card ${isDragging ? "dragging" : ""}`}
      draggable={true}
      onDragStart={handleDragStart}
      onClick={() => onEdit && onEdit(task)}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 6 }}>
        {getTypeBadge(task.type)}
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {getPriorityBadge(task.priority)}
          <button
            type="button"
            title="Delete Issue"
            onClick={handleDelete}
            style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 2 }}
          >
            <Trash2 size={13} style={{ color: "var(--red-light)", opacity: 0.8 }} />
          </button>
        </div>
      </div>

      <div className="task-title">{task.title}</div>
      {task.description && <div className="task-desc">{task.description}</div>}

      {/* Project & PR badges */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0", flexWrap: "wrap" }}>
        {task.projectName && (
          <span style={{ fontSize: 10, fontWeight: 700, color: "var(--cyan-light)", background: "rgba(6,182,212,0.12)", padding: "2px 6px", borderRadius: 4, display: "inline-flex", alignItems: "center", gap: 3 }}>
            <Folder size={10} /> {task.projectName}
          </span>
        )}
        {task.prNumber && (
          <span style={{ fontSize: 10, fontWeight: 700, color: "var(--purple-light)", background: "rgba(99,102,241,0.12)", padding: "2px 6px", borderRadius: 4, display: "inline-flex", alignItems: "center", gap: 3 }}>
            <GitPullRequest size={10} /> PR #{task.prNumber}
          </span>
        )}
      </div>

      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", margin: "10px 0 6px" }}>
        <div className="assignee-chip">
          {task.assigneePhoto ? (
            <img src={task.assigneePhoto} alt="Assignee" className="user-avatar" style={{ width: 22, height: 22, fontSize: 10 }} />
          ) : (
            <div className="user-avatar" style={{ width: 22, height: 22, fontSize: 10 }}>{getInitials(task.assigneeName)}</div>
          )}
          <span style={{ fontSize: 12, fontWeight: 500 }}>{task.assigneeName || "Unassigned"}</span>
        </div>

        <select
          value={task.status || "todo"}
          onChange={handleStatusChange}
          onClick={(e) => e.stopPropagation()}
          className="form-select"
          style={{ width: "auto", padding: "3px 8px", fontSize: 11, fontWeight: 600, background: "rgba(255,255,255,0.06)" }}
        >
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="in_review">In Review</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className="task-meta">
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }} title="Spent / Estimated Hours">
            <Clock size={12} style={{ color: "var(--cyan)" }} />
            {task.spentHours || 0}h / {task.estimatedHours || 0}h
          </span>
        </div>

        {onOpenTimer && (
          <button
            className="btn btn-secondary btn-sm"
            style={{ padding: "2px 8px", fontSize: 11 }}
            onClick={(e) => { e.stopPropagation(); onOpenTimer(task); }}
          >
            ⏱️ Log
          </button>
        )}
      </div>
    </div>
  );
}

