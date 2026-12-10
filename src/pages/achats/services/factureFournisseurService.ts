import apiService from '../../../services/apiService';
import type {
  FactureFournisseurDTO,
  FactureFournisseurRequest,
} from '../types/achat';

const ENDPOINT = '/factures-fournisseur';

export const factureFournisseurService = {
  async findAll(): Promise<FactureFournisseurDTO[]> {
    return apiService.getList<FactureFournisseurDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<FactureFournisseurDTO> {
    return apiService.get<FactureFournisseurDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: FactureFournisseurRequest): Promise<FactureFournisseurDTO> {
    return apiService.post<FactureFournisseurDTO>(ENDPOINT, data);
  },

  async update(
    id: number,
    data: FactureFournisseurRequest
  ): Promise<FactureFournisseurDTO> {
    return apiService.put<FactureFournisseurDTO>(
      `${ENDPOINT}/${id}`,
      data
    );
  },

  async approuver(id: number): Promise<FactureFournisseurDTO> {
    return apiService.post<FactureFournisseurDTO>(`${ENDPOINT}/${id}/approuver`, {});
  },

  async payer(id: number, montant: number): Promise<FactureFournisseurDTO> {
    return apiService.post<FactureFournisseurDTO>(`${ENDPOINT}/${id}/paiement`, {
      montant,
      datePaiement: new Date().toISOString().slice(0, 10),
    });
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default factureFournisseurService;