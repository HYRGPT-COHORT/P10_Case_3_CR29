/**
 * OwnerDashboard Component
 * 
 * Displays a project-based Kanban board for project owners. Allows viewing, filtering,
 * and managing issues organized by status (TO_DO, DEVELOPMENT, TESTING, COMPLETED).
 * Owners can manage projects and view detailed issue metadata and assignee information.
 */

import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "../components/Sidebar";
import FilterSection from "../components/FilterSection";
import IssueColumn from "../components/IssueColumn";
import TopNav from "../components/TopNav";
import AlertModal from "../components/AlertModal";
import { getProjectsByOwner, deleteProject } from "../../services/projectService";
import { getIssuesByOwner } from "../../services/issueService";
import { getUserById } from "../../services/userService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "bootstrap/dist/css/bootstrap.min.css";

function OwnerDashboard() {

  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const [search, setSearch] = useState("");
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("ALL");

  const [deletingProject, setDeletingProject] = useState(false);
  const [confirmModal, setConfirmModal] = useState({ show: false, projectId: null, projectName: "" });

  const navigate = useNavigate();
  const userRaw = localStorage.getItem("user");
  const user = userRaw ? JSON.parse(userRaw) : null;

  // ✅ FETCH DATA
  useEffect(() => {
    if (!user?.userId) {
      navigate("/");
      return;
    }

    const fetchData = async () => {
      try {
        // Load all projects and issues for this owner
        const [projectsData, issuesData] = await Promise.all([
          getProjectsByOwner(user.userId),
          getIssuesByOwner(user.userId),
        ]);
        
        // Enrich each issue with assignee details (name and profile image)
        const enrichedIssues = await Promise.all(
          issuesData.map(async (issue) => {
            let assigneeName = "Unassigned";
            let assigneeImage = null;

            if (issue.assignee) {
              try {
                const assigneeData = await getUserById(issue.assignee);
                assigneeName = assigneeData.name || "Unassigned";
                assigneeImage = assigneeData.profile || null;
              } catch (err) {
                console.warn(`Failed to fetch assignee ${issue.assignee}`, err);
              }
            }

            return { ...issue, assigneeName, assigneeImage };
          })
        );

        // Group all issues by project ID for easier access
        const issuesMap = {};
        enrichedIssues.forEach((issue) => {
          const pid = issue.project;
          if (!issuesMap[pid]) issuesMap[pid] = [];
          issuesMap[pid].push(issue);
        });

        const finalProjects = projectsData.map((project) => ({
          ...project,
          issues: issuesMap[project.id] || [],
        }));

        setProjects(finalProjects);

        // Keep selection if still exists; else select first
        // setSelectedProjectId((prev) => {
        setSelectedProjectId((prev) => {
          if (!finalProjects.length) return null;
          const stillExists = prev && finalProjects.some((p) => p.id === prev);
          return stillExists ? prev : finalProjects[0].id;
        });
      } catch (err) {
        console.error("Error loading dashboard", err);
      }
    };

    fetchData();
  }, [user?.userId, navigate]);
  // console.log("Projects loaded:", projects);
  // ✅ Selected Project
  const selectedProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId),
    [projects, selectedProjectId]
  );

  // ✅ Unique assignees only for the selected project's issues
  const assignees = useMemo(() => {
    if (!selectedProject) return [];
    return [
      ...new Set(
        (selectedProject.issues || [])
          .map((i) => i.assigneeName || "")
          .filter(Boolean)
      ),
    ];
  }, [selectedProject]);
 
  // ✅ Handle project change
  const handleProjectChange = (projectId) => {
    setSelectedProjectId(projectId);
    setAssigneeFilter("");
  };

  // ✅ Show delete confirmation modal
  const handleDeleteProject = () => {
    if (!selectedProjectId) return;

    const project = projects.find((p) => p.id === selectedProjectId);
    const projectDisplayName =
      project?.projectName || `Project ${selectedProjectId}`;

    setConfirmModal({
      show: true,
      projectId: selectedProjectId,
      projectName: projectDisplayName,
    });
  };

  // ✅ Confirm and execute project deletion
  const handleConfirmDelete = async () => {
    if (!confirmModal.projectId) return;

    setConfirmModal({ show: false, projectId: null, projectName: "" });
    setDeletingProject(true);

    try {
      await deleteProject(confirmModal.projectId);

      setProjects((prev) => {
        const remaining = prev.filter((p) => p.id !== confirmModal.projectId);
        setSelectedProjectId(remaining[0]?.id ?? null);
        return remaining;
      });

      setAssigneeFilter("");
      setPriorityFilter("ALL");
      setSearch("");
      toast.success("Project deleted successfully.");
    } catch (err) {
      console.error("Error deleting project:", err);
      toast.error("Failed to delete project.");
    } finally {
      setDeletingProject(false);
    }
  };

  // ✅ Filtered issues per column
  const filterIssues = (status) => {
    if (!selectedProject) return [];

    return (selectedProject.issues || []).filter((i) => {
      const summary = i.summary || "";
      const description = i.description || "";
      const assigneeName = i.assigneeName || "";

      return (
        i.status === status &&
        (summary.toLowerCase().includes(search.toLowerCase()) ||
          description.toLowerCase().includes(search.toLowerCase())) &&
        (assigneeFilter === "" || assigneeName === assigneeFilter) &&
        (priorityFilter === "ALL" || i.priority === priorityFilter)
      );
    });
  };

  return (
    <div className="d-flex" style={{ height: "100vh", overflow: "hidden" }}>
      {/* Sidebar */}
      <Sidebar
        user={{
          ...(user || {}),
          projectsCreated: projects.length,
          issuesCreated: projects.reduce((sum, p) => sum + (p.issues?.length || 0), 0),
        }}
      />

      {/* Main content */}
      <div className="flex-grow-1 d-flex flex-column" style={{ overflow: "hidden" }}>
        <TopNav title="Issue Tracking System" searchValue={search} onSearchChange={setSearch} />

        {projects.length === 0 ? (
          <div className="flex-grow-1 d-flex align-items-center justify-content-center">
            <div className="text-center">
              <h4 style={{ color: "#dc3545" }}>No Projects Available !</h4>
              <button
                className="btn fw-bold mt-3"
                style={{ backgroundColor: "#f4b400", color: "#000" }}
                onClick={() => navigate("/create-project")}
              >
                Create Project
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-grow-1" style={{ overflowY: "auto" }}>
            <FilterSection
              selectedProjectId={selectedProjectId}
              projects={projects}
              onProjectChange={handleProjectChange}
              user={user}
              selectedProject={selectedProject}
              assignees={assignees}
              assigneeFilter={assigneeFilter}
              onAssigneeFilterChange={setAssigneeFilter}
              priorityFilter={priorityFilter}
              onPriorityFilterChange={setPriorityFilter}
              onDeleteProject={handleDeleteProject}
              deletingProject={deletingProject}
            />

            <div className="p-3">
              <div className="row g-3">
                <IssueColumn columnStatus="TO_DO" issues={filterIssues("TO_DO")} />
                <IssueColumn columnStatus="DEVELOPMENT" issues={filterIssues("DEVELOPMENT")} />
                <IssueColumn columnStatus="TESTING" issues={filterIssues("TESTING")} />
                <IssueColumn columnStatus="COMPLETED" issues={filterIssues("COMPLETED")} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <AlertModal
        show={confirmModal.show}
        title="Delete Project?"
        message={`Delete "${confirmModal.projectName}"?\n\nThis action cannot be undone. All associated issues will be removed.`}
        type="warning"
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmModal({ show: false, projectId: null, projectName: "" })}
        confirmText="Delete"
        closeText="Cancel"
      />
    </div>
  );
}

export default OwnerDashboard;
