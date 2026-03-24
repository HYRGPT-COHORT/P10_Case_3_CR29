/**
 * CreateIssue Component
 * 
 * Form for creating new issues within a project. Validates issue summary uniqueness,
 * required fields, and story points (must be prime numbers). Assigns issues to team members
 * and organizes them into sprints. Provides rich validation feedback.
 */

import React, { useEffect, useMemo, useRef, useState } from "react";
import { getProjectsByOwner } from "../../services/projectService";
import { getIssuesByOwner, getIssuesByProjectId, createIssue } from "../../services/issueService";
import { getAllUsers } from "../../services/userService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";

// Dropdown options
const typeOptions = ["BUG", "FEATURE", "TASK"];
const priorityOptions = ["LOW", "MEDIUM", "HIGH"];
const statusOptions = ["TO_DO", "DEVELOPMENT", "TESTING", "COMPLETED"];

// Prime number check
const isPrime = (num) => {
  if (!Number.isFinite(num) || num % 1 !== 0) return false;
  if (num < 2) return false;
  for (let i = 2; i <= Math.sqrt(num); i++) if (num % i === 0) return false;
  return true;
};

const CreateIssue = () => {
  const navigate = useNavigate();

  const userRaw = localStorage.getItem("user");
  const user = userRaw ? JSON.parse(userRaw) : null;

  const [issue, setIssue] = useState({
    summary: "",
    type: "",
    project: "",
    description: "",
    priority: "",
    assignee: "",
    tags: "",
    storyPoint: "",
    sprint: "",
    status: "TO_DO",
  });

  const [projects, setProjects] = useState([]); // always [{... , issues: []}]
  const [users, setUsers] = useState([]);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [summaryDuplicate, setSummaryDuplicate] = useState("");
  const [loading, setLoading] = useState(false);
  const today= new Date().toISOString().split("T")[0]; // for potential future use in date validations
  console.log("Today is", today);
  const debounceTimer = useRef(null);

  // Ensure user is authenticated; redirect to login if not
  useEffect(() => {
    if (!user?.userId) navigate("/");
  }, [user?.userId, navigate]);

  // Load all users, projects, and existing issues for this owner
  // Organizes issues by project for efficient duplicate checking
  useEffect(() => {
    if (!user?.userId) return;

    let mounted = true;

    const fetchData = async () => {
      try {
        const [usersRes, projectRes, issueRes] = await Promise.all([
          getAllUsers(),
          getProjectsByOwner(user.userId),
          getIssuesByOwner(user.userId),
        ]);

        if (!mounted) return;

        setUsers(usersRes ? usersRes : []);

        const issuesMap = {};
        (issueRes ? issueRes : []).forEach((it) => {
          const key = it.project; // matches your original mapping
          if (!issuesMap[key]) issuesMap[key] = [];
          issuesMap[key].push(it);
        });

        const finalProjects = (projectRes ? projectRes : []).map((p) => ({
          ...p,
          issues: issuesMap[p.id] || [],
        }));

        console.log("Loaded projects with issues", finalProjects);
        setProjects(finalProjects);
      } catch (err) {
        console.error("Error loading data", err);
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [user?.userId, today]);

  // Validate individual fields based on business rules (required, format, length)
  const validateField = (name, value) => {
    let error = "";
    
    const summaryRegex = /^[a-zA-Z0-9\s\-/|.]*$/;

    switch (name) {
      case "summary":
        if (!value) error = "Summary is required";
        else if (!summaryRegex.test(value)) error = "Only letters, numbers, spaces and - / | . are allowed";
        else if (value.length > 100) error = "Max length is 100";
        break;

      case "type":
        if (!value) error = "Type is required";
        break;

      case "project":
        if (!value) error = "Project is required";
        break;

      case "description":
        if (value && value.length < 10) error = "Min length is 10";
        else if (value && value.length > 500) error = "Max length is 500";
        break;

      case "priority":
        if (!value) error = "Priority is required";
        break;

      case "assignee":
        if (!value) error = "Assignee is required";
        break;

      case "tags":
        if (value && value.length > 100) error = "Max length is 100";
        break;

      case "storyPoint": {
        if (value === "" || value === null || value === undefined) break;
        const n = Number(value);
        if (!Number.isInteger(n) || n <= 0) error = "Story Point must be a positive integer";
        else if (!isPrime(n)) error = "Story Point must be a prime number";
        break;
      }

      case "sprint": {
        if (value === "" || value === null || value === undefined) break;
        const n = Number(value);
        if (!Number.isInteger(n) || n <= 0) error = "Sprint must be a positive integer";
        break;
      }

      default:
        break;
    }

    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  // Dynamic summary uniqueness check (debounced)
  const checkSummaryUnique = async (summary, projectId) => {
    try {
      if (!projectId || !summary) return;

      const res = await getIssuesByProjectId(projectId);
      const list = res ? res : [];
      const duplicate = list.some((i) => String(i.summary || "").toLowerCase() === summary.toLowerCase());

      setSummaryDuplicate(duplicate ? "This summary already exists in selected project" : "");
    } catch (err) {
      console.error("Error checking summary uniqueness", err);
      // Fail open: don't block submit due to check outage
      setSummaryDuplicate("");
    }
  };

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);

    if (issue.summary && issue.project) {
      debounceTimer.current = setTimeout(() => {
        checkSummaryUnique(issue.summary, issue.project);
      }, 500);
    } else {
      setSummaryDuplicate("");
    }

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [issue.summary, issue.project]);

  const assigneeOptions = useMemo(() => {
    const list = Array.isArray(users) ? users : [];
    return list
      .filter((u) => String(u.role || "").toUpperCase() === "ASSIGNEE")
  }, [users]);

  console.log(assigneeOptions);

  const isValid = useMemo(() => {
    const requiredFields = ["summary", "type", "project", "priority", "assignee"];
    const hasFieldErrors = Object.values(errors).some(Boolean);
    const allFilled = requiredFields.every((f) => Boolean(issue[f]));
    return !hasFieldErrors && !summaryDuplicate && allFilled;
  }, [errors, summaryDuplicate, issue]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setIssue((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Guard in case user bypasses disabled button
      if (!user?.userId) throw new Error("Not authenticated");
      if (!isValid) throw new Error("Form invalid");

      const payload = {
        ...issue,
        createdBy: user.userId,
        storyPoint: issue.storyPoint === "" ? null : Number(issue.storyPoint),
        sprint: issue.sprint === "" ? null : Number(issue.sprint),
      };

      await createIssue(payload);
      toast.success("Issue created successfully.");
      navigate("/owner-dashboard");
    } catch (err) {
      console.error(err);
      toast.error(err.message === "Form invalid" ? "Please fix validation errors before submitting." : "Failed to create issue.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setIssue({
      summary: "",
      type: "",
      project: "",
      description: "",
      priority: "",
      assignee: "",
      tags: "",
      storyPoint: "",
      sprint: "",
      status: "TO_DO",
    });
    setErrors({});
    setTouched({});
    setSummaryDuplicate("");
  };

  const projectsCreated = projects.length;
  const issuesCreated = projects.reduce((sum, p) => sum + (Array.isArray(p.issues) ? p.issues.length : 0), 0);

  return (
    <div className="d-flex vh-100 overflow-hidden bg-light">
      <Sidebar
        user={{
          ...(user || {}),
          projectsCreated,
          issuesCreated,
        }}
      />

      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        <TopNav title="Issue Tracking System" />

        <div className="flex-grow-1 overflow-auto">
          <div className="container mt-5">
            <div className="card shadow-lg p-4 mx-auto" style={{ maxWidth: "900px" }}>
              <h3 className="mb-4 text-center">Create Issue</h3>

              <form onSubmit={handleSubmit}>
                <div className="row">
                  {/* Left Column */}
                  <div className="col-md-6">
                    {/* Summary */}
                    <div className="mb-3">
                      <label className="form-label">Summary</label>
                      <input
                        type="text"
                        className={`form-control ${(touched.summary && errors.summary) || (touched.summary && summaryDuplicate) ? "is-invalid" : ""
                          }`}
                        name="summary"
                        value={issue.summary}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {touched.summary && errors.summary && <div className="invalid-feedback">{errors.summary}</div>}
                      {touched.summary && summaryDuplicate && <div className="invalid-feedback">{summaryDuplicate}</div>}
                    </div>

                    {/* Type */}
                    <div className="mb-3">
                      <label className="form-label">Type</label>
                      <select
                        className={`form-select ${touched.type && errors.type ? "is-invalid" : ""}`}
                        name="type"
                        value={issue.type}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        <option value="">-- Select Type --</option>
                        {typeOptions.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                      {touched.type && errors.type && <div className="invalid-feedback">{errors.type}</div>}
                    </div>

                    {/* Project */}
                    <div className="mb-3">
                      <label className="form-label">Project</label>
                      <select
                        className={`form-select ${touched.project && errors.project ? "is-invalid" : ""}`}
                        name="project"
                        value={issue.project}
                        onChange={(e) => {
                          // If project changes, clear assignee (may now be invalid)
                          handleChange(e);
                          // setIssue((prev) => ({ ...prev, assignee: "" }));
                        }}
                        onBlur={handleBlur}
                      >
                        <option value="">-- Select Project --</option>
                        {projects.filter((p)=>p.startDate <= today && p.endDate >= today).map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.projectName}
                          </option>
                        ))}
                      </select>
                      {touched.project && errors.project && <div className="invalid-feedback">{errors.project}</div>}
                    </div>

                    {/* Description */}
                    <div className="mb-3">
                      <label className="form-label">Description (Optional)</label>
                      <textarea
                        className={`form-control ${touched.description && errors.description ? "is-invalid" : ""}`}
                        name="description"
                        value={issue.description}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        rows={3}
                      />
                      {touched.description && errors.description && (
                        <div className="invalid-feedback">{errors.description}</div>
                      )}
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="col-md-6">
                    {/* Priority */}
                    <div className="mb-3">
                      <label className="form-label">Priority</label>
                      <select
                        className={`form-select ${touched.priority && errors.priority ? "is-invalid" : ""}`}
                        name="priority"
                        value={issue.priority}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        <option value="">-- Select Priority --</option>
                        {priorityOptions.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                      {touched.priority && errors.priority && <div className="invalid-feedback">{errors.priority}</div>}
                    </div>

                    {/* Assignee */}
                    <div className="mb-3">
                      <label className="form-label">Assignee</label>
                      <select
                        className={`form-select ${touched.assignee && errors.assignee ? "is-invalid" : ""}`}
                        name="assignee"
                        value={issue.assignee}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      >
                        <option value="">-- Select Assignee --</option>
                        {assigneeOptions.map((u) => (
                          <option key={u.userId} value={u.userId}>
                            {u.name}
                          </option>
                        ))}
                      </select>
                      {touched.assignee && errors.assignee && <div className="invalid-feedback">{errors.assignee}</div>}
                    </div>

                    {/* Tags */}
                    <div className="mb-3">
                      <label className="form-label">Tags (Optional)</label>
                      <input
                        type="text"
                        className={`form-control ${touched.tags && errors.tags ? "is-invalid" : ""}`}
                        name="tags"
                        value={issue.tags}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                      {touched.tags && errors.tags && <div className="invalid-feedback">{errors.tags}</div>}
                    </div>

                    {/* Story Point */}
                    <div className="mb-3">
                      <label className="form-label">Story Point (Prime Number)</label>
                      <input
                        type="number"
                        className={`form-control ${touched.storyPoint && errors.storyPoint ? "is-invalid" : ""}`}
                        name="storyPoint"
                        value={issue.storyPoint}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        min="1"
                        step="1"
                      />
                      {touched.storyPoint && errors.storyPoint && <div className="invalid-feedback">{errors.storyPoint}</div>}
                    </div>

                    {/* Sprint */}
                    <div className="mb-3">
                      <label className="form-label">Sprint</label>
                      <input
                        type="number"
                        className={`form-control ${touched.sprint && errors.sprint ? "is-invalid" : ""}`}
                        name="sprint"
                        value={issue.sprint}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        min="1"
                        step="1"
                      />
                      {touched.sprint && errors.sprint && <div className="invalid-feedback">{errors.sprint}</div>}
                    </div>

                    {/* Status */}
                    <div className="mb-3">
                      <label className="form-label">Status</label>
                      <select className="form-select" name="status" value={issue.status} onChange={handleChange}>
                        {statusOptions.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="d-flex justify-content-between">
                  <button type="submit" className="btn btn-warning" disabled={!isValid || loading}>
                    {loading ? "Creating..." : "Create"}
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={handleReset} disabled={loading}>
                    Reset
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateIssue;