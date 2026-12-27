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
    create: (casaDTO: Partial<CasaDTO>, typePlan: string = 'TRIAL'): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(
            `${CASA_ENDPOINT}?typePlan=${encodeURIComponent(typePlan)}`,
            casaDTO
        );
    },

    /*
     * Provisioning par le superadmin : crée l'entreprise, son abonnement et son
     * administrateur (qui reçoit un e-mail d'activation pour choisir son mot de passe).
     */
    provisionByAdmin: (request: TenantProvisioningRequest, typePlan: TypePlan): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(
            `${CASA_ENDPOINT}/admin/tenants?typePlan=${encodeURIComponent(typePlan)}`,
            {
                ...request,
                mailCasa: request.mailCasa || undefined,
                telCasa: request.telCasa || undefined,
                adresseCasa: request.adresseCasa || undefined,
            },
        );
    },

    // Auto-inscription : entreprise + administrateur avec son propre mot de passe.
    selfRegister: (request: SelfRegistrationRequest, typePlan: TypePlan): Promise<CasaDTO> => {
        return apiService.post<CasaDTO>(`${CASA_ENDPOINT}/tenants/self-registration`, {
            ...request,
            telCasa: request.telCasa || undefined,
            adresseCasa: request.adresseCasa || undefined,
            typePlan,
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
    // Suspendue : reprise de l'abonnement. Expirée : nouvel abonnement sur `plan`.
    reactivate: (id: number, plan?: TypePlan): Promise<CasaDTO> => {
        const qs = plan ? `?plan=${encodeURIComponent(plan)}` : '';
        return apiService.post<CasaDTO>(`${CASA_ENDPOINT}/${id}/reactivate${qs}`, null);
    },

    // Statut et plan du dernier abonnement de chaque organisation (superadmin)
    getResumeAbonnements: (): Promise<{ casaId: number; statut: string | null; plan: TypePlan | null }[]> => {
        return apiService.get(`${CASA_ENDPOINT}/abonnements`);
    },

    // Les modules d'une organisation viennent de son plan (modulesInclus) :
    // pour en changer, on change de plan (changePlan).

    // Upload un logo
    uploadLogo: (id: number, file: File): Promise<void> => {
        return apiService.uploadFile(`${CASA_ENDPOINT}/${id}/logo`, file) as Promise<void>;
    },

    // Récupérer un logo
    getLogo: (id: number): Promise<Blob> => {
        return apiService.getBlob(`${CASA_ENDPOINT}/${id}/logo`);
    },

    // Récupérer les stats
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