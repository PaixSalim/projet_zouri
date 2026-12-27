import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from 'react';

import apiService from '../services/apiService';
import { useCasa as useCasaContext } from './CasaContext';
import {
    clearTenantScope,
    setTenantScope,
} from '../services/tenantScope';

import type {
    UtilisateurDTO,
} from '../pages/users/types/user';
import type { Casa } from '../pages/tenants/types/casa';

/* ============================================================
 * AUTH USER
 * ============================================================ */

export interface AuthUser {
    id: number;
    nom?: string | null;
    username: string;
    email: string;
    tel?: string | null;
    poste?: string | null;

    superAdmin: boolean;
    actif: boolean;

    casaId: number | null;
    codeCasa: string | null;
    casa?: Casa | null;

    roles: string[];
    permissions: string[];

    /** Modules du plan de l'entreprise ; null = pas de restriction (superadmin, sans abonnement). */
    modulesActifs?: string[] | null;

    avatar?: string | null;
    photoUrl?: string | null;
}

/* ============================================================
 * LOGIN
 * ============================================================ */

export interface LoginCredentials {
    identifiant: string;
    password: string;
}

export interface LoginResult {
    success: boolean;
    user?: AuthUser;
    message?: string;
}

/* ============================================================
 * CONTEXT
 * ============================================================ */

interface AuthContextType {
    user: AuthUser | null;

    loading: boolean;
    isAuthenticated: boolean;

    login: (credentials: LoginCredentials) => Promise<LoginResult>;

    logout: () => Promise<void>;

    hasPermission: (permission: string) => boolean;

    hasRole: (role: string) => boolean;

    isSuperAdmin: () => boolean;

    isAdminCasa: () => boolean;

    getUserCasa: () => {
        id: number;
        code: string | null;
    } | null;
}

const AuthContext =
    createContext<AuthContextType | undefined>(
        undefined
    );

/* ============================================================
 * HOOK
 * ============================================================ */

export const useAuth = (): AuthContextType => {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used within an AuthProvider'
        );
    }

    return context;
};

/* ============================================================
 * JWT
 * ============================================================ */

interface JwtPayload {
    sub?: string;
    exp?: number;
    iat?: number;
    [key: string]: unknown;
}

function decodeJwt(token: string): JwtPayload | null {

    try {

        const parts = token.split('.');

        if (parts.length !== 3) {
            return null;
        }

        const payload = parts[1]
                .replace(/-/g, '+')
                .replace(/_/g, '/');

        const padded = payload.padEnd(
                payload.length +
                    (4 - (payload.length % 4)) % 4,
                '='
            );

        return JSON.parse(
            atob(padded)
        ) as JwtPayload;

    } catch (error) {

        console.error(
            'Erreur décodage JWT:',
            error
        );

        return null;
    }
}

/* ============================================================
 * DTO → AUTH USER
 * ============================================================ */

function buildUserFromProfile(
    profile: UtilisateurDTO
): AuthUser {

    const permissions =
        profile.permissions ?? [];

    const roles =
        profile.roles
            ?.map(
                (role) =>
                    role.libelleRole
            )
            .filter(Boolean) ?? [];

    return {

        id: profile.id,

        nom: profile.nom,
        username: profile.username,
        email: profile.email,

        tel: profile.tel,
        poste: profile.poste,

        superAdmin: profile.superAdmin === true,

        actif: profile.actif === true,

        // /users/me renvoie casaId / codeCasa à plat (pas d'objet casa).
        casaId: profile.casaId ?? profile.casa?.id ?? null,

        codeCasa: profile.codeCasa ?? profile.casa?.codeCasa ?? null,

        casa: profile.casa ?? null,

        roles,permissions,

        modulesActifs: profile.modulesActifs ?? null,

        avatar: profile.avatar ?? null,

        photoUrl: profile.avatar ?? null,
    };
}

function resolveScopeCasaId(user: AuthUser): number | null {
    if (!user.superAdmin) {
        return user.casaId;
    }

    const saved = localStorage.getItem('casaId');

    return saved ? Number(saved) : null;
}

/* ============================================================
 * PROVIDER
 * ============================================================ */

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<
    AuthProviderProps
> = ({ children }) => {

    const [user, setUser] =
        useState<AuthUser | null>(null);

    /*
     * Un utilisateur d'entreprise travaille toujours dans SA casa : on la place
     * dans le CasaContext (lu par les pages) au lieu d'attendre une sélection
     * que seul le superadmin peut faire.
     */
    const casaContext = useCasaContext();
    useEffect(() => {
        if (user && !user.superAdmin && user.casaId != null
            && casaContext.casaId !== user.casaId) {
            casaContext.setCasaId(user.casaId);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user, casaContext.casaId]);

    const [loading, setLoading] = useState(true);

    const [isAuthenticated, setIsAuthenticated] = useState(false);

    /* ========================================================
     * CURRENT USER
     * ======================================================== */

    const loadCurrentUser =
        useCallback(async () => {

            const profile =
                await apiService.getCurrentUser<UtilisateurDTO>();

            if (!profile) {
                throw new Error(
                    'Profil utilisateur introuvable'
                );
            }

            return buildUserFromProfile(
                profile
            );

        }, []);

    /* ========================================================
     * CLEAR SESSION
     * ======================================================== */

    const clearSession =
        useCallback(() => {

            apiService.setToken(null);

            localStorage.removeItem(
                'refresh_token'
            );

            localStorage.removeItem('casaId');
            localStorage.removeItem('entrepriseActuelleId');

            clearTenantScope();

            setUser(null);
            setIsAuthenticated(false);

        }, []);

    /* ========================================================
     * INIT
     * ======================================================== */

    useEffect(() => {

        let mounted = true;

        const init =
            async () => {

                try {

                    const token = localStorage.getItem('token');
                    console.log("Tokenh:", token)

                    if (!token) {
                        return;
                    }

                    const decoded =
                        decodeJwt(token);

                    if (
                        !decoded ||
                        !decoded.exp ||
                        decoded.exp * 1000 <=
                            Date.now()
                    ) {
                        clearSession();
                        return;
                    }

                    apiService.setToken(
                        token
                    );

                    // Serveur momentanément indisponible (redémarrage, réveil
                    // de l'hébergeur : 502/503, réseau) : on réessaie au lieu de
                    // déconnecter. Seul un refus d'authentification (401/403)
                    // ou un échec persistant ferme la session.
                    let userData: Awaited<ReturnType<typeof loadCurrentUser>> | undefined;
                    for (let tentative = 1; ; tentative++) {
                        try {
                            userData = await loadCurrentUser();
                            break;
                        } catch (err) {
                            const status = (err as { response?: { status?: number } })?.response?.status;
                            const temporaire = status === undefined || status >= 500;
                            if (!temporaire || tentative >= 10 || !mounted) {
                                throw err;
                            }
                            await new Promise((r) => setTimeout(r, 3000));
                        }
                    }

                    if (!mounted || !userData) {
                        return;
                    }

                    setTenantScope(
                        resolveScopeCasaId(userData),
                        userData.superAdmin
                    );

                    setUser(userData);
                    setIsAuthenticated(true);

                } catch (error) {

                    console.error(
                        'Erreur chargement profil:',
                        error
                    );

                    if (mounted) {
                        clearSession();
                    }

                } finally {

                    if (mounted) {
                        setLoading(false);
                    }
                }
            };

        init();

        return () => {
            mounted = false;
        };

    }, [
        clearSession,
        loadCurrentUser,
    ]);

    /* ========================================================
     * LOGIN
     * ======================================================== */

    const login =
        useCallback(
            async (
                credentials: LoginCredentials
            ): Promise<LoginResult> => {

                try {

                    const data =
                        await apiService.login(
                            credentials
                        );

                    if (
                        !data?.access_token
                    ) {
                        return {
                            success: false,
                            message:
                                'Token d’accès manquant.',
                        };
                    }

                    const decoded =
                        decodeJwt(
                            data.access_token
                        );

                    if (!decoded) {
                        return {
                            success: false,
                            message:
                                'Token JWT invalide.',
                        };
                    }

                    const userData =
                        await loadCurrentUser();

                    setTenantScope(
                        resolveScopeCasaId(userData),
                        userData.superAdmin
                    );

                    setUser(userData);
                    setIsAuthenticated(true);

                    return {
                        success: true,
                        user: userData,
                    };

                } catch (error: unknown) {

                    console.error(
                        'Erreur de connexion:',
                        error
                    );

                    clearSession();

                    return {
                        success: false,
                        message:
                            error instanceof Error
                                ? error.message
                                : 'Erreur de connexion.',
                    };
                }
            },
            [
                clearSession,
                loadCurrentUser,
            ]
        );

    /* ========================================================
     * LOGOUT
     * ======================================================== */

    const logout =
        useCallback(
            async () => {

                // Ne pas attendre le serveur : sinon l'utilisateur, encore connecté,
                // est renvoyé de /login vers le tableau de bord.
                const revocation = apiService.logout();
                clearSession();

                try {
                    await revocation;
                } catch (error) {
                    console.warn(
                        'Erreur logout serveur:',
                        error
                    );
                }

            },
            [clearSession]
        );

    /* ========================================================
     * SUPER ADMIN
     * ======================================================== */

    const isSuperAdmin =
        useCallback(() => {

            if (!user) {
                return false;
            }

            return (
                user.superAdmin === true ||
                user.roles.includes(
                    'SUPERADMIN'
                ) ||
                user.roles.includes(
                    'SUPER_ADMIN'
                )
            );

        }, [user]);

    /* ========================================================
     * PERMISSION
     * ======================================================== */

    const hasPermission =
        useCallback(
            (
                permission: string
            ) => {

                if (!user) {
                    return false;
                }

                if (isSuperAdmin()) {
                    return true;
                }

                return user.permissions.includes(
                    permission
                );
            },
            [
                user,
                isSuperAdmin,
            ]
        );

    /* ========================================================
     * ROLE
     * ======================================================== */

    const hasRole =
        useCallback(
            (
                role: string
            ) => {

                if (!user) {
                    return false;
                }

                if (isSuperAdmin()) {
                    return true;
                }

                return user.roles.includes(
                    role
                );
            },
            [
                user,
                isSuperAdmin,
            ]
        );

    /* ========================================================
     * ADMIN CASA
     * ======================================================== */

    const isAdminCasa =
        useCallback(() => {

            return (
                user?.casaId != null &&
                !isSuperAdmin()
            );

        }, [
            user,
            isSuperAdmin,
        ]);

    /* ========================================================
     * USER CASA
     * ======================================================== */

    const getUserCasa =
        useCallback(() => {

            if (
                user?.casaId == null
            ) {
                return null;
            }

            return {
                id: user.casaId,
                code: user.codeCasa,
            };

        }, [user]);

    /* ========================================================
     * CONTEXT
     * ======================================================== */

    const value: AuthContextType = {
        user,
        loading,
        isAuthenticated,

        login,
        logout,

        hasPermission,
        hasRole,

        isSuperAdmin,
        isAdminCasa,
        getUserCasa,
    };

    return (
        <AuthContext.Provider
            value={value}
        >
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;