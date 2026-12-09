import apiService from '../../../services/apiService';
import type { PlanDTO, PlanCreateRequest, PlanUpdateRequest } from '../types/abonnement';

const ENDPOINT = '/plans';

export const planService = {
  async findAll(): Promise<PlanDTO[]> {
    return apiService.getList<PlanDTO>(ENDPOINT);
  },

  async findAllActifs(): Promise<PlanDTO[]> {
    return apiService.getList<PlanDTO>(`${ENDPOINT}/actifs`);
  },

  async findById(id: number): Promise<PlanDTO> {
    return apiService.get<PlanDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: PlanCreateRequest): Promise<PlanDTO> {
    return apiService.post<PlanDTO>(ENDPOINT, data);
  },

  async update(id: number, data: PlanUpdateRequest): Promise<PlanDTO> {
    return apiService.patch<PlanDTO>(`${ENDPOINT}/${id}`, data);
  },

  async delete(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },

  async activer(id: number): Promise<PlanDTO> {
    return apiService.post<PlanDTO>(`${ENDPOINT}/${id}/activer`, null);
  },

  async desactiver(id: number): Promise<PlanDTO> {
    return apiService.post<PlanDTO>(`${ENDPOINT}/${id}/desactiver`, null);
  },

  async togglePopulaire(id: number): Promise<PlanDTO> {
    return apiService.post<PlanDTO>(`${ENDPOINT}/${id}/toggle-populaire`, null);
  },

  async dupliquer(
    id: number,
    data: { nouveauNom: string; nouveauType: string }
  ): Promise<PlanDTO> {
    return apiService.post<PlanDTO>(`${ENDPOINT}/${id}/dupliquer`, data);
  },

  async mettreAJourTarif(
    id: number,
    data: { prixMensuel: number; prixAnnuel: number }
  ): Promise<PlanDTO> {
    return apiService.put<PlanDTO>(`${ENDPOINT}/${id}/tarif`, data);
  },

  async getStatistiques(): Promise<Record<string, unknown>> {
    return apiService.get<Record<string, unknown>>(`${ENDPOINT}/stats`);
  },
};

export default planService;