import apiService from '../../../services/apiService';
import type {
  FournisseurDTO,
  FournisseurRequest,
} from '../types/achat';

const ENDPOINT = '/fournisseurs';

export const fournisseurService = {
  async findAll(): Promise<FournisseurDTO[]> {
    return apiService.getList<FournisseurDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<FournisseurDTO> {
    return apiService.get<FournisseurDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: FournisseurRequest): Promise<FournisseurDTO> {
    return apiService.post<FournisseurDTO>(ENDPOINT, data);
  },

  async update(
    id: number,
    data: FournisseurRequest
  ): Promise<FournisseurDTO> {
    return apiService.patch<FournisseurDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default fournisseurService;