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

  async update(id: number, data: PaiementRequest): Promise<PaiementDTO> {
    return apiService.patch<PaiementDTO>(`${ENDPOINT}/${id}`, data);
  },

  async annuler(id: number): Promise<void> {
    return apiService.get<void>(`${ENDPOINT}/${id}/annuler`);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default paiementService;