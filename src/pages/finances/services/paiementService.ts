import apiService from '../../../services/apiService';
import type {
  PaiementCreateRequest,
  PaiementDTO,
  PaiementRequest,
} from '../types/finance';

const ENDPOINT = '/comptabilite/paiements';

export const paiementService = {
  async findAll(): Promise<PaiementDTO[]> {
    return apiService.getList<PaiementDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<PaiementDTO> {
    return apiService.get<PaiementDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: PaiementCreateRequest): Promise<PaiementDTO> {
    return apiService.post<PaiementDTO>(ENDPOINT, data);
  },

  async update(id: number, data: PaiementCreateRequest): Promise<PaiementDTO> {
    // Seul un paiement EN_ATTENTE est modifiable (contrôlé par le backend).
    return apiService.put<PaiementDTO>(`${ENDPOINT}/${id}`, data);
  },

  async annuler(id: number): Promise<void> {
    // Le backend « rejette » un paiement (POST /{id}/rejeter?motif=…).
    return apiService.post<void>(
      `${ENDPOINT}/${id}/rejeter?motif=${encodeURIComponent('Annulé par l’utilisateur')}`,
      {}
    );
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default paiementService;