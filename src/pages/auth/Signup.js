/**
 * Signup Component
 * 
 * Provides user registration with email, password validation, and profile image upload.
 * Supports profile image upload or generation via dice-bear avatar service.
 * Validates all fields and creates a new user account on the backend.
 */

import React, { useState } from "react";
import { registerUser } from "../../services/authService";
import { useNavigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { toast } from "react-toastify";
import { handleProfileImageError } from "../../utils/profileImage";

const AVATAR_FALLBACK =
  "https://api.dicebear.com/9.x/adventurer/svg?seed=default-user";
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/;

const generateAvatarUrl = () => {
  const seed = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(seed)}`;
};

const isValidImageUrl = (url) => {
  if (!url || typeof url !== "string") return false;

  try {
    const parsedUrl = new URL(url.trim());
    const isHttp = parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
    if (!isHttp) return false;

    const looksLikeImage = /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(parsedUrl.href);
    const isDiceBear = parsedUrl.hostname.includes("dicebear.com");
    return looksLikeImage || isDiceBear;
  } catch {
    return false;
  }
};

const validateSignup = (form, profileMode, file, avatarUrl) => {
  const errors = {};

  if (!form.name.trim()) {
    errors.name = "Name is required.";
  }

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

  if (profileMode === "upload") {
    if (!file) {
      errors.profile = "Profile image is required.";
    } else if (!String(file.type || "").startsWith("image/")) {
      errors.profile = "Please upload a valid image file.";
    }
  } else if (profileMode === "avatar") {
    if (!avatarUrl?.trim()) {
      errors.profile = "Profile image URL is required.";
    } else if (!isValidImageUrl(avatarUrl)) {
      errors.profile = "Please provide a valid image URL.";
    }
  }

  return errors;
};

function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "ASSIGNEE",
  });

  const [file, setFile] = useState(null);
  const [profileMode, setProfileMode] = useState("upload");
  const [avatarUrl, setAvatarUrl] = useState(generateAvatarUrl());
  const [touched, setTouched] = useState({
    name: false,
    email: false,
    password: false,
    role: false,
    profile: false,
  });
  const navigate = useNavigate();
  const formErrors = validateSignup(form, profileMode, file, avatarUrl);
  const isFormValid = Object.keys(formErrors).length === 0;

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleProfileModeChange = (mode) => {
    setProfileMode(mode);
    setTouched((prev) => ({ ...prev, profile: true }));
    if (mode === "avatar") {
      setFile(null);
      if (!avatarUrl) {
        setAvatarUrl(generateAvatarUrl());
      }
      return;
    }

    setAvatarUrl(generateAvatarUrl());
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setTouched((prev) => ({ ...prev, profile: true }));
    if (selectedFile) {
      setProfileMode("upload");
    }
  };

  const handleGenerateAvatar = () => {
    setAvatarUrl(generateAvatarUrl());
    setProfileMode("avatar");
    setFile(null);
    setTouched((prev) => ({ ...prev, profile: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setTouched({
      name: true,
      email: true,
      password: true,
      role: true,
      profile: true,
    });

    if (!isFormValid) {
      toast.error("Please fix validation errors before submitting.");
      return;
    }

    try {
      const formData = new FormData();
      const userPayload = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      };

      if (profileMode === "avatar" && avatarUrl) {
        userPayload.profile = avatarUrl;
        userPayload.image = avatarUrl;
      }

      formData.append(
        "user",
        new Blob([JSON.stringify(userPayload)], {
          type: "application/json",
        })
      );

      if (profileMode === "upload" && file) {
        formData.append("file", file);
      }

      await registerUser(formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      // localStorage.setItem("user", JSON.stringify(res));
      toast.success("Signup successful! Please login with your new credentials.");
      navigate("/");
    } catch (err) {
      console.error(err);
      const backendMessage = err.response?.data?.message || "Signup failed";
      toast.error(backendMessage);
    }
  };

  return (
    <div className="container-fluid bg-light min-vh-100 d-flex justify-content-center align-items-center p-3">
      <div className="card shadow-sm border-warning-subtle rounded-4" style={{ width: "430px", overflow: "hidden" }}>
        <div className="bg-warning text-dark text-center fw-semibold py-2 border-bottom border-warning-subtle">
          Issue Tracking System
        </div>

        <div className="card-body p-4">
          <h3 className="text-center mb-3 h4 fw-bold">Signup</h3>

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-2">
              <label className="form-label small fw-semibold text-secondary mb-1">Name</label>
              <input
                className={`form-control ${touched.name && formErrors.name ? "is-invalid" : ""}`}
                name="name"
                placeholder="Enter name"
                value={form.name}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              />
              {touched.name && formErrors.name && <div className="invalid-feedback d-block">{formErrors.name}</div>}
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold text-secondary mb-1">Email address</label>
              <input
                className={`form-control ${touched.email && formErrors.email ? "is-invalid" : ""}`}
                name="email"
                placeholder="Enter email"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              />
              {touched.email && formErrors.email && <div className="invalid-feedback d-block">{formErrors.email}</div>}
            </div>

            <div className="mb-2">
              <label className="form-label small fw-semibold text-secondary mb-1">Password</label>
              <input
                type="password"
                className={`form-control ${touched.password && formErrors.password ? "is-invalid" : ""}`}
                name="password"
                placeholder="Enter password"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              />
              {touched.password && formErrors.password && <div className="invalid-feedback d-block">{formErrors.password}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold text-secondary mb-1">Role</label>
              <select
                className={`form-select ${touched.role && formErrors.role ? "is-invalid" : ""}`}
                name="role"
                value={form.role}
                onChange={handleChange}
                onBlur={handleBlur}
                required
              >
                <option value="">Select your role</option>
                <option value="ASSIGNEE">Assignee</option>
                <option value="PROJECT_OWNER">Project Owner</option>
              </select>
              {touched.role && formErrors.role && <div className="invalid-feedback d-block">{formErrors.role}</div>}
            </div>

            <div className="mb-3 p-2 rounded-3 bg-light border border-warning-subtle">
              <label className="form-label small fw-semibold text-secondary mb-1">Profile Picture</label>
              <div className="d-flex gap-3 mb-2">
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="profileMode"
                    id="uploadMode"
                    checked={profileMode === "upload"}
                    onChange={() => handleProfileModeChange("upload")}
                  />
                  <label className="form-check-label" htmlFor="uploadMode">
                    Upload image
                  </label>
                </div>
                <div className="form-check">
                  <input
                    className="form-check-input"
                    type="radio"
                    name="profileMode"
                    id="avatarMode"
                    checked={profileMode === "avatar"}
                    onChange={() => handleProfileModeChange("avatar")}
                  />
                  <label className="form-check-label" htmlFor="avatarMode">
                    Choose avatar
                  </label>
                </div>
              </div>

              {profileMode === "upload" && (
                <input
                  type="file"
                  className="form-control mb-2"
                  accept="image/*"
                  onChange={handleFileChange}
                  onBlur={handleBlur}
                />
              )}

              {profileMode === "avatar" && (
                <div className="mb-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={handleGenerateAvatar}
                  >
                    Generate Random Avatar
                  </button>
                </div>
              )}

              {profileMode === "upload" && file && (
                <img
                  src={URL.createObjectURL(file)}
                  alt="preview"
                  className="mb-2 rounded-circle"
                  style={{ width: "80px", height: "80px", objectFit: "cover" }}
                />
              )}

              {profileMode === "avatar" && (
                <img
                  src={avatarUrl || AVATAR_FALLBACK}
                  alt="avatar preview"
                  className="mb-2 rounded-circle"
                  style={{ width: "80px", height: "80px", objectFit: "cover", border: "1px solid #ddd" }}
                  onError={handleProfileImageError}
                />
              )}

              {touched.profile && formErrors.profile && (
                <div className="invalid-feedback d-block">{formErrors.profile}</div>
              )}
            </div>

            <button className="btn btn-warning w-100 fw-semibold" disabled={!isFormValid}>Signup</button>
          </form>
          <p className="mt-3 text-center mb-0 small">
            Already have an account?{" "}
            <span
              className="text-primary fw-semibold"
              role="button"
              onClick={() => navigate("/")}
            >
              Login
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;