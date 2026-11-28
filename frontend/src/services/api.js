import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://cafe-app-ve2z.onrender.com";

const api = axios.create({
  baseURL: `${API_BASE_URL}/api`,
  withCredentials: true,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // if (error.response && error.response.status === 401) {
    //   Alert.alert(
    //     "Session Expired",
    //     "Your session has expired. Please log in again.",
    //     [
    //       {
    //         text: "OK",
    //         onPress: () => {
    //           resetRoot(); // Navigate to GetStarted
    //         },
    //       },
    //     ]
    //   );
    // }
    return Promise.reject(error);
  },
);

export default api;
