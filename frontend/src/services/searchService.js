import api from './api';

export const search = (q, type = 'all') => api.get('/search', { params: { q, type } });
