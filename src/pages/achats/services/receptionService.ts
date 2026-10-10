import apiService from '../../../services/apiService';
import type {
  ReceptionCreateRequest,
  ReceptionDTO,
  ReceptionUpdateRequest,
} from '../types/achat';

const ENDPOINT = '/reception';

export const receptionService = {
  async findAll(): Promise<ReceptionDTO[]> {
    return apiService.get<ReceptionDTO[]>(ENDPOINT);
  },

  async findById(id: number): Promise<ReceptionDTO> {
    return apiService.get<ReceptionDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: ReceptionCreateRequest): Promise<ReceptionDTO> {
    return apiService.post<ReceptionDTO>(ENDPOINT, data);
  },

  async update(
    id: number,
    data: ReceptionUpdateRequest
  ): Promise<ReceptionDTO> {
    return apiService.patch<ReceptionDTO>(
      `${ENDPOINT}/${id}`,
      data
    );
  },

  async annuler(id: number): Promise<void> {
    return apiService.get<void>(`${ENDPOINT}/annuler/${id}`);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default receptionService;