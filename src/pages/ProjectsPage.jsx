import React, { useState, useEffect } from "react";
import { Folder, Plus, Layers, Trash2, X } from "lucide-react";
import { subscribeToProjects, addProject, deleteProject } from "../firebase/projectService";
import { subscribeToAllTasks } from "../firebase/taskService";
import TaskCard from "../components/Tasks/TaskCard";
import AddTaskModal from "../components/Tasks/AddTaskModal";
import TaskTimerModal from "../components/Tasks/TaskTimerModal";
import toast from "react-hot-toast";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("all");

  const [showAddProject, setShowAddProject] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", code: "", description: "", color: "#6366f1" });

  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [timerTask, setTimerTask] = useState(null);

  useEffect(() => {
    const unsubProjects = subscribeToProjects(setProjects);
    const unsubTasks = subscribeToAllTasks(setAllTasks);
    return () => {
      unsubProjects();
      unsubTasks();
    };
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProject.name.trim()) return;
    try {
      await addProject(newProject);
      toast.success("Project created! 📁");
      setNewProject({ name: "", code: "", description: "", color: "#6366f1" });
      setShowAddProject(false);
    } catch (err) {
      console.error("Create project error:", err);
      toast.error("Failed to create project: " + (err.message || "Please check Firestore rules"));
    }
  };


  const handleDeleteProject = async (e, p) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete project "${p.name}"?`)) return;
    try {
      await deleteProject(p.id);
      toast.success("Project deleted 🗑️");
      if (selectedProjectId === p.id) setSelectedProjectId("all");
    } catch {
      toast.error("Failed to delete project");
    }
  };

  const displayedTasks = selectedProjectId === "all"
    ? allTasks
    : allTasks.filter((t) => (t.projectId || "proj_1") === selectedProjectId);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
            <Folder style={{ color: "var(--purple-light)" }} /> Multi-Project Management
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 2 }}>
            Organize engineering repositories, track project completion %, and manage team workloads
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setShowAddProject(true)}>
          <Plus size={16} /> New Project
        </button>
      </div>

      {/* Projects Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 18 }}>
        <div
          className="card card-hover"
          style={{
            borderColor: selectedProjectId === "all" ? "var(--purple-light)" : "var(--border)",
            background: selectedProjectId === "all" ? "rgba(99,102,241,0.12)" : "var(--bg-card)",
            cursor: "pointer",
          }}
          onClick={() => setSelectedProjectId("all")}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="user-avatar" style={{ background: "linear-gradient(135deg, var(--purple), var(--cyan))" }}>
              📁
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}>All Projects Overview</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{allTasks.length} Total Issues Across Organization</div>
            </div>
          </div>
        </div>

        {projects.map((p) => {
          const pTasks = allTasks.filter((t) => (t.projectId || "proj_1") === p.id);
          const pDone = pTasks.filter((t) => t.status === "completed").length;
          const pct = pTasks.length ? Math.round((pDone / pTasks.length) * 100) : 0;
          const isSel = selectedProjectId === p.id;

          return (
            <div
              key={p.id}
              className="card card-hover"
              style={{
                borderColor: isSel ? p.color || "var(--cyan-light)" : "var(--border)",
                background: isSel ? "rgba(6,182,212,0.12)" : "var(--bg-card)",
                cursor: "pointer",
              }}
              onClick={() => setSelectedProjectId(p.id)}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span className="column-badge" style={{ background: "rgba(255,255,255,0.08)", color: p.color || "var(--cyan-light)" }}>
                  {p.code || "PROJ"}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 600 }}>{pTasks.length} Issues</span>
                  <button
                    type="button"
                    title="Delete Project"
                    onClick={(e) => handleDeleteProject(e, p)}
                    style={{ background: "none", border: "none", color: "var(--red-light)", cursor: "pointer", padding: 2 }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              <div style={{ fontWeight: 700, fontSize: 16, margin: "10px 0 4px" }}>{p.name}</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", lineClamp: 2 }}>{p.description || "No description provided."}</div>

              {/* Progress bar */}
              <div style={{ marginTop: 14 }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)", marginBottom: 4 }}>
                  <span>Completion</span>
                  <span style={{ fontWeight: 700, color: "var(--text-primary)" }}>{pct}%</span>
                </div>
                <div style={{ height: 6, background: "rgba(255,255,255,0.08)", borderRadius: 3, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: p.color || "var(--cyan-light)", transition: "width 0.5s ease" }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Project Tasks List */}
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <Layers size={18} style={{ color: "var(--cyan)" }} />
            {selectedProjectId === "all" ? "All Project Issues" : `Issues in Project: ${projects.find((p) => p.id === selectedProjectId)?.name}`}
          </div>
          <span className="column-badge">{displayedTasks.length} issues</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {displayedTasks.map((t) => (
            <TaskCard key={t.id} task={t} onEdit={(t) => { setEditTask(t); setShowTaskModal(true); }} onOpenTimer={(t) => setTimerTask(t)} />
          ))}
          {displayedTasks.length === 0 && (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px 16px", color: "var(--text-muted)" }}>
              No issues currently created in this project.
            </div>
          )}
        </div>
      </div>

      {/* Add Project Modal */}
      {showAddProject && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowAddProject(false)}>
          <div className="modal-content" style={{ maxWidth: 460 }}>
            <div className="modal-header">
              <div className="modal-title">📁 Add New Project</div>
              <button onClick={() => setShowAddProject(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label className="form-label">Project Name *</label>
                <input value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} required placeholder="e.g. Payment Gateway Service" className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label">Project Key (Code)</label>
                <input value={newProject.code} onChange={(e) => setNewProject({ ...newProject, code: e.target.value })} placeholder="e.g. PAY" className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} placeholder="Brief summary of project scope..." className="form-textarea" rows={3} />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 20 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddProject(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><Plus size={16} /> Create Project</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showTaskModal && <AddTaskModal onClose={() => { setShowTaskModal(false); setEditTask(null); }} editTask={editTask} />}
      {timerTask && <TaskTimerModal task={timerTask} onClose={() => setTimerTask(null)} />}
    </div>
  );
}
