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
    return apiService.patch<PaiementFournisseurDTO>(`${ENDPOINT}/${id}`, data);
  },

  async annuler(id: number): Promise<void> {
    return apiService.get<void>(`${ENDPOINT}/${id}/annuler`);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default paiementFournisseurService;