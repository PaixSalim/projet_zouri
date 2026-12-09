import apiService from '../../../services/apiService';
import type {
  InvitationCreateRequest,
  InvitationDTO,
} from '../types/invitation';

const ENDPOINT = '/invitation';

export const invitationService = {
  async getAll(): Promise<InvitationDTO[]> {
    return apiService.getList<InvitationDTO>(ENDPOINT);
  },

  async findById(id: number): Promise<InvitationDTO> {
    return apiService.get<InvitationDTO>(`${ENDPOINT}/${id}`);
  },

  async create(data: InvitationCreateRequest): Promise<InvitationDTO> {
    return apiService.post<InvitationDTO>(ENDPOINT, data);
  },

  async remove(id: number): Promise<void> {
    return apiService.delete<void>(`${ENDPOINT}/${id}`);
  },
};

export default invitationService;