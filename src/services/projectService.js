/**
 * Project Service
 * 
 * Provides CRUD operations for projects. Handles fetching projects by owner,
 * creating new projects, updating project details, and managing project deletion.
 * Also retrieves issues associated with specific projects.
 */

import { apiInstance, API_ENDPOINTS } from "../utils/apiInstance";

export const getAllProjects = async () => {
  const res = await apiInstance.get(API_ENDPOINTS.PROJECTS.LIST);
  return res.data;
};

export const createProject = async (payload) => {
  const res = await apiInstance.post(API_ENDPOINTS.PROJECTS.CREATE, payload);
  return res.data;
};

export const getProjectById = async (projectId) => {
  const res = await apiInstance.get(API_ENDPOINTS.PROJECTS.BY_ID(projectId));
  return res.data;
};

export const updateProject = async (projectId, payload) => {
  const res = await apiInstance.put(API_ENDPOINTS.PROJECTS.UPDATE(projectId), payload);
  return res.data;
};

export const deleteProject = async (projectId) => {
  const res = await apiInstance.delete(API_ENDPOINTS.PROJECTS.DELETE(projectId));
  return res.data;
};

export const getProjectsByOwner = async (ownerId) => {
  const res = await apiInstance.get(API_ENDPOINTS.PROJECTS.BY_OWNER(ownerId));
  return res.data;
};

export const getProjectIssuesById = async (projectId) => {
  const res = await apiInstance.get(API_ENDPOINTS.PROJECTS.ISSUES_BY_PROJECT_ID(projectId));
  return res.data;
};

export const getProjectIssuesByName = async (projectName) => {
  const res = await apiInstance.get(API_ENDPOINTS.PROJECTS.ISSUES_BY_PROJECT_NAME(projectName));
  return res.data;
};
