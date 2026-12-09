import apiService from '../../../services/apiService';
import type { ClientDTO, ClientRequest } from '../types/vente';

const ENDPOINT = '/clients';

export const clientService = {
  async findAll(): Promise<ClientDTO[]> {
    return apiService.getList<ClientDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<ClientDTO> {
    return apiService.get<ClientDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: ClientRequest): Promise<ClientDTO> {
    return apiService.post<ClientDTO>(ENDPOINT, data);
  },

  async update(id: number, data: ClientRequest): Promise<ClientDTO> {
    return apiService.patch<ClientDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default clientService;