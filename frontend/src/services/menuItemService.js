// src/services/menuItemService.js

import api from "./api";


/**
 * Create Menu Item
 */
export const createMenuItem = async (formData, token) => {
  try {

    const response = await api.post("/owner/menuitems", formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to create menu item";
  }
};



/**
 * Get All Menu Items
 */
export const getMenuItems = async (token) => {
  try {

    const response = await api.get("/owner/menuitems", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch menu items";
  }
};



/**
 * Get Menu Item by ID
 */
export const getMenuItemById = async (id, token) => {
  try {

    const response = await api.get(`/owner/menuitems/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch menu item";
  }
};



/**
 * Update Menu Item
 */
export const updateMenuItem = async (id, formData, token) => {
  try {

    const response = await api.put(`/owner/menuitems/${id}`, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "multipart/form-data",
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to update menu item";
  }
};



/**
 * Delete Menu Item
 */
export const deleteMenuItem = async (id, token) => {
  try {

    const response = await api.delete(`/owner/menuitems/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to delete menu item";
  }
};