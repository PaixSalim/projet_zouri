import apiService from '../../../services/apiService';
import type {
  JournalTresorerieDTO,
  JournalTresorerieRequest,
} from '../types/finance';

const ENDPOINT = '/comptabilite/tresorerie';

export const journalTresorerieService = {
  async findAll(): Promise<JournalTresorerieDTO[]> {
    return apiService.getList<JournalTresorerieDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<JournalTresorerieDTO> {
    return apiService.get<JournalTresorerieDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: JournalTresorerieRequest): Promise<JournalTresorerieDTO> {
    return apiService.post<JournalTresorerieDTO>(ENDPOINT, data);
  },

  async update(
    id: number,
    data: JournalTresorerieRequest
  ): Promise<JournalTresorerieDTO> {
    return apiService.patch<JournalTresorerieDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default journalTresorerieService;