import api from "./axios";

export const resendVerification = (identifier) =>
    api.post("/api/auth/resend-verification", { identifier, email: identifier });

export const verifyEmail = (token) =>
    api.get(`/api/auth/profileverify/${token}`);

export const forgotPassword = (email) =>
    api.post('/api/auth/forgot-password',{email});


export const resetPassword = (token, password) =>
    api.post(`/api/auth/reset-password/${token}`, { password });