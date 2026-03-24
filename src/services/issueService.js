/**
 * Issue Service
 * 
 * Provides CRUD operations for issues. Handles fetching issues by owner, assignee, or project,
 * creating and updating issues, and managing issue deletion. Core service for issue management.
 */

import { apiInstance, API_ENDPOINTS } from "../utils/apiInstance";

export const getIssuesByOwner = async (ownerId) => {
  const res = await apiInstance.get(API_ENDPOINTS.ISSUES.BY_OWNER(ownerId));
  return res.data;
};

export const getAllIssues = async () => {
  const res = await apiInstance.get(API_ENDPOINTS.ISSUES.LIST);
  return res.data;
};

export const getIssueById = async (id) => {
  const res = await apiInstance.get(API_ENDPOINTS.ISSUES.BY_ID(id));
  return res.data;
};

export const createIssue = async (payload) => {
  const res = await apiInstance.post(API_ENDPOINTS.ISSUES.CREATE, payload);
  return res.data;
};

export const updateIssue = async (id, payload) => {
  const res = await apiInstance.put(API_ENDPOINTS.ISSUES.UPDATE(id), payload);
  return res.data;
};

export const getIssuesByProjectId = async (projectId) => {
  const res = await apiInstance.get(API_ENDPOINTS.ISSUES.BY_PROJECT(projectId));
  return res.data;
};

export const getIssuesByAssignee = async (assigneeId) => {
  const res = await apiInstance.get(API_ENDPOINTS.ISSUES.BY_ASSIGNEE(assigneeId));
  return res.data;
};

export const deleteIssuesByProjectId = async (projectId) => {
  const res = await apiInstance.delete(API_ENDPOINTS.ISSUES.DELETE_BY_PROJECT(projectId));
  return res.data;
};