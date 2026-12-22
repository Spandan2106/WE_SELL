import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "../context/NotificationContext";
import {
  AlertCircleIcon,
  BellIcon,
  CartIcon,
  CheckCircleIcon,
  CloseIcon,
  HeartIcon,
  InfoIcon,
  PackageIcon,
  UserIcon,
  WalletIcon,
} from "./ui/Icons";
import "./Notifications.css";

const formatRelative = (ts) => {
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 45) return "Just now";
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
};

const CategoryIcon = ({ category, type }) => {
  if (type === "error") return <AlertCircleIcon size={15} />;
  switch (category) {
    case "cart":
      return <CartIcon size={15} />;
    case "wishlist":
      return <HeartIcon size={15} />;
    case "order":
      return <PackageIcon size={15} />;
    case "wallet":
      return <WalletIcon size={15} />;
    case "account":
      return <UserIcon size={15} />;
    default:
      return type === "success" ? <CheckCircleIcon size={15} /> : <InfoIcon size={15} />;
  }
};

export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();
  const {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    removeNotification,
    clearAll,
  } = useNotifications();

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onEsc);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onEsc);
    };
  }, [open]);

  const handleOpenItem = (item) => {
    markAsRead(item.id);
    if (item.to) {
      setOpen(false);
      navigate(item.to);
    }
  };

  return (
    <div className="notif-wrap" ref={wrapRef}>
      <button
        type="button"
        className="nav-icon-btn"
        aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
        aria-haspopup="menu"
        title="Notifications"
        onClick={() => setOpen((v) => !v)}
      >
        <BellIcon size={19} />
        {unreadCount > 0 && (
          <span className="notif-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
        )}
      </button>

      {open && (
        <div className="notif-panel" role="menu" aria-label="Notifications">
          <div className="notif-panel-header">
            <div className="notif-panel-title">
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="notif-unread-pill">{unreadCount} new</span>
              )}
            </div>
            {notifications.length > 0 && (
              <div className="notif-header-actions">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    className="notif-text-btn"
                    onClick={markAllAsRead}
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  className="notif-text-btn muted"
                  onClick={clearAll}
                >
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="notif-list">
            {notifications.length === 0 ? (
              <div className="notif-empty">
                <div className="notif-empty-icon" aria-hidden="true">
                  <BellIcon size={20} />
                </div>
                <p>You&apos;re all caught up</p>
                <span>
                  Cart updates, orders, wallet alerts, and account activity will appear here.
                </span>
              </div>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`notif-item ${item.read ? "" : "unread"}`}
                  role="menuitem"
                >
                  <div className={`notif-item-icon ${item.type}`} aria-hidden="true">
                    <CategoryIcon category={item.category} type={item.type} />
                  </div>

                  <div
                    className="notif-item-body"
                    onClick={() => handleOpenItem(item)}
                  >
                    <div className="notif-item-meta">
                      <span className="notif-item-cat">{item.label}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatRelative(item.createdAt)}</span>
                    </div>
                    <p className="notif-item-msg">{item.message}</p>
                    {item.to && (
                      <span className="notif-item-link">
                        View {item.label} →
                      </span>
                    )}
                  </div>

                  {!item.read && <span className="notif-unread-dot" aria-label="Unread" />}

                  <button
                    type="button"
                    className="notif-item-remove"
                    aria-label="Remove notification"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeNotification(item.id);
                    }}
                  >
                    <CloseIcon size={13} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
