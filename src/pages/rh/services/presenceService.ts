import apiService from '../../../services/apiService';
import type { PresenceDTO, PresenceRequest } from '../types/rh';

const ENDPOINT = '/rh/presences';

export const presenceService = {
  async findAll(): Promise<PresenceDTO[]> {
    return apiService.getList<PresenceDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<PresenceDTO> {
    return apiService.get<PresenceDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: PresenceRequest): Promise<PresenceDTO> {
    return apiService.post<PresenceDTO>(ENDPOINT, data);
  },

  async update(id: number, data: PresenceRequest): Promise<PresenceDTO> {
    return apiService.patch<PresenceDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default presenceService;