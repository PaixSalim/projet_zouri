import apiService from '../../../services/apiService';
import type {
  StatutVenteType,
  VenteCreateRequest,
  VenteDTO,
  VenteUpdateRequest,
} from '../types/vente';

const ENDPOINT = '/ventes';

export const venteService = {
  async findAll(): Promise<VenteDTO[]> {
    return apiService.getList<VenteDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<VenteDTO> {
    return apiService.get<VenteDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: VenteCreateRequest): Promise<VenteDTO> {
    return apiService.post<VenteDTO>(ENDPOINT, data);
  },

  async update(id: number, data: VenteUpdateRequest): Promise<VenteDTO> {
    return apiService.patch<VenteDTO>(`${ENDPOINT}/${id}`, data);
  },

  async updateStatut(id: number, nouveauStatut: StatutVenteType): Promise<VenteDTO> {
    return apiService.patch<VenteDTO>(
      `${ENDPOINT}/${id}/statut?nouveauStatut=${encodeURIComponent(nouveauStatut)}`,
      {}
    );
  },

  async annuler(id: number): Promise<void> {
    return apiService.post<void>(`${ENDPOINT}/${id}/annuler`, {}); // backend : POST
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default venteService;