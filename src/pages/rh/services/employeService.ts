import apiService from '../../../services/apiService';
import type { EmployeDTO, EmployeRequest, EmployeUpdateRequest } from '../types/rh';

const ENDPOINT = '/rh/employes';

export const employeService = {
  async findAll(): Promise<EmployeDTO[]> {
    return apiService.getList<EmployeDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<EmployeDTO> {
    return apiService.get<EmployeDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: EmployeRequest): Promise<EmployeDTO> {
    return apiService.post<EmployeDTO>(ENDPOINT, data);
  },

  async update(id: number, data: EmployeUpdateRequest): Promise<EmployeDTO> {
    return apiService.patch<EmployeDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default employeService;