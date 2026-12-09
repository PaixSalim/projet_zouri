import apiService from '../../../services/apiService';
import type {
  TaxeDTO,
  TaxeRequest,
  TaxeUpdateRequest,
} from '../types/finance';

const TAXE_ENDPOINT = '/comptabilite/taxes';

export const taxeService = {
  findAll(): Promise<TaxeDTO[]> {
    return apiService.getList<TaxeDTO>(TAXE_ENDPOINT);
  },

  findById(id: number): Promise<TaxeDTO> {
    return apiService.get<TaxeDTO>(`${TAXE_ENDPOINT}/${id}`);
  },

  create(request: TaxeRequest): Promise<TaxeDTO> {
    return apiService.post<TaxeDTO>(TAXE_ENDPOINT, request);
  },

  update(id: number, request: TaxeUpdateRequest): Promise<TaxeDTO> {
    return apiService.patch<TaxeDTO>(`${TAXE_ENDPOINT}/${id}`, request);
  },

  delete(id: number): Promise<void> {
    return apiService.delete<void>(`${TAXE_ENDPOINT}/${id}`);
  },
};

export default taxeService;