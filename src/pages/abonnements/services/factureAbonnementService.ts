import apiService from '../../../services/apiService';
import type { Page } from '../../tenants/types/api';
import type {
  FactureAbonnementDTO,
  PaiementAbonnementDTO,
  PaiementAbonnementRequest,
} from '../types/abonnement';

const ENDPOINT = '/facture-abonnement';

export const factureAbonnementService = {
  async getByCasa(
    casaId: number,
    page = 0,
    size = 50
  ): Promise<Page<FactureAbonnementDTO>> {
    return apiService.get<Page<FactureAbonnementDTO>>(
      `${ENDPOINT}/casa/${casaId}`,
      { page, size }
    );
  },

  async findById(id: number): Promise<FactureAbonnementDTO> {
    return apiService.get<FactureAbonnementDTO>(`${ENDPOINT}/${id}`);
  },

  async emettre(id: number): Promise<FactureAbonnementDTO> {
    return apiService.post<FactureAbonnementDTO>(`${ENDPOINT}/${id}/emettre`, null);
  },

  async annuler(id: number): Promise<FactureAbonnementDTO> {
    return apiService.post<FactureAbonnementDTO>(`${ENDPOINT}/${id}/annuler`, null);
  },

  async enregistrerPaiement(
    data: PaiementAbonnementRequest
  ): Promise<PaiementAbonnementDTO> {
    return apiService.post<PaiementAbonnementDTO>(`${ENDPOINT}/paiements`, data);
  },

  async confirmerPaiement(id: number): Promise<PaiementAbonnementDTO> {
    return apiService.post<PaiementAbonnementDTO>(
      `${ENDPOINT}/paiements/${id}/confirmer`,
      null
    );
  },

  async refuserPaiement(id: number): Promise<PaiementAbonnementDTO> {
    return apiService.post<PaiementAbonnementDTO>(
      `${ENDPOINT}/paiements/${id}/refuser`,
      null
    );
  },

  async getPaiements(factureId: number): Promise<PaiementAbonnementDTO[]> {
    return apiService.getList<PaiementAbonnementDTO>(
      `${ENDPOINT}/${factureId}/paiements`
    );
  },
};

export default factureAbonnementService;