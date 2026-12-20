import axios from 'axios'

const api = axios.create({
    baseURL:import.meta.env.VITE_API_URL ?? "" ,
    withCredentials:true,
})


const NO_REFRESH = ["/api/auth/login", "/api/auth/register", "/api/auth/refresh"];

let refreshPromise = null;

const refreshSession = () =>{
    if(!refreshPromise){
        refreshPromise = api
            .post('/api/auth/refresh')
            .finally(()=>{
                refreshPromise = null;
            })
    }
    return refreshPromise
}

api.interceptors.response.use((response)=>response,
async(error)=>{
    const original = error.config;
    const status = error.response?.status;
    

     const skip =
            status !== 401 ||
            !original ||
            original._retry ||
            NO_REFRESH.some((path) => original.url?.startsWith(path));

        if (skip) return Promise.reject(error);

   original._retry = true;
        try {
            await refreshSession();
            return api(original);
        } catch {
        
            window.dispatchEvent(new Event("auth:expired"));
            return Promise.reject(error);
        }
    }
);

export const getErrorMessage = (error) => {
    if (!error.response) return "Can't reach the server. Check your connection.";
    return error.response.data?.message || "Something went wrong. Please try again.";
};

export default api;
