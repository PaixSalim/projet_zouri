import apiService from '../../../services/apiService';
import type {
  EtatFactureType,
  FactureCreateRequest,
  FactureDTO,
  FactureUpdateRequest,
} from '../types/vente';

const ENDPOINT = '/factures';

export const factureService = {
  async findAll(): Promise<FactureDTO[]> {
    return apiService.getList<FactureDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<FactureDTO> {
    return apiService.get<FactureDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: FactureCreateRequest): Promise<FactureDTO> {
    return apiService.post<FactureDTO>(ENDPOINT, data);
  },

  async update(id: number, data: FactureUpdateRequest): Promise<FactureDTO> {
    return apiService.patch<FactureDTO>(`${ENDPOINT}/${id}`, data);
  },

  async updateEtat(id: number, newEtat: EtatFactureType): Promise<FactureDTO> {
    return apiService.patch<FactureDTO>(
      `${ENDPOINT}/${id}/statut?newEtat=${encodeURIComponent(newEtat)}`,
      {}
    );
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default factureService;