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

  // Backend : PUT /rh/employes/{id} pour les informations, et
  // PATCH /rh/employes/{id}/statut?statut=… pour le statut (règles métier).
  async update(id: number, data: EmployeUpdateRequest): Promise<EmployeDTO> {
    const { statut, ...infos } = data as EmployeUpdateRequest & { statut?: string };
    let result = await apiService.put<EmployeDTO>(`${ENDPOINT}/${id}`, infos);
    if (statut && statut !== result.statut) {
      result = await apiService.patch<EmployeDTO>(
        `${ENDPOINT}/${id}/statut?statut=${encodeURIComponent(statut)}`,
        {}
      );
    }
    return result;
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default employeService;