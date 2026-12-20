import api from "./axios";

export const createShortUrl = (fullUrl, customAlias) =>
    api.post("/api/urls", { fullUrl, ...(customAlias ? { customAlias } : {}) });

export const getMyUrls = () => api.get("/api/urls");