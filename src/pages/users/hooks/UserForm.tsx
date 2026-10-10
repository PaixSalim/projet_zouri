import React, {
    FormEvent,
    useState,
} from 'react';


import type {
    RoleDTO,
    UtilisateurDTO,
    UserFormData,
} from '../types/user';
import type { Casa } from '../../tenants/types/casa';
import RoleMultiSelect from '../components/RoleMultiSelect';

interface UserFormProps {
    user?: UtilisateurDTO | null;
    roles: RoleDTO[];
    rolesLoading?: boolean;

    casas?: Casa[];
    casasLoading?: boolean;
    isSuperAdmin?: boolean;

    initialData: UserFormData;

    onSubmit: (
        data: UserFormData
    ) => Promise<void>;

    onCancel: () => void;

    loading?: boolean;
}

const UserForm: React.FC<UserFormProps> = ({
    user,
    roles,
    rolesLoading = false,
    casas = [],
    casasLoading = false,
    isSuperAdmin = false,
    initialData,
    onSubmit,
    onCancel,
    loading = false,
}) => {

    const [formData, setFormData] =
        useState<UserFormData>(
            initialData
        );

    const [errors, setErrors] =
        useState<Record<string, string>>({});

    const updateField = <
        K extends keyof UserFormData
    >(
        field: K,
        value: UserFormData[K]
    ) => {
        setFormData((current) => ({
            ...current,
            [field]: value,
        }));

        setErrors((current) => {
            const next = {
                ...current,
            };

            delete next[field];

            return next;
        });
    };

    const validate = (): boolean => {

        const nextErrors: Record<
            string,
            string
        > = {};

        if (
            !formData.username ||
            formData.username.length < 3
        ) {
            nextErrors.username =
                'Le nom utilisateur doit contenir au moins 3 caractères.';
        }

        if (
            !formData.email ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                formData.email
            )
        ) {
            nextErrors.email =
                'Adresse email invalide.';
        }

        if (
            !user &&
            (!formData.password ||
                formData.password.length < 8)
        ) {
            nextErrors.password =
                'Le mot de passe doit contenir au moins 8 caractères.';
        }

        if (formData.nom.length > 100) {
            nextErrors.nom =
                'Le nom ne doit pas dépasser 100 caractères.';
        }

        if (formData.telephone.length > 20) {
            nextErrors.tel =
                'Le téléphone ne doit pas dépasser 20 caractères.';
        }

        if (formData.poste.length > 50) {
            nextErrors.poste =
                'Le poste ne doit pas dépasser 50 caractères.';
        }

        if (
            isSuperAdmin &&
            formData.casaId == null
        ) {
            nextErrors.casaId =
                'Veuillez sélectionner une maison.';
        }

        setErrors(nextErrors);

        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (
        event: FormEvent
    ) => {

        event.preventDefault();

        if (!validate()) {
            return;
        }

        await onSubmit(formData);
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="space-y-5"
        >

            {/* ==================================================
             * NOM
             * ================================================== */}

            <div>
                <label className="block mb-1 font-medium">
                    Nom
                </label>

                <input
                    type="text"
                    value={formData.nom}
                    disabled={loading}
                    onChange={(event) =>
                        updateField(
                            'nom',
                            event.target.value
                        )
                    }
                    className="w-full border rounded px-3 py-2"
                    maxLength={100}
                />

                {errors.nom && (
                    <p className="text-sm text-red-500 mt-1">
                        {errors.nom}
                    </p>
                )}
            </div>

            {/* ==================================================
             * USERNAME
             * ================================================== */}

            <div>
                <label className="block mb-1 font-medium">
                    Nom utilisateur *
                </label>

                <input
                    type="text"
                    value={formData.username}
                    disabled={loading}
                    onChange={(event) =>
                        updateField(
                            'username',
                            event.target.value
                        )
                    }
                    className="w-full border rounded px-3 py-2"
                    minLength={3}
                    maxLength={50}
                    required
                />

                {errors.username && (
                    <p className="text-sm text-red-500 mt-1">
                        {errors.username}
                    </p>
                )}
            </div>

            {/* ==================================================
             * EMAIL
             * ================================================== */}

            <div>
                <label className="block mb-1 font-medium">
                    Email *
                </label>

                <input
                    type="email"
                    value={formData.email}
                    disabled={loading}
                    onChange={(event) =>
                        updateField(
                            'email',
                            event.target.value
                        )
                    }
                    className="w-full border rounded px-3 py-2"
                    required
                />

                {errors.email && (
                    <p className="text-sm text-red-500 mt-1">
                        {errors.email}
                    </p>
                )}
            </div>

            {/* ==================================================
             * PASSWORD
             * ================================================== */}

            {!user && (
                <div>
                    <label className="block mb-1 font-medium">
                        Mot de passe *
                    </label>

                    <input
                        type="password"
                        value={formData.password}
                        disabled={loading}
                        onChange={(event) =>
                            updateField(
                                'password',
                                event.target.value
                            )
                        }
                        className="w-full border rounded px-3 py-2"
                        minLength={8}
                        required
                    />

                    {errors.password && (
                        <p className="text-sm text-red-500 mt-1">
                            {errors.password}
                        </p>
                    )}
                </div>
            )}

            {/* ==================================================
             * TELEPHONE
             * ================================================== */}

            <div>
                <label className="block mb-1 font-medium">
                    Téléphone
                </label>

                <input
                    type="text"
                    value={formData.telephone}
                    disabled={loading}
                    onChange={(event) =>
                        updateField(
                            'telephone',
                            event.target.value
                        )
                    }
                    className="w-full border rounded px-3 py-2"
                    maxLength={20}
                />

                {errors.tel && (
                    <p className="text-sm text-red-500 mt-1">
                        {errors.tel}
                    </p>
                )}
            </div>

            {/* ==================================================
             * POSTE
             * ================================================== */}

            <div>
                <label className="block mb-1 font-medium">
                    Poste
                </label>

                <input
                    type="text"
                    value={formData.poste}
                    disabled={loading}
                    onChange={(event) =>
                        updateField(
                            'poste',
                            event.target.value
                        )
                    }
                    className="w-full border rounded px-3 py-2"
                    maxLength={50}
                />

                {errors.poste && (
                    <p className="text-sm text-red-500 mt-1">
                        {errors.poste}
                    </p>
                )}
            </div>

            {/* ==================================================
             * CASA (super admin uniquement)
             * ================================================== */}

            {isSuperAdmin && (
                <div>
                    <label className="block mb-1 font-medium">
                        Maison *
                    </label>

                    <select
                        value={formData.casaId ?? ''}
                        disabled={loading || casasLoading}
                        onChange={(event) =>
                            updateField(
                                'casaId',
                                event.target.value
                                    ? Number(event.target.value)
                                    : null
                            )
                        }
                        className="w-full border rounded px-3 py-2"
                        required
                    >
                        <option value="">
                            {casasLoading
                                ? 'Chargement des maisons...'
                                : 'Sélectionner une maison'}
                        </option>

                        {casas.map((casa) => (
                            <option
                                key={casa.id}
                                value={casa.id}
                            >
                                {casa.intituleCasa}
                                {casa.codeCasa
                                    ? ` (${casa.codeCasa})`
                                    : ''}
                            </option>
                        ))}
                    </select>

                    {errors.casaId && (
                        <p className="text-sm text-red-500 mt-1">
                            {errors.casaId}
                        </p>
                    )}
                </div>
            )}

            {/* ==================================================
             * ROLES
             * ================================================== */}

            <div>
                <label className="block mb-2 font-medium">
                    Rôles
                </label>

                <RoleMultiSelect
                    roles={roles}
                    value={formData.roleIds}
                    onChange={(value) =>
                        updateField(
                            'roleIds',
                            value
                        )
                    }
                    disabled={
                        loading ||
                        rolesLoading
                    }
                />
            </div>

            {/* ==================================================
             * ACTIONS
             * ================================================== */}

            <div className="flex justify-end gap-3 pt-4">

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={loading}
                    className="px-4 py-2 rounded border"
                >
                    Annuler
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="px-4 py-2 rounded bg-blue-600 text-white"
                >
                    {loading
                        ? 'Enregistrement...'
                        : user
                            ? 'Modifier'
                            : 'Créer'}
                </button>

            </div>

        </form>
    );
};

export default UserForm;