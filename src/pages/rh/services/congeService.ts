import apiService from '../../../services/apiService';
import type {
  CongeDTO,
  CongeRequest,
  StatutCongeType,
} from '../types/rh';

const ENDPOINT = '/rh/conges';

export const congeService = {
  async findAll(): Promise<CongeDTO[]> {
    return apiService.getList<CongeDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<CongeDTO> {
    return apiService.get<CongeDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: CongeRequest): Promise<CongeDTO> {
    return apiService.post<CongeDTO>(ENDPOINT, data);
  },

  async update(id: number, data: CongeRequest): Promise<CongeDTO> {
    return apiService.patch<CongeDTO>(`${ENDPOINT}/${id}`, data);
  },

  async updateStatut(id: number, statut: StatutCongeType): Promise<CongeDTO> {
    return apiService.get<CongeDTO>(
      `${ENDPOINT}/update-statut?id=${id}&statut=${encodeURIComponent(statut)}`
    );
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default congeService;