import api from './api';

export const getChatHistory = (meetingId) => api.get(`/chat/${meetingId}/messages`);
export const askQuestion = (meetingId, question) =>
  api.post(`/chat/${meetingId}/ask`, { question });
