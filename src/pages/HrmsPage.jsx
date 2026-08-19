import React, { useState, useEffect } from "react";
import { Clock, Calendar, CheckCircle, Zap, User } from "lucide-react";
import { useHrms } from "../context/HrmsContext";
import { subscribeToAllTasks } from "../firebase/taskService";
import { useAuth } from "../context/AuthContext";

export default function HrmsPage() {
  const { user } = useAuth();
  const { isPunchedIn, shiftFormatted, togglePunch, punchInTime } = useHrms();
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const unsub = subscribeToAllTasks(setTasks);
    return () => unsub();
  }, []);

  const totalSpentHours = tasks.reduce((acc, t) => acc + (t.spentHours || 0), 0);
  const totalEstHours = tasks.reduce((acc, t) => acc + (t.estimatedHours || 0), 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
          <Clock style={{ color: "var(--cyan-light)" }} /> HRMS Shift & Timesheet Intelligence
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 2 }}>
          Real-time shift attendance, punch logs, and task execution time analytics
        </p>
      </div>

      {/* Live Shift Control Card */}
      <div className="card" style={{ background: "linear-gradient(135deg, rgba(6,182,212,0.1), rgba(99,102,241,0.08))", borderColor: "rgba(6,182,212,0.25)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: 0.8, color: "var(--text-muted)", fontWeight: 700 }}>
              HRMS Shift Attendance
            </div>
            <div style={{ fontSize: 20, fontWeight: 800, marginTop: 4 }}>
              Status: <span style={{ color: isPunchedIn ? "var(--green)" : "var(--yellow)" }}>{isPunchedIn ? "ACTIVE SHIFT 🟢" : "OFF SHIFT ⏸️"}</span>
            </div>
            {punchInTime && (
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
                Punch In Time: {new Date(punchInTime).toLocaleTimeString()}
              </div>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Shift Duration</div>
              <div style={{ fontFamily: "var(--font-mono)", fontSize: 26, fontWeight: 800, color: "var(--cyan-light)" }}>
                {shiftFormatted}
              </div>
            </div>
            <button className={`btn-punch ${isPunchedIn ? "punch-out" : "punch-in"}`} onClick={togglePunch} style={{ padding: "12px 24px", fontSize: 15 }}>
              {isPunchedIn ? "Punch Out Shift" : "Punch In Shift"}
            </button>
          </div>
        </div>
      </div>

      {/* Task Time Log Summary Table */}
      <div className="card">
        <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, display: "flex", alignItems: "center", gap: 8 }}>
          <Zap size={18} style={{ color: "var(--purple-light)" }} /> Task Time Allocation & Logged Hours
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: 13 }}>
          <thead>
            <tr style={{ background: "rgba(255,255,255,0.03)", borderBottom: "1px solid var(--border)", color: "var(--text-muted)", textTransform: "uppercase", fontSize: 11, letterSpacing: 0.5 }}>
              <th style={{ padding: "12px 16px" }}>Task / Issue</th>
              <th style={{ padding: "12px 16px" }}>Assignee</th>
              <th style={{ padding: "12px 16px" }}>Est. Hours</th>
              <th style={{ padding: "12px 16px" }}>Logged Hours</th>
              <th style={{ padding: "12px 16px" }}>Progress</th>
            </tr>
          </thead>
          <tbody>
            {tasks.map((t) => {
              const est = t.estimatedHours || 1;
              const spent = t.spentHours || 0;
              const pct = Math.min(100, Math.round((spent / est) * 100));
              return (
                <tr key={t.id} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "14px 16px", fontWeight: 600 }}>{t.title}</td>
                  <td style={{ padding: "14px 16px" }}>{t.assigneeName || "Unassigned"}</td>
                  <td style={{ padding: "14px 16px", fontFamily: "var(--font-mono)" }}>{t.estimatedHours || 0}h</td>
                  <td style={{ padding: "14px 16px", fontFamily: "var(--font-mono)", color: "var(--cyan-light)", fontWeight: 700 }}>{spent}h</td>
                  <td style={{ padding: "14px 16px", width: 160 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <div style={{ flex: 1, height: 6, background: "rgba(255,255,255,0.1)", borderRadius: 3, overflow: "hidden" }}>
                        <div style={{ width: `${pct}%`, height: "100%", background: pct > 100 ? "var(--red)" : "var(--green)" }} />
                      </div>
                      <span style={{ fontSize: 11, fontWeight: 700 }}>{pct}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
            {tasks.length === 0 && (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", padding: 32, color: "var(--text-muted)" }}>
                  No time logs recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
