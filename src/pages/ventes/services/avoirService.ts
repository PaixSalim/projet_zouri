import apiService from '../../../services/apiService';
import type {
  AvoirCreateRequest,
  AvoirDTO,
  AvoirUpdateRequest,
} from '../types/vente';

const ENDPOINT = '/avoirs';

export const avoirService = {
  async findAll(): Promise<AvoirDTO[]> {
    return apiService.getList<AvoirDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<AvoirDTO> {
    return apiService.get<AvoirDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: AvoirCreateRequest): Promise<AvoirDTO> {
    return apiService.post<AvoirDTO>(ENDPOINT, data);
  },

  async update(id: number, data: AvoirUpdateRequest): Promise<AvoirDTO> {
    return apiService.put<AvoirDTO>(`${ENDPOINT}/${id}`, data);
  },

  /** Émet l'avoir (BROUILLON → EMIS) : il n'est alors plus modifiable. */
  async emettre(id: number): Promise<AvoirDTO> {
    return apiService.post<AvoirDTO>(`${ENDPOINT}/${id}/emettre`, {});
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default avoirService;