import api from "./axios";

export const createShortUrl = (fullUrl) => api.post("/api/urls", { fullUrl });

export const updateAlias = (id, customAlias) =>
    api.patch(`/api/urls/${id}/alias`, { customAlias });

// Returns { urls, stats, pagination } for one page
export const getMyUrls = ({ page = 1, limit = 10 } = {}) =>
    api.get("/api/urls", { params: { page, limit } });

export const getUrlAnalytics = (id, days = 30) =>
    api.get(`/api/urls/${id}/analytics`, { params: { days } });

export const deleteUrl = (id) => api.delete(`/api/urls/${id}`);