/**
 * App Component
 * 
 * Main application router. Handles role-based route protection and navigation.
 * Routes users to appropriate dashboards based on their role (PROJECT_OWNER or ASSIGNEE).
 */

import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import OwnerDashboard from "./pages/owner/OwnerDashboard";
import AssigneeDashboard from "./pages/assignee/AssigneeDashboard";
import CreateProject from "./pages/owner/CreateProject";
import CreateIssue from "./pages/owner/CreateIssue";
import EditIssue from "./pages/owner/EditIssue";
import IssueDetails from "./pages/owner/IssueDetails";
import AssigneeIssueDetails from "./pages/assignee/AssigneeIssueDetails";

const OWNER_ROLES = ["PROJECT_OWNER"];
const ASSIGNEE_ROLES = ["ASSIGNEE"];

const getCurrentRole = () => {
  const user = JSON.parse(localStorage.getItem("user") || "null");
  return (user?.role || "").toUpperCase();
};

const isAuthenticated = () => {
  return localStorage.getItem("user") !== null;
};

const getDefaultPathForRole = (role) => {
  if (OWNER_ROLES.includes(role)) return "/owner-dashboard";
  if (ASSIGNEE_ROLES.includes(role)) return "/assignee-dashboard";
  return "/";
};

function RoleProtectedRoute({ children, allowedRoles }) {
  if (!isAuthenticated()) {
    return <Navigate to="/" replace />;
  }

  const role = getCurrentRole();
  if (!allowedRoles.includes(role)) {
    return <Navigate to={getDefaultPathForRole(role)} replace />;
  }
  console.log(children);
  return children;
}

function App() {
  const role = getCurrentRole();
  const authenticated = isAuthenticated();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        <Route
          path="/owner-dashboard"
          element={
            <RoleProtectedRoute allowedRoles={OWNER_ROLES}>
              <OwnerDashboard />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/assignee-dashboard"
          element={
            <RoleProtectedRoute allowedRoles={ASSIGNEE_ROLES}>
              <AssigneeDashboard />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/assignee-issue-details/:issueId"
          element={
            <RoleProtectedRoute allowedRoles={ASSIGNEE_ROLES}>
              <AssigneeIssueDetails />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/create-project"
          element={
            <RoleProtectedRoute allowedRoles={OWNER_ROLES}>
              <CreateProject />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/create-issue"
          element={
            <RoleProtectedRoute allowedRoles={OWNER_ROLES}>
              <CreateIssue />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/issue-details/:issueId"
          element={
            <RoleProtectedRoute allowedRoles={OWNER_ROLES}>
              <IssueDetails />
            </RoleProtectedRoute>
          }
        />
        <Route
          path="/edit-issue/:issueId"
          element={
            <RoleProtectedRoute allowedRoles={OWNER_ROLES}>
              <EditIssue />
            </RoleProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={authenticated ? getDefaultPathForRole(role) : "/"} replace />} />
      </Routes>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} closeOnClick pauseOnHover />
    </BrowserRouter>
  );
}

export default App;