/**
 * Login Component
 * 
 * Handles user authentication. Validates email, password, and role selection.
 * Stores authenticated user data in localStorage and redirects to appropriate dashboard.
 */

import React, { useState } from "react";
import { loginUser } from "../../services/authService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
// import { getUserById } from "../../services/userService";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;

const ROLE_OPTIONS = [
  { value: "PROJECT_OWNER", label: "Project Owner" },
  { value: "ASSIGNEE", label: "Assignee" },
];

// Form validation function
const validateForm = (form) => {
  const errors = {};

  if (!form.email.trim()) {
    errors.email = "Email is required.";
  } else if (!EMAIL_REGEX.test(form.email.trim())) {
    errors.email = "Enter a valid email address.";
  }

  if (!form.password) {
    errors.password = "Password is required.";
  } else if (!PASSWORD_REGEX.test(form.password)) {
    errors.password = "Password must be at least 8 characters and include uppercase, lowercase, number, and special character.";
  }

  if (!form.role) {
    errors.role = "Role is required.";
  }

  return errors;
};

function Login() {
  const [form, setForm] = useState({ email: "", password: "", role: "" });
  const [touched, setTouched] = useState({ email: false, password: false, role: false });
  const navigate = useNavigate();
  const formErrors = validateForm(form);
  const isFormValid = Object.keys(formErrors).length === 0;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextTouched = { email: true, password: true, role: true };
    setTouched(nextTouched);

    if (!isFormValid) {
      toast.error("Please fix validation errors before submitting.");
      return;
    }

    try {
      const payload = { email: form.email.trim(), password: form.password };
      const res = await loginUser(payload);

      if (res.role !== form.role) {
        toast.error("Selected role does not match this account.");
        return;
      }
      localStorage.setItem("user", JSON.stringify(res));
      toast.success("Login successful.");

      if (res.role === "PROJECT_OWNER") {
        navigate("/owner-dashboard");
      } else {
        navigate("/assignee-dashboard");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  const getFieldError = (fieldName) => (touched[fieldName] ? formErrors[fieldName] : "");

  return (
    <div className="container-fluid bg-light min-vh-100 d-flex justify-content-center align-items-center p-3">
      <div className="card shadow-sm border-warning-subtle rounded-4" style={{ width: "390px", overflow: "hidden" }}>
        <div className="bg-warning text-dark text-center fw-semibold py-2 border-bottom border-warning-subtle">
          Issue Tracking System
        </div>

        <div className="card-body p-4">
          <h3 className="text-center mb-3 h4 fw-bold">Login</h3>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-2">
              <label className="form-label small fw-semibold text-secondary mb-1">Email address</label>
              <input
                className={`form-control ${getFieldError("email") ? "is-invalid" : ""}`}
                name="email"
                type="email"
                placeholder="Enter email"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              />
              {getFieldError("email") && <div className="invalid-feedback d-block">{getFieldError("email")}</div>}
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold text-secondary mb-1">Password</label>
              <input
                type="password"
                className={`form-control ${getFieldError("password") ? "is-invalid" : ""}`}
                name="password"
                placeholder="Enter password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              />
              {getFieldError("password") && <div className="invalid-feedback d-block">{getFieldError("password")}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold text-secondary mb-1">Role</label>
              <select
                className={`form-select ${getFieldError("role") ? "is-invalid" : ""}`}
                name="role"
                value={form.role}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              >
                <option value="">Select your role</option>
                {ROLE_OPTIONS.map((roleOption) => (
                  <option key={roleOption.value} value={roleOption.value}>
                    {roleOption.label}
                  </option>
                ))}
              </select>
              {getFieldError("role") && <div className="invalid-feedback d-block">{getFieldError("role")}</div>}
            </div>

            <button className="btn btn-warning w-100 fw-semibold" disabled={!isFormValid}>
              Login
            </button>
          </form>

          <p className="mt-3 text-center mb-0 small">
            Don&apos;t have an account?{" "}
            <span
              className="text-primary fw-semibold"
              role="button"
              onClick={() => navigate("/signup")}
            >
              Signup
            </span>
          </p>
        </div>

      </div>
    </div>
  );
}

export default Login;