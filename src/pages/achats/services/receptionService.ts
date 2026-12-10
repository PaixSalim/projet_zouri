import apiService from '../../../services/apiService';
import type {
  ReceptionCreateRequest,
  ReceptionDTO,
  ReceptionUpdateRequest,
} from '../types/achat';

const ENDPOINT = '/receptions';

export const receptionService = {
  async findAll(): Promise<ReceptionDTO[]> {
    return apiService.getList<ReceptionDTO>(ENDPOINT);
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
    return apiService.put<ReceptionDTO>(
      `${ENDPOINT}/${id}`,
      data
    );
  },

  async valider(id: number): Promise<ReceptionDTO> {
    return apiService.post<ReceptionDTO>(`${ENDPOINT}/${id}/valider`, {});
  },

  async annuler(id: number): Promise<void> {
    return apiService.post<void>(`${ENDPOINT}/${id}/annuler`, {}); // backend : POST /{id}/annuler
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default receptionService;