import React, { useState } from "react";
import { X, Clock, Play, Pause, Save } from "lucide-react";
import { logTaskTime } from "../../firebase/taskService";
import toast from "react-hot-toast";

export default function TaskTimerModal({ task, onClose }) {
  const [hoursToAdd, setHoursToAdd] = useState(1);
  const [loading, setLoading] = useState(false);

  const submitTime = async (e) => {
    e.preventDefault();
    const val = parseFloat(hoursToAdd);
    if (!val || val <= 0) { toast.error("Please enter a valid time"); return; }
    setLoading(true);
    try {
      await logTaskTime(task.id, task.spentHours || 0, val);
      toast.success(`Logged ${val}h to ${task.title} ⏱️`);
      onClose();
    } catch {
      toast.error("Failed to log time");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" style={{ maxWidth: 440 }}>
        <div className="modal-header">
          <div className="modal-title" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Clock size={20} style={{ color: "var(--cyan)" }} /> Log Work Time
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ background: "rgba(255,255,255,0.03)", padding: 14, borderRadius: "var(--radius-sm)", marginBottom: 16, border: "1px solid var(--border)" }}>
          <div style={{ fontWeight: 600, fontSize: 14 }}>{task.title}</div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>
            Currently Logged: <strong>{task.spentHours || 0} hours</strong> / Est: {task.estimatedHours || 0}h
          </div>
        </div>

        <form onSubmit={submitTime}>
          <div className="form-group">
            <label className="form-label">Additional Hours Worked</label>
            <input
              type="number"
              step="0.25"
              min="0.25"
              value={hoursToAdd}
              onChange={(e) => setHoursToAdd(e.target.value)}
              className="form-input"
              required
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 20 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={16} /> Save Hours
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
