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
    return apiService.put<CongeDTO>(`${ENDPOINT}/${id}`, data);
  },

  /** Approuve ou refuse une demande en attente. */
  async decider(id: number, decision: 'approuver' | 'refuser', commentaire?: string): Promise<CongeDTO> {
    const q = commentaire ? `?commentaire=${encodeURIComponent(commentaire)}` : '';
    return apiService.post<CongeDTO>(`${ENDPOINT}/${id}/${decision}${q}`, {});
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default congeService;