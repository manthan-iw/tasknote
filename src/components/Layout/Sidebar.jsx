import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, Trello, CheckSquare, Folder, GitPullRequest, Users, MessageSquare, Clock, User } from "lucide-react";

export default function Sidebar() {
  return (
    <aside className="app-sidebar">
      <div className="nav-group">
        <div className="nav-label">Work Management</div>
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/kanban" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
          <Trello size={18} />
          <span>Kanban Board</span>
        </NavLink>
        <NavLink to="/tasks" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
          <CheckSquare size={18} />
          <span>All Issues</span>
        </NavLink>
        <NavLink to="/projects" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
          <Folder size={18} />
          <span>Projects</span>
        </NavLink>
        <NavLink to="/git" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
          <GitPullRequest size={18} />
          <span>GitHub & PRs</span>
        </NavLink>

        <div className="nav-label" style={{ marginTop: 16 }}>Collaboration</div>
        <NavLink to="/team" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
          <Users size={18} />
          <span>Team Workload</span>
        </NavLink>
        <NavLink to="/chat" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
          <MessageSquare size={18} />
          <span>Team Chat</span>
        </NavLink>
        <NavLink to="/hrms" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
          <Clock size={18} />
          <span>HRMS Timesheets</span>
        </NavLink>
      </div>

      <div className="nav-group">
        <div className="nav-label">Account</div>
        <NavLink to="/profile" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
          <User size={18} />
          <span>My Profile</span>
        </NavLink>
      </div>
    </aside>
  );
}
