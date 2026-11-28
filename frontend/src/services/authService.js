// src/services/authService.js

import api from "./api";

/**
 * Register User
 */
export const registerUser = async (formData) => {
  try {
    const response = await api.post("/owner/auth/register", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;
  } catch (error) {

    const errorData = error.response?.data || { message: "Registration failed" };

    throw errorData;
  }
};


/**
 * Login User
 */
export const loginUser = async (data) => {
  try {
    const response = await api.post("/owner/auth/login", data);

    return response.data;
  } catch (error) {
    throw error.response?.data || "Login failed";
  }
};


/**
 * Get Profile
 */
export const getUserProfile = async (token) => {
  try {
    const response = await api.get("/owner/auth/profile", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;
  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch profile";
  }
};


/**
 * Logout
 */
export const logoutUser = async () => {
  try {
    const response = await api.post("/owner/auth/logout");

    return response.data;
  } catch (error) {
    throw error.response?.data?.message || "Logout failed";
  }
};  