import apiService from '../../../services/apiService';
import type {
  AvoirCreateRequest,
  AvoirDTO,
  AvoirUpdateRequest,
} from '../types/vente';

const ENDPOINT = '/avoir';

export const avoirService = {
  async findAll(): Promise<AvoirDTO[]> {
    return apiService.get<AvoirDTO[]>(ENDPOINT);
  },

  async findById(id: number): Promise<AvoirDTO> {
    return apiService.get<AvoirDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: AvoirCreateRequest): Promise<AvoirDTO> {
    return apiService.post<AvoirDTO>(ENDPOINT, data);
  },

  async update(id: number, data: AvoirUpdateRequest): Promise<AvoirDTO> {
    return apiService.patch<AvoirDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default avoirService;