import apiService from '../../../services/apiService';
import type {
  RetourFournisseurCreateRequest,
  RetourFournisseurDTO,
  RetourFournisseurUpdateRequest,
} from '../types/achat';

const ENDPOINT = '/retours-fournisseur';

export const retourFournisseurService = {
  async findAll(): Promise<RetourFournisseurDTO[]> {
    return apiService.getList<RetourFournisseurDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<RetourFournisseurDTO> {
    return apiService.get<RetourFournisseurDTO>(`${ENDPOINT}/${id}`);
  },

  async create(
    data: RetourFournisseurCreateRequest
  ): Promise<RetourFournisseurDTO> {
    return apiService.post<RetourFournisseurDTO>(ENDPOINT, data);
  },

  async update(
    id: number,
    data: RetourFournisseurUpdateRequest
  ): Promise<RetourFournisseurDTO> {
    return apiService.patch<RetourFournisseurDTO>(
      `${ENDPOINT}/${id}`,
      data
    );
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default retourFournisseurService;