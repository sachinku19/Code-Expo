import axios from "axios";

const API = axios.create({
  baseURL: `${import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"}/api/social`
});

const getHeaders = () => {
  const token = localStorage.getItem("token");
  if (!token || token === "null" || token === "undefined") {
    return { headers: {} };
  }
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};

export const toggleFollowUser = async (userId) => {
  const response = await API.post(`/follow/${userId}`, {}, getHeaders());
  return response.data;
};

export const removeFollower = async (userId) => {
  const response = await API.delete(`/follower/${userId}`, getHeaders());
  return response.data;
};

export const getFollowers = async (userId) => {
  const response = await API.get(`/followers/${userId}`, getHeaders());
  return response.data;
};

export const getFollowing = async (userId) => {
  const response = await API.get(`/following/${userId}`, getHeaders());
  return response.data;
};

export const toggleLikeRoom = async (roomId) => {
  const response = await API.post(`/rooms/${roomId}/like`, {}, getHeaders());
  return response.data;
};

export const toggleBookmarkRoom = async (roomId) => {
  const response = await API.post(`/rooms/${roomId}/bookmark`, {}, getHeaders());
  return response.data;
};

export const getRoomSocialStats = async (roomId) => {
  try {
    const response = await API.get(`/rooms/${roomId}/stats`, getHeaders());
    return response.data;
  } catch {
    const response = await API.get(`/room-stats/${roomId}`, getHeaders());
    return response.data;
  }
};

export const getTrendingRooms = async (limit = 10) => {
  const response = await API.get(`/trending-rooms?limit=${limit}`, getHeaders());
  return response.data;
};

export const getSocialFeed = async (page = 1, limit = 10) => {
  const response = await API.get(`/feed?page=${page}&limit=${limit}`, getHeaders());
  return response.data;
};

export const getDeveloperSuggestions = async (limit = 10) => {
  const response = await API.get(`/suggestions?limit=${limit}`, getHeaders());
  return response.data;
};

export const getNotifications = async (page = 1, limit = 10) => {
  const response = await API.get(`/notifications?page=${page}&limit=${limit}`, getHeaders());
  return response.data;
};

export const markNotificationsRead = async (notificationId = null) => {
  const body = notificationId ? { notificationId } : {};
  const response = await API.post("/notifications/read", body, getHeaders());
  return response.data;
};

export const deleteNotifications = async () => {
  const response = await API.delete("/notifications", getHeaders());
  return response.data;
};

export const getLikedRooms = async () => {
  const response = await API.get("/rooms/liked", getHeaders());
  return response.data;
};

export const getBookmarkedRooms = async () => {
  const response = await API.get("/rooms/bookmarked", getHeaders());
  return response.data;
};

export const searchUsers = async (query) => {
  const response = await API.get(`/users/search?q=${query}`, getHeaders());
  return response.data;
};

export const reportUser = async (userId, reason, details, evidenceType, evidenceId = "") => {
  const response = await API.post(`/users/${userId}/report`, { reason, details, evidenceType, evidenceId }, getHeaders());
  return response.data;
};

export const getUserPublicProfile = async (userId, year) => {
  const url = year && year !== "last12" ? `/users/profile/${userId}?year=${year}` : `/users/profile/${userId}`;
  const response = await API.get(url, getHeaders());
  return response.data;
};

export const getLeaderboard = async () => {
  const response = await API.get("/leaderboard", getHeaders());
  return response.data;
};

export const createPost = async (postData) => {
  const response = await API.post("/posts", postData, getHeaders());
  return response.data;
};

export const getPosts = async (page = 1, limit = 10, authorId = null, search = "", { before = null, signal } = {}) => {
  const params = { limit };
  if (before) {
    params.before = before;
  } else {
    params.page = page;
  }
  if (authorId) params.author = authorId;
  if (search) params.search = search;

  const response = await API.get("/posts", {
    ...getHeaders(),
    params,
    ...(signal ? { signal } : {})
  });
  return response.data;
};

export const getPostById = async (postId) => {
  const response = await API.get(`/posts/${postId}`, getHeaders());
  return response.data;
};

export const toggleLikePost = async (postId) => {
  const response = await API.post(`/posts/${postId}/like`, {}, getHeaders());
  return response.data;
};

export const addCommentPost = async (postId, text, commentId = null) => {
  const response = await API.post(`/posts/${postId}/comment`, { text, commentId, parentCommentId: commentId }, getHeaders());
  return response.data;
};

export const toggleLikeCommentPost = async (postId, commentId) => {
  const response = await API.post(`/posts/${postId}/comments/${commentId}/like`, {}, getHeaders());
  return response.data;
};

export const deleteCommentPost = async (postId, commentId) => {
  const response = await API.delete(`/posts/${postId}/comments/${commentId}`, getHeaders());
  return response.data;
};

export const deletePost = async (postId) => {
  const response = await API.delete(`/posts/${postId}`, getHeaders());
  return response.data;
};

export const createStory = async (storyData) => {
  const response = await API.post("/stories", storyData, getHeaders());
  return response.data;
};

export const getStories = async () => {
  const response = await API.get("/stories", getHeaders());
  return response.data;
};

export const deleteStory = async (storyId) => {
  const response = await API.delete(`/stories/${storyId}`, getHeaders());
  return response.data;
};

export const toggleLikeStory = async (storyId) => {
  const response = await API.post(`/stories/${storyId}/like`, {}, getHeaders());
  return response.data;
};

export const addCommentStory = async (storyId, text) => {
  const response = await API.post(`/stories/${storyId}/comment`, { text }, getHeaders());
  return response.data;
};

export const updateStatus = async (status) => {
  const response = await API.post("/status", { status }, getHeaders());
  return response.data;
};

export const getNetworkAnalytics = async () => {
  const response = await API.get("/analytics", getHeaders());
  return response.data;
};
