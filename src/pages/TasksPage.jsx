import React, { useState, useEffect } from "react";
import { Plus, Search, CheckSquare, Trash2, Edit2, Clock, FileSpreadsheet } from "lucide-react";
import { subscribeToAllTasks, deleteTask } from "../firebase/taskService";
import { subscribeToTeamMembers } from "../firebase/userService";
import { useAuth } from "../context/AuthContext";
import AddTaskModal from "../components/Tasks/AddTaskModal";
import TaskTimerModal from "../components/Tasks/TaskTimerModal";
import BulkImportModal from "../components/Tasks/BulkImportModal";
import toast from "react-hot-toast";

export default function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);

  // Filters
  const [assigneeFilter, setAssigneeFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [showBulkModal, setShowBulkModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [timerTask, setTimerTask] = useState(null);

  useEffect(() => {
    const unsubTasks = subscribeToAllTasks(setTasks);
    const unsubTeam = subscribeToTeamMembers(setTeamMembers);
    return () => {
      unsubTasks();
      unsubTeam();
    };
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await deleteTask(id);
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete task");
    }
  };

  const filteredTasks = tasks.filter((t) => {
    if (assigneeFilter === "me" && t.assigneeId !== user?.uid) return false;
    if (assigneeFilter !== "all" && assigneeFilter !== "me" && t.assigneeId !== assigneeFilter) return false;
    if (statusFilter !== "all" && (t.status || "todo") !== statusFilter) return false;
    if (typeFilter !== "all" && t.type !== typeFilter) return false;

    if (search.trim()) {
      const q = search.toLowerCase();
      const matchTitle = t.title?.toLowerCase().includes(q);
      const matchDesc = t.description?.toLowerCase().includes(q);
      const matchAssignee = t.assigneeName?.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchAssignee) return false;
    }
    return true;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
            <CheckSquare style={{ color: "var(--cyan-light)" }} /> All Work & Tasks
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 2 }}>
            Complete tabular view of organization tasks, assignments, and time logs
          </p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button className="btn btn-secondary" onClick={() => setShowBulkModal(true)}>
            <FileSpreadsheet size={16} /> Bulk Import (Excel/CSV)
          </button>
          <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }}>
            <Plus size={16} /> Create Task
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: 14, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            placeholder="Search tasks, assignees, description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ border: "none", background: "transparent", padding: 0 }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <select value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)} className="form-select" style={{ width: "auto" }}>
            <option value="all">👥 All Assignees</option>
            <option value="me">👤 Assigned to Me</option>
            {teamMembers.filter((m) => m.uid !== user?.uid).map((m) => (
              <option key={m.uid} value={m.uid}>👤 {m.displayName}</option>
            ))}
          </select>

          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="form-select" style={{ width: "auto" }}>
            <option value="all">📌 All Statuses</option>
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="in_review">In Review</option>
            <option value="completed">Completed</option>
          </select>

          <select value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)} className="form-select" style={{ width: "auto" }}>
            <option value="all">⚡ All Types</option>
            <option value="task">📝 Task</option>
            <option value="feature">✨ Feature</option>
            <option value="bug">🐛 Bug</option>
            <option value="improvement">⚡ Improvement</option>
          </select>
        </div>
      </div>

      {/* Table Container */}
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid var(--border)", color: "var(--text-muted)", textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
              <th style={{ padding: "12px 16px" }}>Type & Title</th>
              <th style={{ padding: "12px 16px" }}>Assignee</th>
              <th style={{ padding: "12px 16px" }}>Status</th>
              <th style={{ padding: "12px 16px" }}>Priority</th>
              <th style={{ padding: "12px 16px" }}>Logged / Est</th>
              <th style={{ padding: "12px 16px", textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredTasks.map((t) => (
              <tr key={t.id} style={{ borderBottom: "1px solid var(--border)", transition: "var(--transition)" }} className="card-hover">
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ fontWeight: 600, fontSize: 14, color: "var(--text-primary)" }}>{t.title}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{t.category || "General"} • Date: {t.taskDate}</div>
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div className="user-avatar" style={{ width: 24, height: 24, fontSize: 11 }}>
                      {t.assigneeName ? t.assigneeName.slice(0, 2).toUpperCase() : "U"}
                    </div>
                    <span>{t.assigneeName || "Unassigned"}</span>
                  </div>
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <span className="column-badge" style={{ background: "rgba(255,255,255,0.06)", textTransform: "capitalize" }}>
                    {(t.status || "todo").replace("_", " ")}
                  </span>
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <span className={`task-priority-badge priority-${(t.priority || "medium").toLowerCase()}`}>
                    {t.priority || "Medium"}
                  </span>
                </td>
                <td style={{ padding: "14px 16px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontFamily: "var(--font-mono)", fontSize: 12 }}>
                    <Clock size={14} style={{ color: "var(--cyan)" }} />
                    {t.spentHours || 0}h / {t.estimatedHours || 0}h
                  </div>
                </td>
                <td style={{ padding: "14px 16px", textAlign: "right" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 8 }}>
                    <button className="btn btn-secondary btn-sm" onClick={() => setTimerTask(t)} title="Log Time">
                      ⏱️ Log
                    </button>
                    <button className="btn btn-secondary btn-sm" onClick={() => { setEditTask(t); setShowModal(true); }}>
                      <Edit2 size={14} />
                    </button>
                    <button className="btn btn-secondary btn-sm" style={{ color: "var(--red-light)" }} onClick={(e) => handleDelete(t.id, e)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredTasks.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: "center", padding: 36, color: "var(--text-muted)" }}>
                  No tasks found matching selected criteria.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {showModal && <AddTaskModal onClose={() => { setShowModal(false); setEditTask(null); }} editTask={editTask} />}
      {showBulkModal && <BulkImportModal onClose={() => setShowBulkModal(false)} />}
      {timerTask && <TaskTimerModal task={timerTask} onClose={() => setTimerTask(null)} />}
    </div>
  );
}
