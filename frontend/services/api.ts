import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Important for HTTPOnly cookies
});

// Response interceptor for token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Attempt to refresh the token using HTTPOnly refresh_token cookie
        await axios.post(
          `${API_URL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        
        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        // Refresh token failed or expired
        if (typeof window !== "undefined") {
          const currentPath = window.location.pathname;
          const isPublicAuthPage = currentPath.startsWith("/login") || 
                                   currentPath.startsWith("/register") || 
                                   currentPath.startsWith("/forgot-password") || 
                                   currentPath.startsWith("/reset-password") || 
                                   currentPath === "/";
          if (!isPublicAuthPage) {
            window.location.href = "/login";
          }
        }
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
