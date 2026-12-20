import api from "./axios";

export const resendVerification = (email) =>
    api.post("/api/auth/resend-verification", { email });

export const forgotPassword = (email) =>
    api.post('/api/auth/forgot-password',{email});

export const resetPassword = (token,password)=>
    api.post('/api/auth/reset-password/${token}',{password});