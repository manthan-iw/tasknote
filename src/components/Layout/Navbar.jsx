import React from "react";
import { Zap, Plus, LogOut, Clock, Shield } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useHrms } from "../../context/HrmsContext";
import { Link } from "react-router-dom";
import NotificationPanel from "./NotificationPanel";

export default function Navbar({ onOpenNewTask }) {
  const { user, logout } = useAuth();
  const { isPunchedIn, shiftFormatted, togglePunch } = useHrms();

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
    <header className="app-header">
      <div className="header-left">
        <Link to="/dashboard" className="brand-logo">
          <div className="brand-icon">
            <Zap size={22} color="white" />
          </div>
          <span>Task<span style={{ color: "var(--cyan-light)" }}>Pulse</span></span>
        </Link>
      </div>

      <div className="header-right">
        {/* HRMS Shift Punch Widget */}
        <div className="hrms-timer-widget">
          <div className="timer-display">
            <div className={`timer-dot ${isPunchedIn ? "" : "inactive"}`} />
            <Clock size={14} />
            <span>{shiftFormatted}</span>
          </div>
          <button
            className={`btn-punch ${isPunchedIn ? "punch-out" : "punch-in"}`}
            onClick={togglePunch}
          >
            {isPunchedIn ? "Punch Out Shift" : "Punch In Shift"}
          </button>
        </div>

        {/* Real-time Notification Panel */}
        <NotificationPanel />

        {/* Quick New Task Button */}
        <button className="btn btn-primary btn-sm" onClick={onOpenNewTask}>
          <Plus size={16} /> New Task
        </button>

        {/* User Info & Avatar */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, paddingLeft: 8, borderLeft: "1px solid var(--border)" }}>
          {user?.photoURL ? (
            <img src={user.photoURL} alt="Avatar" className="user-avatar" />
          ) : (
            <div className="user-avatar">{getInitials(user?.displayName)}</div>
          )}
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text-primary)" }}>
              {user?.displayName || user?.email?.split("@")[0]}
            </span>
            <span style={{ fontSize: 11, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
              <Shield size={10} style={{ color: "var(--purple-light)" }} /> Tech Lead
            </span>
          </div>
          <button
            onClick={logout}
            title="Sign Out"
            style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 6, marginLeft: 4 }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
}
