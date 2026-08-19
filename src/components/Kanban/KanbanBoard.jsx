import React, { useState } from "react";
import TaskCard from "../Tasks/TaskCard";
import { updateTaskStatus } from "../../firebase/taskService";
import toast from "react-hot-toast";

const COLUMNS = [
  { id: "todo", title: "To Do", color: "var(--text-muted)" },
  { id: "in_progress", title: "In Progress", color: "var(--cyan)" },
  { id: "in_review", title: "In Review", color: "var(--yellow)" },
  { id: "completed", title: "Completed", color: "var(--green)" },
];

export default function KanbanBoard({ tasks, onEditTask, onOpenTimer }) {
  const [activeDragCol, setActiveDragCol] = useState(null);

  const handleDragOver = (e, colId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (activeDragCol !== colId) {
      setActiveDragCol(colId);
    }
  };

  const handleDragLeave = (e, colId) => {
    if (activeDragCol === colId) {
      setActiveDragCol(null);
    }
  };

  const handleDrop = async (e, targetColId) => {
    e.preventDefault();
    setActiveDragCol(null);
    const taskId = e.dataTransfer.getData("text/plain");
    if (!taskId) return;

    const task = tasks.find((t) => t.id === taskId);
    if (!task || task.status === targetColId) return;

    try {
      await updateTaskStatus(taskId, targetColId);
      toast.success(`Moved to ${COLUMNS.find((c) => c.id === targetColId)?.title} 🚀`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <div className="kanban-board">
      {COLUMNS.map((col) => {
        const colTasks = tasks.filter((t) => (t.status || "todo") === col.id);
        const isHovered = activeDragCol === col.id;

        return (
          <div
            key={col.id}
            className={`kanban-column ${isHovered ? "drag-over" : ""}`}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={(e) => handleDragLeave(e, col.id)}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="column-header">
              <div className="column-title">
                <span style={{ width: 8, height: 8, borderRadius: "50%", background: col.color, display: "inline-block" }} />
                {col.title}
              </div>
              <span className="column-badge">{colTasks.length}</span>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, flex: 1, minHeight: 150 }}>
              {colTasks.map((t) => (
                <TaskCard key={t.id} task={t} onEdit={onEditTask} onOpenTimer={onOpenTimer} />
              ))}
              {colTasks.length === 0 && (
                <div style={{ textAlign: "center", padding: "24px 12px", border: "1px dashed var(--border)", borderRadius: "var(--radius-sm)", color: "var(--text-muted)", fontSize: 13 }}>
                  Drop issues here
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
