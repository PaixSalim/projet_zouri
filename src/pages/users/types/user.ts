import type { Page } from '../../tenants/types/api';
import type { Casa } from '../../tenants/types/casa';

/* ============================================================
 * PERMISSION
 * ============================================================ */

export interface PermissionDTO {
    id: number;
    codePermission: string;
    description?: string | null;
    module?: string | null;
}

/* ============================================================
 * ROLE
 * ============================================================ */

export interface RoleDTO {
    id?: number | null;
    libelleRole: string;
    permissions: PermissionDTO[];
    casaId?: number | null;
}

export interface RoleFormData {
    libelleRole: string;
    permissionIds: number[];
}

export interface RolePermissionRequest {
    permissionId: number;
}

/* ============================================================
 * UTILISATEUR DTO
 * ============================================================ */

export interface UtilisateurDTO {
    id: number;
    nom?: string | null;
    username: string;
    tel?: string | null;
    email: string;
    poste?: string | null;

    superAdmin: boolean;
    emailConfirme: boolean;
    verrouille: boolean;
    actif: boolean;

    avatar?: string | null;
    lastLogin?: string | null;

    casaId?: number | null;
    /** Modules du plan de l'entreprise (null : pas de restriction). */
    modulesActifs?: string[] | null;
    codeCasa?: string | null;
    casa?: Casa | null;

    roles: RoleDTO[];
    permissions: string[];

    photoUrl?: string | null;

    createdBy?: string | null;
    createdDate?: string | null;
}

/* ============================================================
 * CREATE
 * ============================================================ */
export interface UtilisateurCreateRequest {
    nom?: string;
    username: string;
    email: string;
    password?: string;
    telephone?: string;
    poste?: string;
    roleIds?: number[];
    casaId?: number | null;
}

export interface UtilisateurUpdateRequest {
    nom?: string;
    username: string;
    email: string;
    telephone?: string;
    poste?: string;
    roleIds?: number[];
    casaId?: number | null;
}

/* ============================================================
 * FORM
 * ============================================================ */

export interface UserFormData {
    nom: string;
    username: string;
    email: string;
    password: string;
    telephone: string;
    poste: string;
    roleIds: number[];
    casaId: number | null;
}

/* ============================================================
 * AUTH
 * ============================================================ */

export interface LoginCredentials {
    identifiant: string;
    password: string;
}

export interface LoginResponse {
    access_token: string;
    refresh_token?: string;
    message?: string;
}

/* ============================================================
 * PAGINATION
 * ============================================================ */

export type UserPage = Page<UtilisateurDTO>;