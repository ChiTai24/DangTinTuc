import axios from "axios";
import { getToken, setToken, getRefreshToken, removeToken, removeRefreshToken } from "./storage";

const API_BASE = "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE,
});

// Queue logic for token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Thêm interceptor để tự động gắn token vào header
api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Thêm interceptor để xử lý lỗi toàn cục (ví dụ: token hết hạn)
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Nếu lỗi 401 (Unauthorized) và không phải là request refresh hay login
    if (error.response?.status === 401 && !originalRequest._retry && !originalRequest.url.includes("/users/login") && !originalRequest.url.includes("/users/refresh-token")) {
      
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = getRefreshToken();
      if (!refreshToken) {
        removeToken();
        removeRefreshToken();
        isRefreshing = false;
        return Promise.reject(error);
      }

      try {
        const res = await axios.post(`${API_BASE}/users/refresh-token`, { refreshToken });
        const { token } = res.data;
        
        setToken(token);
        processQueue(null, token);
        
        originalRequest.headers.Authorization = `Bearer ${token}`;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError, null);
        removeToken();
        removeRefreshToken();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }
    
    return Promise.reject(error);
  }
);

// USER
export const login = (data) => api.post("/users/login", data);
export const register = (data) => api.post("/users/register", data);
export const getUser = (id) => api.get(`/users/${id}`);
export const getUserProfile = () => api.get("/profile");
export const getProfile = () => api.get("/profile");
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const updateMe = (data) => api.put("/users/me", data);
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const getUserPosts = (userId) => api.get(`/users/${userId}/posts`);
export const requestVerification = (data) => api.post("/users/request-verification", data);

// POST
export const createPost = (data) => api.post("/posts", data);
export const getPosts = () => api.get("/posts");
export const getPostById = (id) => api.get(`/posts/${id}`);
export const updatePost = (id, data) => api.put(`/posts/${id}`, data);
export const deletePost = (id) => api.delete(`/posts/${id}`);

// ADMIN
export const adminGetPendingPosts = () => api.get("/admin/pending-posts");
export const adminGetPendingUsers = () => api.get("/admin/pending-verifications");
export const adminApprovePost = (id) => api.post(`/admin/posts/${id}/approve`);
export const adminRejectPost = (id) => api.post(`/admin/posts/${id}/reject`);
export const adminApproveUser = (id) => api.post(`/admin/users/${id}/approve`);
export const adminRejectUser = (id) => api.post(`/admin/users/${id}/reject`);
export const adminGetAllPosts = () => api.get("/admin/all-posts");
export const adminGetHistory = () => api.get("/admin/history");
export const adminCreateCategory = (data) => api.post("/categories", data);
export const adminDeleteCategory = (id) => api.delete(`/categories/${id}`);

// CATEGORY
export const getCategories = () => api.get("/categories");

// SUGGESTIONS
export const getSuggestions = () => api.get("/suggestions");

// FAVORITE
export const toggleFavorite = (postId) => api.post(`/favorites/${postId}`);
export const getFavorites = () => api.get("/favorites");
export const getFavoritesByUser = (userId) => api.get("/favorites");

// COMMENT
export const addPostComment = (postId, content) => api.post(`/comments/${postId}`, { content });
export const addComment = (data) => api.post(`/comments/${data.postId}`, { content: data.content });
export const getCommentsByPost = (postId) => api.get(`/comments/${postId}`);
export const updateComment = (id, content) => api.patch(`/comments/${id}`, { content });
export const deleteComment = (id) => api.delete(`/comments/${id}`);
