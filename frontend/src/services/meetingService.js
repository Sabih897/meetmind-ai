import api from './api';

export const createMeeting = (formData) =>
  api.post('/meetings', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const listMeetings = (params) => api.get('/meetings', { params });
export const getMeeting = (id) => api.get(`/meetings/${id}`);
export const deleteMeeting = (id) => api.delete(`/meetings/${id}`);
export const getDashboardStats = () => api.get('/meetings/stats');
