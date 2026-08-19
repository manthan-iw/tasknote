import React, { useState, useEffect } from "react";
import { X, Plus, Folder, GitBranch } from "lucide-react";
import { addTask, updateTask } from "../../firebase/taskService";
import { subscribeToTeamMembers } from "../../firebase/userService";
import { subscribeToProjects } from "../../firebase/projectService";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const EMPTY = {
  title: "",
  description: "",
  type: "task",
  priority: "medium",
  category: "General",
  status: "todo",
  estimatedHours: 2,
  assigneeId: "",
  projectId: "proj_1",
  gitBranch: "",
  prNumber: "",
  dueDate: "",
  taskDate: "",
};

const CATEGORIES = ["General", "Development", "Design", "Meeting", "Research", "Review", "Testing", "Documentation", "Other"];

export default function AddTaskModal({ onClose, editTask, defaultDate }) {
  const { user } = useAuth();
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [teamMembers, setTeamMembers] = useState([]);
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const unsubTeam = subscribeToTeamMembers(setTeamMembers);
    const unsubProj = subscribeToProjects(setProjects);
    return () => {
      unsubTeam();
      unsubProj();
    };
  }, []);

  useEffect(() => {
    if (editTask) {
      setForm({
        title: editTask.title || "",
        description: editTask.description || "",
        type: editTask.type || "task",
        priority: editTask.priority || "medium",
        category: editTask.category || "General",
        status: editTask.status || "todo",
        estimatedHours: editTask.estimatedHours || 2,
        assigneeId: editTask.assigneeId || user?.uid || "",
        projectId: editTask.projectId || projects[0]?.id || "proj_1",
        gitBranch: editTask.gitBranch || "",
        prNumber: editTask.prNumber || "",
        dueDate: editTask.dueDate || "",
        taskDate: editTask.taskDate || defaultDate || new Date().toISOString().split("T")[0],
      });
    } else {
      setForm({
        ...EMPTY,
        assigneeId: user?.uid || "",
        projectId: projects[0]?.id || "proj_1",
        taskDate: defaultDate || new Date().toISOString().split("T")[0],
      });
    }
  }, [editTask, defaultDate, user, projects]);

  const handle = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Please enter issue title"); return; }
    setLoading(true);

    const selectedMember = teamMembers.find((m) => m.uid === form.assigneeId) || {
      uid: user.uid,
      displayName: user.displayName || user.email?.split("@")[0] || "User",
      email: user.email,
      photoURL: user.photoURL,
    };

    const selectedProj = projects.find((p) => p.id === form.projectId) || projects[0] || { id: "proj_1", name: "TaskPulse Core Suite" };

    try {
      if (editTask) {
        await updateTask(editTask.id, {
          title: form.title.trim(),
          description: form.description,
          type: form.type,
          priority: form.priority,
          category: form.category,
          status: form.status,
          estimatedHours: parseFloat(form.estimatedHours) || 0,
          assigneeId: selectedMember.uid,
          assigneeName: selectedMember.displayName,
          assigneeEmail: selectedMember.email || "",
          assigneePhoto: selectedMember.photoURL || null,
          projectId: selectedProj.id,
          projectName: selectedProj.name,
          gitBranch: form.gitBranch,
          prNumber: form.prNumber ? parseInt(form.prNumber, 10) : null,
          dueDate: form.dueDate || null,
          taskDate: form.taskDate,
        });
        toast.success("Issue updated ✏️");
      } else {
        await addTask(user.uid, {
          ...form,
          title: form.title.trim(),
          assigneeId: selectedMember.uid,
          assigneeName: selectedMember.displayName,
          assigneeEmail: selectedMember.email || "",
          assigneePhoto: selectedMember.photoURL || null,
          projectId: selectedProj.id,
          projectName: selectedProj.name,
          prNumber: form.prNumber ? parseInt(form.prNumber, 10) : null,
        });
        toast.success("Issue created & assigned 🎯");
      }
      onClose();
    } catch (err) {
      toast.error("Failed to save issue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content">
        <div className="modal-header">
          <div className="modal-title">{editTask ? "✏️ Edit Issue" : "🎯 Create New Issue"}</div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </div>

        <form onSubmit={submit}>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Project</label>
              <select name="projectId" value={form.projectId} onChange={handle} className="form-select">
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    📁 {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Assignee (Team Member)</label>
              <select name="assigneeId" value={form.assigneeId} onChange={handle} className="form-select">
                <option value={user?.uid}>Myself ({user?.displayName || "Me"})</option>
                {teamMembers.filter((m) => m.uid !== user?.uid).map((m) => (
                  <option key={m.uid} value={m.uid}>
                    👤 {m.displayName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Issue Title *</label>
            <input name="title" value={form.title} onChange={handle} required placeholder="e.g. Add Drag and Drop to Kanban Board" className="form-input" />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea name="description" value={form.description} onChange={handle} placeholder="Add detailed context or acceptance criteria..." className="form-textarea" rows={3} />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Issue Type</label>
              <select name="type" value={form.type} onChange={handle} className="form-select">
                <option value="task">📝 Task</option>
                <option value="feature">✨ Feature</option>
                <option value="bug">🐛 Bug</option>
                <option value="improvement">⚡ Improvement</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Priority</label>
              <select name="priority" value={form.priority} onChange={handle} className="form-select">
                <option value="urgent">🔴 Urgent</option>
                <option value="high">🟡 High</option>
                <option value="medium">🔵 Medium</option>
                <option value="low">🟢 Low</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Git Branch (Optional)</label>
              <input name="gitBranch" value={form.gitBranch} onChange={handle} placeholder="feature/kanban-dnd" className="form-input" />
            </div>

            <div className="form-group">
              <label className="form-label">Linked PR # (Optional)</label>
              <input name="prNumber" type="number" value={form.prNumber} onChange={handle} placeholder="102" className="form-input" />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Est. Hours</label>
              <input name="estimatedHours" type="number" step="0.5" value={form.estimatedHours} onChange={handle} className="form-input" min="0" />
            </div>

            <div className="form-group">
              <label className="form-label">Workflow Status</label>
              <select name="status" value={form.status} onChange={handle} className="form-select">
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="in_review">In Review</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 20 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : editTask ? "Update Issue" : <><Plus size={16} /> Create Issue</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
