import apiService from '../../../services/apiService';
import type {
  InventaireCreateRequest,
  InventaireDTO,
  LigneInventaireSaisieRequest,
} from '../types/inventaire';

const INVENTAIRE_ENDPOINT = '/inventaires';

export const inventaireService = {
  findAll(): Promise<InventaireDTO[]> {
    return apiService.getList<InventaireDTO>(INVENTAIRE_ENDPOINT);
  },

  findById(id: number): Promise<InventaireDTO> {
    return apiService.get<InventaireDTO>(`${INVENTAIRE_ENDPOINT}/${id}`);
  },

  create(request: InventaireCreateRequest): Promise<InventaireDTO> {
    return apiService.post<InventaireDTO>(INVENTAIRE_ENDPOINT, request);
  },

  getInventairesEntrepot(entrepotId: number): Promise<InventaireDTO[]> {
    return apiService.getList<InventaireDTO>(
      `${INVENTAIRE_ENDPOINT}/entrepot/${entrepotId}`
    );
  },

  demarrer(id: number): Promise<InventaireDTO> {
    return apiService.post<InventaireDTO>(`${INVENTAIRE_ENDPOINT}/${id}/demarrer`, null);
  },

  saisirLignes(
    id: number,
    lignes: LigneInventaireSaisieRequest[]
  ): Promise<InventaireDTO> {
    return apiService.post<InventaireDTO>(
      `${INVENTAIRE_ENDPOINT}/${id}/lignes/saisir-tout`,
      lignes
    );
  },

  valider(id: number): Promise<InventaireDTO> {
    return apiService.post<InventaireDTO>(`${INVENTAIRE_ENDPOINT}/${id}/valider`, null);
  },

  annuler(id: number): Promise<InventaireDTO> {
    return apiService.post<InventaireDTO>(`${INVENTAIRE_ENDPOINT}/${id}/annuler`, null);
  },

  delete(id: number): Promise<void> {
    return apiService.delete<void>(`${INVENTAIRE_ENDPOINT}/${id}`);
  },
};

export default inventaireService;