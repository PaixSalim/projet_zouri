// services/apiService.ts
import axios, { AxiosInstance, AxiosError } from 'axios';
import { Page } from '../pages/tenants/types/api';
import { TypePlan } from "../pages/tenants/types/abonnement";

type ImportMetaEnv = {
    readonly VITE_API_URL?: string;
};

const baseURL = (import.meta as ImportMeta & { env?: ImportMetaEnv }).env?.VITE_API_URL ?? '';

const apiClient: AxiosInstance = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
});

/* ============================================================ 
* TYPES AUTH * 
============================================================ */ 

export interface LoginCredentials { 
    identifiant: string;
     password: string;
}

export interface LoginResponse { 
    access_token: string; 
    refresh_token?: string; 
    message?: string; 
}

// Intercepteur pour ajouter le token JWT
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Intercepteur pour gérer les erreurs globales
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            // Rediriger vers la page de login
             const isLoginRequest =
                error.config?.url?.includes(
                    '/users/login'
                );

            if (
                !isLoginRequest &&
                window.location.pathname !== '/login'
            ) {
                localStorage.removeItem('token');
                localStorage.removeItem('refresh_token');

                window.location.href =
                    '/login';
            }
        }
        return Promise.reject(error);
    }
);

export const apiService = {

    //TOKEN
    setToken(token: string | null): void { 
        if (token) { 
            localStorage.setItem('token', token);
         } else { 
            localStorage.removeItem('token'); 
        } 
    }, 
    getToken(): string | null { 
        return localStorage.getItem('token'); 
    },

    //LOGIN
    async login( credentials: LoginCredentials ): Promise<LoginResponse> { 
        const response = await apiClient.post<LoginResponse>( '/users/login', credentials ); 
        const data = response.data; 
        if (data.access_token) { 
            this.setToken(data.access_token); 
        } 
        if (data.refresh_token) { 
            localStorage.setItem( 'refresh_token', data.refresh_token ); 
        } 
        return data; 
    }, 
    
    async logout(): Promise<void> { 
        try { 
            await apiClient.post( '/users/logout', null ); 
        } 
        finally { 
            this.setToken(null);
            localStorage.removeItem('refresh_token'); 
        } 
    }, 
    
    async getCurrentUser<T>(): Promise<T> { 
        const response = await apiClient.get<T>('/users/me'); 
        return response.data; 
    },

    async getDashboard<T = unknown>(
        params: string = ''
    ): Promise<T> {

        const response =
            await apiClient.get<T>(
                `/dashboard${params}`
            );

        return response.data;
    },

    // Méthode générique GET avec pagination
    async getPaginated<T>(endpoint: string, params: { page?: number; size?: number; q?: string } = {}): Promise<Page<T>> {
        try {
            const response = await apiClient.get<Page<T>>(endpoint, {params});
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Méthode générique GET
    async get<T>(endpoint: string, params?: Record<string, unknown>): Promise<T> {
        try {
            const response = await apiClient.get<T>(endpoint, {params});
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Méthode générique POST
    async post<T>(
        endpoint: string,
        data: unknown,
        config?: { 
            params?: Record<string, unknown>;
            headers?: Record<string, string> }
    ): Promise<T> {
        try {
            const response = await apiClient.post<T>(endpoint, data, config);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Méthode générique PUT/PATCH
    async patch<T>(endpoint: string, data: unknown): Promise<T> {
        try {
            const response = await apiClient.patch<T>(endpoint, data);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Méthode générique DELETE
    async delete<T>(endpoint: string): Promise<T> {
        try {
            const response = await apiClient.delete<T>(endpoint);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Méthode pour upload un fichier (logo)
    async uploadFile(endpoint: string, file: File): Promise<unknown> {
        const formData = new FormData();
        formData.append('file', file);
        try {
            const response = await apiClient.post(endpoint, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    
};

export default apiService;