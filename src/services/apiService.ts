// services/apiService.ts
import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';

import type { Page } from '../pages/tenants/types/api';
import {
    scopeTenantPayload,
    scopeTenantResponse,
} from './tenantScope';

/* ============================================================
 * BASE URL
 * ============================================================ */

// Le backend expose toutes ses ressources sous /apicasa/v1/auth/**.
// En dev, Vite proxifie /apicasa vers http://localhost:8080
// (voir vite.config.js). On peut surcharger via VITE_API_URL.
const baseURL =
    (import.meta as ImportMeta & { env?: { VITE_API_URL?: string } })
        .env?.VITE_API_URL ?? '/apicasa/v1/auth';

const apiClient: AxiosInstance = axios.create({
    baseURL,
    headers: {
        'Content-Type': 'application/json',
    },
});

/* ============================================================
 * TYPES AUTH
 * ============================================================ */

export interface LoginCredentials {
    identifiant: string;
    password: string;
}

export interface LoginResponse {
    access_token: string;
    refresh_token?: string;
    message?: string;
}

/* ============================================================
 * INTERCEPTEURS
 * ============================================================ */

// Ajoute le token JWT à chaque requête.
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

// Gestion globale des erreurs.
apiClient.interceptors.response.use(
    (response) => response,
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            const isLoginRequest =
                error.config?.url?.includes('/user/login');

            if (
                !isLoginRequest &&
                window.location.pathname !== '/login'
            ) {
                localStorage.removeItem('token');
                localStorage.removeItem('refresh_token');
                window.location.href = '/login';
            }
        }
        return Promise.reject(error);
    }
);

/* ============================================================
 * SERVICE
 * ============================================================ */

export const apiService = {

    // ---------------------------------------------------------
    // TOKEN
    // ---------------------------------------------------------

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

    // ---------------------------------------------------------
    // AUTH
    // ---------------------------------------------------------

    async login(credentials: LoginCredentials): Promise<LoginResponse> {
        const response = await apiClient.post<LoginResponse>('/user/login', credentials);
        const data = response.data;

        if (data.access_token) {
            this.setToken(data.access_token);
        }
        if (data.refresh_token) {
            localStorage.setItem('refresh_token', data.refresh_token);
        }
        return data;
    },

    async logout(): Promise<void> {
        try {
            await apiClient.post('/user/logout', null);
        } finally {
            this.setToken(null);
            localStorage.removeItem('refresh_token');
        }
    },

    async getCurrentUser<T>(): Promise<T> {
        const response = await apiClient.get<T>('/user/me');
        return response.data;
    },

    // ---------------------------------------------------------
    // DASHBOARD (agrégats légers à partir des listes réelles)
    // ---------------------------------------------------------

    async getDashboard(
        suffix = ''
    ): Promise<Record<string, number>> {
        const [produits, employes, utilisateurs, ventes] =
            await Promise.all([
                apiService
                    .get<unknown[]>(`/produit${suffix}`)
                    .catch(() => []),
                apiService
                    .get<unknown[]>(`/employe${suffix}`)
                    .catch(() => []),
                apiService
                    .get<unknown[]>(`/user${suffix}`)
                    .catch(() => []),
                apiService
                    .get<unknown[]>(`/vente${suffix}`)
                    .catch(() => []),
            ]);

        return {
            produitsCount: produits.length,
            employesCount: employes.length,
            utilisateursCount: utilisateurs.length,
            ventesCount: ventes.length,
            ventesMoisCount: ventes.length,
        };
    },

    // ---------------------------------------------------------
    // CRUD GÉNÉRIQUE
    // ---------------------------------------------------------

    async get<T>(
        endpoint: string,
        params?: Record<string, unknown>
    ): Promise<T> {
        const response = await apiClient.get<T>(endpoint, { params });
        return scopeTenantResponse<T>(endpoint, response.data);
    },

    async post<T>(
        endpoint: string,
        data: unknown,
        config?: AxiosRequestConfig
    ): Promise<T> {
        const response = await apiClient.post<T>(
            endpoint,
            scopeTenantPayload(endpoint, data),
            config
        );
        return response.data;
    },

    async patch<T>(
        endpoint: string,
        data: unknown
    ): Promise<T> {
        const response = await apiClient.patch<T>(
            endpoint,
            scopeTenantPayload(endpoint, data)
        );
        return response.data;
    },

    async put<T>(
        endpoint: string,
        data: unknown
    ): Promise<T> {
        const response = await apiClient.put<T>(
            endpoint,
            scopeTenantPayload(endpoint, data)
        );
        return response.data;
    },

    async delete<T>(endpoint: string): Promise<T> {
        const response = await apiClient.delete<T>(endpoint);
        return response.data;
    },

    // ---------------------------------------------------------
    // UPLOAD
    // ---------------------------------------------------------

    async uploadFile(endpoint: string, file: File): Promise<unknown> {
        const formData = new FormData();
        formData.append('file', file);
        const response = await apiClient.post(endpoint, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // ---------------------------------------------------------
    // BLOB
    // ---------------------------------------------------------

    async getBlob(
        endpoint: string,
        params?: Record<string, unknown>
    ): Promise<Blob> {
        const response = await apiClient.get(endpoint, {
            params,
            responseType: 'blob',
        });
        return response.data as Blob;
    },
};

/* ============================================================
 * AIDE : transforme une liste envoyée sous forme de tableau
 * (la plupart des ressources backend) en objet Page<T>.
 * ============================================================ */

export function listToPage<T>(
    list: T[],
    page = 0,
    size = 20
): Page<T> {
    const totalElements = list.length;
    const totalPages = Math.max(
        1,
        Math.ceil(totalElements / size)
    );
    const start = page * size;
    const content = list.slice(start, start + size);

    return {
        content,
        totalElements,
        totalPages,
        number: page,
        size,
        first: page === 0,
        last: page >= totalPages - 1,
        empty: totalElements === 0,
    };
}

export default apiService;