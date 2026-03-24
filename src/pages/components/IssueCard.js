/**
 * IssueCard Component
 * 
 * Reusable card component for displaying issue summaries within Kanban columns.
 * Shows issue ID, creation date, summary, description, assignee avatar, and priority badge.
 * Clickable to navigate to detailed issue view based on user role.
 */

import React from "react";
import { useNavigate } from "react-router-dom";
import { handleProfileImageError, resolveProfileImage } from "../../utils/profileImage";

const user = JSON.parse(localStorage.getItem("user"));

const PRIORITY_BADGE = {
  HIGH: "bg-danger text-white",
  MEDIUM: "bg-warning text-dark",
  LOW: "bg-success text-white",
};

function formatDate(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return dateStr;
}

function IssueCard({ issue }) {
  const navigate = useNavigate();
  const priorityClass = PRIORITY_BADGE[issue.priority] || "bg-secondary text-white";
  const avatarSrc = resolveProfileImage(issue.assigneeImage);

  const handleCardClick = () => {
    if(user?.role === "ASSIGNEE") {
      navigate(`/assignee-issue-details/${issue.id}`);
    } else {
      navigate(`/issue-details/${issue.id}`);
    }
  };

  return (
    <div
      key={issue.id}
      className="card mb-2 shadow-sm"
      style={{ 
        borderRadius: "6px", 
        fontSize: "13px",
        cursor: "pointer",
        transition: "transform 0.2s, box-shadow 0.2s"
      }}
      onClick={handleCardClick}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 4px 8px rgba(0,0,0,0.2)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "0 0.125rem 0.25rem rgba(0, 0, 0, 0.075)";
      }}
    >
      <div className="card-body p-2">
        {/* Top row: id + date */}
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span className="fw-semibold text-dark">#{issue.id}</span>
          <span className="text-secondary small">
            {formatDate(issue.createdOn)}
          </span>
        </div>

        {/* Summary */}
        <div className="fw-semibold text-dark mb-1">
          {issue.summary}
        </div>

        {/* Description */}
        <p className="text-secondary small mb-2 text-truncate">
          {issue.description}
        </p>

        {/* Bottom row: avatar + name | priority badge */}
        <div className="d-flex justify-content-between align-items-center">
          <div className="d-flex align-items-center gap-2">
            <img
              src={avatarSrc}
              alt={issue.assigneeName}
              onError={handleProfileImageError}
              className="rounded-circle border object-fit-cover"
              width="26"
              height="26"
            />
            <span className="text-dark small">
              {issue.assigneeName}
            </span>
          </div>
          <span className={`badge rounded-pill fw-medium px-2 py-1 ${priorityClass}`}>
            {issue.priority
              ? issue.priority.charAt(0) + issue.priority.slice(1).toLowerCase()
              : ""}
          </span>
        </div>
      </div>
    </div>
  );
}

export default IssueCard;
