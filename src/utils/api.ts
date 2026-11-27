import axios from "axios";

export const api = axios.create({
    // baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
    withXSRFToken: true,
    xsrfCookieName: 'XSRF-TOKEN',
    xsrfHeaderName: 'X-XSRF-TOKEN',
});

let inFlight: Promise<void> | null = null;

async function refreshCsrf(): Promise<void> {
    if (!inFlight) {
        inFlight = api.get('/api/jwt/csrf')
            .finally(() => {
                inFlight = null;
            });
    }
    return inFlight;
}

api.interceptors.response.use(
    res => res,
    async error => {
        const original = error.config;

        if (error.response?.status === 419) {
            console.log('csrf mismatch');
            if (!original._retry) {
                console.log('retrying request');
                original._retry = true;
                await refreshCsrf();
                console.log('api.config', error.config)
                return api(original);
            } else {
                console.log('has already retried');
            }
        }

        return Promise.reject(error);
    }
);
