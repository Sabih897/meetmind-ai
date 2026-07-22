import api from './api';

export const getFollowUpEmail = (meetingId) => api.get(`/export/${meetingId}/follow-up-email`);

/**
 * PDF downloads need the raw Blob (not JSON), and must carry the
 * Authorization header manually since this bypasses the normal
 * withCredentials/browser-navigation download flow.
 */
export const downloadMeetingPdf = async (meetingId, title) => {
  const response = await api.get(`/export/${meetingId}/pdf`, { responseType: 'blob' });

  const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${(title || 'meeting').replace(/[^a-z0-9]/gi, '_')}_report.pdf`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
};
