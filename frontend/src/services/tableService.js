// src/services/tableService.js

import api from "./api";


/**
 * Create Table
 */
export const createTable = async (data, token) => {
  try {

    const response = await api.post("/owner/tables", data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to create table";
  }
};



/**
 * Get All Tables
 */
export const getTables = async (token) => {
  try {

    const response = await api.get("/owner/tables", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch tables";
  }
};



/**
 * Get Table by ID
 */
export const getTableById = async (id, token) => {
  try {

    const response = await api.get(`/owner/tables/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch table";
  }
};



/**
 * Update Table
 */
export const updateTable = async (id, data, token) => {
  try {

    const response = await api.put(`/owner/tables/${id}`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to update table";
  }
};



/**
 * Delete Table
 */
export const deleteTable = async (id, token) => {
  try {

    const response = await api.delete(`/owner/tables/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to delete table";
  }
};