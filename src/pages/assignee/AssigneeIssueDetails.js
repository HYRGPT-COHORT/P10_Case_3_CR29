/**
 * AssigneeIssueDetails Component
 * 
 * Issue detail view for assignees. Allows viewing issue metadata and updating
 * the issue status (TO_DO, DEVELOPMENT, TESTING, COMPLETED). Displays count of
 * all issues assigned to the current user.
 */

import React, { useEffect, useState } from "react";
import { getIssueById, getIssuesByAssignee, updateIssue } from "../../services/issueService";
import { useNavigate, useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import TopNav from "../components/TopNav";
import Sidebar from "../components/Sidebar";
import { getProjectById } from "../../services/projectService";

const STATUS_OPTIONS = ["TO_DO", "DEVELOPMENT", "TESTING", "COMPLETED"];

function AssigneeIssueDetails() {
  const navigate = useNavigate();
  const { issueId } = useParams();
  const user = JSON.parse(localStorage.getItem("user"));

  const [issue, setIssue] = useState(null);
  const [issuesAssigned, setIssuesAssigned] = useState(0);
  const [status, setStatus] = useState("");
  const [initialStatus, setInitialStatus] = useState("");
  const [saving, setSaving] = useState(false);
  const [matchedProject, setMatchedProject] = useState(null);

  // Load issue details and count of all assigned issues for context
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [issueRes, assignedRes] = await Promise.all([
          getIssueById(issueId),
          getIssuesByAssignee(user.userId),
        ]);

        setIssue(issueRes);
        setStatus(issueRes.status || "TO_DO");
        setInitialStatus(issueRes.status || "TO_DO");
        setIssuesAssigned(assignedRes.length || 0);

        const projectId = issueRes?.project;
        if (projectId) {
          try {
            const projectRes = await getProjectById(projectId);
            setMatchedProject(projectRes);
          } catch (projectError) {
            console.warn("Error loading project dates", projectError);
            setMatchedProject(null);
          }
        }
      } catch (error) {
        console.error("Error loading assignee issue details", error);
      }
    };

    fetchData();
  }, [issueId, user.userId]);

  // Update issue status and persist to backend; prevent save if unchanged
  const handleSave = async () => {
    if (!issue || status === initialStatus) return;

    try {
      setSaving(true);
      await updateIssue(issue.id, {
        summary: issue.summary,
        description: issue.description,
        type: issue.type,
        priority: issue.priority,
        assignee: issue.assignee,
        status,
        sprint: issue.sprint,
        storyPoint: issue.storyPoint,
        tags: issue.tags || "",
      });

      setInitialStatus(status);
      setIssue((prev) => ({ ...prev, status }));
      toast.success("Issue status updated successfully.");
      navigate(`/assignee-issue-details/${issue.id}`)
    } catch (error) {
      console.error("Error updating issue status", error);
      toast.error("Failed to update issue status.");
    } finally {
      setSaving(false);
    }
  };

  if (!issue) {
    return (
      <div className="d-flex vh-100">
        <Sidebar user={user} issuesAssigned={issuesAssigned} />
        <div className="flex-grow-1 d-flex justify-content-center align-items-center">Loading...</div>
      </div>
    );
  }

  const today = new Date().toISOString().split("T")[0];

  const isBeforeProjectStart = matchedProject?.startDate && today < matchedProject.startDate;
  const isAfterProjectEnd = matchedProject?.endDate && today > matchedProject.endDate;
  const isEditDisabled = Boolean(isBeforeProjectStart || isAfterProjectEnd);

  return (
    <div className="d-flex vh-100 overflow-hidden">
      <Sidebar user={user} issuesAssigned={issuesAssigned} />

      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        <TopNav title="Issue Tracking System" />

        <div className="flex-grow-1 overflow-auto p-3">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="small mb-0">
              <Link to="/assignee-dashboard" className="text-warning text-decoration-underline">Issue Dashboard</Link>
              <span className="text-muted"> / Issue Details</span>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm fw-semibold"
              onClick={() => navigate(-1)}
            >
              ← Back
            </button>
          </div>

          <div className="bg-light p-3 mb-4">
            <h3 className="text-warning fw-bold mb-0">{issue.summary}</h3>
          </div>

          <div className="bg-light border rounded p-3 mb-3">
            <div className="row">
              <div className="col-md-4 mb-2 mb-md-0">
                <p className="mb-1"><strong>Project Name:</strong></p>
                <p className="mb-0 text-secondary">{matchedProject?.projectName || "-"}</p>
              </div>
              <div className="col-md-4 mb-2 mb-md-0">
                <p className="mb-1"><strong>Start Date:</strong></p>
                <p className="mb-0 text-secondary">{matchedProject?.startDate || "-"}</p>
              </div>
              <div className="col-md-4">
                <p className="mb-1"><strong>End Date:</strong></p>
                <p className="mb-0 text-secondary">{matchedProject?.endDate || "-"}</p>
              </div>
            </div>
          </div>

          <div className="border-top border-bottom py-3">
            <div className="row align-items-start">
              <div className="col-md-7 mb-3 mb-md-0">
                <div className="fw-semibold text-success mb-2">Description :</div>
                <div className="text-secondary">{issue.description}</div>
              </div>

              <div className="col-md-5">
                <select
                  className="form-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  disabled={isEditDisabled}
                >
                  {STATUS_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-4">
              <h5 className="mb-3">Details</h5>
              <div className="row">
                <div className="col-md-6">
                  <p className="mb-1"><strong>Type:</strong> {issue.type || "-"}</p>
                  <p className="mb-1">
                    <strong>Tags:</strong>{" "}
                    {issue.tags ? <span className="badge bg-success">{issue.tags}</span> : "-"}
                  </p>
                  <p className="mb-1"><strong>Story Points:</strong> {issue.storyPoint || "-"}</p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1"><strong>Sprint:</strong> {issue.sprint || "-"}</p>
                  <p className="mb-1"><strong>Priority:</strong> {issue.priority || "-"}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-3">
            {isEditDisabled && (
              <div className="alert alert-warning py-2" role="alert">
                Edit Issue is available only between the project start date and end date.
              </div>
            )}

            <button
              className="btn btn-warning fw-semibold"
              disabled={isEditDisabled || status === initialStatus || saving}
              onClick={handleSave}
            >
              {saving ? "Saving..." : "Save Updates"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AssigneeIssueDetails;
