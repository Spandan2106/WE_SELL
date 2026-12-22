import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import AccountLayout from "../components/AccountLayout";
import { API_URL, formatINR } from "../config/api";
import {
  ArrowRightIcon,
  CloseIcon,
  LockIcon,
  PackageIcon,
  SettingsIcon,
  WalletIcon,
} from "../components/ui/Icons";
import "./Profile.css";

const CHART_COLORS = ["#1d4ed8", "#0f766e", "#b45309", "#4f46e5", "#475569"];

export default function Profile() {
  const { clearCart } = useCart();
  const { user, logout, notify, fetchUser } = useAuth();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deactivationReason, setDeactivationReason] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [stats, setStats] = useState({ categoryStats: [], monthlyStats: [] });
  const prevBalance = useRef(null);

  useEffect(() => {
    fetchUser();
    const interval = setInterval(() => {
      fetchUser();
    }, 15000);
    return () => clearInterval(interval);
  }, [fetchUser]);

  useEffect(() => {
    if (user && prevBalance.current !== null && user.walletBalance !== prevBalance.current) {
      const diff = user.walletBalance - prevBalance.current;
      if (diff !== 0) {
        notify(`Wallet Update: ${diff > 0 ? "+" : ""}${formatINR(diff)}`, "success");
      }
    }
    if (user) prevBalance.current = user.walletBalance;
  }, [user, notify]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (!user) return;
        const token = localStorage.getItem("token");
        if (!token) return;

        const config = { headers: { Authorization: `Bearer ${token}` } };
        const statsRes = await axios.get(`${API_URL}/api/users/stats?t=${Date.now()}`, config);
        setStats({
          categoryStats: statsRes.data?.categoryStats || [],
          monthlyStats: statsRes.data?.monthlyStats || [],
        });
      } catch (error) {
        if (error.response && (error.response.status === 401 || error.response.status === 404)) {
          logout();
        }
      }
    };
    fetchStats();
  }, [user, logout]);

  useEffect(() => {
    if (!showDeleteModal) return;
    const onKey = (e) => {
      if (e.key === "Escape" && !isDeleting) {
        setShowDeleteModal(false);
        setDeactivationReason("");
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [showDeleteModal, isDeleting]);

  const confirmDeleteAccount = async () => {
    try {
      if (!user) return;
      setIsDeleting(true);
      const token = localStorage.getItem("token");
      if (!token) return;

      const config = {
        headers: { Authorization: `Bearer ${token}` },
        data: { reason: deactivationReason },
      };
      await axios.delete(`${API_URL}/api/users/profile`, config);
      clearCart();
      notify("Account deleted permanently.");
      setTimeout(() => logout(), 800);
    } catch (error) {
      notify(error.response?.data?.message || "Failed to delete account.", "error");
    } finally {
      setShowDeleteModal(false);
      setDeactivationReason("");
      setIsDeleting(false);
    }
  };

  if (!user) {
    return (
      <div className="container">
        <div className="state-card">
          <div className="state-icon">
            <LockIcon size={24} />
          </div>
          <h2>Please sign in</h2>
          <p>Log in to view your account overview, spending analytics, and wallet.</p>
          <Link to="/login" className="btn btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AccountLayout>
      <div className="profile-banner">
        <div className="profile-identity">
          <div className="profile-avatar">
            {(user.name || "U").charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="profile-name">{user.name}</h1>
            <p className="profile-email">{user.email}</p>
          </div>
        </div>

        <div className="profile-wallet-card">
          <span className="profile-wallet-label">We Sell Pay Balance</span>
          <span className="profile-wallet-amount">
            {formatINR(user.walletBalance || 0)}
          </span>
          <Link to="/wallet" className="profile-wallet-link">
            Manage Wallet <ArrowRightIcon size={13} />
          </Link>
        </div>
      </div>

      <div className="profile-stats-grid">
        <div className="profile-chart-card">
          <h2 className="profile-chart-title">Spending by Category</h2>
          {stats.categoryStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={stats.categoryStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={88}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {stats.categoryStats.map((entry, index) => (
                    <Cell
                      key={`cell-${entry.name || index}`}
                      fill={CHART_COLORS[index % CHART_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatINR(Number(value || 0))} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="profile-no-data">No category spending recorded yet.</p>
          )}
        </div>

        <div className="profile-chart-card">
          <h2 className="profile-chart-title">Monthly Spending</h2>
          {stats.monthlyStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.monthlyStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.25)" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => formatINR(Number(value || 0))} />
                <Bar dataKey="amount" fill="#1d4ed8" radius={[4, 4, 0, 0]} name="Amount" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p className="profile-no-data">No monthly spending recorded yet.</p>
          )}
        </div>
      </div>

      <div className="profile-actions-grid">
        <Link to="/update-profile" className="profile-quick-card">
          <span className="profile-quick-icon"><SettingsIcon size={18} /></span>
          <span>Account Settings</span>
        </Link>
        <Link to="/wallet" className="profile-quick-card">
          <span className="profile-quick-icon"><WalletIcon size={18} /></span>
          <span>My Wallet</span>
        </Link>
        <Link to="/history" className="profile-quick-card">
          <span className="profile-quick-icon"><PackageIcon size={18} /></span>
          <span>Order History</span>
        </Link>
      </div>

      <section className="profile-danger-zone">
        <div>
          <h3>Delete Account</h3>
          <p>Permanently remove your profile, order history, and saved wallet data.</p>
        </div>
        <button
          type="button"
          className="btn btn-danger-outline btn-sm"
          onClick={() => setShowDeleteModal(true)}
        >
          Delete Account
        </button>
      </section>

      {showDeleteModal && (
        <div
          className="modal-overlay"
          onClick={() => {
            if (!isDeleting) {
              setShowDeleteModal(false);
              setDeactivationReason("");
            }
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="modal-title danger">Delete Account?</h3>
              <button
                type="button"
                className="modal-close"
                disabled={isDeleting}
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeactivationReason("");
                }}
                aria-label="Close modal"
              >
                <CloseIcon size={18} />
              </button>
            </div>
            <p style={{ fontSize: "0.92rem", color: "var(--text-secondary)" }}>
              Are you sure you want to permanently delete your account? All your data, including
              order history, will be lost forever. This action cannot be undone.
            </p>
            <div className="form-group" style={{ marginTop: "1rem" }}>
              <label htmlFor="deactivation-reason">Reason for leaving (optional)</label>
              <select
                id="deactivation-reason"
                value={deactivationReason}
                onChange={(e) => setDeactivationReason(e.target.value)}
              >
                <option value="">Select a reason</option>
                <option value="unused">I don&apos;t use this anymore</option>
                <option value="expensive">Too expensive</option>
                <option value="privacy">Privacy concerns</option>
                <option value="alternative">Found a better alternative</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn btn-secondary"
                disabled={isDeleting}
                onClick={() => {
                  setShowDeleteModal(false);
                  setDeactivationReason("");
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                disabled={isDeleting}
                onClick={confirmDeleteAccount}
              >
                {isDeleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AccountLayout>
  );
}
