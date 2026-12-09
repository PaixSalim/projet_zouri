import apiService from '../../../services/apiService';
import {
    CasaDTO,
    Casa,
    CasaStats,
    TenantProvisioningRequest,
    SelfRegistrationRequest
} from '../types/casa';
import { TypePlan, Plan, Abonnement } from '../types/abonnement';
import { Page } from '../types/api';
import type { UtilisateurDTO } from '../../users/types/user';

// Endpoints
const CASA_ENDPOINT = '/casas';
const SEARCH_ENDPOINT = '/casas/search';
const STATS_ENDPOINT = '/casas/stats';

export const tenantService = {
    
    // Récupérer toutes les casas (avec pagination)
    getAll: (page: number = 0, size: number = 20): Promise<Page<CasaDTO>> => {
        return apiService.get<Page<CasaDTO>>(CASA_ENDPOINT, { page, size });
    },

    // Rechercher des casas
    search: (q: string, page: number = 0, size: number = 20): Promise<Page<CasaDTO>> => {
        return apiService.get<Page<CasaDTO>>(SEARCH_ENDPOINT, { q, page, size });
    },

    // Récupérer une casa par ID
    getById: (id: number): Promise<CasaDTO> => {
        return apiService.get<CasaDTO>(`${CASA_ENDPOINT}/${id}`);
    },

    // Récupérer une casa par code
    getByCode: (code: string): Promise<CasaDTO> => {
        return apiService.get<CasaDTO>(`${CASA_ENDPOINT}/code/${code}`);
    },

    /*
     * Pas de route « /user-casa » : on récupère le profil courant
     * et on renvoie sa casa.
     */
    getUserCasa: async (): Promise<CasaDTO | null> => {
        const profile = await apiService.get<UtilisateurDTO>('/users/me');
        return profile.casa ?? null;
    },

    // Mettre à jour une casa (PATCH)
    update: (id: number, casaDTO: Partial<CasaDTO>): Promise<CasaDTO> => {
        return apiService.patch<CasaDTO>(`${CASA_ENDPOINT}/${id}`, casaDTO);
    },

    // Supprimer une casa (soft delete)
    delete: (id: number): Promise<void> => {
        return apiService.delete<void>(`${CASA_ENDPOINT}/${id}`);
    },

    // Créer une organisation (POST /casa)
    create: (casaDTO: Partial<CasaDTO>): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(CASA_ENDPOINT, casaDTO);
    },

    /*
     * Provisioning / auto-inscription : le backend n'expose pas de route
     * dédiée. On crée l'organisation via POST /casa ; l'administrateur est
     * ensuite créé depuis la page Utilisateurs.
     */
    provisionByAdmin: (request: TenantProvisioningRequest, typePlan: TypePlan): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(CASA_ENDPOINT, {
            intituleCasa: request.intituleCasa,
            mailCasa: request.mailCasa || undefined,
            telCasa: request.telCasa || undefined,
            adresseCasa: request.adresseCasa || undefined,
            plan: typePlan === 'FREE' ? undefined : typePlan,
        });
    },

    selfRegister: (request: SelfRegistrationRequest, typePlan: TypePlan): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(CASA_ENDPOINT, {
            intituleCasa: request.intituleCasa,
            telCasa: request.telCasa || undefined,
            adresseCasa: request.adresseCasa || undefined,
            plan: typePlan === 'FREE' ? undefined : typePlan,
        });
    },

    // Changer de plan (PUT /casa/{id}/plan?plan=...)
    changePlan: (id: number, plan: TypePlan): Promise<CasaDTO> => {
        return apiService.put<CasaDTO>(
            `${CASA_ENDPOINT}/${id}/plan?plan=${plan}`,
            null
        );
    },

    // Suspendre / réactiver une organisation
    suspend: (id: number, reason?: string): Promise<CasaDTO> => {
        const qs = reason ? `?reason=${encodeURIComponent(reason)}` : '';
        return apiService.post<CasaDTO>(`${CASA_ENDPOINT}/${id}/suspend${qs}`, null);
    },
    reactivate: (id: number): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(`${CASA_ENDPOINT}/${id}/reactivate`, null);
    },

    // Activer / désactiver un module
    activateModule: (id: number, moduleName: string): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(
            `${CASA_ENDPOINT}/${id}/modules/${moduleName}/activate`,
            null
        );
    },
    deactivateModule: (id: number, moduleName: string): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(
            `${CASA_ENDPOINT}/${id}/modules/${moduleName}/deactivate`,
            null
        );
    },

    // Upload un logo
    uploadLogo: (id: number, file: File): Promise<void> => {
        return apiService.uploadFile(`${CASA_ENDPOINT}/${id}/logo`, file) as Promise<void>;
    },

    // Récupérer un logo
    getLogo: (id: number): Promise<Blob> => {
        return apiService.getBlob(`${CASA_ENDPOINT}/${id}/logo`);
    },

    // Récupérer les stats (le backend renvoie des clés « status_* » et « plan_* »)
    getStats: (): Promise<Record<string, number>> => {
        return apiService.get<Record<string, number>>(STATS_ENDPOINT);
    },

    // Récupérer les plans disponibles
    getPlans: (): Promise<Plan[]> => {
        return apiService.getList<Plan>('/plans');
    },
};

// Re-export des types
export type { CasaDTO, Casa, CasaStats, TenantProvisioningRequest, SelfRegistrationRequest, TypePlan };
export type { Plan, Abonnement } from '../types/abonnement';