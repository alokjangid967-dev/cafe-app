// src/services/orderService.js

import api from "./api";


/**
 * Get All Orders (Owner)
 */
export const getOrders = async (token) => {
  try {

    const response = await api.get("/owner/orders", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch orders";
  }
};



/**
 * Get Order by ID
 */
export const getOrderById = async (id, token) => {
  try {

    const response = await api.get(`/owner/orders/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch order";
  }
};



/**
 * Update Order Status
 */
export const updateOrderStatus = async (id, data, token) => {
  try {

    const response = await api.put(`/owner/orders/${id}`, data, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to update order status";
  }
};



/**
 * Delete Order
 */
export const deleteOrder = async (id, token) => {
  try {

    const response = await api.delete(`/owner/orders/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to delete order";
  }
};