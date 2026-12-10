import apiService from '../../../services/apiService';
import type { DepartementDTO, DepartementRequest } from '../types/rh';

const ENDPOINT = '/rh/departements';

export const departementService = {
  async findAll(): Promise<DepartementDTO[]> {
    return apiService.getList<DepartementDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<DepartementDTO> {
    return apiService.get<DepartementDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: DepartementRequest): Promise<DepartementDTO> {
    return apiService.post<DepartementDTO>(ENDPOINT, data);
  },

  async update(id: number, data: DepartementRequest): Promise<DepartementDTO> {
    // Le backend expose PUT /rh/departements/{id} (pas de PATCH).
    return apiService.put<DepartementDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default departementService;