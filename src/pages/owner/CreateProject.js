/**
 * CreateProject Component
 * 
 * Form for creating new projects. Validates project name uniqueness, date ranges,
 * and owner selection. Associates projects with specific owners.
 */

import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Sidebar from "../components/Sidebar";
import TopNav from "../components/TopNav";
import {getProjectsByOwner, getAllProjects, createProject} from "../../services/projectService";
import { getIssuesByOwner } from "../../services/issueService";

const PROJECT_NAME_INVALID_CHAR_REGEX = /[^a-zA-Z0-9\s\-/|.]/;

const CreateProject = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const navigate = useNavigate();

  // Refs
  const nameRef = useRef();
  const startRef = useRef();
  const endRef = useRef();

  // State
  const [projects, setProjects] = useState([]);
  const [allProjectNames, setAllProjectNames] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [touched, setTouched] = useState({
    projectName: false,
    startDate: false,
    endDate: false,
  });

  // Existing projects, issues and all project names for uniqueness check
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projectRes, issueRes, allProjectsRes] =
          await Promise.all([
            getProjectsByOwner(user.userId),
            getIssuesByOwner(user.userId),
            getAllProjects(),
          ]);

        const issuesMap = {};
        issueRes.forEach((issue) => {
          if (!issuesMap[issue.project]) issuesMap[issue.project] = [];
          issuesMap[issue.project].push(issue);
        });

        const finalProjects = projectRes.map((project) => ({
          ...project,
          issues: issuesMap[project.id] || [],
        }));

        setProjects(finalProjects);

        setAllProjectNames(
          allProjectsRes.map((p) => p.projectName.toLowerCase())
        );
      } catch (err) {
        console.error("Error loading data", err);
      }
    };

    fetchData();
  }, [user.userId]);

  const getFormValues = () => {
    return {
      name: nameRef.current?.value?.trim() || "",
      start: startRef.current?.value || "",
      end: endRef.current?.value || "",
    };
  };

  // Validate project form: unique name, date range, and required fields
  const validateFormValues = ({ name, start, end}) => {
    const errors = {};

    if (!name) {
      errors.projectName = "Project Name is required";
    } else if (name.length > 150) {
      errors.projectName = "Max length is 150 characters";
    } else if (PROJECT_NAME_INVALID_CHAR_REGEX.test(name)) {
      errors.projectName =
        "Only letters, numbers, spaces and - / | . are allowed";
    } else if (allProjectNames.includes(name.toLowerCase())) {
      errors.projectName = "Project name already exists";
    }

    if (!start) errors.startDate = "Start Date is required";
    if (!end) errors.endDate = "End Date is required";

    if (start && end && start > end) {
      errors.endDate = "End date cannot be before Start date";
    }

    return errors;
  };

  const applyValidationState = () => {
    const values = getFormValues();
    const errors = validateFormValues(values);

    setErrors(errors);

    return { values, errors };
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    applyValidationState();
  };

  const handleInputChange = () => {
    applyValidationState();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({
      projectName: true,
      startDate: true,
      endDate: true,
    });

    const { values, errors } = applyValidationState();
    if (Object.keys(errors).length > 0) return;

    setLoading(true);

    try {
      const payload = {
        projectName: values.name,
        startDate: values.start,
        endDate: values.end,
        projectOwner: user.userId,
      };

      await createProject(payload);
      toast.success("Project created successfully.");
      navigate("/owner-dashboard");
    } catch {
      toast.error("Failed to create project.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    nameRef.current.value = "";
    startRef.current.value = "";
    endRef.current.value = "";

    setErrors({});
    setTouched({
      projectName: false,
      startDate: false,
      endDate: false,
    });
  };

  const showError = (field) => touched[field];

  const today = new Date().toISOString().split("T")[0];
  const formValues = getFormValues();
  const areRequiredFieldsFilled =
    Boolean(formValues.name) &&
    Boolean(formValues.start) &&
    Boolean(formValues.end);
  const isValid = areRequiredFieldsFilled && Object.keys(errors).length === 0;

  return (
    <div className="d-flex vh-100 overflow-hidden bg-light">
      <Sidebar
        user={{
          ...user,
          projectsCreated: projects.length,
          issuesCreated: projects.reduce(
            (sum, p) => sum + p.issues.length,
            0
          ),
        }}
      />

      <div className="flex-grow-1 d-flex flex-column overflow-hidden">
        <TopNav title="Issue Tracking System" />

        <div className="flex-grow-1 overflow-auto">
          <div className="container mt-5">
            <div
              className="card shadow-lg p-4 mx-auto"
              style={{ maxWidth: "550px" }}
            >
              <h3 className="mb-4 text-center">Create Project</h3>

              <form onSubmit={handleSubmit} noValidate>
            {/* Project Name */}
            <div className="mb-3">
              <label className="form-label">Project Name</label>
              <input
                type="text"
                className={`form-control ${
                  showError("projectName") && errors.projectName
                    ? "is-invalid"
                    : ""
                }`}
                placeholder="Enter project name"
                ref={nameRef}
                onChange={handleInputChange}
                onBlur={() => handleBlur("projectName")}
              />

              {showError("projectName") && errors.projectName && (
                <div className="invalid-feedback">
                  {errors.projectName}
                </div>
              )}

              {showError("projectName") &&
                !errors.projectName &&
                nameRef.current?.value && (
                  <div className="text-success">
                    Name available ✅
                  </div>
                )}
            </div>

            {/* Project Owner */}
            <div className="mb-3">
              <label className="form-label">Project Owner</label>
              <input
                className="form-control"
                value={user.name}
                disabled
              />
            </div>

            {/* Start Date */}
            <div className="mb-3">
              <label className="form-label">Start Date</label>
              <input
                type="date"
                className={`form-control ${
                  showError("startDate") && errors.startDate
                    ? "is-invalid"
                    : ""
                }`}
                ref={startRef}
                min={today}
                onChange={handleInputChange}
                onBlur={() => handleBlur("startDate")}
              />

              {showError("startDate") && errors.startDate && (
                <div className="invalid-feedback">
                  {errors.startDate}
                </div>
              )}
            </div>

            {/* End Date */}
            <div className="mb-3">
              <label className="form-label">End Date</label>
              <input
                type="date"
                className={`form-control ${
                  showError("endDate") && errors.endDate
                    ? "is-invalid"
                    : ""
                }`}
                ref={endRef}
                min={today}
                onChange={handleInputChange}
                onBlur={() => handleBlur("endDate")}
              />

              {showError("endDate") && errors.endDate && (
                <div className="invalid-feedback">
                  {errors.endDate}
                </div>
              )}
            </div>

                <div className="d-flex justify-content-between">
                  <button
                    type="submit"
                    className="btn btn-warning"
                    disabled={!isValid || loading}
                  >
                    {loading ? "Creating..." : "Create"}
                  </button>

                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={handleReset}
                    disabled={loading}
                  >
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

export default CreateProject;