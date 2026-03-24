/**
 * IssueColumn Component
 * 
 * Kanban column for displaying issues grouped by status.
 * Renders status header with icon and badge showing issue count.
 * Displays a list of IssueCard components for each issue in the column.
 */

import React from "react";
import IssueCard from "./IssueCard";

const COLUMN_CONFIG = {
  TO_DO: {
    status: "TO_DO",
    label: "TO DO",
    icon: "≡",
  },
  DEVELOPMENT: {
    status: "DEVELOPMENT",
    label: "DEVELOPMENT",
    icon: "</>"
  },
  TESTING: {
    status: "TESTING",
    label: "TESTING",
    icon: "≡"
  },
  COMPLETED: {
    status: "COMPLETED",
    label: "COMPLETED",
    icon: "✓"
  },
};

const COLUMN_BOOTSTRAP_STYLES = {
  TO_DO: {
    topBorderClass: "border-danger",
    badgeClass: "bg-danger text-white",
  },
  DEVELOPMENT: {
    topBorderClass: "border-primary",
    badgeClass: "bg-primary text-white",
  },
  TESTING: {
    topBorderClass: "border-info",
    badgeClass: "bg-info text-dark",
  },
  COMPLETED: {
    topBorderClass: "border-success",
    badgeClass: "bg-success text-white",
  },
};

function IssueColumn({ columnStatus, issues }) {
  const col = COLUMN_CONFIG[columnStatus];
  const bsStyle = COLUMN_BOOTSTRAP_STYLES[columnStatus];

  if (!col || !bsStyle) return null;

  return (
    <div className="col-md-3">
      <div className={`border-top border-3 ${bsStyle.topBorderClass} bg-light rounded-top px-2 py-1 d-flex align-items-center gap-2 mb-2`}>
        <span className="text-secondary small">{col.icon}</span>
        <span className="fw-semibold small text-dark">{col.label}</span>
        <span className={`badge rounded-pill fw-semibold ${bsStyle.badgeClass}`}>
          {issues.length}
        </span>
      </div>

      <div>
        {issues.map((issue) => (
          <IssueCard key={issue.id} issue={issue} />
        ))}
      </div>
    </div>
  );
}

export default IssueColumn;