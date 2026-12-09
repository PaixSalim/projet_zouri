import apiService from '../../../services/apiService';
import type {
  SeuilAlerteCreateRequest,
  SeuilAlerteDTO,
  SeuilAlerteUpdateRequest,
} from '../types/seuil';

const SEUIL_ENDPOINT = '/seuils';

export const seuilAlerteService = {
  findAll(): Promise<SeuilAlerteDTO[]> {
    return apiService.getList<SeuilAlerteDTO>(SEUIL_ENDPOINT);
  },

  findById(id: number): Promise<SeuilAlerteDTO> {
    return apiService.get<SeuilAlerteDTO>(`${SEUIL_ENDPOINT}/${id}`);
  },

  create(request: SeuilAlerteCreateRequest): Promise<SeuilAlerteDTO> {
    return apiService.post<SeuilAlerteDTO>(SEUIL_ENDPOINT, request);
  },

  update(id: number, request: SeuilAlerteUpdateRequest): Promise<SeuilAlerteDTO> {
    return apiService.patch<SeuilAlerteDTO>(`${SEUIL_ENDPOINT}/${id}`, request);
  },

  delete(id: number): Promise<void> {
    return apiService.delete<void>(`${SEUIL_ENDPOINT}/${id}`);
  },
};

export default seuilAlerteService;