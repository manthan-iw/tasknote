import React, { useState } from "react";
import { GitPullRequest, GitBranch, Plus, Trash2, X } from "lucide-react";
import { INITIAL_REPOS, getPullRequests, createPullRequest, deletePullRequest } from "../firebase/githubService";
import { useAuth } from "../context/AuthContext";
import toast from "react-hot-toast";

export default function GitPage() {
  const { user } = useAuth();
  const [prs, setPrs] = useState(getPullRequests());
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: "", branch: "feature/new-feature", repo: "intelliworkz/taskpulse-web" });

  const handleCreatePr = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    const newPr = createPullRequest({
      title: form.title.trim(),
      branch: form.branch,
      repo: form.repo,
      author: user?.displayName || user?.email?.split("@")[0] || "Developer",
    });
    setPrs([...getPullRequests()]);
    toast.success(`Created Pull Request #${newPr.number} 🚀`);
    setShowModal(false);
    setForm({ title: "", branch: "feature/new-feature", repo: "intelliworkz/taskpulse-web" });
  };

  const handleDeletePr = (prId, prNumber) => {
    if (!window.confirm(`Are you sure you want to delete Pull Request #${prNumber}?`)) return;
    const updated = deletePullRequest(prId);
    setPrs([...updated]);
    toast.success(`Pull Request #${prNumber} deleted 🗑️`);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
            <GitPullRequest style={{ color: "var(--purple-light)" }} /> GitHub Integration & PR Center
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 2 }}>
            Connected Repositories, Pull Request Generator, Branch Tracking, and Issue Linking
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Create Pull Request
        </button>
      </div>

      {/* Connected Repositories Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: 16 }}>
        {INITIAL_REPOS.map((repo) => (
          <div key={repo.id} className="card">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontWeight: 700, fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                <GitBranch size={16} style={{ color: "var(--cyan)" }} /> {repo.name}
              </div>
              <span className="column-badge" style={{ background: "rgba(16,185,129,0.15)", color: "var(--green-light)" }}>
                Active
              </span>
            </div>

            <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 8, display: "flex", alignItems: "center", justify: "space-between" }}>
              <span>Primary: <strong>{repo.branch}</strong></span>
              <span>⭐ {repo.stars} stars</span>
            </div>
          </div>
        ))}
      </div>

      {/* Pull Requests List */}
      <div className="card">
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <GitPullRequest size={18} style={{ color: "var(--purple-light)" }} /> Pull Requests Tracker
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {prs.map((pr) => (
            <div key={pr.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 16px", background: "rgba(255,255,255,0.03)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span className="task-type-badge feature" style={{ background: pr.status === "merged" ? "rgba(139,92,246,0.2)" : "rgba(16,185,129,0.2)", color: pr.status === "merged" ? "var(--purple-light)" : "var(--green-light)" }}>
                    #{pr.number} {pr.status.toUpperCase()}
                  </span>
                  <span style={{ fontWeight: 700, fontSize: 14 }}>{pr.title}</span>
                </div>
                <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4, display: "flex", alignItems: "center", gap: 12 }}>
                  <span>Repo: {pr.repo}</span>
                  <span>Branch: <code>{pr.branch}</code></span>
                  <span>Author: {pr.author}</span>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>💬 {pr.comments}</span>
                <button
                  type="button"
                  title="Delete PR"
                  onClick={() => handleDeletePr(pr.id, pr.number)}
                  style={{ background: "none", border: "none", color: "var(--red-light)", cursor: "pointer", padding: 2 }}
                >
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
          {prs.length === 0 && (
            <div style={{ textAlign: "center", padding: "20px 0", color: "var(--text-muted)", fontSize: 13 }}>
              No open Pull Requests found.
            </div>
          )}
        </div>
      </div>

      {/* Create PR Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal-content" style={{ maxWidth: 480 }}>
            <div className="modal-header">
              <div className="modal-title">🔀 Create Pull Request</div>
              <button onClick={() => setShowModal(false)} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreatePr}>
              <div className="form-group">
                <label className="form-label">Repository</label>
                <select value={form.repo} onChange={(e) => setForm({ ...form, repo: e.target.value })} className="form-select">
                  <option value="intelliworkz/taskpulse-web">intelliworkz/taskpulse-web</option>
                  <option value="intelliworkz/taskpulse-api">intelliworkz/taskpulse-api</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">PR Title *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required placeholder="e.g. feat: Implement Drag and Drop Kanban" className="form-input" />
              </div>

              <div className="form-group">
                <label className="form-label">Branch Name</label>
                <input value={form.branch} onChange={(e) => setForm({ ...form, branch: e.target.value })} required placeholder="feature/kanban-dnd" className="form-input" />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 20 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><GitPullRequest size={16} /> Open PR</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
