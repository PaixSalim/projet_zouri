import apiService from '../../../services/apiService';
import type { PosteDTO, PosteRequest } from '../types/rh';

const ENDPOINT = '/rh/postes';

export const posteService = {
  async findAll(): Promise<PosteDTO[]> {
    return apiService.getList<PosteDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<PosteDTO> {
    return apiService.get<PosteDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: PosteRequest): Promise<PosteDTO> {
    return apiService.post<PosteDTO>(ENDPOINT, data);
  },

  async update(id: number, data: PosteRequest): Promise<PosteDTO> {
    return apiService.put<PosteDTO>(`${ENDPOINT}/${id}`, data); // backend : PUT
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default posteService;