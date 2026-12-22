import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  UserIcon,
  PackageIcon,
  WalletIcon,
  HeartIcon,
  SettingsIcon,
  GridIcon,
  LogoutIcon,
} from "./ui/Icons";
import "./AccountLayout.css";

const NAV_ITEMS = [
  { to: "/profile", label: "Overview", icon: UserIcon },
  { to: "/history", label: "Order History", icon: PackageIcon },
  { to: "/wallet", label: "My Wallet", icon: WalletIcon },
  { to: "/wallet-history", label: "Wallet History", icon: WalletIcon },
  { to: "/wishlist", label: "Wishlist", icon: HeartIcon },
  { to: "/update-profile", label: "Settings", icon: SettingsIcon },
];

export default function AccountLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <div className="account-shell animate-fade-in">
      <aside className="account-sidebar" aria-label="Account navigation">
        {user && (
          <div className="account-user-mini">
            <div className="account-user-avatar">
              {(user.name || "U").charAt(0).toUpperCase()}
            </div>
            <div className="account-user-info">
              <span className="account-user-name">{user.name}</span>
              <span className="account-user-role">{user.email}</span>
            </div>
          </div>
        )}

        <nav className="account-nav">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
            const active = location.pathname === to;
            return (
              <Link
                key={to}
                to={to}
                className={`account-nav-link ${active ? "active" : ""}`}
              >
                <Icon size={17} />
                <span>{label}</span>
              </Link>
            );
          })}

          {user?.role === "admin" && (
            <>
              <div className="account-nav-divider" />
              <Link
                to="/admin"
                className={`account-nav-link ${location.pathname === "/admin" ? "active" : ""}`}
              >
                <GridIcon size={17} />
                <span>Admin Dashboard</span>
              </Link>
            </>
          )}

          <div className="account-nav-divider" />
          <button
            type="button"
            className="account-nav-link danger"
            onClick={logout}
          >
            <LogoutIcon size={17} />
            <span>Sign Out</span>
          </button>
        </nav>
      </aside>

      <div className="account-content">{children}</div>
    </div>
  );
}
