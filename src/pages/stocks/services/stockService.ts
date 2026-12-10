import apiService, { listToPage } from '../../../services/apiService';

import type {
  EntrepotDTO,
  EntrepotCreateRequest,
  EntrepotUpdateRequest,
  LocationStockDTO,
  LocationStockCreateRequest,
  LocationStockUpdateRequest,
} from '../types/entrepot';


import type { Page } from '../../tenants/types/api';

import type { StockDTO, TypeMvstock } from '../types/stock';
import type { MouvementStockDTO } from '../types/mouvement';

const ENTREPOT_ENDPOINT = '/entrepots';
const LOCATION_ENDPOINT = '/locations';
const STOCK_ENDPOINT = '/stocks';

const stockService = {
  // ============================================================
  // ENTREPÔTS
  // ============================================================

  // Le backend renvoie une liste : on enveloppe en pseudo-Page.
  async getEntrepots(
    page: number = 0,
    size: number = 20
  ): Promise<Page<EntrepotDTO>> {
    const list = await apiService.getList<EntrepotDTO>(
      ENTREPOT_ENDPOINT
    );
    return listToPage<EntrepotDTO>(list, page, size);
  },

  async getEntrepotById(
    id: number
  ): Promise<EntrepotDTO> {
    return apiService.get<EntrepotDTO>(
      `${ENTREPOT_ENDPOINT}/${id}`
    );
  },

  // Pas de route « /casa/{id} » : le backend filtre par structure
  async getEntrepotsByCasa(
    _casaId: number
  ): Promise<EntrepotDTO[]> {
    return apiService.getList<EntrepotDTO>(
      ENTREPOT_ENDPOINT
    );
  },

  async createEntrepot(
    data: EntrepotCreateRequest
  ): Promise<EntrepotDTO> {
    return apiService.post<EntrepotDTO>(
      ENTREPOT_ENDPOINT,
      data
    );
  },

  async updateEntrepot(
    id: number,
    data: EntrepotUpdateRequest
  ): Promise<EntrepotDTO> {
    return apiService.patch<EntrepotDTO>(
      `${ENTREPOT_ENDPOINT}/${id}`,
      data
    );
  },

  async deleteEntrepot(
    id: number
  ): Promise<void> {
    await apiService.delete<void>(
      `${ENTREPOT_ENDPOINT}/${id}`
    );
  },

  // ============================================================
  // LOCATIONS D'UN ENTREPÔT (non exposées par le backend actuel)
  // ============================================================

  async getLocationsByEntrepot(
    entrepotId: number
  ): Promise<LocationStockDTO[]> {
    return apiService.getList<LocationStockDTO>(
      `${ENTREPOT_ENDPOINT}/${entrepotId}/locations`
    );
  },

  // ============================================================
  // LOCATIONS STOCK (non exposées par le backend actuel)
  // ============================================================

  async getLocationById(
    id: number
  ): Promise<LocationStockDTO> {
    return apiService.get<LocationStockDTO>(
      `${LOCATION_ENDPOINT}/${id}`
    );
  },

  async getLocationsByEntrepotDirect(
    entrepotId: number
  ): Promise<LocationStockDTO[]> {
    return apiService.getList<LocationStockDTO>(
      `${LOCATION_ENDPOINT}/entrepot/${entrepotId}`
    );
  },

  async createLocation(
    data: LocationStockCreateRequest
  ): Promise<LocationStockDTO> {
    return apiService.post<LocationStockDTO>(
      LOCATION_ENDPOINT,
      data
    );
  },

  async updateLocation(
    id: number,
    data: LocationStockUpdateRequest
  ): Promise<LocationStockDTO> {
    return apiService.patch<LocationStockDTO>(
      `${LOCATION_ENDPOINT}/${id}`,
      data
    );
  },

  async deleteLocation(
    id: number
  ): Promise<void> {
    await apiService.delete<void>(
      `${LOCATION_ENDPOINT}/${id}`
    );
  },

  // ============================================================
  // NIVEAUX DE STOCK
  // ============================================================

  async getStocks(
    page: number = 0,
    size: number = 20
  ): Promise<Page<StockDTO>> {
    return apiService.get<Page<StockDTO>>(
      STOCK_ENDPOINT,
      { page, size }
    );
  },

  async getStockById(
    id: number
  ): Promise<StockDTO> {
    return apiService.get<StockDTO>(
      `${STOCK_ENDPOINT}/${id}`
    );
  },

  async entreeStock(
    produitId: number,
    quantite: number,
    typeMvstock: TypeMvstock,
    locationId?: number
  ): Promise<MouvementStockDTO> {
    return apiService.post<MouvementStockDTO>(
      `${STOCK_ENDPOINT}/entree`,
      {
        produitId,
        quantite,
        typeMvt: typeMvstock,
        locationDestinationId: locationId,
      }
    );
  },

  async sortieStock(
    produitId: number,
    quantite: number,
    typeMvstock: TypeMvstock,
    locationId?: number
  ): Promise<MouvementStockDTO> {
    return apiService.post<MouvementStockDTO>(
      `${STOCK_ENDPOINT}/sortie`,
      {
        produitId,
        quantite,
        typeMvt: typeMvstock,
        locationSourceId: locationId,
      }
    );
  },

  async transfertStock(
    produitId: number,
    quantite: number,
    locationSourceId: number,
    locationDestinationId: number
  ): Promise<MouvementStockDTO> {
    return apiService.post<MouvementStockDTO>(
      `${STOCK_ENDPOINT}/transfert`,
      {
        produitId,
        quantite,
        locationSourceId,
        locationDestinationId,
      }
    );
  },

  async getByProduit(produitId: number): Promise<StockDTO[]> {
    return apiService.getList<StockDTO>(
      `${STOCK_ENDPOINT}/produit/${produitId}`
    );
  },

  async getAlertes(): Promise<StockDTO[]> {
    return apiService.getList<StockDTO>(`${STOCK_ENDPOINT}/alertes`);
  },

  async getRuptures(): Promise<StockDTO[]> {
    return apiService.getList<StockDTO>(`${STOCK_ENDPOINT}/ruptures`);
  },
};

export default stockService;