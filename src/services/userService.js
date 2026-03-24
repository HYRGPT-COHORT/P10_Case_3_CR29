/**
 * User Service
 * 
 * Handles user-related API calls including fetching user details, all users,
 * user registration, and retrieving issues/projects associated with users.
 * Supports both standard login and multipart form data registration.
 */

import { apiInstance, API_ENDPOINTS } from "../utils/apiInstance";

export const getAllUsers = async () => {
  const res = await apiInstance.get(API_ENDPOINTS.USERS.LIST);
  return res.data;
};

export const getUserById = async (id) => {
  const res = await apiInstance.get(API_ENDPOINTS.USERS.BY_ID(id));
  return res.data;
};

export const registerUserMultipart = async (formData) => {
  const res = await apiInstance.post(API_ENDPOINTS.AUTH.REGISTER, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  return res.data;
};

export const loginUser = async (payload) => {
  const res = await apiInstance.post(API_ENDPOINTS.AUTH.LOGIN, payload);
  return res.data;
};

export const getIssuesByUserId = async (userId) => {
  const res = await apiInstance.get(API_ENDPOINTS.USERS.ISSUES_BY_USER_ID(userId));
  return res.data;
};

export const getIssuesByEmail = async (email) => {
  const res = await apiInstance.get(API_ENDPOINTS.USERS.ISSUES_BY_EMAIL(email));
  return res.data;
};

export const getProjectsCreatedByUser = async (userId) => {
  const res = await apiInstance.get(API_ENDPOINTS.USERS.PROJECTS_BY_USER_ID(userId));
  return res.data;
};
