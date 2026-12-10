import apiService from '../../../services/apiService';
import type {
  PaiementFournisseurCreateRequest,
  PaiementFournisseurDTO,
  PaiementFournisseurRequest,
} from '../types/finance';

const ENDPOINT = '/comptabilite/paiements-fournisseurs';

export const paiementFournisseurService = {
  async findAll(): Promise<PaiementFournisseurDTO[]> {
    return apiService.getList<PaiementFournisseurDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<PaiementFournisseurDTO> {
    return apiService.get<PaiementFournisseurDTO>(`${ENDPOINT}/${id}`);
  },

  async create(
    data: PaiementFournisseurCreateRequest
  ): Promise<PaiementFournisseurDTO> {
    return apiService.post<PaiementFournisseurDTO>(ENDPOINT, data);
  },

  async update(
    id: number,
    data: PaiementFournisseurRequest
  ): Promise<PaiementFournisseurDTO> {
    return apiService.put<PaiementFournisseurDTO>(`${ENDPOINT}/${id}`, data);
  },

  /** Valide un paiement en attente : règle la facture et écrit en trésorerie. */
  async valider(id: number): Promise<PaiementFournisseurDTO> {
    return apiService.post<PaiementFournisseurDTO>(`${ENDPOINT}/${id}/valider`, {});
  },

  /** Rejette un paiement en attente (POST /{id}/rejeter?motif=…). */
  async annuler(id: number): Promise<void> {
    return apiService.post<void>(
      `${ENDPOINT}/${id}/rejeter?motif=${encodeURIComponent('Rejeté par l’utilisateur')}`,
      {}
    );
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default paiementFournisseurService;