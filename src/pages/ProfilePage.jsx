import React, { useState } from "react";
import { User, Mail, Shield, Save, Camera, CheckCircle2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { saveUserProfile } from "../firebase/userService";
import { updateProfile } from "firebase/auth";
import toast from "react-hot-toast";

export default function ProfilePage() {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || "");
  const [photoURL, setPhotoURL] = useState(user?.photoURL || "");
  const [role, setRole] = useState("Senior Full-Stack Software Engineer");
  const [department, setDepartment] = useState("Core Engineering");
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!displayName.trim()) { toast.error("Please enter a display name"); return; }
    setLoading(true);

    try {
      if (user) {
        await updateProfile(user, { displayName: displayName.trim(), photoURL: photoURL.trim() || null });
        await saveUserProfile({
          ...user,
          displayName: displayName.trim(),
          photoURL: photoURL.trim() || null,
          role,
          department,
        });
        toast.success("Profile settings updated successfully! 🎉");
      }
    } catch {
      toast.error("Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 720, margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 }}>
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
          <User style={{ color: "var(--purple-light)" }} /> User Profile & Settings
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 2 }}>
          Manage your organization account profile, avatar URL, job role, and department
        </p>
      </div>

      <div className="card">
        <form onSubmit={handleSave}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, marginBottom: 24, paddingBottom: 20, borderBottom: "1px solid var(--border)" }}>
            {photoURL ? (
              <img src={photoURL} alt="Avatar" className="user-avatar" style={{ width: 72, height: 72, fontSize: 24 }} />
            ) : (
              <div className="user-avatar" style={{ width: 72, height: 72, fontSize: 24 }}>
                {displayName ? displayName.slice(0, 2).toUpperCase() : "U"}
              </div>
            )}
            <div>
              <div style={{ fontWeight: 800, fontSize: 18 }}>{displayName || "User"}</div>
              <div style={{ fontSize: 13, color: "var(--text-muted)" }}>{user?.email}</div>
              <div style={{ fontSize: 11, color: "var(--cyan-light)", fontWeight: 600, marginTop: 4 }}>
                {role} • {department}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Full Display Name</label>
            <input value={displayName} onChange={(e) => setDisplayName(e.target.value)} required className="form-input" />
          </div>

          <div className="form-group">
            <label className="form-label">Avatar Photo URL (PNG/JPG Link)</label>
            <input value={photoURL} onChange={(e) => setPhotoURL(e.target.value)} placeholder="https://images.unsplash.com/..." className="form-input" />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Job Title / Role</label>
              <input value={role} onChange={(e) => setRole(e.target.value)} className="form-input" />
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <input value={department} onChange={(e) => setDepartment(e.target.value)} className="form-input" />
            </div>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={16} /> Save Profile Settings
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
