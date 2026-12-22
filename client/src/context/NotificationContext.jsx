import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useToasterStore } from "react-hot-toast";

const STORAGE_KEY = "wesell_notifications_v1";
const MAX_ITEMS = 30;

const NotificationContext = createContext();

export const useNotifications = () => useContext(NotificationContext);

const getMetaForMessage = (text = "") => {
  const lower = text.toLowerCase();
  if (lower.includes("cart")) {
    return { category: "cart", label: "Cart", to: "/cart" };
  }
  if (lower.includes("wishlist")) {
    return { category: "wishlist", label: "Wishlist", to: "/wishlist" };
  }
  if (lower.includes("order") || lower.includes("invoice") || lower.includes("coupon")) {
    return { category: "order", label: "Orders", to: "/history" };
  }
  if (lower.includes("wallet") || lower.includes("receipt") || lower.includes("csv") || lower.includes("paid")) {
    return { category: "wallet", label: "Wallet", to: "/wallet" };
  }
  if (
    lower.includes("welcome") ||
    lower.includes("logged out") ||
    lower.includes("login") ||
    lower.includes("password") ||
    lower.includes("session") ||
    lower.includes("profile")
  ) {
    return { category: "account", label: "Account", to: "/profile" };
  }
  if (lower.includes("message sent") || lower.includes("application")) {
    return { category: "support", label: "Updates", to: null };
  }
  return { category: "store", label: "Store", to: null };
};

const readStored = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState(readStored);
  const { toasts } = useToasterStore();
  const seenIdsRef = useRef(new Set(readStored().map((n) => n.id)));

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [notifications]);

  // Automatically record every real toast fired anywhere in the app
  useEffect(() => {
    const fresh = [];
    toasts.forEach((t) => {
      if (!t || !t.id || seenIdsRef.current.has(t.id)) return;
      if (t.type === "loading") return;

      const text =
        typeof t.message === "string"
          ? t.message.trim()
          : typeof t.message === "function"
          ? ""
          : String(t.message || "").trim();

      if (!text) return;

      seenIdsRef.current.add(t.id);
      const meta = getMetaForMessage(text);
      const type =
        t.type === "success" || t.type === "error" ? t.type : "info";

      fresh.push({
        id: t.id,
        type,
        message: text,
        category: meta.category,
        label: meta.label,
        to: meta.to,
        read: false,
        createdAt: t.createdAt || Date.now(),
      });
    });

    if (fresh.length > 0) {
      setNotifications((prev) => [...fresh.reverse(), ...prev].slice(0, MAX_ITEMS));
    }
  }, [toasts]);

  const unreadCount = notifications.reduce((sum, n) => sum + (n.read ? 0 : 1), 0);

  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? { ...item, read: true } : item))
    );
  }, []);

  const markAllAsRead = useCallback(() => {
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  const removeNotification = useCallback((id) => {
    setNotifications((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setNotifications([]);
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        removeNotification,
        clearAll,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};
