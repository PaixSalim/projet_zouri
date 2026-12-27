// services/apiService.ts
import axios, { AxiosInstance, AxiosError, AxiosRequestConfig } from 'axios';

import type { Page } from '../pages/tenants/types/api';
import {
    getTenantCasaId,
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

// Ajoute le token JWT et la Casa ciblée à chaque requête.
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        const casaId = getTenantCasaId();
        if (casaId != null && !config.headers['X-Casa-ID']) {
            config.headers['X-Casa-ID'] = String(casaId);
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
                error.config?.url?.includes('/users/login');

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

const dashboardEnCours = new Map<string, Promise<Record<string, unknown>>>();

async function chargerDashboard(
    casaId?: number | null
): Promise<Record<string, unknown>> {
    const params =
            casaId != null ? { casaId } : undefined;

        const [
            clients,
            fournisseurs,
            produits,
            employes,
            utilisateurs,
            ventes,
            commandes,
            alertes,
        ] = await Promise.all([
            apiService
                .getList<unknown>('/clients', params)
                .catch(() => []),
            apiService
                .getList<unknown>('/fournisseurs', params)
                .catch(() => []),
            casaId != null
                ? apiService
                      .getList<unknown>('/produits', params)
                      .catch(() => [])
                : Promise.resolve([]),
            apiService
                .getList<unknown>('/rh/employes', params)
                .catch(() => []),
            apiService
                .getList<unknown>('/users/all', params)
                .catch(() => []),
            apiService
                .getList<unknown>('/ventes', params)
                .catch(() => []),
            apiService
                .getList<unknown>('/commandes-fournisseur', params)
                .catch(() => []),
            casaId != null
                ? apiService
                      .getList<unknown>('/stocks/alertes', params)
                      .catch(() => [])
                : Promise.resolve([]),
        ]);

        type VenteLike = {
            id: number;
            codeVente?: string;
            dateVente?: string;
            montantTotal?: number | null;
            statutVente?: string;
            statutLabel?: string;
            nomClient?: string | null;
            client?: { nomClient?: string } | null;
        };

        const ventesList = ventes as VenteLike[];
        const now = new Date();

        const caTotal = ventesList
            .filter((v) => v.statutVente !== 'ANNULEE')
            .reduce(
                (sum, v) => sum + (v.montantTotal ?? 0),
                0
            );

        const ventesMois = ventesList.filter((v) => {
            if (!v.dateVente) {
                return false;
            }
            const date = new Date(v.dateVente);
            return (
                date.getMonth() === now.getMonth() &&
                date.getFullYear() === now.getFullYear()
            );
        });

        const caMois = ventesMois
            .filter((v) => v.statutVente !== 'ANNULEE')
            .reduce(
                (sum, v) => sum + (v.montantTotal ?? 0),
                0
            );

        const dernieresVentes = ventesList
            .slice()
            .sort((a, b) => {
                const da = a.dateVente
                    ? new Date(a.dateVente).getTime()
                    : 0;
                const db = b.dateVente
                    ? new Date(b.dateVente).getTime()
                    : 0;
                return db - da;
            })
            .slice(0, 10)
            .map((v) => ({
                id: v.id,
                codeVente: v.codeVente ?? '',
                dateVente: v.dateVente ?? '',
                client: v.nomClient ?? v.client?.nomClient ?? null,
                montantTotal: v.montantTotal ?? 0,
                statut: v.statutVente ?? '',
                statutLabel: v.statutLabel ?? '',
            }));

        const commandesEnAttente = (
            commandes as Array<{ etatCom?: string }>
        ).filter(
            (c) =>
                // Commandes pas encore entièrement livrées
                ['BROUILLON', 'CONFIRME', 'ENVOYE', 'PARTIELLEMENT_RECU'].includes(
                    c.etatCom ?? ''
                )
        ).length;

        return {
            clientsCount: clients.length,
            fournisseursCount: fournisseurs.length,
            produitsCount: produits.length,
            employesCount: employes.length,
            utilisateursCount: utilisateurs.length,
            ventesCount: ventesList.length,

            chiffreAffairesTotal: caTotal,
            chiffreAffairesMois: caMois,
            ventesMoisCount: ventesMois.length,

            produitsEnAlerte: alertes.length,
            commandesEnAttente,

            dernieresVentes,
        };
}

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
        const response = await apiClient.post<LoginResponse>('/users/login', credentials);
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
        const token = this.getToken();
        // La session locale s'arrête tout de suite, même si le serveur est lent ou en veille.
        // Le jeton est transmis explicitement pour être révoqué côté serveur.
        this.setToken(null);
        localStorage.removeItem('refresh_token');
        if (token) {
            await apiClient.post('/users/logout', null, {
                headers: { Authorization: `Bearer ${token}` },
            });
        }
    },

    async getCurrentUser<T>(): Promise<T> {
        const response = await apiClient.get<T>('/users/me');
        return response.data;
    },

    // ---------------------------------------------------------
    // DASHBOARD (agrégats légers à partir des listes réelles)
    // ---------------------------------------------------------

    async getDashboard(
        casaId?: number | null
    ): Promise<Record<string, unknown>> {
        // Un seul chargement à la fois par entreprise : évite les doubles
        // appels (StrictMode, synchronisation du casaId au démarrage…).
        const key = String(casaId ?? 'all');
        const enCours = dashboardEnCours.get(key);
        if (enCours) {
            return enCours;
        }
        const promesse = chargerDashboard(casaId).finally(() =>
            dashboardEnCours.delete(key)
        );
        dashboardEnCours.set(key, promesse);
        return promesse;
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

    async getList<T>(
        endpoint: string,
        params?: Record<string, unknown>
    ): Promise<T[]> {
        const response = await apiClient.get<unknown>(endpoint, {
            params: { page: 0, size: 1000, ...params },
        });

        const data = scopeTenantResponse<unknown>(
            endpoint,
            response.data
        );

        if (Array.isArray(data)) {
            return data as T[];
        }

        if (
            data != null &&
            typeof data === 'object' &&
            Array.isArray(
                (data as Record<string, unknown>).content
            )
        ) {
            return (data as Record<string, unknown>)
                .content as T[];
        }

        return [];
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