import type { CasaDTO } from '../../tenants/types/casa';
import type { RoleDTO } from './user';

export interface InvitationDTO {
  id: number;
  email?: string;
  token?: string;
  accepte?: boolean;
  expiration?: string;
  deleted?: boolean;
  role?: RoleDTO | null;
  casa?: CasaDTO | null;
}

export interface InvitationCreateRequest {
  email: string;
  role?: { id: number } | null;
  casa?: { id: number } | null;
}