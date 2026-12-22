import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AccountLayout from "../components/AccountLayout";
import { API_URL } from "../config/api";
import { EyeIcon, EyeOffIcon } from "../components/ui/Icons";

export default function UpdateProfile() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { updateUser, notify } = useAuth();

  useEffect(() => {
    const fetchProfile = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/login");
        return;
      }
      try {
        const config = { headers: { Authorization: `Bearer ${token}` } };
        const { data } = await axios.get(`${API_URL}/api/users/profile`, config);
        setName(data.name || "");
        setEmail(data.email || "");
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (password && password.length < 6) {
      const msg = "Password must be at least 6 characters";
      setError(msg);
      notify(msg, "error");
      return;
    }
    if (password && password !== confirmPassword) {
      const msg = "Passwords do not match";
      setError(msg);
      notify(msg, "error");
      return;
    }

    setSaving(true);
    try {
      const token = localStorage.getItem("token");
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.put(
        `${API_URL}/api/users/profile`,
        { name, email, password },
        config
      );

      updateUser(data);
      notify("Profile updated successfully");
      setPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        navigate("/profile");
      }, 900);
    } catch (err) {
      const msg = err.response?.data?.message || "Update failed";
      setError(msg);
      notify(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountLayout>
      <div className="page-header">
        <div>
          <h1>Account Settings</h1>
          <p>Update your personal details or change your password.</p>
        </div>
      </div>

      <div className="surface-card surface-card-padded" style={{ maxWidth: "560px" }}>
        {error && <div className="auth-alert error">{error}</div>}

        {loading ? (
          <p style={{ color: "var(--text-muted)", margin: 0 }}>Loading profile details...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="profile-name">Full Name</label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="profile-email">Email Address</label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <hr style={{ border: 0, borderTop: "1px solid var(--border)", margin: "1.5rem 0" }} />
            <h3 style={{ marginBottom: "0.9rem" }}>Change Password</h3>

            <div className="form-group">
              <label htmlFor="profile-password">New Password</label>
              <div className="password-field">
                <input
                  id="profile-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Leave blank to keep current password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="profile-confirm">Confirm New Password</label>
              <div className="password-field">
                <input
                  id="profile-confirm"
                  type={showConfirm ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowConfirm((v) => !v)}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? <EyeOffIcon size={17} /> : <EyeIcon size={17} />}
                </button>
              </div>
            </div>

            <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.25rem" }}>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/profile")}
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </AccountLayout>
  );
}