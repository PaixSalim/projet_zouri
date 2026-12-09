import apiService from '../../../services/apiService';
import type {
  CommandeFournisseurCreateRequest,
  CommandeFournisseurDTO,
  CommandeFournisseurUpdateRequest,
  EtatCommandeType,
} from '../types/achat';

const ENDPOINT = '/commandes-fournisseur';

export const commandeFournisseurService = {
  async findAll(): Promise<CommandeFournisseurDTO[]> {
    return apiService.getList<CommandeFournisseurDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<CommandeFournisseurDTO> {
    return apiService.get<CommandeFournisseurDTO>(`${ENDPOINT}/${id}`);
  },

  async create(
    data: CommandeFournisseurCreateRequest
  ): Promise<CommandeFournisseurDTO> {
    return apiService.post<CommandeFournisseurDTO>(ENDPOINT, data);
  },

  async update(
    id: number,
    data: CommandeFournisseurUpdateRequest
  ): Promise<CommandeFournisseurDTO> {
    return apiService.patch<CommandeFournisseurDTO>(
      `${ENDPOINT}/${id}`,
      data
    );
  },

  async updateEtat(
    id: number,
    newEtat: EtatCommandeType
  ): Promise<CommandeFournisseurDTO> {
    return apiService.patch<CommandeFournisseurDTO>(
      `${ENDPOINT}/${id}/etat?newEtat=${encodeURIComponent(newEtat)}`,
      {}
    );
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default commandeFournisseurService;