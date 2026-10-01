
import apiService from '../../../services/apiService';
import {
    CasaDTO,
    Casa,
    CasaStats,
    TenantProvisioningRequest,
    SelfRegistrationRequest
} from '../types/casa';
import { TypePlan, Plan, Abonnement } from '../types/abonnement';
import { Page, ApiResponse } from '../types/api';

// Endpoints
const CASA_ENDPOINT = '/casas';
const ADMIN_TENANTS_ENDPOINT = '/casas/admin/tenants';
const SELF_REGISTRATION_ENDPOINT = '/casas/tenants/self-registration';
const SEARCH_ENDPOINT = '/casas/search';
const STATS_ENDPOINT = '/casas/stats';
const USER_CASA_ENDPOINT = '/casas/user-casa';

export const tenantService = {
    
    // Récupérer toutes les casas (avec pagination)
    getAll: (page: number = 0, size: number = 20): Promise<Page<CasaDTO>> => {
        return apiService.getPaginated<CasaDTO>(CASA_ENDPOINT, { page, size });
    },

    // Rechercher des casas
    search: (q: string, page: number = 0, size: number = 20): Promise<Page<CasaDTO>> => {
        return apiService.getPaginated<CasaDTO>(SEARCH_ENDPOINT, { q, page, size });
    },

    // Récupérer une casa par ID
    getById: (id: number): Promise<CasaDTO> => {
        return apiService.get<CasaDTO>(`${CASA_ENDPOINT}/${id}`);
    },

    // Récupérer une casa par code
    getByCode: (code: string): Promise<CasaDTO> => {
        return apiService.get<CasaDTO>(`${CASA_ENDPOINT}/code/${code}`);
    },

    // Récupérer la casa de l'utilisateur
    getUserCasa: (): Promise<CasaDTO> => {
        return apiService.get<CasaDTO>(USER_CASA_ENDPOINT);
    },

    // Créer une casa
    /*create: (casaDTO: Partial<CasaDTO>): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(CASA_ENDPOINT, casaDTO);
    },*/

    // Mettre à jour une casa (PATCH)
    update: (id: number, casaDTO: Partial<CasaDTO>): Promise<CasaDTO> => {
        return apiService.patch<CasaDTO>(`${CASA_ENDPOINT}/${id}`, casaDTO);
    },

    // Supprimer une casa (soft delete)
    delete: (id: number): Promise<void> => {
        return apiService.delete<void>(`${CASA_ENDPOINT}/${id}`);
    },

    // Provisioning par admin
    provisionByAdmin: (request: TenantProvisioningRequest, typePlan: TypePlan): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(ADMIN_TENANTS_ENDPOINT, request, {
            params: { typePlan },
        });
    },

    // Auto-inscription
    selfRegister: (request: SelfRegistrationRequest, typePlan: TypePlan): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(SELF_REGISTRATION_ENDPOINT, request, {
            params: { typePlan },
        });
    },

    // Upload un logo
    uploadLogo: (id: number, file: File): Promise<void> => {
        return apiService.uploadFile(`${CASA_ENDPOINT}/${id}/logo`, file) as Promise<void>;
    },

    // Récupérer un logo
    getLogo: (id: number): Promise<Blob> => {
        return apiService.get<Blob>(`${CASA_ENDPOINT}/${id}/logo`, {
            responseType: 'blob',
        }) as Promise<Blob>;
    },

    // Récupérer les stats
    getStats: (): Promise<CasaStats> => {
        return apiService.get<CasaStats>(STATS_ENDPOINT);
    },

    // Récupérer les plans disponibles
    getPlans: (): Promise<Plan[]> => {
        return apiService.get<Plan[]>('/plans');
    },
};

// Re-export des types
export type { CasaDTO, Casa, CasaStats, TenantProvisioningRequest, SelfRegistrationRequest, TypePlan };
export type { Plan, Abonnement } from '../types/abonnement';