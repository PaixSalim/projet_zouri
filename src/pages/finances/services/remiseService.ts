import apiService from '../../../services/apiService';
import type { RemiseDTO, RemiseRequest } from '../types/finance';

const ENDPOINT = '/comptabilite/remises';

export const remiseService = {
  async findAll(): Promise<RemiseDTO[]> {
    return apiService.getList<RemiseDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<RemiseDTO> {
    return apiService.get<RemiseDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: RemiseRequest): Promise<RemiseDTO> {
    return apiService.post<RemiseDTO>(ENDPOINT, data);
  },

  async update(id: number, data: RemiseRequest): Promise<RemiseDTO> {
    return apiService.patch<RemiseDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default remiseService;