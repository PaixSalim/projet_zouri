import apiService from '../../../services/apiService';
import type {
  DevisCreateRequest,
  DevisDTO,
  DevisUpdateRequest,
  VenteDTO,
} from '../types/vente';

const ENDPOINT = '/devis';

export const devisService = {
  async findAll(): Promise<DevisDTO[]> {
    return apiService.getList<DevisDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<DevisDTO> {
    return apiService.get<DevisDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: DevisCreateRequest): Promise<DevisDTO> {
    return apiService.post<DevisDTO>(ENDPOINT, data);
  },

  async update(id: number, data: DevisUpdateRequest): Promise<DevisDTO> {
    return apiService.patch<DevisDTO>(`${ENDPOINT}/${id}`, data);
  },

  async convertirEnVente(id: number): Promise<VenteDTO> {
    return apiService.post<VenteDTO>(`${ENDPOINT}/${id}/convertir`, null);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default devisService;