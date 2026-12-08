import axios from "axios";

const API = axios.create({
  baseURL: `${import.meta.env.VITE_BACKEND_URL || "http://localhost:5000"}/api/direct-messages`
});

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    headers: {
      Authorization: `Bearer ${token}`
    }
  };
};

export const getConversations = async () => {
  const response = await API.get("/conversations", getHeaders());
  return response.data;
};

export const getChatHistory = async (userId, { before = null, limit = 30, signal } = {}) => {
  const params = { limit };
  if (before) params.before = before;
  const response = await API.get(`/chat/${userId}`, {
    ...getHeaders(),
    params,
    ...(signal ? { signal } : {})
  });
  return response.data;
};

export const sendDirectMessage = async (recipientId, message, fileType, fileUrl, fileName) => {
  const response = await API.post("/send", { recipientId, message, fileType, fileUrl, fileName }, getHeaders());
  return response.data;
};

export const sendDirectMessageAttachment = async (formData) => {
  const token = localStorage.getItem("token");
  const response = await API.post("/send-attachment", formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data"
    }
  });
  return response.data;
};

export const deleteDirectMessage = async (messageId, mode = "me") => {
  const response = await API.delete(`/delete/${messageId}`, {
    ...getHeaders(),
    data: { mode }
  });
  return response.data;
};

export const clearChatHistory = async (chatId) => {
  const response = await API.delete(`/clear/${chatId}`, getHeaders());
  return response.data;
};

export const editDirectMessage = async (messageId, text) => {
  const response = await API.put(`/edit/${messageId}`, { text }, getHeaders());
  return response.data;
};

export const createGroupChat = async (formData) => {
  const token = localStorage.getItem("token");
  const response = await API.post("/group/create", formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data"
    }
  });
  return response.data;
};

export const blockUser = async (userId) => {
  const response = await API.post(`/block/${userId}`, {}, getHeaders());
  return response.data;
};

export const unblockUser = async (userId) => {
  const response = await API.post(`/unblock/${userId}`, {}, getHeaders());
  return response.data;
};

export const deleteGroupChat = async (groupId) => {
  const response = await API.delete(`/group/${groupId}`, getHeaders());
  return response.data;
};

export const addGroupMember = async (groupId, userId) => {
  const response = await API.post(`/group/${groupId}/members/add`, { userId }, getHeaders());
  return response.data;
};

export const removeGroupMember = async (groupId, userId) => {
  const response = await API.post(`/group/${groupId}/members/remove`, { userId }, getHeaders());
  return response.data;
};

export const updateGroupChat = async (groupId, formData) => {
  const token = localStorage.getItem("token");
  const response = await API.put(`/group/${groupId}/update`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data"
    }
  });
  return response.data;
};

export const promoteGroupAdmin = async (groupId, userId) => {
  const response = await API.post(`/group/${groupId}/admin/promote`, { userId }, getHeaders());
  return response.data;
};

export const demoteGroupAdmin = async (groupId, userId) => {
  const response = await API.post(`/group/${groupId}/admin/demote`, { userId }, getHeaders());
  return response.data;
};
