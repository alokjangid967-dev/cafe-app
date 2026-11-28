// src/services/categoryService.js

import api from "./api";


/**
 * Get All Categories
 */
export const getCategories = async (token) => {
  try {

    const response = await api.get("/owner/categories", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch categories";
  }
};



/**
 * Create Category
 */
export const createCategory = async (data, token) => {
  try {

    const response = await api.post("/owner/categories", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to create category";
  }
};



/**
 * Update Category
 */
export const updateCategory = async (id, data, token) => {
  try {

    const response = await api.put(`/owner/categories/${id}`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to update category";
  }
};



/**
 * Delete Category
 */
export const deleteCategory = async (id, token) => {
  try {

    const response = await api.delete(`/owner/categories/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to delete category";
  }
};