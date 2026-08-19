import React, { useState, useEffect } from "react";
import { Plus, Search, Filter, Trello, User } from "lucide-react";
import { subscribeToAllTasks } from "../firebase/taskService";
import { subscribeToTeamMembers } from "../firebase/userService";
import { useAuth } from "../context/AuthContext";
import KanbanBoard from "../components/Kanban/KanbanBoard";
import AddTaskModal from "../components/Tasks/AddTaskModal";
import TaskTimerModal from "../components/Tasks/TaskTimerModal";

export default function KanbanPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  
  // Filters
  const [assigneeFilter, setAssigneeFilter] = useState("all"); // 'all' | 'me' | uid
  const [typeFilter, setTypeFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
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

  const filteredTasks = tasks.filter((t) => {
    // Assignee filter
    if (assigneeFilter === "me" && t.assigneeId !== user?.uid) return false;
    if (assigneeFilter !== "all" && assigneeFilter !== "me" && t.assigneeId !== assigneeFilter) return false;

    // Type filter
    if (typeFilter !== "all" && t.type !== typeFilter) return false;

    // Search query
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
      {/* Page Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
            <Trello style={{ color: "var(--purple-light)" }} /> Kanban Board
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 2 }}>
            Manage workflow statuses across To Do, In Progress, In Review, and Completed
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }}>
          <Plus size={16} /> Create Issue
        </button>
      </div>

      {/* Filter Bar */}
      <div className="card" style={{ padding: 14, display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 200 }}>
          <Search size={16} style={{ color: "var(--text-muted)" }} />
          <input
            type="text"
            placeholder="Search by title, description, or assignee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="form-input"
            style={{ border: "none", background: "transparent", padding: 0 }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          {/* Assignee Filter */}
          <select
            value={assigneeFilter}
            onChange={(e) => setAssigneeFilter(e.target.value)}
            className="form-select"
            style={{ width: "auto" }}
          >
            <option value="all">👥 All Assignees</option>
            <option value="me">👤 Assigned to Me</option>
            {teamMembers.filter((m) => m.uid !== user?.uid).map((m) => (
              <option key={m.uid} value={m.uid}>
                👤 {m.displayName}
              </option>
            ))}
          </select>

          {/* Issue Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="form-select"
            style={{ width: "auto" }}
          >
            <option value="all">⚡ All Types</option>
            <option value="task">📝 Tasks</option>
            <option value="feature">✨ Features</option>
            <option value="bug">🐛 Bugs</option>
            <option value="improvement">⚡ Improvements</option>
          </select>
        </div>
      </div>

      {/* Kanban Board Container */}
      <KanbanBoard
        tasks={filteredTasks}
        onEditTask={(t) => { setEditTask(t); setShowModal(true); }}
        onOpenTimer={(t) => setTimerTask(t)}
      />

      {showModal && <AddTaskModal onClose={() => { setShowModal(false); setEditTask(null); }} editTask={editTask} />}
      {timerTask && <TaskTimerModal task={timerTask} onClose={() => setTimerTask(null)} />}
    </div>
  );
}
