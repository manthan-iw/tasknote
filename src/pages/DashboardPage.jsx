import React, { useState, useEffect } from "react";
import { Plus, CheckCircle, Clock, AlertCircle, TrendingUp, Zap, Users, Shield, Layers, Folder } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useHrms } from "../context/HrmsContext";
import { subscribeToAllTasks } from "../firebase/taskService";
import { subscribeToTeamMembers } from "../firebase/userService";
import { subscribeToProjects } from "../firebase/projectService";
import TaskCard from "../components/Tasks/TaskCard";
import AddTaskModal from "../components/Tasks/AddTaskModal";
import TaskTimerModal from "../components/Tasks/TaskTimerModal";
import { useNavigate } from "react-router-dom";

export default function DashboardPage() {
  const { user } = useAuth();
  const { isPunchedIn, shiftFormatted, togglePunch } = useHrms();
  const navigate = useNavigate();

  const [allTasks, setAllTasks] = useState([]);
  const [teamMembers, setTeamMembers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [timerTask, setTimerTask] = useState(null);

  useEffect(() => {
    const unsubTasks = subscribeToAllTasks(setAllTasks);
    const unsubTeam = subscribeToTeamMembers(setTeamMembers);
    const unsubProj = subscribeToProjects(setProjects);
    return () => {
      unsubTasks();
      unsubTeam();
      unsubProj();
    };
  }, []);

  const myTasks = allTasks.filter((t) => t.assigneeId === user?.uid);
  const inProgressCount = allTasks.filter((t) => t.status === "in_progress").length;
  const inReviewCount = allTasks.filter((t) => t.status === "in_review").length;
  const completedCount = allTasks.filter((t) => t.status === "completed").length;

  const totalSpentHours = allTasks.reduce((acc, t) => acc + (t.spentHours || 0), 0);
  const totalEstHours = allTasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0);

  const greet = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Welcome & HRMS Banner */}
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(99, 102, 241, 0.12), rgba(6, 182, 212, 0.08))", borderColor: "rgba(99, 102, 241, 0.25)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800 }}>
              {greet()}, {user?.displayName?.split(" ")[0] || "Manager"} 👋
            </h1>
            <p style={{ color: "var(--text-muted)", fontSize: 14, marginTop: 4 }}>
              Engineering Lead Dashboard — Managing 10 Team Members across {projects.length || 4} Active Projects
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5 }}>Current Shift</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 18, fontWeight: 700, color: "var(--cyan-light)" }}>
                {shiftFormatted}
              </div>
            </div>
            <button className={`btn-punch ${isPunchedIn ? "punch-out" : "punch-in"}`} onClick={togglePunch} style={{ padding: "10px 20px", fontSize: 14 }}>
              {isPunchedIn ? "Punch Out Shift" : "Punch In Shift"}
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="stats-grid">
        <div className="stat-card purple">
          <div className="stat-value" style={{ color: "var(--purple-light)" }}>{allTasks.length}</div>
          <div className="stat-title">Total Org Tasks</div>
        </div>
        <div className="stat-card cyan">
          <div className="stat-value" style={{ color: "var(--cyan-light)" }}>{inProgressCount}</div>
          <div className="stat-title">In Progress</div>
        </div>
        <div className="stat-card yellow">
          <div className="stat-value" style={{ color: "var(--yellow-light)" }}>{inReviewCount}</div>
          <div className="stat-title">In Review</div>
        </div>
        <div className="stat-card green">
          <div className="stat-value" style={{ color: "var(--green-light)" }}>{completedCount}</div>
          <div className="stat-title">Completed</div>
        </div>
        <div className="stat-card red">
          <div className="stat-value" style={{ color: "var(--red-light)" }}>{totalSpentHours}h</div>
          <div className="stat-title">Logged Hours ({totalEstHours}h Est)</div>
        </div>
      </div>

      {/* Quick Action & Main Overview */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 24 }}>
        {/* Active Workload Section */}
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
            <div style={{ fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
              <Layers size={18} style={{ color: "var(--purple-light)" }} /> Active Team Workload ({allTasks.length})
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate("/kanban")}>
              Go to Kanban Board →
            </button>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {allTasks.slice(0, 4).map((t) => (
              <TaskCard key={t.id} task={t} onEdit={(t) => { setEditTask(t); setShowModal(true); }} onOpenTimer={(t) => setTimerTask(t)} />
            ))}
            {allTasks.length === 0 && (
              <div style={{ textAlign: "center", padding: "32px 16px", color: "var(--text-muted)" }}>
                🎉 No active tasks created. Click <strong>+ New Task</strong> to create or assign work to your team!
              </div>
            )}
          </div>
        </div>

        {/* Team Collaboration Summary */}
        <div className="card">
          <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
            <Users size={18} style={{ color: "var(--cyan-light)" }} /> Organization Team
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {teamMembers.map((m) => {
              const memberTaskCount = allTasks.filter((t) => t.assigneeId === m.uid).length;
              return (
                <div
                  key={m.uid}
                  style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", background: "rgba(255,255,255,0.03)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", cursor: "pointer" }}
                  onClick={() => navigate("/team")}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {m.photoURL ? (
                      <img src={m.photoURL} alt="Team" className="user-avatar" style={{ width: 28, height: 28 }} />
                    ) : (
                      <div className="user-avatar" style={{ width: 28, height: 28, fontSize: 11 }}>
                        {m.displayName ? m.displayName.slice(0, 2).toUpperCase() : "U"}
                      </div>
                    )}
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{m.displayName}</div>
                      <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{m.email}</div>
                    </div>
                  </div>
                  <span className="column-badge" style={{ background: "rgba(99,102,241,0.15)", color: "var(--purple-light)" }}>
                    {memberTaskCount} tasks
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {showModal && <AddTaskModal onClose={() => { setShowModal(false); setEditTask(null); }} editTask={editTask} />}
      {timerTask && <TaskTimerModal task={timerTask} onClose={() => setTimerTask(null)} />}
    </div>
  );
}
