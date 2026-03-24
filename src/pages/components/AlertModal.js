/**
 * AlertModal Component
 * 
 * Reusable modal dialog for displaying alerts, confirmations, and notifications.
 * Supports multiple types (success, error, warning, info) with type-specific styling.
 * Handles both confirmation and cancel actions.
 */

import React from "react";

function AlertModal({ show, title, message, type = "info", onClose, onConfirm, confirmText = "OK", closeText = "Cancel" }) {
  if (!show) return null;

  // Sober color configuration by type
  const colorConfig = {
    success: {
      headerBg: "#066231",
      btnBg: "#059669",
      btnHover: "#047857",
    },
    error: {
      headerBg: "#7f1d1d",
      btnBg: "#dc2626",
      btnHover: "#991b1b",
    },
    warning: {
      headerBg: "#854d0e",
      btnBg: "#d97706",
      btnHover: "#b45309",
    },
    info: {
      headerBg: "#a16207",  
      btnBg: "#eab308",     
      btnHover: "#ca8a04",  
    },
  };

  const colors = colorConfig[type] || colorConfig.info;

  return (
    <div
      className="modal d-block"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "100%",
        backgroundColor: "rgba(0, 0, 0, 0.4)",
        zIndex: 1050,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        animation: "fadeIn 0.15s ease-in",
      }}
    >
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>

      <div
        className="modal-dialog modal-dialog-centered"
        style={{
          maxWidth: "420px",
        }}
      >
        <div
          className="modal-content border-0"
          style={{
            borderRadius: "8px",
            overflow: "hidden",
            boxShadow: "0 4px 16px rgba(0, 0, 0, 0.12)",
          }}
        >
          {/* Header */}
          <div
            className="modal-header"
            style={{
              backgroundColor: colors.headerBg,
              color: "white",
              border: "none",
              padding: "16px 20px",
            }}
          >
            <h5 className="modal-title" style={{ fontSize: "16px", fontWeight: "600", letterSpacing: "0.2px" }}>
              {title}
            </h5>
            <button
              type="button"
              className="btn-close btn-close-white"
              onClick={onClose}
              aria-label="Close"
              style={{ opacity: 0.7 }}
            ></button>
          </div>

          {/* Body */}
          <div className="modal-body" style={{ padding: "18px 20px", backgroundColor: "#fafafa" }}>
            <p
              className="mb-0"
              style={{
                color: "#3f3f46",
                fontSize: "14px",
                lineHeight: "1.5",
                fontWeight: "500",
              }}
            >
              {message}
            </p>
          </div>

          {/* Footer */}
          <div
            className="modal-footer"
            style={{
              border: "1px solid #e4e4e7",
              padding: "12px 20px",
              backgroundColor: "#ffffff",
              gap: "8px",
            }}
          >
            <button
              type="button"
              className="btn"
              onClick={onClose}
              style={{
                backgroundColor: "#f4f4f5",
                color: "#3f3f46",
                border: "1px solid #d4d4d8",
                padding: "8px 16px",
                borderRadius: "6px",
                fontWeight: "500",
                fontSize: "14px",
                cursor: "pointer",
                transition: "all 0.15s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#e4e4e7";
                e.currentTarget.style.borderColor = "#a1a1a3";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#f4f4f5";
                e.currentTarget.style.borderColor = "#d4d4d8";
              }}
            >
              {closeText}
            </button>
            {onConfirm && (
              <button
                type="button"
                className="btn"
                onClick={onConfirm}
                style={{
                  backgroundColor: colors.btnBg,
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "6px",
                  fontWeight: "500",
                  fontSize: "14px",
                  cursor: "pointer",
                  transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = colors.btnHover;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = colors.btnBg;
                }}
              >
                {confirmText}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlertModal;
