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
    return apiService.put<CommandeFournisseurDTO>(
      `${ENDPOINT}/${id}`,
      data
    );
  },

  async updateEtat(
    id: number,
    newEtat: EtatCommandeType
  ): Promise<CommandeFournisseurDTO> {
    // Le backend expose des actions, pas un changement d'état libre.
    if (newEtat === 'CONFIRME') {
      return apiService.post<CommandeFournisseurDTO>(`${ENDPOINT}/${id}/confirmer`, {});
    }
    if (newEtat === 'ANNULE') {
      return apiService.post<CommandeFournisseurDTO>(`${ENDPOINT}/${id}/annuler`, {});
    }
    throw new Error('Cet état est mis à jour automatiquement (réception, facture).');
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default commandeFournisseurService;