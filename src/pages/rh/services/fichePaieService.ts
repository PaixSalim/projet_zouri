import apiService from '../../../services/apiService';
import type {
  FichePaieCreateRequest,
  FichePaieDTO,
  FichePaieUpdateRequest,
} from '../types/rh';

const ENDPOINT = '/rh/fiches-paie';

export const fichePaieService = {
  async findAll(): Promise<FichePaieDTO[]> {
    return apiService.getList<FichePaieDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<FichePaieDTO> {
    return apiService.get<FichePaieDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: FichePaieCreateRequest): Promise<FichePaieDTO> {
    return apiService.post<FichePaieDTO>(ENDPOINT, data);
  },

  async update(id: number, data: FichePaieUpdateRequest): Promise<FichePaieDTO> {
    return apiService.patch<FichePaieDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default fichePaieService;