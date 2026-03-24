/**
 * IssueDetails Component
 * 
 * Read-only issue detail view for project owners. Displays comprehensive issue metadata,
 * assignee information, and related project/owner statistics. Provides navigation links
 * to edit or update the issue.
 */

import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getProjectsByOwner } from "../../services/projectService";
import { getIssuesByOwner, getIssueById } from "../../services/issueService";
import { getUserById } from "../../services/userService";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import "bootstrap/dist/css/bootstrap.min.css";

function formatDate(dateStr) {
  if (!dateStr) return "";
  const parts = dateStr.split("-");
  if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
  return dateStr;
}

function IssueDetails() {
  const { issueId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [issue, setIssue] = useState(null);
  const [assigneeData, setAssigneeData] = useState(null);
  const [matchedProject, setMatchedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  // to show total projects and issues created by the owner in the sidebar
  const [userStats, setUserStats] = useState({ projects: 0, issues: 0 });

  // Load issue details, assignee info, and owner statistics on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [issueData, projectRes, issuesRes] = await Promise.all([
          getIssueById(issueId),
          getProjectsByOwner(user.userId),
          getIssuesByOwner(user.userId),
        ]);

        setIssue(issueData);
        setUserStats({
          projects: projectRes.length,
          issues: issuesRes.length,
        });

        const projectId = issueData?.project;
        setMatchedProject(projectRes.find((project) => String(project.id) === String(projectId)));

        if (issueData.assignee) {
          try {
            const assigneeRes = await getUserById(issueData.assignee);
            setAssigneeData(assigneeRes);
          } catch (err) {
            console.warn("Failed to fetch assignee", err);
          }
        }
      } catch (err) {
        console.error("Error fetching issue:", err);
        toast.error("Failed to load issue details.");
      } finally {
        setLoading(false);
      }
    };

    if (issueId) {
      fetchData();
    }
  }, [issueId, user.userId]);

  if (loading) {
    return (
      <div className="d-flex vh-100">
        <Sidebar user={user} />
        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
          <div>Loading...</div>
        </div>
      </div>
    );
  }

  if (!issue) {
    return (
      <div className="d-flex vh-100">
        <Sidebar user={user} />
        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
          <div>Issue not found</div>
        </div>
      </div>
    );
  }

  const today= new Date().toISOString().split("T")[0];

  const isBeforeProjectStart = matchedProject.startDate && today < matchedProject.startDate;
  const isAfterProjectEnd = matchedProject.endDate && today > matchedProject.endDate;
  const isEditDisabled = Boolean(isBeforeProjectStart || isAfterProjectEnd);
  console.log("Project Dates:", matchedProject.startDate, matchedProject.endDate, "Today:", today);
  return (
    <div className="d-flex vh-100 overflow-hidden">
      <Sidebar
        user={{
          ...user,
          projectsCreated: userStats.projects,
          issuesCreated: userStats.issues,
        }}
      />
      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        <TopNav title="Issue Tracking System" />

        <div className="flex-grow-1 overflow-auto">
          <div className="p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="small text-secondary mb-0">
                <Link to="/owner-dashboard" className="text-decoration-none">
                  <span className="fw-semibold text-warning">Dashboard</span>
                </Link>
                <span className="mx-2">/ Issue Details</span>
              </div>

              <button
                type="button"
                className="btn btn-secondary btn-sm fw-semibold"
                onClick={() => navigate(-1)}
              >
                ← Back
              </button>
            </div>

            <h3 className="fw-bold mb-4 text-warning">{issue.summary}</h3>

            <div className="mb-4">
              <p className="fw-semibold mb-2">Description:</p>
              <p className="text-secondary">{issue.description}</p>
            </div>

            <div className="bg-light p-3 rounded mb-4">
              <h6 className="fw-bold mb-3">Details</h6>

              <div className="row mb-3">
                <div className="col-md-6">
                  <p className="mb-1 fw-semibold">Type:</p>
                  <p className="mb-2">{issue.type || "TASK"}</p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1 fw-semibold">Tags:</p>
                  <div>
                    {issue.tags ? (
                      <span className="badge bg-success me-2 mb-2 small">{issue.tags}</span>
                    ) : (
                      <p className="mb-2">-</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <p className="mb-1 fw-semibold">Story Points:</p>
                  <p className="mb-2">{issue.storyPoint || "-"}</p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1 fw-semibold">Sprint:</p>
                  <p className="mb-2">{issue.sprint || "-"}</p>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <p className="mb-1 fw-semibold">Status:</p>
                  <p className="mb-2">{issue.status || "TO_DO"}</p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1 fw-semibold">Priority:</p>
                  <p className="mb-2">{issue.priority || "MEDIUM"}</p>
                </div>
              </div>

              <div className="row mb-3">
                <div className="col-md-6">
                  <p className="mb-1 fw-semibold">Assignee:</p>
                  <p className="mb-2">{assigneeData?.name || "Unassigned"}</p>
                </div>
                <div className="col-md-6">
                  <p className="mb-1 fw-semibold">Created On:</p>
                  <p className="mb-2">{formatDate(issue.createdOn)}</p>
                </div>
              </div>

              <div className="row">
                <div className="col-md-6">
                  <p className="mb-1 fw-semibold">Last Updated:</p>
                  <p>{formatDate(issue.lastUpdated)}</p>
                </div>
              </div>
            </div>

            {isEditDisabled && (
              <div className="alert alert-warning py-2" role="alert">
                Edit Issue is available only between the project start date and end date.
              </div>
            )}

            <button
              className="btn btn-dark fw-bold"
              onClick={() => navigate(`/edit-issue/${issueId}`)}
              disabled={isEditDisabled}
            >
              Edit Issue
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default IssueDetails;
