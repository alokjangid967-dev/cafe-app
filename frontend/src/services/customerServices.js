import api from "./api";


/**
 * Get Menu Items (Customer)
 * supports filters:
 * search
 * available
 * category
 * minPrice
 * maxPrice
 */

export const getCustomerMenuItems = async (
  userId,
  {
    search = "",
    available = true,
    category = "",
    minPrice = "",
    maxPrice = "",
  } = {}
) => {
  try {

    let query = `/customer/menuitem/${userId}?`;

    if (search) {
      query += `search=${search}&`;
    }

    if (category) {
      query += `category=${category}&`;
    }

    if (available !== undefined) {
      query += `available=${available}&`;
    }

    if (minPrice) {
      query += `minPrice=${minPrice}&`;
    }

    if (maxPrice) {
      query += `maxPrice=${maxPrice}&`;
    }

    const response = await api.get(query);

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch menu items";
  }
};



/**
 * Place Order (Customer)
 */
export const createCustomerOrder = async (data) => {
  try {

    const response = await api.post("/customer/orders", data);

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to place order";
  }
};



/**
 * Get Orders by Table
 */
export const getCustomerOrdersByTable = async (tableId) => {
  try {

    const response = await api.get(`/customer/orders/${tableId}`);

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch orders";
  }
};



/**
 * Get Order Details
 */
export const getCustomerOrderDetails = async (orderId) => {
  try {

    const response = await api.get(`/customer/orders/details/${orderId}`);

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch order details";
  }
};