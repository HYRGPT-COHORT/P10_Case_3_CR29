/**
 * FilterSection Component
 * 
 * Controls for filtering and managing projects on the dashboard.
 * Allows selecting active project, filtering by assignee and priority, and deleting projects.
 * Displays owner name and integrates with project management functions.
 */

import React from "react";
import "bootstrap/dist/css/bootstrap.min.css";

function FilterSection({
  selectedProjectId,
  projects,
  onProjectChange,
  user,
  selectedProject,
  assignees,
  assigneeFilter,
  onAssigneeFilterChange,
  priorityFilter,
  onPriorityFilterChange,
  onDeleteProject,
  deletingProject,
}) {
  return (
    <div className="p-3">
      {/* Title row: owner name beside dashboard title */}
      <div className="d-flex justify-content-between align-items-start mb-2">
        <div className="fw-bold">PROJECT DASHBOARD</div>
        <div className="text-muted" style={{ marginTop: "-2px" }}>
          Project Owner Name:{" "}
          <span className="fw-bold text-dark">{user?.name || "—"}</span>
        </div>
      </div>

      {/* Project dropdown + delete button */}
      <div className="row g-3 align-items-end">
        <div className="col-md-6">
          <label className="form-label fw-semibold">Project Name</label>
          <div className="d-flex gap-2">
            <select
              className="form-select"
              value={selectedProjectId || ""}
              onChange={(e) => onProjectChange(Number(e.target.value))}
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.projectName || p.name || `Project ${p.id}`}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn btn-outline-danger fw-bold"
              onClick={onDeleteProject}
              disabled={!selectedProjectId || deletingProject}
              style={{ whiteSpace: "nowrap" }}
              title={selectedProject ? "Delete selected project" : "Select a project"}
            >
              {deletingProject ? "Deleting..." : "Delete Project"}
            </button>
          </div>
        </div>
      </div>

      {/* Start and End Date for selected project */}
      {selectedProject && (
        <div className="row g-2 mt-1">
          <div className="col-auto">
            <span className="fw-semibold text-secondary small">Start Date:</span>{" "}
            <span className="badge bg-primary-subtle text-primary-emphasis border border-primary-subtle small">
              {selectedProject.startDate || "—"}
            </span>
          </div>
          <div className="col-auto">
            <span className="fw-semibold text-secondary small">End Date:</span>{" "}
            <span className="badge bg-danger-subtle text-danger-emphasis border border-danger-subtle small">
              {selectedProject.endDate || "—"}
            </span>
          </div>
        </div>
      )}

      {/* Filters: directly below project dropdown (like before) */}
      <div className="row g-3 mt-2">
        <div className="col-md-6">
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label fw-semibold">Assignee</label>
              <select
                className="form-select"
                value={assigneeFilter}
                onChange={(e) => onAssigneeFilterChange(e.target.value)}
              >
                <option value="">All</option>
                {assignees.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-md-6">
              <label className="form-label fw-semibold">Priority</label>
              <select
                className="form-select"
                value={priorityFilter}
                onChange={(e) => onPriorityFilterChange(e.target.value)}
              >
                <option value="ALL">All</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FilterSection;
