/**
 * API Instance Configuration
 * 
 * Configures axios instance with base URL and defines all API endpoints.
 * Centralizes API configuration for consistent HTTP requests across the application.
 * All services use this instance for making API calls.
 */

import axios from "axios";

const API_BASE_URL = "http://localhost:9090/api";

const API_ENDPOINTS = {
  AUTH: {
    LOGIN: "/users/login",
    REGISTER: "/users",
  },
  USERS: {
    LIST: "/users",
    BY_ID: (id) => `/users/${id}`,
    ISSUES_BY_USER_ID: (userId) => `/users/${userId}/issues`,
    ISSUES_BY_EMAIL: (email) => `/users/email/${email}/issues`,
    PROJECTS_BY_USER_ID: (userId) => `/users/${userId}/projects`,
  },
  PROJECTS: {
    LIST: "/projects",
    CREATE: "/projects",
    BY_ID: (projectId) => `/projects/${projectId}`,
    UPDATE: (projectId) => `/projects/${projectId}`,
    DELETE: (projectId) => `/projects/${projectId}`,
    BY_OWNER: (ownerId) => `/projects/owner/${ownerId}`,
    ISSUES_BY_PROJECT_ID: (projectId) => `/projects/${projectId}/issues`,
    ISSUES_BY_PROJECT_NAME: (projectName) => `/projects/projectName/${projectName}/issues`,
  },
  ISSUES: {
    LIST: "/issues",
    CREATE: "/issues",
    BY_ID: (id) => `/issues/${id}`,
    UPDATE: (id) => `/issues/${id}`,
    BY_PROJECT: (projectId) => `/issues/project/${projectId}`,
    BY_ASSIGNEE: (assigneeId) => `/issues/assignee/${assigneeId}`,
    BY_OWNER: (ownerId) => `/issues/owner/${ownerId}`,
    DELETE_BY_PROJECT: (projectId) => `/issues/project/${projectId}`,
  },
};

const apiInstance = axios.create({
  baseURL: API_BASE_URL,
});

export { API_BASE_URL, API_ENDPOINTS, apiInstance };
export default apiInstance;
