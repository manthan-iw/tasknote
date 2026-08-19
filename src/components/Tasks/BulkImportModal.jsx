import React, { useState } from "react";
import { X, Upload, Download, FileSpreadsheet, CheckCircle2, AlertCircle } from "lucide-react";
import { addTask } from "../../firebase/taskService";
import { useAuth } from "../../context/AuthContext";
import toast from "react-hot-toast";

const SAMPLE_CSV = `Title,Description,Type,Priority,Project,Assignee,EstimatedHours
Design Database Schema,Define Cloud Firestore collections and indexes,feature,high,TaskPulse Core Suite,Manthan Panchal,4
Setup OAuth Authentication,Configure Google OAuth and Email/Password flow,feature,urgent,TaskPulse Core Suite,Manthan Panchal,6
Fix Mobile Responsive Layout,Ensure Kanban board fits mobile screen width,bug,medium,Mobile App Development,Ashay Shah,2
Write API Documentation,Create Swagger docs for REST endpoints,task,low,Backend Infrastructure,Unassigned,3`;

export default function BulkImportModal({ onClose, onImportComplete }) {
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [parsedRows, setParsedRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleDownloadTemplate = () => {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "taskpulse_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Sample template downloaded 📥");
  };

  const handleFileUpload = (e) => {
    const selected = e.target.files[0];
    if (!selected) return;
    setFile(selected);

    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target.result;
      parseCsvText(text);
    };
    reader.readAsText(selected);
  };

  const parseCsvText = (text) => {
    const lines = text.split(/\r\n|\n/).filter((l) => l.trim().length > 0);
    if (lines.length <= 1) {
      toast.error("CSV file is empty or missing headers");
      return;
    }

    const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(",").map((v) => v.trim());
      if (values.length < 1 || !values[0]) continue;

      const title = values[0] || "Imported Task";
      const description = values[1] || "";
      const type = (values[2] || "task").toLowerCase();
      const priority = (values[3] || "medium").toLowerCase();
      const projectName = values[4] || "TaskPulse Core Suite";
      const assigneeName = values[5] || "Unassigned";
      const estimatedHours = parseFloat(values[6]) || 2;

      rows.push({
        title,
        description,
        type: ["task", "feature", "bug", "improvement"].includes(type) ? type : "task",
        priority: ["urgent", "high", "medium", "low"].includes(priority) ? priority : "medium",
        projectName,
        assigneeName,
        estimatedHours,
      });
    }

    setParsedRows(rows);
    toast.success(`Parsed ${rows.length} tasks from file! 📄`);
  };

  const handleBulkImport = async () => {
    if (parsedRows.length === 0) {
      toast.error("No valid tasks to import");
      return;
    }

    setLoading(true);
    let successCount = 0;

    try {
      for (const row of parsedRows) {
        await addTask(user.uid, {
          title: row.title,
          description: row.description,
          type: row.type,
          priority: row.priority,
          category: "Imported",
          status: "todo",
          estimatedHours: row.estimatedHours,
          spentHours: 0,
          assigneeName: row.assigneeName,
          assigneeId: user.uid,
          projectName: row.projectName,
          projectId: "proj_1",
        });
        successCount++;
      }
      toast.success(`Successfully imported ${successCount} tasks! 🎉`);
      if (onImportComplete) onImportComplete();
      onClose();
    } catch (err) {
      toast.error("Failed to import some tasks");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-content" style={{ maxWidth: 680 }}>
        <div className="modal-header">
          <div className="modal-title" style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <FileSpreadsheet style={{ color: "var(--green-light)" }} /> Bulk Import Tasks (CSV / Excel)
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer" }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(255,255,255,0.03)", padding: 14, borderRadius: "var(--radius-sm)", border: "1px solid var(--border)" }}>
            <div>
              <div style={{ fontWeight: 700, fontSize: 14 }}>Need the import format?</div>
              <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>Download sample CSV template with columns & example data</div>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={handleDownloadTemplate}>
              <Download size={14} /> Download Template
            </button>
          </div>

          {/* Upload Area */}
          <div style={{ border: "2px dashed var(--border)", borderRadius: "var(--radius)", padding: 24, textAlign: "center", background: "rgba(16,22,37,0.4)" }}>
            <Upload size={32} style={{ color: "var(--purple-light)", marginBottom: 8 }} />
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>Upload CSV or Excel File</div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 14 }}>Drag and drop or select file from your computer</div>
            <input type="file" accept=".csv, .txt, .xlsx" onChange={handleFileUpload} style={{ display: "none" }} id="bulk-file-input" />
            <label htmlFor="bulk-file-input" className="btn btn-secondary" style={{ cursor: "pointer" }}>
              Select Spreadsheet File
            </label>
            {file && <div style={{ fontSize: 12, color: "var(--cyan-light)", marginTop: 10, fontWeight: 600 }}>File: {file.name}</div>}
          </div>

          {/* Preview Table */}
          {parsedRows.length > 0 && (
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span>Preview Parsed Tasks ({parsedRows.length})</span>
                <span className="column-badge" style={{ background: "rgba(16,185,129,0.15)", color: "var(--green-light)" }}>Ready for Import</span>
              </div>
              <div style={{ maxHeight: 200, overflowY: "auto", border: "1px solid var(--border)", borderRadius: "var(--radius-sm)" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
                  <thead>
                    <tr style={{ background: "rgba(255,255,255,0.05)", textTransform: "uppercase", color: "var(--text-muted)" }}>
                      <th style={{ padding: "8px 12px", textAlign: "left" }}>Title</th>
                      <th style={{ padding: "8px 12px", textAlign: "left" }}>Type</th>
                      <th style={{ padding: "8px 12px", textAlign: "left" }}>Priority</th>
                      <th style={{ padding: "8px 12px", textAlign: "left" }}>Project</th>
                      <th style={{ padding: "8px 12px", textAlign: "left" }}>Est. Hours</th>
                    </tr>
                  </thead>
                  <tbody>
                    {parsedRows.map((r, idx) => (
                      <tr key={idx} style={{ borderBottom: "1px solid var(--border)" }}>
                        <td style={{ padding: "8px 12px", fontWeight: 600 }}>{r.title}</td>
                        <td style={{ padding: "8px 12px", textTransform: "capitalize" }}>{r.type}</td>
                        <td style={{ padding: "8px 12px", textTransform: "capitalize" }}>{r.priority}</td>
                        <td style={{ padding: "8px 12px" }}>{r.projectName}</td>
                        <td style={{ padding: "8px 12px" }}>{r.estimatedHours}h</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 12 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="button" className="btn btn-primary" disabled={loading || parsedRows.length === 0} onClick={handleBulkImport}>
              {loading ? `Importing ${parsedRows.length} Tasks...` : `Import ${parsedRows.length} Tasks`}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
