import React, { useState, useEffect } from "react";
import { Users, CheckCircle, Clock, Shield, Plus, Layers } from "lucide-react";
import { subscribeToTeamMembers } from "../firebase/userService";
import { subscribeToAllTasks } from "../firebase/taskService";
import TaskCard from "../components/Tasks/TaskCard";
import AddTaskModal from "../components/Tasks/AddTaskModal";
import TaskTimerModal from "../components/Tasks/TaskTimerModal";

export default function TeamPage() {
  const [teamMembers, setTeamMembers] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [selectedMemberId, setSelectedMemberId] = useState("all");
  
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [timerTask, setTimerTask] = useState(null);

  useEffect(() => {
    const unsubTeam = subscribeToTeamMembers(setTeamMembers);
    const unsubTasks = subscribeToAllTasks(setAllTasks);
    return () => {
      unsubTeam();
      unsubTasks();
    };
  }, []);

  const selectedMember = teamMembers.find((m) => m.uid === selectedMemberId);

  const displayedTasks = selectedMemberId === "all"
    ? allTasks
    : allTasks.filter((t) => t.assigneeId === selectedMemberId);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
            <Users style={{ color: "var(--purple-light)" }} /> Team Workload & Assignments
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 2 }}>
            Select any team member to view their active assigned tasks and workload
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => { setEditTask(null); setShowModal(true); }}>
          <Plus size={16} /> Assign Task to Team
        </button>
      </div>

      {/* Team Member Cards Carousel / Selector */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
        <div
          className={`card card-hover ${selectedMemberId === "all" ? "active" : ""}`}
          style={{
            borderColor: selectedMemberId === "all" ? "var(--purple-light)" : "var(--border)",
            background: selectedMemberId === "all" ? "rgba(99,102,241,0.12)" : "var(--bg-card)",
            cursor: "pointer",
          }}
          onClick={() => setSelectedMemberId("all")}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div className="user-avatar" style={{ background: "linear-gradient(135deg, var(--purple), var(--cyan))" }}>
              👥
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>All Organization</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{allTasks.length} Total Tasks</div>
            </div>
          </div>
        </div>

        {teamMembers.map((m) => {
          const mTasks = allTasks.filter((t) => t.assigneeId === m.uid);
          const isSel = selectedMemberId === m.uid;
          return (
            <div
              key={m.uid}
              className="card card-hover"
              style={{
                borderColor: isSel ? "var(--cyan-light)" : "var(--border)",
                background: isSel ? "rgba(6,182,212,0.12)" : "var(--bg-card)",
                cursor: "pointer",
              }}
              onClick={() => setSelectedMemberId(m.uid)}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                {m.photoURL ? (
                  <img src={m.photoURL} alt="Avatar" className="user-avatar" style={{ width: 36, height: 36 }} />
                ) : (
                  <div className="user-avatar" style={{ width: 36, height: 36 }}>
                    {m.displayName ? m.displayName.slice(0, 2).toUpperCase() : "U"}
                  </div>
                )}
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{m.displayName}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{mTasks.length} Assigned Tasks</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Member Tasks View */}
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ fontSize: 16, fontWeight: 700, display: "flex", alignItems: "center", gap: 8 }}>
            <Layers size={18} style={{ color: "var(--cyan)" }} />
            {selectedMemberId === "all" ? "All Team Assigned Issues" : `Tasks assigned to ${selectedMember?.displayName}`}
          </div>
          <span className="column-badge">{displayedTasks.length} tasks</span>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 16 }}>
          {displayedTasks.map((t) => (
            <TaskCard key={t.id} task={t} onEdit={(t) => { setEditTask(t); setShowModal(true); }} onOpenTimer={(t) => setTimerTask(t)} />
          ))}
          {displayedTasks.length === 0 && (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", padding: "40px 16px", color: "var(--text-muted)" }}>
              No tasks currently assigned to this selection.
            </div>
          )}
        </div>
      </div>

      {showModal && <AddTaskModal onClose={() => { setShowModal(false); setEditTask(null); }} editTask={editTask} />}
      {timerTask && <TaskTimerModal task={timerTask} onClose={() => setTimerTask(null)} />}
    </div>
  );
}
