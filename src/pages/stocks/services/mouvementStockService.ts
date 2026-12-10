import apiService from '../../../services/apiService';
import type { MouvementStockDTO } from '../types/mouvement';

const MVT_ENDPOINT = '/stocks/mouvements';

export const mouvementStockService = {
  findAll(): Promise<MouvementStockDTO[]> {
    return apiService.getList<MouvementStockDTO>(MVT_ENDPOINT);
  },

  getMouvementsProduit(produitId: number): Promise<MouvementStockDTO[]> {
    return apiService.getList<MouvementStockDTO>(
      `/stocks/produit/${produitId}/mouvements`
    );
  },
};

export default mouvementStockService;