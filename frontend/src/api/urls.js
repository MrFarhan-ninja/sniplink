import api from "./axios";

export const createShortUrl = (fullUrl) => api.post("/api/urls", { fullUrl });

export const updateAlias = (id, customAlias) =>
    api.patch(`/api/urls/${id}/alias`, { customAlias });

export const getMyUrls = () => api.get("/api/urls");