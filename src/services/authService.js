/**
 * Authentication Service
 * 
 * Handles user login and registration API calls.
 * Communicates with backend auth endpoints using axios instance.
 */

import { apiInstance, API_ENDPOINTS } from "../utils/apiInstance";

export const loginUser = async (data) => {
  const res = await apiInstance.post(API_ENDPOINTS.AUTH.LOGIN, data);
  return res.data;
};

export const registerUser = async (payload, config = {}) => {
  const res = await apiInstance.post(API_ENDPOINTS.AUTH.REGISTER, payload, config);
  return res.data;
};