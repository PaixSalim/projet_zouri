import apiService from '../../../services/apiService';
import type { Page } from '../../tenants/types/api';
import type {
  AbonnementDTO,
  AbonnementSummaryDTO,
  ChangePlanRequest,
  SouscriptionRequest,
} from '../types/abonnement';

const ENDPOINT = '/abonnements';

export const abonnementService = {
  async getAll(page = 0, size = 50): Promise<Page<AbonnementSummaryDTO>> {
    return apiService.get<Page<AbonnementSummaryDTO>>(ENDPOINT, { page, size });
  },

  async getByCasa(
    casaId: number,
    page = 0,
    size = 50
  ): Promise<Page<AbonnementSummaryDTO>> {
    return apiService.get<Page<AbonnementSummaryDTO>>(
      `${ENDPOINT}/casa/${casaId}`,
      { page, size }
    );
  },

  async findById(id: number): Promise<AbonnementDTO> {
    return apiService.get<AbonnementDTO>(`${ENDPOINT}/${id}`);
  },

  async findAbonnementActif(casaId: number): Promise<AbonnementDTO> {
    return apiService.get<AbonnementDTO>(`${ENDPOINT}/casa/${casaId}/actif`);
  },

  async souscrire(data: SouscriptionRequest): Promise<AbonnementDTO> {
    return apiService.post<AbonnementDTO>(`${ENDPOINT}/souscrire`, data);
  },

  async changerPlan(id: number, data: ChangePlanRequest): Promise<AbonnementDTO> {
    return apiService.put<AbonnementDTO>(`${ENDPOINT}/${id}/changer-plan`, data);
  },

  async annuler(id: number, motif?: string): Promise<AbonnementDTO> {
    const qs = motif
      ? `?motif=${encodeURIComponent(motif)}`
      : '';
    return apiService.post<AbonnementDTO>(`${ENDPOINT}/${id}/annuler${qs}`, null);
  },

  async suspendre(id: number, motif?: string): Promise<AbonnementDTO> {
    const qs = motif
      ? `?motif=${encodeURIComponent(motif)}`
      : '';
    return apiService.post<AbonnementDTO>(`${ENDPOINT}/${id}/suspendre${qs}`, null);
  },

  async reactiver(id: number): Promise<AbonnementDTO> {
    return apiService.post<AbonnementDTO>(`${ENDPOINT}/${id}/reactiver`, null);
  },

  async toggleRenouvellementAuto(id: number): Promise<AbonnementDTO> {
    return apiService.patch<AbonnementDTO>(`${ENDPOINT}/${id}/renouvellement-auto`, null);
  },
};

export default abonnementService;