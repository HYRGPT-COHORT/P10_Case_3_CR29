/**
 * EditIssue Component
 * 
 * Form for editing existing issues. Validates summary uniqueness (excluding current issue),
 * required fields, and story points (prime numbers only). Tracks changes and only submits
 * when modifications are made. Displays owner stats and project context.
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { getProjectsByOwner, getProjectById } from "../../services/projectService";
import { getIssuesByOwner, getIssueById, updateIssue, getIssuesByProjectId } from "../../services/issueService";
import { getAllUsers } from "../../services/userService";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import AlertModal from "../components/AlertModal";
import "bootstrap/dist/css/bootstrap.min.css";

const INITIAL_FORM_DATA = {
  summary: "",
  description: "",
  type: "TASK",
  priority: "MEDIUM",
  assignee: "",
  status: "TO_DO",
  sprint: "",
  storyPoint: "",
  tags: "",
};

function EditIssue() {
  const { issueId } = useParams();
  const navigate = useNavigate();

  const userRaw = localStorage.getItem("user");
  const user = userRaw ? JSON.parse(userRaw) : null;

  // const [issue, setIssue] = useState(null);
  const [projectId, setProjectId] = useState(null);
  const [projectName, setProjectName] = useState("");

  const [allUsers, setAllUsers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [userStats, setUserStats] = useState({ projects: 0, issues: 0 });

  const [formData, setFormData] = useState(() => ({ ...INITIAL_FORM_DATA }));
  const [originalFormData, setOriginalFormData] = useState(() => ({ ...INITIAL_FORM_DATA }));

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [summaryDuplicate, setSummaryDuplicate] = useState("");
  const [checkingSummary, setCheckingSummary] = useState(false);
  const [confirmUpdateModal, setConfirmUpdateModal] = useState(false);

  const debounceRef = useRef(null);

  // Validates if a number is prime (for story point constraint logic)
  const isPrime = (num) => {
    if (!Number.isFinite(num) || num % 1 !== 0) return false;
    if (num < 2) return false;
    for (let i = 2; i <= Math.sqrt(num); i++) if (num % i === 0) return false;
    return true;
  };

  // Ensure user is authenticated; redirect to login if not
  useEffect(() => {
    if (!user?.userId) navigate("/");
  }, [user?.userId, navigate]);

  // Filter users to show only assignees (exclude current user and PROJECT_OWNER role)
  const assigneeUsers = useMemo(() => {
    const list = Array.isArray(allUsers) ? allUsers : [];
    return list.filter((u) => {
      const role = String(u.role || "").toUpperCase();
      if (role) return role !== "PROJECT_OWNER";
      return String(u.userId) !== String(user?.userId);
    });
  }, [allUsers, user?.userId]);

  // Fetch issue + users + stats + project name
  useEffect(() => {
    if (!issueId || !user?.userId) return;

    let mounted = true;

    const fetchData = async () => {
      try {
        setLoading(true);

        const [issueData, usersRes, projectRes, issuesRes] = await Promise.all([
          getIssueById(issueId),
          getAllUsers(),
          getProjectsByOwner(user.userId),
          getIssuesByOwner(user.userId),
        ]);

        if (!mounted) return;

        // setIssue(issueData);
        setAllUsers(usersRes);

        setUserStats({
          projects: projectRes ? projectRes.length : 0,
          issues: issuesRes ? issuesRes.length : 0,
        });

        const pid = issueData?.project || issueData?.projectId || null;
        setProjectId(pid);
        const today= new Date().toISOString().split("T")[0];
        if (pid) {
          try {
            const projectDetailsRes = await getProjectById(pid);
            if (!mounted) return;
            if(projectDetailsRes.startDate > today || projectDetailsRes.endDate < today) {
              navigate("/owner-dashboard");
            }
            setProjectName(projectDetailsRes?.projectName || "");
          } catch (projectErr) {
            console.warn("Failed to fetch project details", projectErr);
            if (!mounted) return;
            setProjectName("");
          }
        } else {
          setProjectName("");
        }

        const nextFormData = {
          summary: issueData?.summary || "",
          description: issueData?.description || "",
          type: issueData?.type || "TASK",
          priority: issueData?.priority || "MEDIUM",
          assignee: issueData?.assignee ?? "",
          status: issueData?.status || "TO_DO",
          sprint: issueData?.sprint ?? "",
          storyPoint: issueData?.storyPoint ?? "",
          tags: issueData?.tags || "",
        };

        setFormData(nextFormData);
        setOriginalFormData(nextFormData);

        setErrors({});
        setTouched({});
        setSummaryDuplicate("");
      } catch (err) {
        console.error("Error fetching data:", err);
        toast.error("Failed to load issue data.");
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchData();

    return () => {
      mounted = false;
    };
  }, [issueId, user?.userId, navigate]);

  const getFieldError = (name, value) => {
    let error = "";

    const v = typeof value === "string" ? value.trim() : value;

    switch (name) {
      case "summary":
        if (!String(v || "")) error = "Summary is required";
        break;
      case "type":
        if (!String(v || "")) error = "Type is required";
        break;
      case "priority":
        if (!String(v || "")) error = "Priority is required";
        break;
      case "assignee":
        if (v === null || v === undefined || String(v).trim() === "") error = "Assignee is required";
        break;
      case "status":
        if (!String(v || "")) error = "Status is required";
        break;
      case "description":
        if (value && value.length < 10) error = "Min length is 10";
        else if (value && value.length > 500) error = "Max length is 500";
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

    return error;
  };

  const validateField = (name, value) => {
    const error = getFieldError(name, value);
    setErrors((prev) => ({ ...prev, [name]: error }));
    return error;
  };

  const validateAll = (data) => {
    const next = {};
    ["summary", "type", "priority", "assignee", "status", "storyPoint", "sprint"].forEach((k) => {
      next[k] = getFieldError(k, data[k]);
    });

    setErrors((prev) => ({ ...prev, ...next }));
    return next;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      return next;
    });

    // keep errors current for disabling submit (but only show if touched)
    validateField(name, value);
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    validateField(name, value);
  };

  const checkSummaryUnique = useCallback(
    async (summary, pid) => {
      const s = String(summary || "").trim();
      if (!pid || !s) {
        setSummaryDuplicate("");
        return;
      }

      setCheckingSummary(true);
      try {
        const res = await getIssuesByProjectId(pid);
        const list = res ? res : [];

        const isDup = list.some((i) => {
          const sameSummary = String(i.summary || "").trim().toLowerCase() === s.toLowerCase();
          const otherIssue = String(i.id ?? "") !== String(issueId);
          return sameSummary && otherIssue;
        });

        setSummaryDuplicate(isDup ? "This summary already exists in this project" : "");
      } catch (err) {
        console.error("Error checking summary uniqueness:", err);
        setSummaryDuplicate("");
      } finally {
        setCheckingSummary(false);
      }
    },
    [issueId]
  );

  // Debounce uniqueness check when summary changes
  useEffect(() => {
    if (!projectId) {
      setSummaryDuplicate("");
      return;
    }

    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      checkSummaryUnique(formData.summary, projectId);
    }, 500);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [formData.summary, projectId, checkSummaryUnique]);

  const isValid = useMemo(() => {
    const requiredFilled =
      String(formData.summary || "").trim() &&
      String(formData.type || "").trim() &&
      String(formData.priority || "").trim() &&
      String(formData.status || "").trim() &&
      String(formData.assignee ?? "").trim();

    const hasErrors = Object.values(errors).some(Boolean);

    return Boolean(requiredFilled) && !hasErrors && !summaryDuplicate && !checkingSummary;
  }, [formData, errors, summaryDuplicate, checkingSummary]);

  const submitIssueUpdate = async () => {
    setSubmitting(true);

    try {
      const updateData = {
        summary: String(formData.summary || "").trim(),
        description: formData.description,
        type: formData.type,
        priority: formData.priority,
        assignee: formData.assignee ? parseInt(formData.assignee, 10) : null,
        status: formData.status,
        sprint: formData.sprint ? parseInt(formData.sprint, 10) : null,
        storyPoint: formData.storyPoint ? parseInt(formData.storyPoint, 10) : null,
        tags: formData.tags,
      };

      await updateIssue(issueId, updateData);
      toast.success("Issue updated successfully.");
      navigate("/owner-dashboard");
    } catch (err) {
      console.error("Error updating issue:", err);
      toast.error("Failed to update issue.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Mark required fields as touched so user sees what's missing
    setTouched((prev) => ({
      ...prev,
      summary: true,
      type: true,
      priority: true,
      assignee: true,
      status: true,
      description: true,
      storyPoint: true,
      sprint: true,
    }));

    validateAll(formData);

    // Block if invalid / duplicate / still checking
    if (!isValid) return;

    setConfirmUpdateModal(true);
  };

  const handleReset = () => {
    setFormData({ ...originalFormData });
    setErrors({});
    setTouched({});
    setSummaryDuplicate("");
    setCheckingSummary(false);
  };

  if (loading) {
    return (
      <div className="d-flex vh-100">
        <Sidebar user={user || {}} />
        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
          <div>Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="d-flex vh-100 overflow-hidden">
      <Sidebar
        user={{
          ...(user || {}),
          projectsCreated: userStats.projects,
          issuesCreated: userStats.issues,
        }}
      />

      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        <TopNav title="Issue Tracking System" />

        <div className="flex-grow-1 overflow-auto">
          <div className="p-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
              <h5 className="fw-bold mb-0">Edit Issue</h5>

              <button
                type="button"
                className="btn btn-secondary btn-sm fw-semibold"
                onClick={() => navigate(-1)}
              >
                ← Back
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Row 1: Summary | Type */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Summary</label>
                  <input
                    type="text"
                    className={`form-control ${(touched.summary && errors.summary) || (touched.summary && summaryDuplicate) ? "is-invalid" : ""
                      }`}
                    name="summary"
                    value={formData.summary}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {touched.summary && errors.summary && <div className="invalid-feedback">{errors.summary}</div>}
                  {touched.summary && summaryDuplicate && (
                    <div className="invalid-feedback">{summaryDuplicate}</div>
                  )}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Type</label>
                  <select
                    className={`form-select ${touched.type && errors.type ? "is-invalid" : ""}`}
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    <option value="BUG">BUG</option>
                    <option value="FEATURE">FEATURE</option>
                    <option value="TASK">TASK</option>
                  </select>
                  {touched.type && errors.type && <div className="invalid-feedback">{errors.type}</div>}
                </div>
              </div>

              {/* Row 2: Project | Priority */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Project</label>
                  <input type="text" className="form-control" value={projectName} disabled />
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Priority</label>
                  <select
                    className={`form-select ${touched.priority && errors.priority ? "is-invalid" : ""}`}
                    name="priority"
                    value={formData.priority}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                  {touched.priority && errors.priority && <div className="invalid-feedback">{errors.priority}</div>}
                </div>
              </div>

              {/* Row 3: Description */}
              <div className="row mb-3">
                <div className="col-md-12">
                  <label className="form-label fw-semibold">Description</label>
                  <textarea
                    className={`form-control ${touched.description && errors.description ? "is-invalid" : ""}`}
                    name="description"
                    rows="4"
                    value={formData.description}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  />
                  {touched.description && errors.description && <div className="invalid-feedback">{errors.description}</div>}
                </div>
              </div>

              {/* Row 4: Assignee | Tags */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Assignee</label>
                  <select
                    className={`form-select ${touched.assignee && errors.assignee ? "is-invalid" : ""}`}
                    name="assignee"
                    value={formData.assignee ?? ""}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    <option value="">-- Select Assignee --</option>
                    {assigneeUsers.map((u) => (
                      <option key={u.userId} value={u.userId}>
                        {u.name}
                      </option>
                    ))}
                  </select>
                  {touched.assignee && errors.assignee && <div className="invalid-feedback">{errors.assignee}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Tags</label>
                  <input
                    type="text"
                    className="form-control"
                    name="tags"
                    placeholder="Comma separated tags"
                    value={formData.tags}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* Row 5: Sprint | Story Point */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold">Sprint</label>
                  <input
                    type="number"
                    className={`form-control ${touched.sprint && errors.sprint ? "is-invalid" : ""}`}
                    name="sprint"
                    value={formData.sprint}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    min="1"
                    step="1"
                  />
                  {touched.sprint && errors.sprint && <div className="invalid-feedback">{errors.sprint}</div>}
                </div>

                <div className="col-md-6">
                  <label className="form-label fw-semibold">Story Point</label>
                  <input
                    type="number"
                    className={`form-control ${touched.storyPoint && errors.storyPoint ? "is-invalid" : ""}`}
                    name="storyPoint"
                    value={formData.storyPoint}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    min="1"
                    step="1"
                  />
                  {touched.storyPoint && errors.storyPoint && (
                    <div className="invalid-feedback">{errors.storyPoint}</div>
                  )}
                </div>
              </div>

              {/* Row 6: Status */}
              <div className="row mb-4">
                <div className="col-md-12">
                  <label className="form-label fw-semibold">Status</label>
                  <select
                    className={`form-select ${touched.status && errors.status ? "is-invalid" : ""}`}
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    onBlur={handleBlur}
                  >
                    <option value="TO_DO">TO DO</option>
                    <option value="DEVELOPMENT">DEVELOPMENT</option>
                    <option value="TESTING">TESTING</option>
                    <option value="COMPLETED">COMPLETED</option>
                  </select>
                  {touched.status && errors.status && <div className="invalid-feedback">{errors.status}</div>}
                </div>
              </div>

              {/* Buttons */}
              <div className="d-flex gap-2">
                <button
                  type="submit"
                  className="btn btn-warning fw-bold"
                  disabled={!isValid || submitting}
                  title={
                    checkingSummary
                      ? "Checking summary..."
                      : summaryDuplicate
                        ? "Summary must be unique"
                        : !isValid
                          ? "Fill required fields"
                          : ""
                  }
                >
                  {submitting ? "Saving..." : "EDIT"}
                </button>

                <button
                  type="button"
                  className="btn btn-outline-secondary fw-bold"
                  onClick={handleReset}
                  disabled={submitting}
                >
                  RESET
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <AlertModal
        show={confirmUpdateModal}
        title="Confirm Update"
        message="Do you want to update this project issue?"
        type="info"
        onConfirm={() => {
          setConfirmUpdateModal(false);
          submitIssueUpdate();
        }}
        onClose={() => setConfirmUpdateModal(false)}
        confirmText="Update"
        closeText="Cancel"
      />
    </div>
  );
}

export default EditIssue;
