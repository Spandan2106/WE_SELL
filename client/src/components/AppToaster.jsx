import React from "react";
import toast, { Toaster, resolveValue } from "react-hot-toast";
import { AlertCircleIcon, CheckCircleIcon, CloseIcon, InfoIcon } from "./ui/Icons";
import "./Notifications.css";

const LABELS = {
  success: "Confirmed",
  error: "Action Needed",
  loading: "Processing",
  blank: "Update",
};

export default function AppToaster() {
  return (
    <Toaster
      position="bottom-right"
      gutter={10}
      containerStyle={{
        bottom: 20,
        right: 20,
      }}
      toastOptions={{
        duration: 3600,
        success: { duration: 3400 },
        error: { duration: 4800 },
      }}
    >
      {(t) => {
        const variant =
          t.type === "success"
            ? "success"
            : t.type === "error"
            ? "error"
            : t.type === "loading"
            ? "loading"
            : "info";

        const duration = t.duration || (variant === "error" ? 4800 : 3400);
        const label = LABELS[t.type] || "Notification";

        return (
          <div
            className={`wesell-toast ${t.visible ? "enter" : "exit"}`}
            role={variant === "error" ? "alert" : "status"}
            aria-live={variant === "error" ? "assertive" : "polite"}
          >
            <div className={`wesell-toast-icon ${variant}`} aria-hidden="true">
              {variant === "success" && <CheckCircleIcon size={18} />}
              {variant === "error" && <AlertCircleIcon size={18} />}
              {variant === "info" && <InfoIcon size={18} />}
              {variant === "loading" && <span className="wesell-toast-spinner" />}
            </div>

            <div className="wesell-toast-body">
              <div className={`wesell-toast-title ${variant}`}>{label}</div>
              <div className="wesell-toast-msg">{resolveValue(t.message, t)}</div>
            </div>

            {variant !== "loading" && (
              <button
                type="button"
                className="wesell-toast-close"
                aria-label="Dismiss notification"
                onClick={() => toast.dismiss(t.id)}
              >
                <CloseIcon size={14} />
              </button>
            )}

            {variant !== "loading" && t.visible && (
              <div
                className={`wesell-toast-progress ${variant}`}
                style={{ animationDuration: `${duration}ms` }}
              />
            )}
          </div>
        );
      }}
    </Toaster>
  );
}
