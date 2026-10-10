import apiService from '../../../services/apiService';
import type { MouvementStockDTO } from '../types/mouvement';

const MVT_ENDPOINT = '/mvt-stock';

export const mouvementStockService = {
  findAll(): Promise<MouvementStockDTO[]> {
    return apiService.get<MouvementStockDTO[]>(MVT_ENDPOINT);
  },

  getMouvementsProduit(produitId: number): Promise<MouvementStockDTO[]> {
    return apiService.get<MouvementStockDTO[]>(
      `${MVT_ENDPOINT}/mouvements/${produitId}`
    );
  },
};

export default mouvementStockService;