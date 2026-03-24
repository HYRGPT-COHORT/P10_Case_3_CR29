/**
 * TopNav Component
 * 
 * Header navigation bar displayed on all pages. Shows application title and optional
 * search functionality. Styled with consistent branding color.
 */

import React from "react";

function TopNav({ title = "Issue Tracking System", searchValue = "", onSearchChange = null }) {
  return (
    <div
      className="d-flex justify-content-between align-items-center px-3 py-2"
      style={{ backgroundColor: "#f4b400", flexShrink: 0 }}
    >
      {onSearchChange ? (
        <div className="d-flex align-items-center" style={{ width: "45%" }}>
          <input
            className="form-control"
            placeholder="Search issue by summary or description"
            value={searchValue}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          <button
            className="btn ms-1"
            style={{ backgroundColor: "#f4b400", border: "1px solid #ccc" }}
          >
            🔍
          </button>
        </div>
      ) : (
        <div style={{ width: "45%" }} />
      )}
      <h5 className="mb-0 fw-bold" style={{ color: "#333" }}>
        {title}
      </h5>
    </div>
  );
}

export default TopNav;
