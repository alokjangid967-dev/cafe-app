import api from "./api";


/**
 * Get Dashboard Stats (Owner)
 */
export const getDashboardStats = async (token) => {
  try {

    const response = await api.get("/owner/dashboard/stats", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    return response.data;

  } catch (error) {
    throw error.response?.data?.message || "Failed to fetch dashboard stats";
  }
};